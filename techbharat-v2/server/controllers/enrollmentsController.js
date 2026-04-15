const supabase = require('../config/supabase');

exports.create = async (req, res) => {
  try {
    const { course_id, name, email, phone, message } = req.body;
    if (!course_id || !name || !phone)
      return res.status(400).json({ error: 'course_id, name and phone are required' });

    const { data: courseData } = await supabase
      .from('courses')
      .select('title')
      .eq('id', course_id)
      .single();

    const courseTitle = courseData ? courseData.title : 'Unknown Course';

    const { data, error } = await supabase
      .from('enrollments')
      .insert({ course_id, name, email, phone, message })
      .select()
      .single();

    if (error) throw error;

    // Also add to leads section as requested
    await supabase
      .from('leads')
      .insert({
        name,
        email,
        phone,
        course: courseTitle,
        message,
        source: 'enrollment',
        status: 'new'
      });

    res.status(201).json({ success: true, message: "Enrollment submitted! We'll confirm shortly.", data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAll = async (req, res) => {
  try {
    const { status } = req.query;
    let query = supabase
      .from('enrollments')
      .select('*, courses(title)')
      .order('created_at', { ascending: false });
    if (status) query = query.eq('status', status);
    const { data, error } = await query;
    if (error) throw error;
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('enrollments')
      .update({ status: req.body.status })
      .eq('id', req.params.id)
      .select()
      .single();
    if (error) throw error;
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
