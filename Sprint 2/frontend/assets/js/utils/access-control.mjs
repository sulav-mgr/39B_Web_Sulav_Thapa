const ADMIN_ONLY_VIEWS = new Set(['review', 'subjects']);
const STUDENT_ONLY_VIEWS = new Set(['my-materials', 'upload', 'edit-material']);

/** Check whether the signed-in role may open a frontend view. */
export function canAccessView(role, view) {
  if (ADMIN_ONLY_VIEWS.has(view)) return role === 'Admin';
  if (STUDENT_ONLY_VIEWS.has(view)) return role === 'Student';
  return role === 'Student' || role === 'Admin';
}

export function isAdmin(role) {
  return role === 'Admin';
}

export function isStudent(role) {
  return role === 'Student';
}
