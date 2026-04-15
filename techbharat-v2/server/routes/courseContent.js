const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect } = require('../middleware/auth');
const {
  getLessons, createLesson, updateLesson, deleteLesson,
  uploadLessonVideo, reorderLessons,
} = require('../controllers/courseContentController');

// Multer for lesson video uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads')),
  filename: (req, file, cb) => cb(null, `lesson_${Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('video/')) cb(null, true);
    else cb(new Error('Only video files allowed'));
  },
});

// Public — get lessons (video URLs visible to all, gating done on frontend)
router.get('/:courseId', getLessons);

// Admin only
router.post('/:courseId/lessons', protect, createLesson);
router.put('/:courseId/lessons/:lessonId', protect, updateLesson);
router.delete('/:courseId/lessons/:lessonId', protect, deleteLesson);
router.post('/:courseId/lessons/:lessonId/upload-video', protect, upload.single('video'), uploadLessonVideo);
router.put('/:courseId/reorder', protect, reorderLessons);

module.exports = router;
