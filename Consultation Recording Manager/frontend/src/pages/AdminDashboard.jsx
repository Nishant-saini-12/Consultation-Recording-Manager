import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import recordingService from '../services/recordingService';
import { 
  Users, 
  Video, 
  Sparkles, 
  BarChart3, 
  ShieldAlert, 
  UserPlus, 
  Calendar,
  X,
  Plus
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState({
    totals: {
      consultants: 0,
      consultations: 0,
      recordings: 0,
      summaries: 0
    },
    recentConsultants: [],
    recentConsultations: [],
    recentRecordings: [],
    consultationsPerMonth: [],
    recordingsPerMonth: [],
    activeConsultants: [],
  });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const analyticsData = await recordingService.getAdminAnalytics();
      setAnalytics(analyticsData);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load admin analytics data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateConsultant = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      toast.error('All fields are required');
      return;
    }
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    const hasNumber = /\d/.test(formData.password);
    if (!hasNumber) {
      toast.error('Password must contain at least one number');
      return;
    }

    setModalLoading(true);
    try {
      await recordingService.createConsultant(formData);
      toast.success('Consultant added successfully!');
      setIsModalOpen(false);
      setFormData({ name: '', email: '', password: '' });
      loadAdminData(); // Reload stats
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to create consultant');
    } finally {
      setModalLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  const totalsCards = [
    { label: 'Total Consultants', value: analytics.totals.consultants, icon: Users, color: 'text-blue-500 bg-blue-500/10 border-blue-500/20' },
    { label: 'Total Consultations', value: analytics.totals.consultations, icon: Calendar, color: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20' },
    { label: 'Total Recordings', value: analytics.totals.recordings, icon: Video, color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' },
    { label: 'AI Summaries Generated', value: analytics.totals.summaries, icon: Sparkles, color: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20' },
  ];

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 bg-primary/10 border border-primary/25 text-primary rounded-2xl">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Admin Dashboard</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            System overview, platform-wide metrics, activity logs, and charting.
          </p>
        </div>
      </div>

      {/* Totals cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {totalsCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="glass-card rounded-2xl p-6 border transition-all duration-300 hover:scale-[1.02] flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{card.label}</p>
                <h3 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 mt-2">{card.value}</h3>
              </div>
              <div className={`p-4 rounded-xl border ${card.color}`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="glass-card rounded-2xl p-6 border">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center gap-2 p-4 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition-all shadow-md"
          >
            <UserPlus className="w-5 h-5" />
            Add Consultant
          </button>
          
          <button
            onClick={() => navigate('/admin/consultations')}
            className="flex items-center justify-center gap-2 p-4 rounded-xl bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-semibold transition-all shadow-md"
          >
            <Calendar className="w-5 h-5" />
            View Reports
          </button>

          <button
            onClick={() => navigate('/admin/consultants')}
            className="flex items-center justify-center gap-2 p-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-all shadow-md"
          >
            <Users className="w-5 h-5" />
            Manage Users
          </button>
        </div>
      </div>

      {/* Recharts Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart 1: Consultations Per Month */}
        <div className="glass-card rounded-2xl p-6 border lg:col-span-2">
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-500" />
            Consultations Per Month
          </h3>
          <div className="h-72 w-full">
            {analytics.consultationsPerMonth.length === 0 ? (
              <div className="flex items-center justify-center h-full text-slate-400">No consultation data yet</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.consultationsPerMonth} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorConsultations" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.3} />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                  <Area type="monotone" dataKey="count" name="Consultations" stroke="#2563EB" strokeWidth={2} fillOpacity={1} fill="url(#colorConsultations)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 2: Most Active Consultants */}
        <div className="glass-card rounded-2xl p-6 border">
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-500" />
            Most Active Consultants (Top 5)
          </h3>
          <div className="h-72 w-full">
            {analytics.activeConsultants.length === 0 ? (
              <div className="flex items-center justify-center h-full text-slate-400">No activity data yet</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.activeConsultants} layout="vertical" margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.1} />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={9} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                  <Bar dataKey="count" name="Consultations" fill="#6366F1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Grid of Tables */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Recent Consultants */}
        <div className="glass-card rounded-2xl p-6 border">
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-500" />
            Recent Consultants
          </h3>
          {analytics.recentConsultants.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">No consultants registered.</div>
          ) : (
            <div className="space-y-4">
              {analytics.recentConsultants.map((c) => (
                <div key={c._id} className="flex justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 dark:text-slate-200 text-xs truncate">{c.name}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{c.email}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold border ${
                    c.status === 'disabled'
                      ? 'bg-red-500/10 text-red-500 border-red-500/25'
                      : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/25'
                  }`}>
                    {c.status || 'active'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Consultations */}
        <div className="glass-card rounded-2xl p-6 border">
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-500" />
            Recent Consultations
          </h3>
          {analytics.recentConsultations.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">No consultations created.</div>
          ) : (
            <div className="space-y-4">
              {analytics.recentConsultations.map((c) => (
                <div key={c._id} className="flex justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 dark:text-slate-200 text-xs truncate">{c.clientName}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      Consultant: {c.consultant?.name || 'Unknown'}
                    </p>
                  </div>
                  <span className="text-[9px] font-semibold text-slate-700 dark:text-slate-300 bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-full">
                    {c.consultationType}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Recordings */}
        <div className="glass-card rounded-2xl p-6 border">
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
            <Video className="w-5 h-5 text-emerald-500" />
            Recent Recordings
          </h3>
          {analytics.recentRecordings.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">No recordings uploaded.</div>
          ) : (
            <div className="space-y-4">
              {analytics.recentRecordings.map((r) => (
                <div key={r._id} className="flex justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 dark:text-slate-200 text-xs truncate">{r.fileName}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      Client: {r.consultation?.clientName || 'Unknown'}
                    </p>
                  </div>
                  <span className="text-[9px] font-semibold text-slate-500 dark:text-slate-400 capitalize">
                    {r.fileType}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Consultant Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col animate-slide-up bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold flex items-center gap-2 text-slate-900 dark:text-slate-100">
                <UserPlus className="w-5 h-5 text-primary" />
                Add Consultant
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                disabled={modalLoading}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateConsultant} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="John Doe"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  placeholder="john@example.com"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Password</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  placeholder="•••••••• (min 6 chars, with a number)"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-850 mt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={modalLoading}
                  className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-4 py-2 bg-primary hover:bg-primary-dark text-white font-semibold rounded-xl text-xs"
                >
                  {modalLoading ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
