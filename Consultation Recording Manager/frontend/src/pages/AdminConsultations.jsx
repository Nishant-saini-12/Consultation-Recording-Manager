import React, { useState, useEffect } from 'react';
import consultationService from '../services/consultationService';
import { Calendar, Search } from 'lucide-react';
import { toast } from 'react-toastify';

const AdminConsultations = () => {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchConsultations = async () => {
    try {
      setLoading(true);
      const data = await consultationService.getConsultations({
        limit: 100,
        search,
      });
      setConsultations(data.consultations);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load consultations log');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConsultations();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchConsultations();
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Platform Consultations</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          A static monitor of all client consultations registered across the system.
        </p>
      </div>

      {/* Search Filter */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white/40 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 backdrop-blur-md">
        <form onSubmit={handleSearchSubmit} className="relative w-full md:max-w-md">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by client or consultant..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-xs"
          />
          <button type="submit" className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 hover:text-primary">
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-sm bg-white dark:bg-slate-900 transition-colors">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-6 py-4">Client Name</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Consultant</th>
                <th className="px-6 py-4">Date & Time</th>
                <th className="px-6 py-4">Contact Info</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {consultations.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-12 text-slate-400 dark:text-slate-500 font-medium">
                    No consultations found.
                  </td>
                </tr>
              ) : (
                consultations.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-100">{c.clientName}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 capitalize">
                        {c.consultationType}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">
                      {c.consultant?.name || 'Unknown User'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium">{new Date(c.consultationDate).toLocaleDateString()}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {new Date(c.consultationDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td className="px-6 py-4 space-y-0.5 text-xs text-slate-550 dark:text-slate-400">
                      <div>{c.clientEmail || 'No Email'}</div>
                      <div>{c.clientPhone || 'No Phone'}</div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminConsultations;
