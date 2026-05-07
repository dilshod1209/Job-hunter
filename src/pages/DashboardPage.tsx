import React, { useState, useEffect } from 'react';
import { vacancyService, Vacancy } from '../services/vacancyService';
import { applicationService, Application } from '../services/applicationService';
import { UserRole } from '../constants';
import { Briefcase, FileText, CheckCircle2, XCircle, Clock, Plus, Users, ChevronRight, Edit2, Trash2 } from 'lucide-react';
import { formatDate } from '../lib/utils';
import { motion } from 'framer-motion';

export default function DashboardPage({ user, profile, onSelectVacancy }: any) {
  const [myVacancies, setMyVacancies] = useState<Vacancy[]>([]);
  const [myApplications, setMyApplications] = useState<Application[]>([]);
  const [applicationsForMe, setApplicationsForMe] = useState<Record<string, Application[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [profile.role]);

  const loadData = async () => {
    setLoading(true);
    if (profile.role === UserRole.EMPLOYER) {
      const vacancies = await vacancyService.getAll({ employerId: user.uid });
      setMyVacancies(vacancies);
      
      // Load apps for each vacancy
      const appsMap: Record<string, Application[]> = {};
      for (const v of vacancies) {
        if (v.id) {
          appsMap[v.id] = await applicationService.getByVacancy(v.id);
        }
      }
      setApplicationsForMe(appsMap);
    } else {
      const apps = await applicationService.getByCandidate(user.uid);
      setMyApplications(apps);
    }
    setLoading(false);
  };

  const handleStatusUpdate = async (appId: string, vacancyId: string, status: any) => {
    await applicationService.updateStatus(appId, status);
    // Refresh local state
    const updatedApps = applicationsForMe[vacancyId].map(a => 
      a.id === appId ? { ...a, status } : a
    );
    setApplicationsForMe({ ...applicationsForMe, [vacancyId]: updatedApps });
  };

  const handleDeleteVacancy = async (id: string) => {
    if (confirm('Ish e\'lonini o\'chirishni xohlaysizmi?')) {
      await vacancyService.delete(id);
      setMyVacancies(myVacancies.filter(v => v.id !== id));
    }
  };

  if (loading) {
    return <div className="flex justify-center p-20"><Clock className="animate-spin text-brand-primary" /></div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Shaxsiy kabinet</h1>
          <p className="text-zinc-500">Xush kelibsiz, {profile.displayName}!</p>
        </div>
        {profile.role === UserRole.EMPLOYER && (
          <button className="bg-brand-primary hover:bg-brand-secondary text-white px-6 py-2 rounded-full flex items-center gap-2 font-medium">
             <Plus className="w-4 h-4" /> Yangi e'lon
          </button>
        )}
      </div>

      {profile.role === UserRole.EMPLOYER ? (
        <section className="space-y-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-brand-primary" />
            Mening e'lonlarim ({myVacancies.length})
          </h2>
          {myVacancies.length > 0 ? (
            <div className="grid gap-6">
              {myVacancies.map(v => (
                <div key={v.id} className="minimal-card overflow-hidden">
                  <div className="p-6 border-b border-zinc-800 flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold">{v.title}</h3>
                      <div className="flex gap-4 text-sm text-zinc-500 mt-1">
                        <span>{v.district}</span>
                        <span>{v.sector}</span>
                        <span>{formatDate(v.createdAt)}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white" title="Tahrirlash">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteVacancy(v.id!)}
                        className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-red-400" 
                        title="O'chirish"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="p-6 bg-zinc-950/50">
                    <h4 className="text-sm font-semibold text-zinc-400 mb-4 flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      Arizalar ({applicationsForMe[v.id!]?.length || 0})
                    </h4>
                    
                    {(applicationsForMe[v.id!] || []).length > 0 ? (
                      <div className="space-y-3">
                        {applicationsForMe[v.id!].map(app => (
                          <div key={app.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-zinc-900 border border-zinc-800 rounded-xl gap-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400">
                                {app.candidateName.charAt(0)}
                              </div>
                              <div>
                                <div className="font-medium">{app.candidateName}</div>
                                <a href={app.resumeUrl} target="_blank" rel="noreferrer" className="text-xs text-brand-primary flex items-center gap-1 hover:underline">
                                  <FileText className="w-3 h-3" /> Rezyumeni ko'rish
                                </a>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 w-full sm:w-auto">
                              {app.status === 'pending' ? (
                                <>
                                  <button 
                                    onClick={() => handleStatusUpdate(app.id!, v.id!, 'accepted')}
                                    className="flex-1 sm:flex-none px-3 py-1.5 bg-green-600/10 text-green-500 border border-green-600/20 hover:bg-green-600/20 rounded-lg text-xs font-medium transition-colors"
                                  >
                                    Qabul qilish
                                  </button>
                                  <button 
                                    onClick={() => handleStatusUpdate(app.id!, v.id!, 'rejected')}
                                    className="flex-1 sm:flex-none px-3 py-1.5 bg-red-600/10 text-red-500 border border-red-600/20 hover:bg-red-600/20 rounded-lg text-xs font-medium transition-colors"
                                  >
                                    Rad etish
                                  </button>
                                </>
                              ) : (
                                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                                  app.status === 'accepted' ? 'bg-green-500/10 text-green-500' : 
                                  app.status === 'rejected' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'
                                } uppercase tracking-wider`}>
                                  {app.status === 'accepted' ? 'Qabul qilindi' : app.status === 'rejected' ? 'Rad etildi' : app.status}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-zinc-600 italic">Hozircha arizalar yo'q.</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 minimal-card border-dashed">
              <p className="text-zinc-500">Sizda hali e'lonlar yo'q.</p>
            </div>
          )}
        </section>
      ) : (
        <section className="space-y-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <FileText className="w-5 h-5 text-brand-primary" />
            Mening arizalarim ({myApplications.length})
          </h2>
          {myApplications.length > 0 ? (
            <div className="grid gap-4">
              {myApplications.map((app, idx) => (
                <motion.div 
                  key={app.id} 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="minimal-card p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                >
                  <div className="space-y-1">
                    <h3 className="font-bold text-lg">Vakansiya ID: {app.vacancyId.substring(0, 8)}...</h3>
                    <p className="text-zinc-500 text-sm flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Topshirilgan sana: {formatDate(app.appliedAt)}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest ${
                      app.status === 'accepted' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 
                      app.status === 'rejected' ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 
                      'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                    }`}>
                      {app.status === 'accepted' ? 'Qabul qilindi' : app.status === 'rejected' ? 'Rad etildi' : 'Jarayonda'}
                    </div>
                    <button className="text-zinc-500 hover:text-white transition-colors">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 minimal-card border-dashed">
              <p className="text-zinc-500">Siz hali birorta ishga ariza topshirmagansiz.</p>
              <button 
                onClick={() => onSelectVacancy ? onSelectVacancy(null) : null}
                className="mt-4 text-brand-primary hover:underline font-medium"
              >
                Vakansiyalarni topish
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
