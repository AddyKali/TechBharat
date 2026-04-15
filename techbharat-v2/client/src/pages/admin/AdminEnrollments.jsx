import { useEffect, useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Calendar, GraduationCap, RefreshCw, Download, CheckSquare, Square, Clock, Bell } from 'lucide-react';
import toast from 'react-hot-toast';
import useSiteStore from '../../store/siteStore';
import api from '../../utils/api';

const STATUS_OPTIONS = ['pending', 'confirmed', 'cancelled'];
const STATUS_COLORS = {
  pending:   'bg-amber-100 text-amber-700 border-amber-200',
  confirmed: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  cancelled: 'bg-red-100 text-red-600 border-red-200',
};

const POLL_INTERVAL = 15000; // 15 seconds

export default function AdminEnrollments() {
  const { enrollments, fetchEnrollments } = useSiteStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(new Set());
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const prevCountRef = useRef(0);
  const pollRef = useRef(null);

  // Initial fetch
  useEffect(() => {
    fetchEnrollments().then(() => {
      setLastUpdated(new Date());
    });
  }, []);

  // Track count for new enrollment detection
  useEffect(() => {
    if (prevCountRef.current > 0 && enrollments.length > prevCountRef.current) {
      const diff = enrollments.length - prevCountRef.current;
      toast.success(`🔔 ${diff} new enrollment${diff > 1 ? 's' : ''} received!`, {
        icon: '🎉',
        duration: 5000,
      });
    }
    prevCountRef.current = enrollments.length;
  }, [enrollments.length]);

  // Auto-polling every 15s
  useEffect(() => {
    pollRef.current = setInterval(async () => {
      await fetchEnrollments();
      setLastUpdated(new Date());
    }, POLL_INTERVAL);
    return () => clearInterval(pollRef.current);
  }, [fetchEnrollments]);

  // Manual refresh
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchEnrollments();
    setLastUpdated(new Date());
    setTimeout(() => setIsRefreshing(false), 600);
    toast.success('Data refreshed');
  }, [fetchEnrollments]);

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/enrollments/${id}/status`, { status });
      await fetchEnrollments();
      setLastUpdated(new Date());
      toast.success('Status updated');
    } catch { toast.error('Failed to update status'); }
  };

  // Bulk status change
  const handleBulkStatusChange = async (status) => {
    if (selected.size === 0) return;
    try {
      await Promise.all(
        [...selected].map(id => api.put(`/enrollments/${id}/status`, { status }))
      );
      await fetchEnrollments();
      setLastUpdated(new Date());
      setSelected(new Set());
      toast.success(`${selected.size} enrollment(s) updated to ${status}`);
    } catch {
      toast.error('Bulk update failed');
    }
  };

  // CSV Export
  const exportCSV = () => {
    const headers = ['Name', 'Email', 'Phone', 'Course', 'Status', 'Message', 'Date'];
    const rows = filtered.map(e => [
      e.name,
      e.email,
      e.phone || '',
      e.courses?.title || '',
      e.status,
      (e.message || '').replace(/,/g, ';'),
      e.created_at ? new Date(e.created_at).toLocaleDateString('en-IN') : '',
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `enrollments_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported');
  };

  // Selection helpers
  const toggleSelect = (id) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };
  const toggleSelectAll = () => {
    if (selected.size === filtered.length) setSelected(new Set());
    else setSelected(new Set(filtered.map(e => e.id)));
  };

  const filtered = enrollments.filter(e => {
    const q = search.toLowerCase();
    const matchSearch = !search || e.name?.toLowerCase().includes(q) || e.email?.toLowerCase().includes(q);
    const matchStatus = !statusFilter || e.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const counts = STATUS_OPTIONS.reduce((acc, s) => ({ ...acc, [s]: enrollments.filter(e => e.status === s).length }), {});

  const timeAgo = () => {
    const secs = Math.floor((Date.now() - lastUpdated.getTime()) / 1000);
    if (secs < 5) return 'just now';
    if (secs < 60) return `${secs}s ago`;
    return `${Math.floor(secs / 60)}m ago`;
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900">Enrollments</h1>
          <div className="flex items-center gap-3 mt-1">
            <p className="text-gray-500 text-sm">{enrollments.length} total enrollment{enrollments.length !== 1 ? 's' : ''}</p>
            <span className="w-1 h-1 rounded-full bg-gray-300" />
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <Clock className="w-3 h-3" />
              <span>Updated {timeAgo()}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" title="Auto-refreshing every 15s" />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={handleRefresh}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-all"
          >
            <RefreshCw className={`w-4 h-4 transition-transform ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button onClick={exportCSV}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-all"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {STATUS_OPTIONS.map(s => (
          <button key={s} onClick={() => setStatusFilter(statusFilter === s ? '' : s)}
            className={`bg-white rounded-2xl border p-5 text-center transition-all hover:shadow-sm capitalize ${statusFilter === s ? 'border-brand-400 bg-brand-50' : 'border-gray-100'}`}>
            <div className="text-2xl font-display font-bold text-gray-900">{counts[s] || 0}</div>
            <div className="text-sm text-gray-500 mt-1">{s}</div>
          </button>
        ))}
      </div>

      {/* Filters + Bulk Actions */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 transition-all" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-400 transition-all capitalize">
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>

        {/* Bulk actions (visible when items selected) */}
        <AnimatePresence>
          {selected.size > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex items-center gap-2"
            >
              <span className="text-xs font-semibold text-brand-600 bg-brand-50 px-3 py-2 rounded-lg">
                {selected.size} selected
              </span>
              {STATUS_OPTIONS.map(s => (
                <button key={s} onClick={() => handleBulkStatusChange(s)}
                  className={`text-xs font-semibold px-3 py-2 rounded-lg border capitalize transition-all hover:shadow-sm ${STATUS_COLORS[s]}`}>
                  → {s}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="px-3 py-3 w-10">
                  <button onClick={toggleSelectAll} className="text-gray-400 hover:text-gray-600 transition-colors">
                    {selected.size === filtered.length && filtered.length > 0
                      ? <CheckSquare className="w-4 h-4 text-brand-500" />
                      : <Square className="w-4 h-4" />}
                  </button>
                </th>
                {['Student', 'Email', 'Course', 'Message', 'Status', 'Date'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              <AnimatePresence initial={false}>
                {filtered.map((e, i) => (
                  <motion.tr
                    key={e.id}
                    layout
                    initial={{ opacity: 0, x: -20, backgroundColor: 'rgba(16, 185, 129, 0.1)' }}
                    animate={{ opacity: 1, x: 0, backgroundColor: 'rgba(16, 185, 129, 0)' }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: i * 0.02, duration: 0.3 }}
                    className={`hover:bg-gray-50 transition-colors ${selected.has(e.id) ? 'bg-brand-50/50' : ''}`}
                  >
                    <td className="px-3 py-3.5">
                      <button onClick={() => toggleSelect(e.id)} className="text-gray-400 hover:text-gray-600 transition-colors">
                        {selected.has(e.id)
                          ? <CheckSquare className="w-4 h-4 text-brand-500" />
                          : <Square className="w-4 h-4" />}
                      </button>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-gray-900 text-sm">{e.name}</div>
                      {e.phone && <div className="text-xs text-gray-400">{e.phone}</div>}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-500">{e.email}</td>
                    <td className="px-5 py-3.5 text-sm text-gray-600">
                      <div className="flex items-center gap-1.5">
                        <GraduationCap className="w-3.5 h-3.5 text-brand-500 flex-shrink-0" />
                        {e.courses?.title || '—'}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-400 max-w-[160px]">
                      <span className="line-clamp-2">{e.message || '—'}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <select value={e.status} onChange={ev => handleStatusChange(e.id, ev.target.value)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-full border bg-transparent cursor-pointer focus:outline-none capitalize ${STATUS_COLORS[e.status]}`}>
                        {STATUS_OPTIONS.map(s => <option key={s} value={s} className="bg-white text-gray-900 capitalize">{s}</option>)}
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-400 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3 h-3" />
                        {e.created_at ? new Date(e.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' }) : '—'}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-14 text-center text-gray-400 text-sm">
                  {search || statusFilter ? 'No enrollments match your filters.' : 'No enrollments yet.'}
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
