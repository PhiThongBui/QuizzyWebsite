import multer from 'multer';

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) cb(null, true);
  else cb(new Error('Only photos can be uploaded.'), false);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    // maximum 5MB
    fileSize: 5 * 1024 * 1024,
  },
});

export default upload;
