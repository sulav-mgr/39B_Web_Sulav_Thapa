function buildMaterialWhere(filters, { includeStatus = false, uploaderId = null } = {}) {
  const conditions = [];
  const values = [];
  const add = (sql, value) => {
    values.push(value);
    conditions.push(sql.replace('?', `$${values.length}`));
  };

  if (includeStatus && filters.status) add('m.status = ?', filters.status);
  if (uploaderId !== null) add('m.uploader_id = ?', uploaderId);
  if (filters.subjectId) add('m.subject_id = ?', filters.subjectId);
  if (filters.semester) add('m.semester = ?', filters.semester);
  if (filters.materialType) add('LOWER(m.material_type) = LOWER(?)', filters.materialType);
  if (filters.keyword) {
    values.push(`%${filters.keyword}%`);
    conditions.push(`(m.title ILIKE $${values.length} OR m.description ILIKE $${values.length})`);
  }
  return { whereSql: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '', values };
}

module.exports = { buildMaterialWhere };
