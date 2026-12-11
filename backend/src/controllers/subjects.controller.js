const HttpError = require('../utils/http-error');
const { validateSubjectName, positiveInteger } = require('../utils/validation');

async function listSubjects(req, res) {
  const result = await req.app.locals.db.query(
    `SELECT s.id, s.subject_name, s.created_at,
            COUNT(m.id) FILTER (WHERE m.status = 'Approved')::INTEGER AS material_count
     FROM subjects s
     LEFT JOIN materials m ON m.subject_id = s.id
     GROUP BY s.id
     ORDER BY s.subject_name ASC`,
  );
  res.json({ success: true, data: { subjects: result.rows } });
}

async function createSubject(req, res) {
  if (!validateSubjectName(req.body?.subjectName)) {
    throw new HttpError(400, 'subjectName must contain between 2 and 120 characters.');
  }
  const result = await req.app.locals.db.query(
    'INSERT INTO subjects (subject_name) VALUES ($1) RETURNING id, subject_name, created_at',
    [req.body?.subjectName.trim()],
  );
  res.status(201).json({ success: true, message: 'Subject created successfully.', data: { subject: result.rows[0] } });
}

async function updateSubject(req, res) {
  const id = positiveInteger(req.params.id);
  if (!id) throw new HttpError(400, 'Subject id must be a positive integer.');
  if (!validateSubjectName(req.body?.subjectName)) {
    throw new HttpError(400, 'subjectName must contain between 2 and 120 characters.');
  }
  const result = await req.app.locals.db.query(
    'UPDATE subjects SET subject_name = $1 WHERE id = $2 RETURNING id, subject_name, created_at',
    [req.body?.subjectName.trim(), id],
  );
  if (result.rowCount === 0) throw new HttpError(404, 'Subject not found.');
  res.json({ success: true, message: 'Subject updated successfully.', data: { subject: result.rows[0] } });
}

async function deleteSubject(req, res) {
  const id = positiveInteger(req.params.id);
  if (!id) throw new HttpError(400, 'Subject id must be a positive integer.');
  const result = await req.app.locals.db.query('DELETE FROM subjects WHERE id = $1 RETURNING id', [id]);
  if (result.rowCount === 0) throw new HttpError(404, 'Subject not found.');
  res.json({ success: true, message: 'Subject deleted successfully.' });
}

module.exports = { listSubjects, createSubject, updateSubject, deleteSubject };
