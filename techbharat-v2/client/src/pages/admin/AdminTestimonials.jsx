import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, X, Check, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import useSiteStore from '../../store/siteStore';

function Modal({ item, onClose, onSave }) {
  const [form, setForm] = useState(item || { name:'', role:'', company:'', avatar:'', content:'', rating:5, is_active:true });
  const F = ({ label, field, placeholder='' }) => (
    <div>
      <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">{label}</label>
      <input value={form[field]??''} onChange={e=>setForm({...form,[field]:e.target.value})} placeholder={placeholder}
        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-400 transition-all"/>
    </div>
  );
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <motion.div initial={{ opacity:0, scale:0.96 }} animate={{ opacity:1, scale:1 }} className="w-full max-w-lg bg-white rounded-3xl shadow-2xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <h2 className="font-display font-bold text-gray-900">{item?'Edit Testimonial':'Add Testimonial'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100"><X className="w-5 h-5 text-gray-400"/></button>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <F label="Name" field="name" placeholder="Arjun Sharma"/>
            <F label="Role" field="role" placeholder="Software Engineer"/>
            <F label="Company" field="company" placeholder="Google India"/>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Rating</label>
              <div className="flex gap-1 mt-2">{[1,2,3,4,5].map(r=>(
                <button key={r} type="button" onClick={()=>setForm({...form,rating:r})} className="transition-transform hover:scale-110">
                  <Star className={`w-6 h-6 ${r<=form.rating?'fill-amber-400 text-amber-400':'text-gray-200'}`}/>
                </button>
              ))}</div>
            </div>
          </div>
          <F label="Avatar URL" field="avatar" placeholder="https://..."/>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Content</label>
            <textarea value={form.content} onChange={e=>setForm({...form,content:e.target.value})} rows={4} placeholder="What the student said..."
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-400 transition-all resize-none"/>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={()=>setForm({...form,is_active:!form.is_active})}
              className={`relative w-11 h-6 rounded-full transition-colors ${form.is_active?'bg-brand-600':'bg-gray-200'}`}>
              <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-200 ${form.is_active?'left-[22px]':'left-0.5'}`}/>
            </button>
            <span className="text-sm text-gray-600">Active</span>
          </div>
        </div>
        <div className="flex gap-3 px-6 py-5 border-t border-gray-100">
          <button onClick={onClose} className="flex-1 border border-gray-200 text-gray-700 font-semibold py-2.5 rounded-full hover:bg-gray-50 transition-colors text-sm">Cancel</button>
          <button onClick={()=>onSave(form)} className="flex-1 btn-primary justify-center py-2.5 text-sm"><Check className="w-4 h-4"/> Save</button>
        </div>
      </motion.div>
    </div>
  );
}

export default function AdminTestimonials() {
  const { testimonials, fetchTestimonials, createTestimonial, updateTestimonial, deleteTestimonial } = useSiteStore();
  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);
  useEffect(()=>{ fetchTestimonials(); },[]);

  const handleSave = async (data) => {
    if (editing) { await updateTestimonial(editing.id, data); toast.success('Updated'); }
    else { await createTestimonial(data); toast.success('Added'); }
    setShowModal(false); setEditing(null);
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="text-2xl font-display font-bold text-gray-900">Testimonials</h1><p className="text-gray-500 text-sm mt-1">{testimonials.length} testimonials</p></div>
        <button onClick={()=>{setEditing(null);setShowModal(true);}} className="btn-primary text-sm"><Plus className="w-4 h-4"/> Add</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {testimonials.map((t,i)=>(
          <motion.div key={t.id} initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}}
            className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-sm transition-all">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-3">
                <img src={t.avatar||`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(t.name)}`} alt={t.name} className="w-10 h-10 rounded-full border-2 border-gray-100"/>
                <div>
                  <div className="font-semibold text-gray-900 text-sm">{t.name}</div>
                  <div className="text-xs text-gray-500">{t.role} · {t.company}</div>
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={()=>{setEditing(t);setShowModal(true);}} className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all"><Pencil className="w-3.5 h-3.5"/></button>
                <button onClick={async()=>{if(!confirm('Delete?'))return;await deleteTestimonial(t.id);toast.success('Deleted');}} className="p-1.5 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"><Trash2 className="w-3.5 h-3.5"/></button>
              </div>
            </div>
            <p className="text-sm text-gray-600 italic mb-3 line-clamp-3">"{t.content}"</p>
            <div className="flex items-center justify-between">
              <div className="flex gap-0.5">{[...Array(t.rating||5)].map((_,i)=><Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400"/>)}</div>
              <span className={`tag text-xs ${t.is_active?'bg-emerald-100 text-emerald-700':'bg-gray-100 text-gray-500'}`}>{t.is_active?'Active':'Hidden'}</span>
            </div>
          </motion.div>
        ))}
        {testimonials.length===0 && <div className="col-span-2 bg-white rounded-2xl border border-gray-100 p-16 text-center text-gray-400">No testimonials yet.</div>}
      </div>
      {showModal && <Modal item={editing} onClose={()=>{setShowModal(false);setEditing(null);}} onSave={handleSave}/>}
    </div>
  );
}
