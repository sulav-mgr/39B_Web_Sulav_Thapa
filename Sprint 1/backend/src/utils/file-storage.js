const fs = require('node:fs/promises');
const path = require('node:path');

const STORAGE_DIRECTORY = path.resolve(__dirname, '../../storage');

async function ensureStorageDirectory() {
  await fs.mkdir(STORAGE_DIRECTORY, { recursive: true });
}

async function removeStoredFile(filePath) {
  if (!filePath) return;
  const filename = path.basename(filePath);
  if (filename !== filePath) return;
  try {
    await fs.unlink(path.join(STORAGE_DIRECTORY, filename));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

async function removeUploadedFiles(files) {
  const allFiles = files ? Object.values(files).flat() : [];
  await Promise.all(allFiles.map((file) => removeStoredFile(file.filename)));
}

function getStoredFilePath(filename) {
  if (typeof filename !== 'string' || path.basename(filename) !== filename) return null;
  return path.join(STORAGE_DIRECTORY, filename);
}

module.exports = {
  STORAGE_DIRECTORY,
  ensureStorageDirectory,
  removeStoredFile,
  removeUploadedFiles,
  getStoredFilePath,
};
