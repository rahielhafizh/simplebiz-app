import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword, EmailAuthProvider, getAuth, onAuthStateChanged, reauthenticateWithCredential,
  sendPasswordResetEmail, signInWithEmailAndPassword, signOut, updatePassword,
} from 'firebase/auth';
import {
  collection, deleteDoc, doc, getDoc, getDocs, getFirestore, onSnapshot, runTransaction, setDoc, updateDoc,
} from 'firebase/firestore';
import photoToDataUrl from '../images/photoToDataUrl.js';

const createFirebaseGateways = (config) => {
  const app = initializeApp(config);
  const auth = getAuth(app);
  auth.languageCode = 'id';
  const db = getFirestore(app);

  return {
    auth: {
      signIn: async (email, password) => (await signInWithEmailAndPassword(auth, email, password)).user,
      signUp: async (email, password) => (await createUserWithEmailAndPassword(auth, email, password)).user,
      signOut: () => signOut(auth),
      sendPasswordReset: (email) => sendPasswordResetEmail(auth, email),
      changePassword: async (currentPassword, newPassword) => {
        const user = auth.currentUser;
        await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, currentPassword));
        await updatePassword(user, newPassword);
      },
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
      watch: (path, onData, onError) => {
        const stop = onSnapshot(collection(db, path), ({ docs, empty, metadata }) => {
          if (empty && metadata.fromCache) {
            stop();
            onError(new Error('Tidak ada koneksi internet'));
            return;
          }
          onData(docs.map((item) => ({ id: item.id, data: item.data() })));
        }, onError);
        return stop;
      },
      set: (path, data) => setDoc(doc(db, path), data),
      update: (path, data) => updateDoc(doc(db, path), data),
      remove: (path) => deleteDoc(doc(db, path)),
      transform: (path, change) => runTransaction(db, async (transaction) => {
        const ref = doc(db, path);
        const snapshot = await transaction.get(ref);
        transaction.set(ref, change(snapshot.exists() ? snapshot.data() : null));
      }),
    },
    files: {
      upload: (path, file) => photoToDataUrl(file),
    },
  };
};

export default createFirebaseGateways;
