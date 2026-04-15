import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, X, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import useSiteStore from '../../store/siteStore';

const ICONS = ['users','book-open','briefcase','trending-up','star','award','globe','zap'];

function Modal({ stat, onClose, onSave }) {
  const [form, setForm] = useState(stat||{label:'',value:'',icon:'trending-up',is_active:true});
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <motion.div initial={{opacity:0,scale:0.96}} animate={{opacity:1,scale:1}} className="w-full max-w-sm bg-white rounded-3xl shadow-2xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <h2 className="font-display font-bold text-gray-900">{stat?'Edit Stat':'Add Stat'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100"><X className="w-5 h-5 text-gray-400"/></button>
        </div>
        <div className="p-6 space-y-4">
          {[{l:'Value',f:'value',p:'50,000+'},{l:'Label',f:'label',p:'Students Trained'}].map(({l,f,p})=>(
            <div key={f}>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">{l}</label>
              <input value={form[f]} onChange={e=>setForm({...form,[f]:e.target.value})} placeholder={p}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-400 transition-all"/>
            </div>
          ))}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Icon</label>
            <select value={form.icon} onChange={e=>setForm({...form,icon:e.target.value})} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-400 transition-all">
              {ICONS.map(i=><option key={i}>{i}</option>)}
            </select>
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

export default function AdminStats() {
  const { stats, fetchStats, createStat, updateStat, deleteStat } = useSiteStore();
  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);
  useEffect(()=>{fetchStats();},[]);
  const handleSave=async(data)=>{
    if(editing){await updateStat(editing.id,data);toast.success('Updated');}
    else{await createStat(data);toast.success('Created');}
    setShowModal(false);setEditing(null);
  };
  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="text-2xl font-display font-bold text-gray-900">Stats</h1><p className="text-gray-500 text-sm mt-1">Social proof numbers</p></div>
        <button onClick={()=>{setEditing(null);setShowModal(true);}} className="btn-primary text-sm"><Plus className="w-4 h-4"/> Add Stat</button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((s,i)=>(
          <motion.div key={s.id} initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}}
            className="bg-white rounded-2xl border border-gray-100 p-6 text-center group relative hover:shadow-sm transition-all">
            <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={()=>{setEditing(s);setShowModal(true);}} className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all"><Pencil className="w-3.5 h-3.5"/></button>
              <button onClick={async()=>{if(!confirm('Delete?'))return;await deleteStat(s.id);toast.success('Deleted');}} className="p-1.5 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"><Trash2 className="w-3.5 h-3.5"/></button>
            </div>
            <div className="text-3xl font-display font-bold text-brand-600 mb-1">{s.value}</div>
            <div className="text-sm text-gray-500">{s.label}</div>
            <div className="text-xs text-gray-300 mt-1 font-mono">{s.icon}</div>
          </motion.div>
        ))}
        {stats.length===0&&<div className="col-span-4 bg-white rounded-2xl border border-gray-100 p-16 text-center text-gray-400">No stats yet.</div>}
      </div>
      {showModal&&<Modal stat={editing} onClose={()=>{setShowModal(false);setEditing(null);}} onSave={handleSave}/>}
    </div>
  );
}
