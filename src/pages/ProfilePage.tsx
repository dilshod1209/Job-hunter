import React, { useState } from 'react';
import { UserRole, DISTRICTS, SECTORS } from '../constants';
import { userService, UserProfile } from '../services/userService';
import { Save, User, Building2, MapPin, Code2, Check, Loader2 } from 'lucide-react';

export default function ProfilePage({ user, initialProfile, onSaved }: any) {
  const [profile, setProfile] = useState<Partial<UserProfile>>(initialProfile || {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName || '',
    role: UserRole.CANDIDATE,
    skills: [],
    bio: '',
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (initialProfile) {
        await userService.updateProfile(user.uid, profile);
      } else {
        await userService.createProfile(profile as UserProfile);
      }
      onSaved(profile);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSkill = (skill: string) => {
    const currentSkills = profile.skills || [];
    if (currentSkills.includes(skill)) {
      setProfile({ ...profile, skills: currentSkills.filter(s => s !== skill) });
    } else {
      setProfile({ ...profile, skills: [...currentSkills, skill] });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="border-b border-zinc-800 pb-6">
        <h1 className="text-3xl font-bold">Profil sozlamalari</h1>
        <p className="text-zinc-500">Platformadan to'liq foydalanish uchun ma'lumotlaringizni to'ldiring.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        {/* Role Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setProfile({ ...profile, role: UserRole.CANDIDATE })}
            className={`p-6 rounded-2xl border-2 text-left transition-all ${profile.role === UserRole.CANDIDATE ? 'border-brand-primary bg-brand-primary/5' : 'border-zinc-800 hover:border-zinc-700'}`}
          >
            <User className={`w-8 h-8 mb-4 ${profile.role === UserRole.CANDIDATE ? 'text-brand-primary' : 'text-zinc-500'}`} />
            <h3 className="font-bold text-lg">Men nomzodman</h3>
            <p className="text-sm text-zinc-500">Ish qidirish va vakansiyalarga ariza topshirish uchun.</p>
          </button>
          <button
            type="button"
            onClick={() => setProfile({ ...profile, role: UserRole.EMPLOYER })}
            className={`p-6 rounded-2xl border-2 text-left transition-all ${profile.role === UserRole.EMPLOYER ? 'border-brand-primary bg-brand-primary/5' : 'border-zinc-800 hover:border-zinc-700'}`}
          >
            <Building2 className={`w-8 h-8 mb-4 ${profile.role === UserRole.EMPLOYER ? 'text-brand-primary' : 'text-zinc-500'}`} />
            <h3 className="font-bold text-lg">Men ish beruvchiman</h3>
            <p className="text-sm text-zinc-500">Vakansiyalar e'lon qilish va nomzodlarni topish uchun.</p>
          </button>
        </div>

        {/* Basic Info */}
        <div className="minimal-card p-6 space-y-6">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <User className="w-5 h-5 text-brand-primary" />
            Asosiy ma'lumotlar
          </h2>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm text-zinc-400">Ism va familiya</label>
                <input
                  type="text"
                  required
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:border-brand-primary outline-none transition-colors"
                  value={profile.displayName}
                  onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-zinc-400">Email</label>
                <input
                  type="email"
                  disabled
                  className="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-500 outline-none"
                  value={profile.email}
                />
              </div>
            </div>

            {profile.role === UserRole.EMPLOYER && (
              <div className="space-y-2">
                <label className="text-sm text-zinc-400">Kompaniya nomi</label>
                <input
                  type="text"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:border-brand-primary outline-none transition-colors"
                  value={profile.companyName || ''}
                  onChange={(e) => setProfile({ ...profile, companyName: e.target.value })}
                />
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm text-zinc-400">Hududingiz (tuman)</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <select
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-12 pr-4 py-3 focus:border-brand-primary outline-none transition-colors appearance-none"
                  value={profile.location || ''}
                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                >
                  <option value="">Tanlang...</option>
                  {DISTRICTS.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-zinc-400">O'zingiz haqida (bio)</label>
              <textarea
                rows={4}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:border-brand-primary outline-none transition-colors resize-none"
                value={profile.bio || ''}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Skills for Candidate */}
        {profile.role === UserRole.CANDIDATE && (
          <div className="minimal-card p-6 space-y-6">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Code2 className="w-5 h-5 text-brand-primary" />
              Sohalaringiz / Ko'nikmalar
            </h2>
            <p className="text-xs text-zinc-500 mb-4">Siz qiziqqan yoki tajribangiz bor sohalarni tanlang.</p>
            <div className="flex flex-wrap gap-2">
              {SECTORS.map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSkill(s)}
                  className={`px-4 py-2 rounded-full text-sm border transition-all ${
                    profile.skills?.includes(s) 
                      ? 'bg-brand-primary border-brand-primary text-white' 
                      : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center gap-4 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-brand-primary hover:bg-brand-secondary text-white font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin w-5 h-5" /> : (saved ? <Check className="w-5 h-5" /> : <Save className="w-5 h-5" />)}
            {loading ? 'Saqlanmoqda...' : (saved ? 'Saqlandi!' : 'Profilni saqlash')}
          </button>
        </div>
      </form>
    </div>
  );
}
