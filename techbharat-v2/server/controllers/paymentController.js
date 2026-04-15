const Razorpay = require('razorpay');
const crypto = require('crypto');
const supabase = require('../config/supabase');

// Initialize Razorpay instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

/**
 * POST /api/payments/create-order
 * Creates a Razorpay order for a course enrollment
 */
exports.createOrder = async (req, res) => {
  try {
    const { course_id, name, phone } = req.body;

    if (!course_id || !name || !phone) {
      return res.status(400).json({ error: 'course_id, name, and phone are required' });
    }

    // Fetch course details
    const { data: course, error: courseError } = await supabase
      .from('courses')
      .select('id, title, price')
      .eq('id', course_id)
      .single();

    if (courseError || !course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const amountInPaise = Math.round(Number(course.price) * 100); // Razorpay expects amount in paise

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `enroll_${course_id}_${Date.now()}`,
      notes: {
        course_id,
        course_title: course.title,
        student_name: name,
        student_phone: phone,
      },
    });

    res.json({
      success: true,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
      },
      course: {
        id: course.id,
        title: course.title,
        price: course.price,
      },
      key_id: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error('Razorpay create order error:', err);
    res.status(500).json({ error: err.message || 'Failed to create payment order' });
  }
};

/**
 * POST /api/payments/verify
 * Verifies Razorpay payment signature and creates enrollment
 */
exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      course_id,
      name,
      phone,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing payment verification parameters' });
    }

    // Verify signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ error: 'Payment verification failed - invalid signature' });
    }

    // Fetch course title for records
    const { data: courseData } = await supabase
      .from('courses')
      .select('title')
      .eq('id', course_id)
      .single();

    const courseTitle = courseData ? courseData.title : 'Unknown Course';

    // Create enrollment with payment info
    // Try with payment columns first; fall back if columns don't exist yet
    let enrollment;
    let enrollError;

    ({ data: enrollment, error: enrollError } = await supabase
      .from('enrollments')
      .insert({
        course_id,
        name,
        phone,
        status: 'confirmed',
        payment_id: razorpay_payment_id,
        order_id: razorpay_order_id,
      })
      .select()
      .single());

    // If columns don't exist, retry without them
    if (enrollError && (enrollError.message.includes('payment_id') || enrollError.message.includes('order_id'))) {
      console.warn('⚠️ payment_id/order_id columns missing. Inserting without them.');
      ({ data: enrollment, error: enrollError } = await supabase
        .from('enrollments')
        .insert({
          course_id,
          name,
          phone,
          status: 'confirmed',
        })
        .select()
        .single());
    }

    if (enrollError) throw enrollError;

    // Also add to leads
    await supabase
      .from('leads')
      .insert({
        name,
        phone,
        course: courseTitle,
        source: 'razorpay_payment',
        status: 'paid',
      });

    res.json({
      success: true,
      message: 'Payment verified and enrollment confirmed!',
      enrollment,
    });
  } catch (err) {
    console.error('Payment verification error:', err);
    res.status(500).json({ error: err.message || 'Payment verification failed' });
  }
};

/**
 * GET /api/payments/key
 * Returns the Razorpay key ID for client-side use
 */
exports.getKey = (req, res) => {
  res.json({ key_id: process.env.RAZORPAY_KEY_ID });
};
