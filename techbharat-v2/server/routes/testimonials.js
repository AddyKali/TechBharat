const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { getAll, create, update, remove } = require('../controllers/testimonialsController');
const { protect } = require('../middleware/auth');

const optionalAdmin = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (token) {
    try { req.admin = jwt.verify(token, process.env.JWT_SECRET); } catch {}
  }
  next();
};

// Public: get active testimonials
router.get('/', optionalAdmin, getAll);

// Public: submit a review (stored with is_active=false, pending admin approval)
router.post('/public', async (req, res) => {
  try {
    const supabase = require('../config/supabase');
    const { name, content, rating } = req.body;
    if (!name || !content) {
      return res.status(400).json({ error: 'Name and content are required' });
    }
    const { data, error } = await supabase
      .from('testimonials')
      .insert({
        name: name.trim(),
        content: content.trim(),
        rating: Math.min(5, Math.max(1, Number(rating) || 5)),
        role: '',
        company: '',
        avatar: null, // auto-generated on frontend from name
        is_active: false, // requires admin approval before showing
        order: 999,
      })
      .select()
      .single();
    if (error) throw error;
    res.status(201).json({ success: true, message: "Review submitted! It will appear after approval.", data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Protected: admin CRUD
router.post('/', protect, create);
router.put('/:id', protect, update);
router.delete('/:id', protect, remove);

module.exports = router;