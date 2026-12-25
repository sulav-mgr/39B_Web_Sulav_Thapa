const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PDF_MAX_BYTES = 10 * 1024 * 1024;
const IMAGE_MAX_BYTES = 5 * 1024 * 1024;

/** Validate a required or optional profile photo before uploading it. */
export function validateProfilePicture(file, { required = false } = {}) {
  const errors = [];
  const selected = Boolean(file && Number.isFinite(file.size) && file.size > 0);
  if (!selected && required) errors.push('Choose a profile picture. JPG or PNG images up to 5 MB are accepted.');
  if (selected) {
    if (!/\\.(jpe?g|png)$/i.test(file.name || '') || (file.type && !['image/jpeg', 'image/png'].includes(file.type))) {
      errors.push('Profile pictures must be JPG, JPEG or PNG images.');
    }
    if (file.size > IMAGE_MAX_BYTES) errors.push('Profile pictures must be 5 MB or smaller.');
  }
  return { valid: errors.length === 0, errors };
}


function utf8Length(value) {
  return new TextEncoder().encode(value).length;
}

/** Validate and normalize the values submitted by the login/register form. */
export function validateAuthForm({ mode = 'login', name = '', email = '', password = '' } = {}) {
  const register = mode === 'register';
  const values = {
    name: typeof name === 'string' ? name.trim() : '',
    email: typeof email === 'string' ? email.trim().toLowerCase() : '',
    password: typeof password === 'string' ? password : '',
  };
  const errors = [];
  let field = null;

  if (register && (values.name.length < 2 || values.name.length > 100)) {
    errors.push('Full name must be between 2 and 100 characters.');
    field ||= 'name';
  }

  if (values.email.length > 254 || !EMAIL_PATTERN.test(values.email)) {
    errors.push('Enter a valid email address.');
    field ||= 'email';
  }

  if (!values.password) {
    errors.push('Password is required.');
    field ||= 'password';
  } else if (register && values.password.length < 8) {
    errors.push('Password must contain at least 8 characters.');
    field ||= 'password';
  }

  if (values.password && utf8Length(values.password) > 72) {
    errors.push('Password must not exceed 72 UTF-8 bytes.');
    field ||= 'password';
  }

  return { valid: errors.length === 0, errors, field, values };
}

function selectedFile(file) {
  return Boolean(file && Number.isFinite(file.size) && file.size > 0);
}

function validatePdf(file, errors) {
  if (!selectedFile(file)) return;
  const extensionIsValid = /\.pdf$/i.test(file.name || '');
  const typeIsValid = !file.type || file.type === 'application/pdf';
  if (!extensionIsValid || !typeIsValid) {
    errors.push('Choose a PDF file for the document upload.');
  }
  if (file.size > PDF_MAX_BYTES) {
    errors.push('PDF files must be 10 MB or smaller.');
  }
}

function validateImage(file, errors) {
  if (!selectedFile(file)) return;
  const extensionIsValid = /\.(jpe?g|png)$/i.test(file.name || '');
  const typeIsValid = !file.type || ['image/jpeg', 'image/png'].includes(file.type);
  if (!extensionIsValid || !typeIsValid) {
    errors.push('Choose a JPG, JPEG or PNG image.');
  }
  if (file.size > IMAGE_MAX_BYTES) {
    errors.push('Image files must be 5 MB or smaller.');
  }
}

/** Validate the shared material fields and selected files for create/edit forms. */
export function validateMaterialForm(form, { hasExistingFiles = false } = {}) {
  const values = {
    title: String(form.get('title') ?? '').trim(),
    description: String(form.get('description') ?? '').trim(),
    subjectId: String(form.get('subjectId') ?? '').trim(),
    semester: String(form.get('semester') ?? '').trim(),
    materialType: String(form.get('materialType') ?? '').trim(),
  };
  const errors = [];

  if (!values.title || values.title.length > 180) {
    errors.push('Title is required and must be at most 180 characters.');
  }
  if (values.description.length > 5000) {
    errors.push('Description must be at most 5000 characters.');
  }
  if (!/^\d+$/.test(values.subjectId) || !Number.isSafeInteger(Number(values.subjectId)) || Number(values.subjectId) < 1) {
    errors.push('Choose a valid subject.');
  }
  if (!/^\d+$/.test(values.semester) || Number(values.semester) < 1 || Number(values.semester) > 32767) {
    errors.push('Semester must be a positive whole number.');
  }
  if (!values.materialType || values.materialType.length > 80) {
    errors.push('Material type is required and must be at most 80 characters.');
  }

  const pdf = form.get('file');
  const image = form.get('image');
  const hasPdf = selectedFile(pdf);
  const hasImage = selectedFile(image);
  if (!hasPdf && !hasImage && !hasExistingFiles) {
    errors.push('Choose at least one PDF or image file.');
  }
  validatePdf(pdf, errors);
  validateImage(image, errors);

  return { valid: errors.length === 0, errors, values };
}
