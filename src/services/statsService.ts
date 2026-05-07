import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { SECTORS } from '../constants';

export interface SectorStat {
  sector: string;
  vacancyCount: number;
  candidateCount: number;
}

export const statsService = {
  async getSectorStats(): Promise<SectorStat[]> {
    try {
      // In a real app, this would be pre-aggregated in a dedicated collection
      // For this demo, we'll fetch vacancies and count by sector
      const vacanciesSnapshot = await getDocs(collection(db, 'vacancies'));
      const candidatesSnapshot = await getDocs(query(collection(db, 'users'), where('role', '==', 'candidate')));

      const vacancyMap: Record<string, number> = {};
      const candidateMap: Record<string, number> = {};

      SECTORS.forEach(s => {
        vacancyMap[s] = 0;
        candidateMap[s] = 0;
      });

      vacanciesSnapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.sector && vacancyMap[data.sector] !== undefined) {
          vacancyMap[data.sector]++;
        }
      });

      // Candidates stats - usually people with skills in sector
      // For simplicity, we'll look at their skill array if it contains sector names
      candidatesSnapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.skills && Array.isArray(data.skills)) {
          SECTORS.forEach(s => {
            if (data.skills.includes(s)) {
              candidateMap[s]++;
            }
          });
        }
      });

      return SECTORS.map(sector => ({
        sector,
        vacancyCount: vacancyMap[sector],
        candidateCount: candidateMap[sector]
      }));
    } catch (error) {
      console.error("Failed to fetch stats:", error);
      return [];
    }
  }
};
