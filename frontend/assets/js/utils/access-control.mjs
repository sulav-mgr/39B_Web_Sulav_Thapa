const ADMIN_ONLY_VIEWS = new Set(['review', 'subjects', 'users']);
const STUDENT_ONLY_VIEWS = new Set(['my-materials', 'upload', 'edit-material']);
const SHARED_VIEWS = new Set(['dashboard', 'browse', 'profile']);

/** Check whether the signed-in role may open a frontend view. */
export function canAccessView(role, view) {
  if (ADMIN_ONLY_VIEWS.has(view)) return role === 'Admin';
  if (STUDENT_ONLY_VIEWS.has(view)) return role === 'Student';
  return SHARED_VIEWS.has(view) && (role === 'Student' || role === 'Admin');
}

export function isAdmin(role) {
  return role === 'Admin';
}

export function isStudent(role) {
  return role === 'Student';
}
