const fs = require('node:fs/promises');
const path = require('node:path');
const HttpError = require('../utils/http-error');
const { validateMaterialFields, validateMaterialFilters, positiveInteger } = require('../utils/validation');
const { hasAllowedSignature } = require('../utils/file-signature');
const { MAX_IMAGE_SIZE, MATERIAL_STATUSES, USER_ROLES } = require('../config/constants');
const { removeStoredFile, removeUploadedFiles, getStoredFilePath } = require('../utils/file-storage');
const { buildMaterialWhere } = require('../utils/material-query');

const MATERIAL_SELECT = `
  SELECT m.id, m.title, m.description, m.subject_id, s.subject_name,
         m.semester, m.material_type, m.file_url, m.image_url,
         m.uploader_id, u.name AS uploader_name, m.status,
         m.rejection_reason, m.reviewed_by, m.reviewed_at,
         m.created_at, m.updated_at
  FROM materials m
  JOIN subjects s ON s.id = m.subject_id
  JOIN users u ON u.id = m.uploader_id
`;

async function validateUploads(files) {
  const pdf = files?.file?.[0] || null;
  const image = files?.image?.[0] || null;
  if (!pdf && !image) throw new HttpError(400, 'Upload at least one PDF file or image.');

  if (pdf) {
    const handle = await fs.open(pdf.path, 'r');
    try {
      const header = Buffer.alloc(8);
      const { bytesRead } = await handle.read(header, 0, 8, 0);
      if (!hasAllowedSignature(header.subarray(0, bytesRead), 'pdf')) {
        throw new HttpError(400, 'The uploaded PDF does not have a valid PDF file signature.');
      }
    } finally { await handle.close(); }
  }

  if (image) {
    if (image.size > MAX_IMAGE_SIZE) throw new HttpError(413, 'Image files must be 5 MB or smaller.');
    const handle = await fs.open(image.path, 'r');
    try {
      const header = Buffer.alloc(8);
      const { bytesRead } = await handle.read(header, 0, 8, 0);
      const kind = path.extname(image.originalname).toLowerCase() === '.png' ? 'png' : 'jpeg';
      if (!hasAllowedSignature(header.subarray(0, bytesRead), kind)) {
        throw new HttpError(400, 'The uploaded image content does not match a valid JPG or PNG file.');
      }
    } finally { await handle.close(); }
  }
  return { pdf, image };
}

function fileUrl(file) {
  return file ? `/api/files/${file.filename}` : null;
}

function parseAndValidateFields(body = {}, options) {
  const normalized = {
    title: body.title,
    description: body.description,
    subjectId: body.subjectId,
    semester: body.semester,
    materialType: body.materialType,
  };
  const validation = validateMaterialFields(normalized, options);
  if (!validation.valid) throw new HttpError(400, 'Please correct the material details.', validation.errors);
  return validation.values;
}

async function listPublicMaterials(req, res) {
  const parsed = validateMaterialFilters(req.query);
  if (!parsed.valid) throw new HttpError(400, 'Invalid search or filter values.', parsed.errors);
  const filters = parsed.filters;
  const where = buildMaterialWhere({ ...filters, status: MATERIAL_STATUSES.APPROVED }, { includeStatus: true });
  const countResult = await req.app.locals.db.query(
    `SELECT COUNT(*)::INTEGER AS total FROM materials m ${where.whereSql}`,
    where.values,
  );
  const values = [...where.values, filters.limit, (filters.page - 1) * filters.limit];
  const limitIndex = values.length - 1;
  const offsetIndex = values.length;
  const result = await req.app.locals.db.query(
    `${MATERIAL_SELECT}
     ${where.whereSql}
     ORDER BY m.created_at DESC
     LIMIT $${limitIndex} OFFSET $${offsetIndex}`,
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

async function listMyMaterials(req, res) {
  const parsed = validateMaterialFilters(req.query);
  if (!parsed.valid) throw new HttpError(400, 'Invalid search or filter values.', parsed.errors);
  const filters = parsed.filters;
  const where = buildMaterialWhere(filters, { uploaderId: req.user.id });
  const countResult = await req.app.locals.db.query(`SELECT COUNT(*)::INTEGER AS total FROM materials m ${where.whereSql}`, where.values);
  const values = [...where.values, filters.limit, (filters.page - 1) * filters.limit];
  const result = await req.app.locals.db.query(
    `${MATERIAL_SELECT} ${where.whereSql} ORDER BY m.created_at DESC LIMIT $${values.length - 1} OFFSET $${values.length}`,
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

async function getMaterial(req, res) {
  const id = positiveInteger(req.params.id);
  if (!id) throw new HttpError(400, 'Material id must be a positive integer.');
  const result = await req.app.locals.db.query(`${MATERIAL_SELECT} WHERE m.id = $1`, [id]);
  if (result.rowCount === 0) throw new HttpError(404, 'Material not found.');
  const material = result.rows[0];
  const isOwner = req.user && String(req.user.id) === String(material.uploader_id);
  const isAdmin = req.user?.role === USER_ROLES.ADMIN;
  if (material.status !== MATERIAL_STATUSES.APPROVED && !isOwner && !isAdmin) {
    throw new HttpError(404, 'Material not found.');
  }
  res.json({ success: true, data: { material } });
}

async function createMaterial(req, res) {
  let uploaded;
  try {
    const fields = parseAndValidateFields(req.body);
    uploaded = await validateUploads(req.files);
    const result = await req.app.locals.db.query(
      `INSERT INTO materials
       (title, description, subject_id, semester, material_type, file_url, image_url,
        file_mime_type, image_mime_type, uploader_id, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'Pending')
       RETURNING id, title, description, subject_id, semester, material_type,
                 file_url, image_url, uploader_id, status, created_at, updated_at`,
      [fields.title, fields.description || '', fields.subjectId, fields.semester, fields.materialType,
        fileUrl(uploaded.pdf), fileUrl(uploaded.image), uploaded.pdf?.mimetype || null,
        uploaded.image?.mimetype || null, req.user.id],
    );
    res.status(201).json({ success: true, message: 'Material uploaded and submitted for admin review.', data: { material: result.rows[0] } });
  } catch (error) {
    await removeUploadedFiles(req.files);
    throw error;
  }
}

async function updateMaterial(req, res) {
  const id = positiveInteger(req.params.id);
  if (!id) throw new HttpError(400, 'Material id must be a positive integer.');
  let uploaded;
  let databaseUpdated = false;
  try {
    const fields = parseAndValidateFields(req.body || {}, { partial: true });
    uploaded = await validateUploads(req.files).catch((error) => {
      if (!req.files || Object.values(req.files).flat().length === 0) return null;
      throw error;
    });

    const currentResult = await req.app.locals.db.query(
      'SELECT * FROM materials WHERE id = $1 AND uploader_id = $2', [id, req.user.id],
    );
    if (currentResult.rowCount === 0) throw new HttpError(404, 'Your material was not found.');
    const current = currentResult.rows[0];
    const nextFile = uploaded?.pdf || null;
    const nextImage = uploaded?.image || null;
    if (!current.file_url && !nextFile && !current.image_url && !nextImage) {
      throw new HttpError(400, 'A material must have at least one PDF or image file.');
    }

    const values = {
      title: fields.title ?? current.title,
      description: fields.description ?? current.description,
      subjectId: fields.subjectId ?? current.subject_id,
      semester: fields.semester ?? current.semester,
      materialType: fields.materialType ?? current.material_type,
      fileUrl: nextFile ? fileUrl(nextFile) : current.file_url,
      imageUrl: nextImage ? fileUrl(nextImage) : current.image_url,
      fileMime: nextFile ? nextFile.mimetype : current.file_mime_type,
      imageMime: nextImage ? nextImage.mimetype : current.image_mime_type,
    };

    const result = await req.app.locals.db.query(
      `UPDATE materials SET title=$1, description=$2, subject_id=$3, semester=$4,
       material_type=$5, file_url=$6, image_url=$7, file_mime_type=$8, image_mime_type=$9,
       status='Pending', rejection_reason=NULL, reviewed_by=NULL, reviewed_at=NULL, updated_at=CURRENT_TIMESTAMP
       WHERE id=$10 AND uploader_id=$11
       RETURNING id, title, description, subject_id, semester, material_type, file_url, image_url,
                 uploader_id, status, created_at, updated_at`,
      [values.title, values.description, values.subjectId, values.semester, values.materialType,
        values.fileUrl, values.imageUrl, values.fileMime, values.imageMime, id, req.user.id],
    );
    databaseUpdated = true;

    if (nextFile && current.file_url) {
      await removeStoredFile(path.basename(current.file_url)).catch((error) => console.error('Could not remove replaced PDF:', error.message));
    }
    if (nextImage && current.image_url) {
      await removeStoredFile(path.basename(current.image_url)).catch((error) => console.error('Could not remove replaced image:', error.message));
    }
    res.json({ success: true, message: 'Material updated and returned to Pending review.', data: { material: result.rows[0] } });
  } catch (error) {
    if (!databaseUpdated) await removeUploadedFiles(req.files);
    throw error;
  }
}

async function deleteMaterial(req, res) {
  const id = positiveInteger(req.params.id);
  if (!id) throw new HttpError(400, 'Material id must be a positive integer.');
  const result = await req.app.locals.db.query(
    'DELETE FROM materials WHERE id = $1 AND uploader_id = $2 RETURNING file_url, image_url',
    [id, req.user.id],
  );
  if (result.rowCount === 0) throw new HttpError(404, 'Your material was not found.');
  const fileCleanup = await Promise.allSettled([
    removeStoredFile(result.rows[0].file_url ? path.basename(result.rows[0].file_url) : null),
    removeStoredFile(result.rows[0].image_url ? path.basename(result.rows[0].image_url) : null),
  ]);
  fileCleanup.filter((item) => item.status === 'rejected').forEach((item) => console.error('Could not remove deleted material file:', item.reason.message));
  res.json({ success: true, message: 'Material record deleted.' });
}

async function serveMaterialFile(req, res) {
  const filename = path.basename(req.params.filename || '');
  if (!filename || filename !== req.params.filename) throw new HttpError(404, 'File not found.');
  const url = `/api/files/${filename}`;
  const result = await req.app.locals.db.query(
    `SELECT m.status, m.uploader_id, m.file_url, m.image_url,
            m.file_mime_type, m.image_mime_type
     FROM materials m WHERE m.file_url = $1 OR m.image_url = $1`,
    [url],
  );
  if (result.rowCount === 0) throw new HttpError(404, 'File not found.');
  const record = result.rows[0];
  const isOwner = req.user && String(req.user.id) === String(record.uploader_id);
  const isAdmin = req.user?.role === USER_ROLES.ADMIN;
  if (record.status !== MATERIAL_STATUSES.APPROVED && !isOwner && !isAdmin) throw new HttpError(404, 'File not found.');

  const isPdf = record.file_url === url;
  const mime = isPdf ? record.file_mime_type : record.image_mime_type;
  const fullPath = getStoredFilePath(filename);
  if (!fullPath) throw new HttpError(404, 'File not found.');
  res.type(mime || 'application/octet-stream');
  res.set('X-Content-Type-Options', 'nosniff');
  if (req.query.download === '1') res.set('Content-Disposition', `attachment; filename="${filename}"`);
  res.sendFile(fullPath, (error) => {
    if (error && !res.headersSent) res.status(error.statusCode || 404).json({ success: false, message: 'File not found.' });
  });
}

module.exports = {
  listPublicMaterials,
  listMyMaterials,
  getMaterial,
  createMaterial,
  updateMaterial,
  deleteMaterial,
  serveMaterialFile,
};
