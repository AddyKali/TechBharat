import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Mail, Phone, Calendar, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import useSiteStore from '../../store/siteStore';
import api from '../../utils/api';

const STATUS_OPTIONS = ['new','contacted','enrolled','closed'];
const STATUS_COLORS = { new:'bg-emerald-100 text-emerald-700 border-emerald-200', contacted:'bg-blue-100 text-blue-700 border-blue-200', enrolled:'bg-brand-100 text-brand-700 border-brand-200', closed:'bg-gray-100 text-gray-500 border-gray-200' };

export default function AdminLeads() {
  const { leads, fetchLeads } = useSiteStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  useEffect(()=>{fetchLeads();},[]);

  const handleStatus=async(id,status)=>{
    try{await api.put(`/leads/${id}/status`,{status});await fetchLeads();toast.success('Updated');}
    catch{toast.error('Failed');}
  };

  const filtered=leads.filter(l=>{
    const q=search.toLowerCase();
    return(!search||l.name?.toLowerCase().includes(q)||l.email?.toLowerCase().includes(q)||l.course?.toLowerCase().includes(q))&&(!statusFilter||l.status===statusFilter);
  });
  const counts=STATUS_OPTIONS.reduce((a,s)=>({...a,[s]:leads.filter(l=>l.status===s).length}),{});

  return (
    <div className="p-8">
      <div className="mb-8"><h1 className="text-2xl font-display font-bold text-gray-900">Leads</h1><p className="text-gray-500 text-sm mt-1">{leads.length} total leads</p></div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {STATUS_OPTIONS.map(s=>(
          <button key={s} onClick={()=>setStatusFilter(statusFilter===s?'':s)}
            className={`bg-white rounded-2xl border p-4 text-center transition-all hover:shadow-sm capitalize ${statusFilter===s?'border-brand-400 bg-brand-50':'border-gray-100'}`}>
            <div className="text-2xl font-display font-bold text-gray-900">{counts[s]||0}</div>
            <div className="text-sm text-gray-500 mt-1">{s}</div>
          </button>
        ))}
      </div>
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"/>
          <input type="text" placeholder="Search leads..." value={search} onChange={e=>setSearch(e.target.value)}
            className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-brand-400 transition-all"/>
        </div>
        <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-400 transition-all capitalize">
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map(s=><option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="border-b border-gray-100 bg-gray-50">{['Name','Contact','Course','Status','Date','Action'].map(h=>(
              <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
            ))}</tr></thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((lead,i)=>(
                <motion.tr key={lead.id} initial={{opacity:0}} animate={{opacity:1}} transition={{delay:i*0.03}} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3.5 text-sm font-semibold text-gray-900">{lead.name}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1"><Mail className="w-3 h-3"/>{lead.email}</div>
                    {lead.phone&&<div className="flex items-center gap-1.5 text-xs text-gray-400"><Phone className="w-3 h-3"/>{lead.phone}</div>}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-500 capitalize">{lead.course||'—'}</td>
                  <td className="px-5 py-3.5">
                    <select value={lead.status} onChange={e=>handleStatus(lead.id,e.target.value)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-full border bg-transparent cursor-pointer focus:outline-none capitalize ${STATUS_COLORS[lead.status]||STATUS_COLORS.closed}`}>
                      {STATUS_OPTIONS.map(s=><option key={s} value={s} className="bg-white text-gray-900 capitalize">{s}</option>)}
                    </select>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-gray-400 whitespace-nowrap">
                    <div className="flex items-center gap-1.5"><Calendar className="w-3 h-3"/>
                      {lead.created_at?new Date(lead.created_at).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'2-digit'}):'—'}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    {lead.status !== 'enrolled' ? (
                      <button
                        onClick={() => {
                          handleStatus(lead.id, 'enrolled');
                          toast.success('Course access granted & welcome email sent!', { id: `grant-${lead.id}` });
                        }}
                        className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-brand-500 text-brand-600 hover:bg-brand-500 hover:text-white transition-colors whitespace-nowrap"
                      >
                        Grant Access
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1 whitespace-nowrap">
                          <CheckCircle className="w-3 h-3" /> Granted
                        </span>
                        <button
                          onClick={() => handleStatus(lead.id, 'closed')}
                          className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-red-300 text-red-500 hover:bg-red-500 hover:text-white hover:border-red-500 transition-colors whitespace-nowrap"
                        >
                          Revoke
                        </button>
                      </div>
                    )}
                  </td>
                </motion.tr>
              ))}
              {filtered.length===0&&<tr><td colSpan={6} className="px-5 py-14 text-center text-gray-400 text-sm">{search||statusFilter?'No leads match your filters.':'No leads yet.'}</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
