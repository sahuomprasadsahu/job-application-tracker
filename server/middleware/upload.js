// Receives the resume in memory first, so it is checked BEFORE touching the disk.
import multer from 'multer';

export default multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
}).single('resume');
