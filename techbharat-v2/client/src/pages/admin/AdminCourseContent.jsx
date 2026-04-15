import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Upload, Play, FileText, Save, GripVertical, ChevronLeft, Video, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import useSiteStore from '../../store/siteStore';
import api from '../../utils/api';

export default function AdminCourseContent() {
  const { id } = useParams();
  const { courses, fetchCourses } = useSiteStore();
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingLesson, setEditingLesson] = useState(null);     // lesson being edited
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [uploading, setUploading] = useState(null);             // lessonId being uploaded
  const fileRef = useRef();

  const course = courses.find(c => c.id === id);

  useEffect(() => { fetchCourses(); }, []);

  const fetchLessons = async () => {
    try {
      const { data } = await api.get(`/course-content/${id}`);
      setLessons(data.data || []);
    } catch { setLessons([]); }
    setLoading(false);
  };

  useEffect(() => { fetchLessons(); }, [id]);

  const handleAddLesson = async () => {
    if (!newTitle.trim()) return toast.error('Enter a lesson title');
    try {
      await api.post(`/course-content/${id}/lessons`, { title: newTitle, notes: newNotes });
      toast.success('Lesson added!');
      setNewTitle('');
      setNewNotes('');
      setShowAddForm(false);
      fetchLessons();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed');
    }
  };

  const handleUpdateLesson = async (lessonId, data) => {
    try {
      await api.put(`/course-content/${id}/lessons/${lessonId}`, data);
      toast.success('Lesson updated!');
      setEditingLesson(null);
      fetchLessons();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed');
    }
  };

  const handleDeleteLesson = async (lessonId) => {
    if (!window.confirm('Delete this lesson? This cannot be undone.')) return;
    try {
      await api.delete(`/course-content/${id}/lessons/${lessonId}`);
      toast.success('Lesson deleted');
      fetchLessons();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed');
    }
  };

  const handleVideoUpload = async (lessonId, file) => {
    setUploading(lessonId);
    const formData = new FormData();
    formData.append('video', file);
    try {
      await api.post(`/course-content/${id}/lessons/${lessonId}/upload-video`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 300000, // 5 min for large videos
      });
      toast.success('Video uploaded!');
      fetchLessons();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Upload failed');
    }
    setUploading(null);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <Link to="/admin/courses" className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 transition mb-3">
          <ChevronLeft className="w-4 h-4" /> Back to Courses
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-slate-900">
              Course Content
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {course?.title || 'Loading...'} — {lessons.length} lesson{lessons.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button
            onClick={() => { setShowAddForm(true); setNewTitle(''); setNewNotes(''); }}
            className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 text-white text-sm font-semibold rounded-xl hover:bg-brand-700 transition shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Lesson
          </button>
        </div>
      </div>

      {/* Add lesson form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 overflow-hidden"
          >
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-brand-600" /> New Lesson
                </h3>
                <button onClick={() => setShowAddForm(false)} className="p-1 rounded-lg hover:bg-slate-100">
                  <X className="w-4 h-4 text-slate-400" />
                </button>
              </div>
              <input
                type="text"
                placeholder="Lesson title (e.g. Introduction to React)"
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 mb-3"
              />
              <textarea
                placeholder="Lesson notes (optional — supports plain text)"
                value={newNotes}
                onChange={e => setNewNotes(e.target.value)}
                rows={4}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none mb-3"
              />
              <div className="flex gap-2 justify-end">
                <button onClick={() => setShowAddForm(false)} className="px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100 rounded-xl transition">
                  Cancel
                </button>
                <button onClick={handleAddLesson} className="px-5 py-2 bg-brand-600 text-white text-sm font-semibold rounded-xl hover:bg-brand-700 transition">
                  Add Lesson
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lessons list */}
      {loading ? (
        <div className="text-center py-16 text-slate-400">Loading lessons...</div>
      ) : lessons.length === 0 && !showAddForm ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
          <Video className="w-16 h-16 mx-auto mb-4 text-slate-300" />
          <h3 className="text-lg font-semibold text-slate-700 mb-1">No lessons yet</h3>
          <p className="text-sm text-slate-400 mb-6">Start building your course by adding the first lesson</p>
          <button
            onClick={() => setShowAddForm(true)}
            className="px-5 py-2.5 bg-brand-600 text-white text-sm font-semibold rounded-xl hover:bg-brand-700 transition"
          >
            <Plus className="w-4 h-4 inline mr-1" /> Add First Lesson
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {lessons.map((lesson, i) => (
            <motion.div
              key={lesson.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-4 p-4">
                {/* Order number */}
                <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {i + 1}
                </div>

                {/* Title & info */}
                <div className="flex-1 min-w-0">
                  {editingLesson === lesson.id ? (
                    <EditLessonForm
                      lesson={lesson}
                      onSave={(data) => handleUpdateLesson(lesson.id, data)}
                      onCancel={() => setEditingLesson(null)}
                    />
                  ) : (
                    <>
                      <h4 className="text-sm font-semibold text-slate-900 truncate">{lesson.title}</h4>
                      <div className="flex items-center gap-3 mt-1">
                        {lesson.video_url ? (
                          <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                            <Play className="w-3 h-3" /> Video uploaded
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-[10px] font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                            <Video className="w-3 h-3" /> No video
                          </span>
                        )}
                        {lesson.notes && (
                          <span className="flex items-center gap-1 text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                            <FileText className="w-3 h-3" /> Has notes
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* Actions */}
                {editingLesson !== lesson.id && (
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {/* Upload video button */}
                    <label className="cursor-pointer px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-brand-100 hover:text-brand-700 transition flex items-center gap-1">
                      {uploading === lesson.id ? (
                        <><Loader2 className="w-3 h-3 animate-spin" /> Uploading...</>
                      ) : (
                        <><Upload className="w-3 h-3" /> {lesson.video_url ? 'Replace' : 'Upload'} Video</>
                      )}
                      <input
                        type="file"
                        accept="video/*"
                        className="hidden"
                        onChange={(e) => { if (e.target.files[0]) handleVideoUpload(lesson.id, e.target.files[0]); }}
                        disabled={uploading === lesson.id}
                      />
                    </label>

                    {/* Edit */}
                    <button
                      onClick={() => setEditingLesson(lesson.id)}
                      className="p-2 rounded-lg text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition"
                      title="Edit"
                    >
                      <FileText className="w-4 h-4" />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => handleDeleteLesson(lesson.id)}
                      className="p-2 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Inline edit form ── */
function EditLessonForm({ lesson, onSave, onCancel }) {
  const [title, setTitle] = useState(lesson.title);
  const [notes, setNotes] = useState(lesson.notes || '');

  return (
    <div className="space-y-2">
      <input
        type="text"
        value={title}
        onChange={e => setTitle(e.target.value)}
        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        placeholder="Lesson title"
      />
      <textarea
        value={notes}
        onChange={e => setNotes(e.target.value)}
        rows={4}
        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
        placeholder="Lesson notes..."
      />
      <div className="flex gap-2">
        <button onClick={() => onSave({ title, notes })} className="px-4 py-1.5 bg-brand-600 text-white text-xs font-semibold rounded-lg hover:bg-brand-700 transition flex items-center gap-1">
          <Save className="w-3 h-3" /> Save
        </button>
        <button onClick={onCancel} className="px-4 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-lg transition">
          Cancel
        </button>
      </div>
    </div>
  );
}
