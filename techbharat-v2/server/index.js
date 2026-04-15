require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded videos statically
const path = require('path');
const fs = require('fs');
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

// Verify Supabase connection on boot
const supabase = require('./config/supabase');
supabase.from('sections').select('count', { count: 'exact', head: true })
  .then(({ error }) => {
    if (error) console.error('❌ Supabase error:', error.message);
    else console.log('✅ Supabase connected');
  });

app.use('/api/auth',        require('./routes/auth'));
app.use('/api/sections',    require('./routes/sections'));
app.use('/api/courses',     require('./routes/courses'));
app.use('/api/testimonials',require('./routes/testimonials'));
app.use('/api/stats',       require('./routes/stats'));
app.use('/api/leads',       require('./routes/leads'));
app.use('/api/enrollments', require('./routes/enrollments'));
app.use('/api/users',       require('./routes/userRoutes'));
app.use('/api/course-content', require('./routes/courseContent'));
app.use('/api/payments',       require('./routes/payments'));

app.get('/api/health', (req, res) => res.json({ status: 'OK', db: 'Supabase', timestamp: new Date() }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 TechBharat Server on port ${PORT}`));
