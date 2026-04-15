const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const CONTENT_DIR = path.join(__dirname, '../course-content');

// Ensure directory exists
if (!fs.existsSync(CONTENT_DIR)) fs.mkdirSync(CONTENT_DIR, { recursive: true });

function getFilePath(courseId) {
  return path.join(CONTENT_DIR, `${courseId}.json`);
}

function readLessons(courseId) {
  const fp = getFilePath(courseId);
  if (!fs.existsSync(fp)) return [];
  try { return JSON.parse(fs.readFileSync(fp, 'utf8')); }
  catch { return []; }
}

function writeLessons(courseId, lessons) {
  fs.writeFileSync(getFilePath(courseId), JSON.stringify(lessons, null, 2));
}

// GET /api/course-content/:courseId
exports.getLessons = async (req, res) => {
  try {
    const lessons = readLessons(req.params.courseId);
    // Sort by order
    lessons.sort((a, b) => (a.order || 0) - (b.order || 0));
    res.json({ success: true, data: lessons });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/course-content/:courseId/lessons
exports.createLesson = async (req, res) => {
  try {
    const { title, notes } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });

    const lessons = readLessons(req.params.courseId);
    const newLesson = {
      id: uuidv4(),
      title,
      notes: notes || '',
      video_url: null,
      order: lessons.length + 1,
      created_at: new Date().toISOString(),
    };
    lessons.push(newLesson);
    writeLessons(req.params.courseId, lessons);

    res.status(201).json({ success: true, data: newLesson });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PUT /api/course-content/:courseId/lessons/:lessonId
exports.updateLesson = async (req, res) => {
  try {
    const lessons = readLessons(req.params.courseId);
    const idx = lessons.findIndex(l => l.id === req.params.lessonId);
    if (idx === -1) return res.status(404).json({ error: 'Lesson not found' });

    const { title, notes, order } = req.body;
    if (title !== undefined) lessons[idx].title = title;
    if (notes !== undefined) lessons[idx].notes = notes;
    if (order !== undefined) lessons[idx].order = order;
    lessons[idx].updated_at = new Date().toISOString();

    writeLessons(req.params.courseId, lessons);
    res.json({ success: true, data: lessons[idx] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE /api/course-content/:courseId/lessons/:lessonId
exports.deleteLesson = async (req, res) => {
  try {
    let lessons = readLessons(req.params.courseId);
    const lesson = lessons.find(l => l.id === req.params.lessonId);
    if (!lesson) return res.status(404).json({ error: 'Lesson not found' });

    // Delete associated video file if exists
    if (lesson.video_url && lesson.video_url.startsWith('/uploads/')) {
      const vp = path.join(__dirname, '..', lesson.video_url);
      if (fs.existsSync(vp)) fs.unlinkSync(vp);
    }

    lessons = lessons.filter(l => l.id !== req.params.lessonId);
    // Re-order
    lessons.forEach((l, i) => { l.order = i + 1; });
    writeLessons(req.params.courseId, lessons);
    res.json({ success: true, message: 'Lesson deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/course-content/:courseId/lessons/:lessonId/upload-video
exports.uploadLessonVideo = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No video file provided' });
    const videoUrl = `/uploads/${req.file.filename}`;

    const lessons = readLessons(req.params.courseId);
    const idx = lessons.findIndex(l => l.id === req.params.lessonId);
    if (idx === -1) return res.status(404).json({ error: 'Lesson not found' });

    // Delete old video if exists
    if (lessons[idx].video_url && lessons[idx].video_url.startsWith('/uploads/')) {
      const old = path.join(__dirname, '..', lessons[idx].video_url);
      if (fs.existsSync(old)) fs.unlinkSync(old);
    }

    lessons[idx].video_url = videoUrl;
    writeLessons(req.params.courseId, lessons);

    res.json({ success: true, video_url: videoUrl, data: lessons[idx] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PUT /api/course-content/:courseId/reorder
exports.reorderLessons = async (req, res) => {
  try {
    const { lessonIds } = req.body; // array of lesson IDs in new order
    if (!lessonIds) return res.status(400).json({ error: 'lessonIds required' });

    const lessons = readLessons(req.params.courseId);
    const reordered = lessonIds.map((id, i) => {
      const lesson = lessons.find(l => l.id === id);
      if (lesson) lesson.order = i + 1;
      return lesson;
    }).filter(Boolean);

    // Add any lessons not in the list at the end
    const remaining = lessons.filter(l => !lessonIds.includes(l.id));
    remaining.forEach((l, i) => { l.order = reordered.length + i + 1; });

    writeLessons(req.params.courseId, [...reordered, ...remaining]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
