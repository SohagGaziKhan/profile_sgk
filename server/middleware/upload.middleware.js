import path from 'node:path';
import multer from 'multer';
import config from '../config/app.config.js';
import { ApiError } from '../utils/ApiError.util.js';

// First-line filter only. Real validation inspects file CONTENT in media.service.
const BLOCKED_EXTENSIONS = new Set([
  'exe', 'dll', 'bat', 'cmd', 'com', 'msi', 'scr', 'sh', 'bash', 'ps1', 'vbs', 'wsf', 'hta', 'jar', 'apk', 'app', 'bin', 'so', 'dmg',
  'js', 'mjs', 'cjs', 'ts', 'php', 'phtml', 'jsp', 'asp', 'aspx', 'cgi', 'py', 'rb', 'pl',
  'html', 'htm', 'xhtml', 'svg', 'xml', 'swf', 'docm', 'xlsm', 'pptm',
]);

export function hasBlockedExtension(filename = '') {
  return path.basename(filename).toLowerCase().split('.').slice(1).some((seg) => BLOCKED_EXTENSIONS.has(seg));
}

const uploader = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.upload.maxBytes, files: 1, fields: 10, fieldSize: 10 * 1024, parts: 12 },
  fileFilter(_req, file, cb) {
    if (hasBlockedExtension(file.originalname)) return cb(ApiError.unprocessable('This file type is not allowed'));
    return cb(null, true);
  },
});

export const uploadSingle = (field = 'file') => (req, res, next) =>
  uploader.single(field)(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') return next(new ApiError(413, `File exceeds the ${Math.round(config.upload.maxBytes / 1048576)}MB limit`));
      return next(ApiError.badRequest(`Upload rejected: ${err.code}`));
    }
    return next(err);
  });
