import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, X, Check, Upload, Video, Loader, AlertCircle, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import useSiteStore from '../../store/siteStore';
import { resolveMediaUrl } from '../../utils/mediaUrl';

const EMPTY = {
  title: '', description: '', duration: '', level: 'Beginner',
  price: '', original_price: '', image: '', video_url: '', badge: '', tags: '', is_active: true,
};

// Field must be defined OUTSIDE Modal — otherwise React remounts on every render and inputs lose focus
function Field({ label, field, type = 'text', placeholder = '', form, setForm }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">{label}</label>
      <input
        type={type}
        value={form[field] ?? ''}
        onChange={e => setForm(prev => ({ ...prev, [field]: e.target.value }))}
        placeholder={placeholder}
        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 transition-all"
      />
    </div>
  );
}

function Modal({ course, onClose, onSave }) {
  const [form, setForm] = useState(
    course
      ? {
          ...course,
          tags: Array.isArray(course.tags) ? course.tags.join(', ') : '',
          original_price: course.original_price ?? '',
          video_url: course.video_url ?? '',
        }
      : EMPTY
  );
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const fileRef = useRef(null);
  const { uploadCourseVideo } = useSiteStore();

  const handleVideoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input value so same file can be re-selected if needed
    e.target.value = '';

    if (!course?.id) {
      toast.error('Save the course first, then upload a video.');
      return;
    }

    const maxSize = 500 * 1024 * 1024; // 500 MB
    if (file.size > maxSize) {
      toast.error('File too large. Maximum size is 500 MB.');
      return;
    }

    if (!file.type.startsWith('video/')) {
      toast.error('Please select a valid video file.');
      return;
    }

    setUploading(true);
    setProgress(0);
    setUploadError('');

    try {
      const url = await uploadCourseVideo(course.id, file, (pct) => setProgress(pct));
      setForm(prev => ({ ...prev, video_url: url }));
      toast.success('Video uploaded successfully!');
    } catch (err) {
      const msg = err?.response?.data?.error || 'Upload failed. Please try again.';
      setUploadError(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = () => {
    if (!form.title.trim()) return toast.error('Course title is required');
    if (!form.description.trim()) return toast.error('Course description is required');
    if (!form.price) return toast.error('Price is required');
    onSave({
      ...form,
      price: Number(form.price),
      original_price: form.original_price ? Number(form.original_price) : null,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    });
  };

  const fieldProps = { form, setForm };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <h2 className="font-display font-bold text-gray-900 text-lg">
            {course ? 'Edit Course' : 'New Course'}
          </h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Field label="Course Title *" field="title" placeholder="Full Stack Development" {...fieldProps} />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Description *</label>
            <textarea
              value={form.description}
              onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
              placeholder="What students will learn in this course..."
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 transition-all resize-none"
            />
          </div>

          <Field label="Duration" field="duration" placeholder="6 Months" {...fieldProps} />

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Level</label>
            <select
              value={form.level}
              onChange={e => setForm(prev => ({ ...prev, level: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 transition-all bg-white"
            >
              {['Beginner', 'Intermediate', 'Advanced', 'Beginner to Advanced'].map(l => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </div>

          <Field label="Price (₹) *" field="price" type="number" placeholder="29999" {...fieldProps} />
          <Field label="Original Price (₹)" field="original_price" type="number" placeholder="49999 (optional)" {...fieldProps} />

          <div className="sm:col-span-2">
            <Field label="Thumbnail Image URL" field="image" placeholder="https://images.unsplash.com/..." {...fieldProps} />
          </div>

          <Field label="Badge Label" field="badge" placeholder="Most Popular" {...fieldProps} />
          <Field label="Tags (comma-separated)" field="tags" placeholder="React, Node.js, PostgreSQL" {...fieldProps} />

          {/* ── Video Upload Section ── */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">
              Course Preview Video
            </label>

            {form.video_url ? (
              /* Video exists — show preview + controls */
              <div className="border border-gray-200 rounded-2xl overflow-hidden bg-gray-50">
                <video
                  key={form.video_url}
                  src={resolveMediaUrl(form.video_url)}
                  controls
                  className="w-full max-h-52 bg-black"
                  onError={() => toast.error('Could not load video preview')}
                />
                <div className="p-3 flex items-center gap-2 border-t border-gray-100">
                  <input
                    type="text"
                    value={form.video_url}
                    onChange={e => setForm(prev => ({ ...prev, video_url: e.target.value }))}
                    placeholder="Video URL"
                    className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-brand-400 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setForm(prev => ({ ...prev, video_url: '' }));
                      setUploadError('');
                    }}
                    className="flex-shrink-0 px-3 py-2 rounded-xl text-xs font-medium text-red-500 hover:bg-red-50 border border-red-100 transition-colors"
                  >
                    Remove
                  </button>
                  {/* Re-upload button */}
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={!course?.id || uploading}
                    className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-brand-600 hover:bg-brand-50 border border-brand-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Replace
                  </button>
                </div>
              </div>
            ) : (
              /* No video — upload area */
              <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6 bg-gray-50 text-center">
                <Video className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <p className="text-sm font-medium text-gray-600 mb-1">Add a course preview video</p>
                <p className="text-xs text-gray-400 mb-4">
                  Upload from your device (MP4, WebM, MOV — max 500 MB)
                  <br />or paste a video URL below
                </p>

                <div className="flex flex-col sm:flex-row gap-2 justify-center max-w-sm mx-auto">
                  <button
                    type="button"
                    onClick={() => {
                      if (!course?.id) {
                        toast.error('Save the course first, then upload a video.');
                        return;
                      }
                      fileRef.current?.click();
                    }}
                    disabled={uploading}
                    className="flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                  >
                    {uploading
                      ? <><Loader className="w-4 h-4 animate-spin" /> Uploading…</>
                      : <><Upload className="w-4 h-4" /> Upload from Device</>
                    }
                  </button>

                  <input
                    type="text"
                    value={form.video_url}
                    onChange={e => setForm(prev => ({ ...prev, video_url: e.target.value }))}
                    placeholder="Or paste URL here"
                    className="border border-gray-200 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:border-brand-400 transition-all text-center"
                  />
                </div>

                {!course?.id && (
                  <p className="text-xs text-amber-600 mt-3 flex items-center justify-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Save the course first to enable local file upload
                  </p>
                )}
              </div>
            )}

            {/* Hidden file input — always rendered so ref works */}
            <input
              ref={fileRef}
              type="file"
              accept="video/mp4,video/webm,video/mov,video/quicktime,video/*"
              className="hidden"
              onChange={handleVideoUpload}
            />

            {/* Upload progress bar */}
            {uploading && (
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                  <span>Uploading video…</span>
                  <span className="font-medium">{progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-brand-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Upload error */}
            {uploadError && (
              <div className="mt-2 flex items-center gap-2 text-xs text-red-600 bg-red-50 px-3 py-2 rounded-xl">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {uploadError}
              </div>
            )}
          </div>

          {/* Active toggle */}
          <div className="sm:col-span-2 flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setForm(prev => ({ ...prev, is_active: !prev.is_active }))}
              className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${form.is_active ? 'bg-brand-600' : 'bg-gray-200'}`}
            >
              <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-200 ${form.is_active ? 'left-[22px]' : 'left-0.5'}`} />
            </button>
            <span className="text-sm text-gray-600">Active — visible on the website</span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 py-5 border-t border-gray-100">
          <button
            onClick={onClose}
            className="flex-1 border border-gray-200 text-gray-700 font-semibold py-2.5 rounded-full hover:bg-gray-50 transition-colors text-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={uploading}
            className="flex-1 btn-primary justify-center py-2.5 text-sm disabled:opacity-60"
          >
            <Check className="w-4 h-4" /> Save Course
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ── Course list page ───────────────────────────────────────────
export default function AdminCourses() {
  const { courses, fetchCourses, createCourse, updateCourse, deleteCourse } = useSiteStore();
  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => { fetchCourses(); }, []);

  const handleSave = async (data) => {
    try {
      if (editing) {
        await updateCourse(editing.id, data);
        toast.success('Course updated');
      } else {
        await createCourse(data);
        toast.success('Course created');
      }
      setShowModal(false);
      setEditing(null);
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Save failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this course? This cannot be undone.')) return;
    try {
      await deleteCourse(id);
      toast.success('Course deleted');
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900">Courses</h1>
          <p className="text-gray-500 text-sm mt-1">{courses.length} course{courses.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => { setEditing(null); setShowModal(true); }} className="btn-primary text-sm">
          <Plus className="w-4 h-4" /> Add Course
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {courses.map((course, i) => (
          <motion.div
            key={course.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white rounded-2xl border border-gray-100 hover:shadow-md transition-all"
          >
            <div className="flex gap-4 p-5">
              {/* Thumbnail */}
              <div className="relative w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100">
                {course.image
                  ? <img src={course.image} alt={course.title} className="w-full h-full object-cover" />
                  : <div className="w-full h-full bg-gradient-to-br from-brand-100 to-brand-200 flex items-center justify-center">
                      <Video className="w-8 h-8 text-brand-400" />
                    </div>
                }
                {course.video_url && (
                  <div className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-black/70 flex items-center justify-center">
                    <Video className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-gray-900 text-base truncate">{course.title}</h3>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      {course.badge && (
                        <span className="tag bg-brand-100 text-brand-700 text-[10px]">{course.badge}</span>
                      )}
                      <span className={`w-2 h-2 rounded-full ${course.is_active ? 'bg-emerald-500' : 'bg-gray-300'}`} />
                      <span className="text-xs text-gray-400">{course.is_active ? 'Active' : 'Hidden'}</span>
                    </div>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <button
                      onClick={() => { setEditing(course); setShowModal(true); }}
                      className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all"
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(course.id)}
                      className="p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-gray-400 mt-2 line-clamp-2">{course.description}</p>
                <div className="flex items-center gap-3 mt-2 text-xs text-gray-400 flex-wrap">
                  <span>{course.duration}</span>
                  <span>·</span>
                  <span>{course.level}</span>
                  <span>·</span>
                  <span className="font-semibold text-gray-700">₹{Number(course.price)?.toLocaleString('en-IN')}</span>
                  {course.video_url && (
                    <span className="flex items-center gap-1 text-brand-600 font-medium">
                      <Video className="w-3 h-3" /> Has Video
                    </span>
                  )}
                </div>
                <Link
                  to={`/admin/course-content/${course.id}`}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5" /> Manage Content
                </Link>
              </div>
            </div>
          </motion.div>
        ))}

        {courses.length === 0 && (
          <div className="col-span-2 bg-white rounded-2xl border border-dashed border-gray-200 p-16 text-center">
            <Video className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400">No courses yet. Add your first one!</p>
          </div>
        )}
      </div>

      {showModal && (
        <Modal
          course={editing}
          onClose={() => { setShowModal(false); setEditing(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}