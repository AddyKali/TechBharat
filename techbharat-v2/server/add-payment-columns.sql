-- Run this SQL in your Supabase SQL Editor to add payment columns to the enrollments table.
-- These columns store Razorpay payment details.

ALTER TABLE enrollments
  ADD COLUMN IF NOT EXISTS payment_id TEXT,
  ADD COLUMN IF NOT EXISTS order_id TEXT;
