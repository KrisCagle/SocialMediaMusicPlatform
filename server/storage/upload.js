const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { MAX_TRACK_SIZE_MB, ALLOWED_AUDIO_TYPES } = require('../constants');

const UPLOAD_DIR = path.join(__dirname, '../../uploads/tracks');
const AVATAR_DIR = path.join(__dirname, '../../uploads/avatars');

function diskStorage(dest) {
  return multer.diskStorage({
    destination: dest,
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${uuidv4()}${ext}`);
    },
  });
}

const audioFilter = (_req, file, cb) => {
  if (ALLOWED_AUDIO_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(Object.assign(new Error('Only audio files are allowed'), { status: 400, code: 'INVALID_FILE_TYPE' }));
  }
};

const imageFilter = (_req, file, cb) => {
  if (file.mimetype.startsWith('image/')) cb(null, true);
  else cb(Object.assign(new Error('Only image files are allowed'), { status: 400, code: 'INVALID_FILE_TYPE' }));
};

const trackUpload = multer({
  storage: diskStorage(UPLOAD_DIR),
  fileFilter: audioFilter,
  limits: { fileSize: MAX_TRACK_SIZE_MB * 1024 * 1024 },
});

const avatarUpload = multer({
  storage: diskStorage(AVATAR_DIR),
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

module.exports = { trackUpload, avatarUpload };
