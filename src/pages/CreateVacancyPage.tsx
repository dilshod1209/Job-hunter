import React, { useState } from 'react';
import { vacancyService } from '../services/vacancyService';
import { DISTRICTS, SECTORS } from '../constants';
import { Save, PlusCircle, MapPin, Briefcase, DollarSign, Layout, Loader2 } from 'lucide-react';

export default function CreateVacancyPage({ user, profile, onCreated }: any) {
  const [vacancy, setVacancy] = useState({
    title: '',
    description: '',
    district: '',
    sector: '',
    salaryRange: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await vacancyService.create({
        ...vacancy,
        employerId: user.uid,
        employerName: profile.companyName || profile.displayName,
      });
      onCreated();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="border-b border-zinc-800 pb-6">
        <h1 className="text-3xl font-bold">Yangi vakansiya yaratish</h1>
        <p className="text-zinc-500">Ish e'lonini joylashtiring va munosib nomzodlarni toping.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="minimal-card p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-400">Ish nomi (Lavozim)</label>
            <div className="relative">
              <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                required
                placeholder="Masalan: Senior Frontend Dasturchi"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-12 pr-4 py-3 focus:border-brand-primary outline-none transition-colors"
                value={vacancy.title}
                onChange={(e) => setVacancy({ ...vacancy, title: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-400">Soha</label>
              <div className="relative">
                <Layout className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <select
                  required
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-12 pr-4 py-3 focus:border-brand-primary outline-none transition-colors appearance-none"
                  value={vacancy.sector}
                  onChange={(e) => setVacancy({ ...vacancy, sector: e.target.value })}
                >
                  <option value="">Tanlang...</option>
                  {SECTORS.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-400">Tuman</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <select
                  required
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-12 pr-4 py-3 focus:border-brand-primary outline-none transition-colors appearance-none"
                  value={vacancy.district}
                  onChange={(e) => setVacancy({ ...vacancy, district: e.target.value })}
                >
                  <option value="">Tanlang...</option>
                  {DISTRICTS.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-400">Ish haqi (Ixtiyoriy)</label>
            <div className="relative">
              <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                placeholder="Masalan: 5 000 000 - 8 000 000 so'm"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-12 pr-4 py-3 focus:border-brand-primary outline-none transition-colors"
                value={vacancy.salaryRange}
                onChange={(e) => setVacancy({ ...vacancy, salaryRange: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-400">Ish haqida batafsil</label>
            <textarea
              required
              rows={8}
              placeholder="Vazifalar, talablar va takliflar haqida batafsil yozing..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:border-brand-primary outline-none transition-colors resize-none"
              value={vacancy.description}
              onChange={(e) => setVacancy({ ...vacancy, description: e.target.value })}
            />
            <p className="text-xs text-zinc-600 italic">Markdown formati qo'llab-quvvatlanadi.</p>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-brand-primary hover:bg-brand-secondary text-white font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-brand-primary/20"
        >
          {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <PlusCircle className="w-5 h-5" />}
          {loading ? "Yaratilmoqda..." : "Vakansiyani e'lon qilish"}
        </button>
      </form>
    </div>
  );
}
