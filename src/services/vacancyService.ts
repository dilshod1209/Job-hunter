import { collection, addDoc, updateDoc, deleteDoc, doc, getDoc, getDocs, query, where, orderBy, serverTimestamp, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/error-handler';

export interface Vacancy {
  id?: string;
  employerId: string;
  employerName: string;
  title: string;
  description: string;
  district: string;
  sector: string;
  salaryRange?: string;
  createdAt?: any;
  updatedAt?: any;
}

export const vacancyService = {
  async getAll(filters?: { district?: string; sector?: string; employerId?: string }): Promise<Vacancy[]> {
    const path = 'vacancies';
    try {
      let q = query(collection(db, 'vacancies'), orderBy('createdAt', 'desc'), limit(100));

      if (filters?.district) {
        q = query(q, where('district', '==', filters.district));
      }
      if (filters?.sector) {
        q = query(q, where('sector', '==', filters.sector));
      }
      if (filters?.employerId) {
        q = query(q, where('employerId', '==', filters.employerId));
      }

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Vacancy[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  },

  async getById(id: string): Promise<Vacancy | null> {
    if (!id) return null;
    const path = `vacancies/${id}`;
    try {
      const docSnap = await getDoc(doc(db, 'vacancies', id));
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Vacancy;
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
      return null;
    }
  },

  async create(vacancy: Omit<Vacancy, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const path = 'vacancies';
    try {
      const docRef = await addDoc(collection(db, 'vacancies'), {
        ...vacancy,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
      throw error;
    }
  },

  async update(id: string, data: Partial<Vacancy>): Promise<void> {
    const path = `vacancies/${id}`;
    try {
      await updateDoc(doc(db, 'vacancies', id), {
        ...data,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async delete(id: string): Promise<void> {
    const path = `vacancies/${id}`;
    try {
      await deleteDoc(doc(db, 'vacancies', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
};
