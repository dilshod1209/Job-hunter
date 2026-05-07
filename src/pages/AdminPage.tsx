import React, { useState, useEffect } from 'react';
import { statsService, SectorStat } from '../services/statsService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { BarChart3, TrendingUp, Users, Briefcase, Loader2, RefreshCw } from 'lucide-react';

export default function AdminPage() {
  const [stats, setStats] = useState<SectorStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    const data = await statsService.getSectorStats();
    setStats(data);
    setLoading(false);
  };

  if (loading) {
    return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-brand-primary" /></div>;
  }

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end border-b border-zinc-800 pb-6">
        <div>
          <h1 className="text-3xl font-bold">Admin Panel</h1>
          <p className="text-zinc-500">Hududdagi mehnat bozori statistikasi (Talab va Taklif).</p>
        </div>
        <button 
          onClick={loadStats}
          className="flex items-center gap-2 text-zinc-400 hover:text-white text-sm transition-colors"
        >
          <RefreshCw className="w-4 h-4" /> Ma'lumotlarni yangilash
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="minimal-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center">
            <Briefcase className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <div className="text-zinc-500 text-xs uppercase font-bold tracking-wider">Jami Vakansiyalar</div>
            <div className="text-2xl font-bold">{stats.reduce((acc, curr) => acc + curr.vacancyCount, 0)}</div>
          </div>
        </div>
        <div className="minimal-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center">
            <Users className="w-6 h-6 text-green-500" />
          </div>
          <div>
            <div className="text-zinc-500 text-xs uppercase font-bold tracking-wider">Jami Nomzodlar</div>
            <div className="text-2xl font-bold">{stats.reduce((acc, curr) => acc + curr.candidateCount, 0)}</div>
          </div>
        </div>
        <div className="minimal-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-purple-500" />
          </div>
          <div>
            <div className="text-zinc-500 text-xs uppercase font-bold tracking-wider">Faol Sohalar</div>
            <div className="text-2xl font-bold">{stats.filter(s => s.vacancyCount > 0).length}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <div className="minimal-card p-6 md:p-8">
          <h2 className="text-xl font-bold mb-8 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-brand-primary" />
            Sohalar bo'yicha talab va taklif
          </h2>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.filter(s => s.vacancyCount > 0 || s.candidateCount > 0)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                <XAxis 
                  dataKey="sector" 
                  stroke="#6b7280" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#6b7280" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(value) => `${value}`}
                />
                <Tooltip 
                  cursor={{ fill: '#1f2937' }}
                  contentStyle={{ 
                    backgroundColor: '#0a0a0a', 
                    borderColor: '#374151', 
                    borderRadius: '12px',
                    color: '#f3f4f6'
                  }}
                />
                <Legend iconType="circle" />
                <Bar name="Taklif (Nomzodlar)" dataKey="candidateCount" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar name="Talab (Vakansiyalar)" dataKey="vacancyCount" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="minimal-card p-6">
          <h2 className="text-lg font-bold mb-4">Sohalar bo'yicha tahlil</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-500 text-sm">
                  <th className="py-3 px-4">Soha</th>
                  <th className="py-3 px-4">Vakansiyalar (Talab)</th>
                  <th className="py-3 px-4">Nomzodlar (Taklif)</th>
                  <th className="py-3 px-4">Farq</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {stats.map((s, idx) => (
                  <tr key={s.sector} className="hover:bg-zinc-900/50 transition-colors">
                    <td className="py-4 px-4 font-medium">{s.sector}</td>
                    <td className="py-4 px-4">
                      <span className="bg-green-500/10 text-green-500 px-2.5 py-0.5 rounded-full text-xs font-bold">
                        {s.vacancyCount}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="bg-blue-500/10 text-blue-500 px-2.5 py-0.5 rounded-full text-xs font-bold">
                        {s.candidateCount}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      {s.vacancyCount - s.candidateCount > 0 ? (
                        <span className="text-red-400 text-xs">+{s.vacancyCount - s.candidateCount} ta yetishmovchilik</span>
                      ) : s.vacancyCount - s.candidateCount < 0 ? (
                        <span className="text-green-400 text-xs">{Math.abs(s.vacancyCount - s.candidateCount)} ta ortiqcha nomzod</span>
                      ) : (
                        <span className="text-zinc-600 text-xs">Balansda</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
