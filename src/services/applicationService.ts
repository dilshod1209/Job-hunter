import { collection, addDoc, updateDoc, deleteDoc, doc, getDoc, getDocs, query, where, orderBy, serverTimestamp, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/error-handler';

export interface Application {
  id?: string;
  vacancyId: string;
  vacancyInfo?: any;
  candidateId: string;
  candidateName: string;
  resumeUrl: string;
  coverLetter?: string;
  status: 'pending' | 'viewed' | 'shortlisted' | 'accepted' | 'rejected';
  appliedAt?: any;
  updatedAt?: any;
}

export const applicationService = {
  async getByCandidate(candidateId: string): Promise<Application[]> {
    const path = 'applications';
    try {
      const q = query(
        collection(db, 'applications'),
        where('candidateId', '==', candidateId),
        orderBy('appliedAt', 'desc'),
        limit(50)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Application[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  },

  async getByVacancy(vacancyId: string): Promise<Application[]> {
    const path = 'applications';
    try {
      const q = query(
        collection(db, 'applications'),
        where('vacancyId', '==', vacancyId),
        orderBy('appliedAt', 'desc'),
        limit(100)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Application[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  },

  async apply(application: Omit<Application, 'id' | 'appliedAt' | 'updatedAt'>): Promise<string> {
    const path = 'applications';
    try {
      const docRef = await addDoc(collection(db, 'applications'), {
        ...application,
        appliedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
      throw error;
    }
  },

  async updateStatus(id: string, status: Application['status']): Promise<void> {
    const path = `applications/${id}`;
    try {
      await updateDoc(doc(db, 'applications', id), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
};
