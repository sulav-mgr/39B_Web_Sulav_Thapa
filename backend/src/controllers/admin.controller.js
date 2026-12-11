const path = require('node:path');
const HttpError = require('../utils/http-error');
const { MATERIAL_STATUSES, ALLOWED_STATUSES } = require('../config/constants');
const { validateMaterialFilters, positiveInteger } = require('../utils/validation');
const { buildMaterialWhere } = require('../utils/material-query');
const { removeStoredFile } = require('../utils/file-storage');

const ADMIN_MATERIAL_SELECT = `
  SELECT m.id, m.title, m.description, m.subject_id, s.subject_name,
         m.semester, m.material_type, m.file_url, m.image_url,
         m.uploader_id, u.name AS uploader_name, u.email AS uploader_email,
         m.status, m.rejection_reason, m.reviewed_by, reviewer.name AS reviewer_name,
         m.reviewed_at, m.created_at, m.updated_at
  FROM materials m
  JOIN subjects s ON s.id = m.subject_id
  JOIN users u ON u.id = m.uploader_id
  LEFT JOIN users reviewer ON reviewer.id = m.reviewed_by
`;

async function listAdminMaterials(req, res) {
  const parsed = validateMaterialFilters(req.query);
  if (!parsed.valid) throw new HttpError(400, 'Invalid search or filter values.', parsed.errors);
  const filters = parsed.filters;
  if (filters.status && !ALLOWED_STATUSES.includes(filters.status)) {
    throw new HttpError(400, 'status must be Pending, Approved or Rejected.');
  }
  const where = buildMaterialWhere(filters, { includeStatus: true });
  const countResult = await req.app.locals.db.query(
    `SELECT COUNT(*)::INTEGER AS total FROM materials m ${where.whereSql}`,
    where.values,
  );
  const values = [...where.values, filters.limit, (filters.page - 1) * filters.limit];
  const result = await req.app.locals.db.query(
    `${ADMIN_MATERIAL_SELECT} ${where.whereSql}
     ORDER BY CASE WHEN m.status='Pending' THEN 0 ELSE 1 END, m.created_at DESC
     LIMIT $${values.length - 1} OFFSET $${values.length}`,
    values,
  );
  res.json({
    success: true,
    data: {
      materials: result.rows,
      pagination: { page: filters.page, limit: filters.limit, total: countResult.rows[0].total, pages: Math.ceil(countResult.rows[0].total / filters.limit) },
    },
  });
}

async function reviewMaterial(req, res) {
  const id = positiveInteger(req.params.id);
  if (!id) throw new HttpError(400, 'Material id must be a positive integer.');
  const status = req.body?.status;
  if (![MATERIAL_STATUSES.APPROVED, MATERIAL_STATUSES.REJECTED].includes(status)) {
    throw new HttpError(400, 'status must be Approved or Rejected.');
  }
  const rejectionReason = typeof req.body?.rejectionReason === 'string' ? req.body.rejectionReason.trim() : null;
  if (rejectionReason && rejectionReason.length > 1000) throw new HttpError(400, 'rejectionReason must be at most 1000 characters.');

  const result = await req.app.locals.db.query(
    `UPDATE materials
     SET status=$1, rejection_reason=$2, reviewed_by=$3,
         reviewed_at=CURRENT_TIMESTAMP, updated_at=CURRENT_TIMESTAMP
     WHERE id=$4 AND status='Pending'
     RETURNING id, title, status, rejection_reason, reviewed_by, reviewed_at, updated_at`,
    [status, status === MATERIAL_STATUSES.REJECTED ? (rejectionReason || null) : null, req.user.id, id],
  );
  if (result.rowCount === 0) {
    const existing = await req.app.locals.db.query('SELECT id FROM materials WHERE id=$1', [id]);
    if (existing.rowCount === 0) throw new HttpError(404, 'Material not found.');
    throw new HttpError(409, 'Only Pending materials can be approved or rejected.');
  }
  res.json({ success: true, message: `Material ${status.toLowerCase()} successfully.`, data: { material: result.rows[0] } });
}

async function deleteAnyMaterial(req, res) {
  const id = positiveInteger(req.params.id);
  if (!id) throw new HttpError(400, 'Material id must be a positive integer.');
  const result = await req.app.locals.db.query(
    'DELETE FROM materials WHERE id=$1 RETURNING file_url, image_url', [id],
  );
  if (result.rowCount === 0) throw new HttpError(404, 'Material not found.');
  const fileCleanup = await Promise.allSettled([
    removeStoredFile(result.rows[0].file_url ? path.basename(result.rows[0].file_url) : null),
    removeStoredFile(result.rows[0].image_url ? path.basename(result.rows[0].image_url) : null),
  ]);
  fileCleanup.filter((item) => item.status === 'rejected').forEach((item) => console.error('Could not remove deleted material file:', item.reason.message));
  res.json({ success: true, message: 'Material record deleted by an administrator.' });
}

module.exports = { listAdminMaterials, reviewMaterial, deleteAnyMaterial };
