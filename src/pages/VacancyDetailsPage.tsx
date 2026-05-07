import React, { useState, useEffect } from 'react';
import { vacancyService, Vacancy } from '../services/vacancyService';
import { applicationService } from '../services/applicationService';
import { MapPin, Briefcase, DollarSign, Calendar, ChevronLeft, Send, CheckCircle, Loader2, FileText } from 'lucide-react';
import { formatDate } from '../lib/utils';
import ReactMarkdown from 'react-markdown';
import { UserRole } from '../constants';

export default function VacancyDetailsPage({ vacancyId, user, profile, onBack }: any) {
  const [vacancy, setVacancy] = useState<Vacancy | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');

  useEffect(() => {
    loadVacancy();
  }, [vacancyId]);

  const loadVacancy = async () => {
    if (!vacancyId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const data = await vacancyService.getById(vacancyId);
    setVacancy(data);
    
    // Check if already applied
    if (user && data) {
      const apps = await applicationService.getByCandidate(user.uid);
      if (apps.some(a => a.vacancyId === vacancyId)) {
        setApplied(true);
      }
    }
    setLoading(false);
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
    
    setApplying(true);
    try {
      await applicationService.apply({
        vacancyId,
        candidateId: user.uid,
        candidateName: profile.displayName,
        resumeUrl: '', // This would be a real file URL in a production app
        coverLetter: coverLetter,
        status: 'pending'
      });
      setApplied(true);
    } catch (e) {
      console.error(e);
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-brand-primary" /></div>;
  }

  if (!vacancy) {
    return <div className="text-center py-20">Vakansiya topilmadi.</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors"
      >
        <ChevronLeft className="w-5 h-5" /> Orqaga
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-primary px-3 py-1 bg-brand-primary/10 rounded-full">
                {vacancy.sector}
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold">{vacancy.title}</h1>
            <div className="flex flex-wrap gap-4 text-zinc-400">
              <div className="flex items-center gap-1.5">
                <Briefcase className="w-4 h-4" />
                {vacancy.employerName}
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                {vacancy.district}
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                {formatDate(vacancy.createdAt)}
              </div>
              <div className="flex items-center gap-1.5 text-zinc-200 font-mono">
                <DollarSign className="w-4 h-4" />
                {vacancy.salaryRange || 'Kelishiladi'}
              </div>
            </div>
          </div>

          <div className="minimal-card p-6 md:p-8">
            <div className="prose prose-invert max-w-none">
              <ReactMarkdown>{vacancy.description}</ReactMarkdown>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-24 space-y-6">
            <div className="minimal-card p-6 bg-zinc-900/80 backdrop-blur">
              <h3 className="font-bold text-lg mb-4">Ariza topshirish</h3>
              
              {!user ? (
                <div className="space-y-4">
                  <p className="text-sm text-zinc-500">Ariza topshirish uchun tizimga kiring.</p>
                  <button className="w-full bg-white text-black font-bold py-3 rounded-xl hover:bg-zinc-200 transition-colors">
                    Tizimga kirish
                  </button>
                </div>
              ) : profile?.role === UserRole.EMPLOYER ? (
                <p className="text-sm text-zinc-500 italic">Siz ish beruvchi sifatida ariza topshira olmaysiz.</p>
              ) : applied ? (
                <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 flex flex-col items-center text-center gap-3">
                  <CheckCircle className="w-8 h-8 text-green-500" />
                  <div>
                    <h4 className="font-bold text-green-500">Ariza yuborilgan</h4>
                    <p className="text-xs text-zinc-500 mt-1">Ish beruvchi arizangizni ko'rib chiqmoqda.</p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleApply} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-zinc-500 uppercase">Qisqa xabar</label>
                    <textarea 
                      required
                      placeholder="Nima uchun sizni tanlashlari kerakligini tushuntiring..."
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-sm focus:border-brand-primary outline-none transition-colors resize-none"
                      rows={5}
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                    />
                  </div>
                  
                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-zinc-500" />
                    <span className="text-xs text-zinc-400">Rezyume.pdf (Profilingizdan)</span>
                  </div>

                  <button 
                    disabled={applying}
                    className="w-full bg-brand-primary hover:bg-brand-secondary text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {applying ? <Loader2 className="animate-spin w-4 h-4" /> : <Send className="w-4 h-4" />}
                    {applying ? 'Yuborilmoqda...' : 'Hozir topshirish'}
                  </button>
                </form>
              )}
            </div>

            <div className="minimal-card p-6 space-y-4">
              <h4 className="font-bold text-sm uppercase text-zinc-500">Kompaniya haqida</h4>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-zinc-800 rounded-lg flex items-center justify-center">
                  <Briefcase className="w-6 h-6 text-zinc-600" />
                </div>
                <div>
                  <div className="font-bold">{vacancy.employerName}</div>
                  <div className="text-xs text-zinc-500">{vacancy.district}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
