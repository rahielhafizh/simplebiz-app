import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword, getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut,
} from 'firebase/auth';
import {
  collection, deleteDoc, doc, getDoc, getDocs, getFirestore, setDoc, updateDoc,
} from 'firebase/firestore';
import photoToDataUrl from '../images/photoToDataUrl.js';

/**
 * Satu-satunya tempat yang mengenal Firebase SDK. Bentuk gateway ini juga
 * diimplementasikan di memori oleh tests/support/memoryGateways.js.
 */
const createFirebaseGateways = (config) => {
  const app = initializeApp(config);
  const auth = getAuth(app);
  const db = getFirestore(app);

  return {
    auth: {
      signIn: async (email, password) => (await signInWithEmailAndPassword(auth, email, password)).user,
      signUp: async (email, password) => (await createUserWithEmailAndPassword(auth, email, password)).user,
      signOut: () => signOut(auth),
      // Sesi tersimpan dipulihkan secara asinkron, jadi tunggu status pertama.
      getUser: () => new Promise((resolve, reject) => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
          unsubscribe();
          resolve(user);
        }, reject);
      }),
    },
    documents: {
      get: async (path) => {
        const snapshot = await getDoc(doc(db, path));
        return snapshot.exists() ? snapshot.data() : null;
      },
      list: async (path) => {
        const snapshot = await getDocs(collection(db, path));
        return snapshot.docs.map((item) => ({ id: item.id, data: item.data() }));
      },
      set: (path, data) => setDoc(doc(db, path), data),
      update: (path, data) => updateDoc(doc(db, path), data),
      remove: (path) => deleteDoc(doc(db, path)),
    },
    files: {
      // Paket gratis tanpa Cloud Storage: foto ikut tersimpan di dokumen produk.
      upload: (path, file) => photoToDataUrl(file),
    },
  };
};

export default createFirebaseGateways;
