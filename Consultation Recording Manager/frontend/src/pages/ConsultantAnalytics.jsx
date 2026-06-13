import React, { useState, useEffect } from 'react';
import consultationService from '../services/consultationService';
import recordingService from '../services/recordingService';
import { 
  BarChart3, 
  Sparkles, 
  Calendar, 
  Video, 
  UserCheck 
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
  Area, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { toast } from 'react-toastify';

const ConsultantAnalytics = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    totals: { consultations: 0, recordings: 0, summaries: 0, clients: 0 },
    consultationsPerMonth: [],
    recordingsPerMonth: [],
    activeClients: [],
    aiStatsData: []
  });

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      
      // Load all consultations and recordings (automatically scoped by backend token)
      const consultData = await consultationService.getConsultations({ limit: 1000 });
      const recsData = await recordingService.getRecordings({ limit: 1000 });
      
      const consults = consultData.consultations || [];
      const recs = recsData.recordings || [];

      // 1. Calculate Totals
      const totalConsultations = consults.length;
      const totalRecordings = recs.length;
      const totalSummaries = recs.filter(r => r.status === 'summarized').length;
      const uniqueClients = new Set(consults.map(c => c.clientEmail?.toLowerCase() || c.clientName)).size;

      // 2. Consultations Per Month
      const cMonths = {};
      consults.forEach(c => {
        const date = new Date(c.consultationDate);
        const monthKey = date.toLocaleString('default', { month: 'short', year: '2-digit' });
        cMonths[monthKey] = (cMonths[monthKey] || 0) + 1;
      });
      const consultationsPerMonth = Object.entries(cMonths).map(([month, count]) => ({ month, count }));

      // 3. Recordings Per Month
      const rMonths = {};
      recs.forEach(r => {
        const date = new Date(r.createdAt);
        const monthKey = date.toLocaleString('default', { month: 'short', year: '2-digit' });
        rMonths[monthKey] = (rMonths[monthKey] || 0) + 1;
      });
      const recordingsPerMonth = Object.entries(rMonths).map(([month, count]) => ({ month, count }));

      // 4. Most Active Clients (Top 5)
      const clientsMap = {};
      consults.forEach(c => {
        clientsMap[c.clientName] = (clientsMap[c.clientName] || 0) + 1;
      });
      const activeClients = Object.entries(clientsMap)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      // 5. AI Usage Stats
      const totalTranscripts = recs.filter(r => r.status === 'transcribed' || r.status === 'summarized').length;
      const aiStatsData = [
        { name: 'Raw Recordings', value: totalRecordings - totalTranscripts },
        { name: 'Transcribed', value: totalTranscripts - totalSummaries },
        { name: 'Summarized', value: totalSummaries },
      ].filter(item => item.value > 0);

      setData({
        totals: {
          consultations: totalConsultations,
          recordings: totalRecordings,
          summaries: totalSummaries,
          clients: uniqueClients
        },
        consultationsPerMonth,
        recordingsPerMonth,
        activeClients,
        aiStatsData
      });
    } catch (err) {
      console.error(err);
      toast.error('Failed to compile analytics summary');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  const COLORS = ['#94A3B8', '#3B82F6', '#10B981'];

  const totalsCards = [
    { label: 'My Consultations', value: data.totals.consultations, icon: Calendar, color: 'text-blue-500 bg-blue-500/10 border-blue-500/20' },
    { label: 'Uploaded Recordings', value: data.totals.recordings, icon: Video, color: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20' },
    { label: 'AI Summaries', value: data.totals.summaries, icon: Sparkles, color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' },
    { label: 'Unique Clients', value: data.totals.clients, icon: UserCheck, color: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20' },
  ];

  return (
    <div className="space-y-8 animate-slide-up">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Consultant Analytics</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Review activity graphs and AI summaries statistics.</p>
      </div>

      {/* Totals Summary */}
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

      {/* Recharts Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Consultations Per Month */}
        <div className="glass-card rounded-2xl p-6 border">
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-500" />
            Appointments Activity
          </h3>
          <div className="h-72 w-full">
            {data.consultationsPerMonth.length === 0 ? (
              <div className="flex items-center justify-center h-full text-slate-400">No consultation records to graph</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.consultationsPerMonth} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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

        {/* Recordings Uploaded */}
        <div className="glass-card rounded-2xl p-6 border">
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-500" />
            Recordings Uploaded
          </h3>
          <div className="h-72 w-full">
            {data.recordingsPerMonth.length === 0 ? (
              <div className="flex items-center justify-center h-full text-slate-400">No recording files uploaded yet</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.recordingsPerMonth} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.3} />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                  <Bar dataKey="count" name="Recordings" fill="#10B981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Most Active Clients */}
        <div className="glass-card rounded-2xl p-6 border">
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-blue-500" />
            Top Clients
          </h3>
          <div className="h-72 w-full">
            {data.activeClients.length === 0 ? (
              <div className="flex items-center justify-center h-full text-slate-400">No client listings yet</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.activeClients} layout="vertical" margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.1} />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                  <Bar dataKey="count" name="Appointments" fill="#6366F1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* AI Insight Usage */}
        <div className="glass-card rounded-2xl p-6 border">
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-500" />
            AI Insight Usage
          </h3>
          <div className="h-72 w-full flex items-center justify-center">
            {data.aiStatsData.length === 0 ? (
              <div className="text-slate-400">No uploads recorded</div>
            ) : (
              <div className="w-full h-full flex flex-col sm:flex-row items-center justify-center gap-6">
                <div className="w-1/2 h-full min-h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.aiStatsData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {data.aiStatsData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '10px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                {/* Legend */}
                <div className="flex flex-col gap-2.5 text-xs font-semibold">
                  {data.aiStatsData.map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="w-3.5 h-3.5 rounded-md" style={{ backgroundColor: COLORS[index] }}></div>
                      <span className="text-slate-700 dark:text-slate-300">
                        {item.name}: <span className="font-bold text-slate-900 dark:text-slate-100">{item.value}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default ConsultantAnalytics;
