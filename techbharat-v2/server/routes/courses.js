const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { getAllCourses, getCourse, createCourse, updateCourse, deleteCourse } = require('../controllers/coursesController');
const { protect } = require('../middleware/auth');

// Multer config — store videos locally
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads')),
  filename: (req, file, cb) => cb(null, `video_${Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('video/')) cb(null, true);
    else cb(new Error('Only video files allowed'));
  },
});

router.get('/', (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (token) { try { req.admin = require('jsonwebtoken').verify(token, process.env.JWT_SECRET); } catch {} }
  next();
}, getAllCourses);

router.get('/:id', getCourse);
router.post('/', protect, createCourse);
router.put('/:id', protect, updateCourse);
router.delete('/:id', protect, deleteCourse);

// Video upload endpoint
router.post('/:id/upload-video', protect, upload.single('video'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No video file provided' });
    const videoUrl = `/uploads/${req.file.filename}`;
    const supabase = require('../config/supabase');
    const { data, error } = await supabase
      .from('courses').update({ video_url: videoUrl }).eq('id', req.params.id).select().single();
    if (error) throw error;
    res.json({ success: true, video_url: videoUrl, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
