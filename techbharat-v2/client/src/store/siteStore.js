import { create } from 'zustand';
import api from '../utils/api';

const useSiteStore = create((set) => ({
  sections: [], courses: [], testimonials: [], stats: [], leads: [], enrollments: [],

  fetchSections: async () => { try { const { data } = await api.get('/sections'); set({ sections: data.data }); } catch (e) { console.error(e); } },
  fetchCourses: async () => { try { const { data } = await api.get('/courses'); set({ courses: data.data }); } catch (e) { console.error(e); } },
  fetchTestimonials: async () => { try { const { data } = await api.get('/testimonials'); set({ testimonials: data.data }); } catch (e) { console.error(e); } },
  fetchStats: async () => { try { const { data } = await api.get('/stats'); set({ stats: data.data }); } catch (e) { console.error(e); } },
  fetchLeads: async () => { try { const { data } = await api.get('/leads'); set({ leads: data.data }); } catch (e) { console.error(e); } },
  fetchEnrollments: async () => { try { const { data } = await api.get('/enrollments'); set({ enrollments: data.data }); } catch (e) { console.error(e); } },

  // Section CRUD
  updateSection: async (id, payload) => {
    const { data } = await api.put(`/sections/${id}`, payload);
    set(s => ({ sections: s.sections.map(x => x.id === id ? data.data : x) }));
    return data.data;
  },
  createSection: async (payload) => {
    const { data } = await api.post('/sections', payload);
    set(s => ({ sections: [...s.sections, data.data].sort((a, b) => a.order - b.order) }));
    return data.data;
  },
  deleteSection: async (id) => {
    await api.delete(`/sections/${id}`);
    set(s => ({ sections: s.sections.filter(x => x.id !== id) }));
  },
  reorderSections: async (sections) => {
    set({ sections });
    await api.put('/sections/reorder', { sections: sections.map((s, i) => ({ id: s.id, order: i + 1 })) });
  },

  // Course CRUD
  createCourse: async (payload) => { const { data } = await api.post('/courses', payload); set(s => ({ courses: [...s.courses, data.data] })); return data.data; },
  updateCourse: async (id, payload) => { const { data } = await api.put(`/courses/${id}`, payload); set(s => ({ courses: s.courses.map(x => x.id === id ? data.data : x) })); return data.data; },
  deleteCourse: async (id) => { await api.delete(`/courses/${id}`); set(s => ({ courses: s.courses.filter(x => x.id !== id) })); },
  uploadCourseVideo: async (id, file, onProgress) => {
    const formData = new FormData();
    formData.append('video', file);
    const { data } = await api.post(`/courses/${id}/upload-video`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: e => onProgress && onProgress(Math.round((e.loaded / e.total) * 100)),
    });
    set(s => ({ courses: s.courses.map(x => x.id === id ? { ...x, video_url: data.video_url } : x) }));
    return data.video_url;
  },

  // Testimonial CRUD
  createTestimonial: async (p) => { const { data } = await api.post('/testimonials', p); set(s => ({ testimonials: [...s.testimonials, data.data] })); return data.data; },
  updateTestimonial: async (id, p) => { const { data } = await api.put(`/testimonials/${id}`, p); set(s => ({ testimonials: s.testimonials.map(x => x.id === id ? data.data : x) })); },
  deleteTestimonial: async (id) => { await api.delete(`/testimonials/${id}`); set(s => ({ testimonials: s.testimonials.filter(x => x.id !== id) })); },

  // Stat CRUD
  createStat: async (p) => { const { data } = await api.post('/stats', p); set(s => ({ stats: [...s.stats, data.data] })); },
  updateStat: async (id, p) => { const { data } = await api.put(`/stats/${id}`, p); set(s => ({ stats: s.stats.map(x => x.id === id ? data.data : x) })); },
  deleteStat: async (id) => { await api.delete(`/stats/${id}`); set(s => ({ stats: s.stats.filter(x => x.id !== id) })); },
}));

export default useSiteStore;
