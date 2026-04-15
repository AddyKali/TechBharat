import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Eye, EyeOff, Pencil, Trash2, Plus, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import useSiteStore from '../../store/siteStore';

const TYPES = ['hero','stats','features','courses','process','testimonials','cta','contact'];

function SortableRow({ section, onEdit, onDelete, onToggle }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: section.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };
  return (
    <div ref={setNodeRef} style={style} className={`bg-white rounded-2xl border flex items-center gap-4 px-5 py-4 ${isDragging ? 'shadow-xl border-brand-200' : 'border-gray-100 hover:shadow-sm'} transition-all`}>
      <button {...attributes} {...listeners} className="text-gray-300 hover:text-gray-500 cursor-grab active:cursor-grabbing flex-shrink-0"><GripVertical className="w-5 h-5" /></button>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="tag bg-brand-100 text-brand-700">{section.type}</span>
          <span className={`w-2 h-2 rounded-full ${section.is_visible ? 'bg-emerald-500' : 'bg-gray-300'}`} />
        </div>
        <div className="font-semibold text-gray-900 text-sm mt-1 truncate">{section.title}</div>
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <button onClick={() => onToggle(section)} title={section.is_visible ? 'Hide' : 'Show'}
          className={`p-2 rounded-xl transition-all ${section.is_visible ? 'text-emerald-500 hover:bg-emerald-50' : 'text-gray-400 hover:bg-gray-100'}`}>
          {section.is_visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
        </button>
        <button onClick={() => onEdit(section)} className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all"><Pencil className="w-4 h-4" /></button>
        <button onClick={() => onDelete(section.id)} className="p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"><Trash2 className="w-4 h-4" /></button>
      </div>
    </div>
  );
}

function Modal({ section, onClose, onSave }) {
  const [form, setForm] = useState({ title: section?.title || '', type: section?.type || 'hero', is_visible: section?.is_visible ?? true, config: section?.config ? JSON.stringify(section.config, null, 2) : '{}' });
  const [err, setErr] = useState('');
  const save = () => { try { const config = JSON.parse(form.config); setErr(''); onSave({ ...form, config }); } catch { setErr('Invalid JSON'); } };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-lg bg-white rounded-3xl shadow-2xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <h2 className="font-display font-bold text-gray-900">{section ? 'Edit Section' : 'Add Section'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100"><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Title</label>
            <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-400 transition-all" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Type</label>
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-400 transition-all">
              {TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setForm({ ...form, is_visible: !form.is_visible })}
              className={`relative w-11 h-6 rounded-full transition-colors ${form.is_visible ? 'bg-brand-600' : 'bg-gray-200'}`}>
              <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-200 ${form.is_visible ? 'left-[22px]' : 'left-0.5'}`} />
            </button>
            <span className="text-sm text-gray-600">Visible on website</span>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Config (JSON)</label>
            <textarea value={form.config} onChange={e => setForm({ ...form, config: e.target.value })} rows={8}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-mono focus:outline-none focus:border-brand-400 transition-all resize-none" />
            {err && <p className="text-red-500 text-xs mt-1">{err}</p>}
          </div>
        </div>
        <div className="flex gap-3 px-6 py-5 border-t border-gray-100">
          <button onClick={onClose} className="flex-1 border border-gray-200 text-gray-700 font-semibold py-2.5 rounded-full hover:bg-gray-50 transition-colors text-sm">Cancel</button>
          <button onClick={save} className="flex-1 btn-primary justify-center py-2.5 text-sm"><Check className="w-4 h-4" /> Save</button>
        </div>
      </motion.div>
    </div>
  );
}

export default function AdminSections() {
  const { sections, fetchSections, updateSection, createSection, deleteSection, reorderSections } = useSiteStore();
  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [local, setLocal] = useState([]);
  useEffect(() => { fetchSections(); }, []);
  useEffect(() => { setLocal(sections); }, [sections]);

  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const handleDragEnd = async ({ active, over }) => {
    if (!over || active.id === over.id) return;
    const o = local.findIndex(s => s.id === active.id);
    const n = local.findIndex(s => s.id === over.id);
    const reordered = arrayMove(local, o, n);
    setLocal(reordered); await reorderSections(reordered); toast.success('Reordered');
  };

  const handleSave = async (data) => {
    if (editing) { await updateSection(editing.id, data); toast.success('Updated'); }
    else { await createSection(data); toast.success('Created'); }
    setShowModal(false); setEditing(null);
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="text-2xl font-display font-bold text-gray-900">Sections</h1><p className="text-gray-500 text-sm mt-1">Drag to reorder · toggle visibility</p></div>
        <button onClick={() => { setEditing(null); setShowModal(true); }} className="btn-primary text-sm"><Plus className="w-4 h-4" /> Add Section</button>
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={local.map(s => s.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {local.map(s => (
              <SortableRow key={s.id} section={s}
                onEdit={s => { setEditing(s); setShowModal(true); }}
                onDelete={async id => { if (!confirm('Delete?')) return; await deleteSection(id); toast.success('Deleted'); }}
                onToggle={async s => { await updateSection(s.id, { is_visible: !s.is_visible }); toast.success(s.is_visible ? 'Hidden' : 'Shown'); }} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      {showModal && <Modal section={editing} onClose={() => { setShowModal(false); setEditing(null); }} onSave={handleSave} />}
    </div>
  );
}
