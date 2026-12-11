const test = require('node:test');
const assert = require('node:assert/strict');
const { buildMaterialWhere } = require('../../src/utils/material-query');

test('material filter SQL uses parameter placeholders, never interpolates search values', () => {
  const filters = { status: 'Approved', subjectId: 3, semester: 2, materialType: 'Notes', keyword: "x%' OR 1=1 --" };
  const result = buildMaterialWhere(filters, { includeStatus: true });
  assert.match(result.whereSql, /m\.status = \$1/);
  assert.match(result.whereSql, /m\.subject_id = \$2/);
  assert.match(result.whereSql, /m\.semester = \$3/);
  assert.match(result.whereSql, /m\.material_type\) = LOWER\(\$4\)/);
  assert.match(result.whereSql, /m\.title ILIKE \$5 OR m\.description ILIKE \$5/);
  assert.equal(result.values[4], `%${filters.keyword}%`);
  assert.equal(result.whereSql.includes("OR 1=1"), false);
});

test('student material query includes the uploader restriction', () => {
  const result = buildMaterialWhere({ subjectId: 7 }, { uploaderId: 12 });
  assert.match(result.whereSql, /m\.uploader_id = \$1/);
  assert.match(result.whereSql, /m\.subject_id = \$2/);
  assert.deepEqual(result.values, [12, 7]);
});
