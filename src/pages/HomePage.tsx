import React, { useState, useEffect } from 'react';
import { vacancyService, Vacancy } from '../services/vacancyService';
import { DISTRICTS, SECTORS } from '../constants';
import { Search, MapPin, Briefcase, Filter, ChevronRight, X } from 'lucide-react';
import { formatDate } from '../lib/utils';
import { motion } from 'framer-motion';

export default function HomePage({ user, profile, onSelectVacancy }: any) {
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    district: '',
    sector: '',
    search: ''
  });

  useEffect(() => {
    loadVacancies();
  }, [filters.district, filters.sector]);

  const loadVacancies = async () => {
    setLoading(true);
    const data = await vacancyService.getAll({ 
      district: filters.district || undefined, 
      sector: filters.sector || undefined 
    });
    setVacancies(data);
    setLoading(false);
  };

  const filteredVacancies = vacancies.filter(v => 
    v.title.toLowerCase().includes(filters.search.toLowerCase()) ||
    v.employerName.toLowerCase().includes(filters.search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="text-center space-y-4 py-12 border-b border-zinc-800">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
          Kelajagingiz <span className="text-brand-primary">bu erda</span> boshlanadi
        </h1>
        <p className="text-zinc-500 max-w-2xl mx-auto">
          Qoraqalpog'istonning eng yaxshi kompaniyalaridan saralangan vakansiyalar. 
          O'zingizga mos ishni tuman va soha bo'yicha tezroq toping.
        </p>

        {/* Improved Search Bar */}
        <div className="max-w-4xl mx-auto mt-8 flex flex-col md:flex-row items-center gap-3 p-2 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-xl">
          <div className="flex-1 flex items-center gap-3 px-4 w-full border-b md:border-b-0 md:border-r border-zinc-800 py-2">
            <Search className="w-5 h-5 text-zinc-500" />
            <input 
              type="text" 
              placeholder="Ish nomi yoki kompaniya..." 
              className="bg-transparent border-none outline-none w-full text-zinc-100 placeholder:text-zinc-600"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
          <div className="flex-1 flex items-center gap-3 px-4 w-full py-2">
            <MapPin className="w-5 h-5 text-zinc-500" />
            <select 
              className="bg-transparent border-none outline-none w-full text-zinc-100 cursor-pointer appearance-none"
              value={filters.district}
              onChange={(e) => setFilters({ ...filters, district: e.target.value })}
            >
              <option value="" className="bg-zinc-900">Barcha tumanlar</option>
              {DISTRICTS.map(d => (
                <option key={d} value={d} className="bg-zinc-900">{d}</option>
              ))}
            </select>
          </div>
          <button 
            onClick={loadVacancies}
            className="w-full md:w-auto bg-brand-primary hover:bg-brand-secondary text-white px-8 py-3 rounded-xl font-semibold transition-all"
          >
            Qidirish
          </button>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* sidebar filters */}
        <aside className="lg:col-span-1 space-y-6">
          <div className="minimal-card p-6 space-y-6">
            <div className="flex items-center gap-2 font-semibold border-b border-zinc-800 pb-4">
              <Filter className="w-4 h-4 text-brand-primary" />
              Soha bo'yicha filtr
            </div>
            <div className="space-y-2">
              <button 
                onClick={() => setFilters({ ...filters, sector: '' })}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${filters.sector === '' ? 'bg-brand-primary text-white' : 'hover:bg-zinc-800 text-zinc-400'}`}
              >
                Barcha sohalar
              </button>
              {SECTORS.map(s => (
                <button 
                  key={s}
                  onClick={() => setFilters({ ...filters, sector: s })}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${filters.sector === s ? 'bg-brand-primary text-white' : 'hover:bg-zinc-800 text-zinc-400'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Listings */}
        <section className="lg:col-span-3">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">
              {filters.search || filters.district || filters.sector ? 'Saralangan vakansiyalar' : 'Yangi vakansiyalar'}
              <span className="text-zinc-500 text-sm ml-2 font-normal">
                ({filteredVacancies.length} ta natija)
              </span>
            </h2>
            {(filters.district || filters.sector || filters.search) && (
              <button 
                onClick={() => setFilters({ district: '', sector: '', search: '' })}
                className="text-xs text-zinc-500 hover:text-white flex items-center gap-1 transition-colors"
              >
                <X className="w-3 h-3" />
                Filtrlarni tozalash
              </button>
            )}
          </div>

          {loading ? (
            <div className="grid gap-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-40 minimal-card animate-pulse bg-zinc-900/50" />
              ))}
            </div>
          ) : filteredVacancies.length > 0 ? (
            <div className="grid gap-4">
              {filteredVacancies.map((vacancy, idx) => (
                <motion.div 
                  key={vacancy.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => onSelectVacancy(vacancy.id)}
                  className="minimal-card p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 cursor-pointer group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-brand-primary px-2 py-0.5 bg-brand-primary/10 rounded">
                        {vacancy.sector}
                      </span>
                      <span className="text-zinc-500 text-xs flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {vacancy.district}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold group-hover:text-brand-primary transition-colors">
                      {vacancy.title}
                    </h3>
                    <div className="flex items-center gap-2 text-zinc-400 text-sm">
                      <Briefcase className="w-4 h-4" />
                      {vacancy.employerName}
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end gap-2 w-full md:w-auto">
                    <div className="text-lg font-mono text-zinc-200">
                      {vacancy.salaryRange || 'Kelishiladi'}
                    </div>
                    <div className="text-zinc-500 text-xs">
                      {formatDate(vacancy.createdAt)}
                    </div>
                    <div className="flex items-center gap-1 text-brand-primary text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                      Batafsil <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-zinc-900/30 rounded-3xl border border-zinc-800 border-dashed">
              <Search className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
              <p className="text-zinc-500">Hech qanday vakansiya topilmadi.</p>
              <button 
                onClick={() => setFilters({ district: '', sector: '', search: '' })}
                className="mt-4 text-brand-primary hover:underline font-medium"
              >
                Barcha vakansiyalarni ko'rish
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
