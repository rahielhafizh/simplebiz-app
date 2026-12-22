import { initializeApp } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  getAuth,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  verifyBeforeUpdateEmail,
} from "firebase/auth";
import {
  collection,
  doc,
  documentId,
  getDoc,
  getDocsFromServer,
  getFirestore,
  limit,
  onSnapshot,
  query,
  runTransaction,
  where,
} from "firebase/firestore";
import photoToDataUrl from "../images/photoToDataUrl.js";

const REMOVE_AT_ONCE = 500;

const toItems = ({ docs }) =>
  docs.map((item) => ({ id: item.id, data: item.data() }));

const createFirebaseGateways = (config) => {
  const app = initializeApp(config);
  const auth = getAuth(app);

  auth.languageCode = "id";

  const db = getFirestore(app);

  const reauthenticate = async (password) => {
    const user = auth.currentUser;

    await reauthenticateWithCredential(
      user,
      EmailAuthProvider.credential(user.email, password),
    );

    return user;
  };

  const write = (apply) =>
    runTransaction(db, async (transaction) => {
      apply(transaction);
    });

  const transformAll = (edits) =>
    runTransaction(db, async (transaction) => {
      const refs = edits.map(({ path }) => doc(db, path));
      const snapshots = await Promise.all(
        refs.map((ref) => transaction.get(ref)),
      );
      const results = snapshots.map((snapshot, index) =>
        edits[index].change(snapshot.exists() ? snapshot.data() : null),
      );

      results.forEach((data, index) => {
        if (data === null) transaction.delete(refs[index]);
        else transaction.set(refs[index], data);
      });

      return results;
    });

  const removeAll = async (path) => {
    const { docs } = await getDocsFromServer(
      query(collection(db, path), limit(REMOVE_AT_ONCE)),
    );

    if (!docs.length) return undefined;

    await write((transaction) =>
      docs.forEach(({ ref }) => transaction.delete(ref)),
    );

    return removeAll(path);
  };

  return {
    auth: {
      signIn: async (email, password) =>
        (await signInWithEmailAndPassword(auth, email, password)).user,
      signUp: async (email, password) =>
        (await createUserWithEmailAndPassword(auth, email, password)).user,
      signOut: () => signOut(auth),
      sendPasswordReset: (email) => sendPasswordResetEmail(auth, email),
      sendVerification: () => sendEmailVerification(auth.currentUser),
      isEmailVerified: async () => {
        await reload(auth.currentUser);

        return auth.currentUser.emailVerified;
      },
      changePassword: async (currentPassword, newPassword) => {
        await updatePassword(
          await reauthenticate(currentPassword),
          newPassword,
        );
      },
      requestEmailChange: async (password, newEmail) => {
        await verifyBeforeUpdateEmail(await reauthenticate(password), newEmail);
      },
      confirmPassword: async (password) => {
        await reauthenticate(password);
      },
      deleteAccount: () => deleteUser(auth.currentUser),
      getUser: () =>
        new Promise((resolve, reject) => {
          const unsubscribe = onAuthStateChanged(
            auth,
            (user) => {
              unsubscribe();
              resolve(user);
            },
            reject,
          );
        }),
    },
    documents: {
      get: async (path) => {
        const snapshot = await getDoc(doc(db, path));

        return snapshot.exists() ? snapshot.data() : null;
      },
      list: async (path) =>
        toItems(await getDocsFromServer(collection(db, path))),
      listBetween: async (path, { field, from, to }) => {
        const key = field ?? documentId();
        const snapshot = await getDocsFromServer(
          query(
            collection(db, path),
            where(key, ">=", from),
            where(key, "<=", to),
          ),
        );

        return toItems(snapshot);
      },
      watch: (path, onData, onError) => {
        const stop = onSnapshot(
          collection(db, path),
          ({ docs, empty, metadata }) => {
            if (empty && metadata.fromCache) {
              stop();
              onError(new Error("Tidak ada koneksi internet"));
              return;
            }

            onData(toItems({ docs }));
          },
          onError,
        );

        return stop;
      },
      set: (path, data) =>
        write((transaction) => transaction.set(doc(db, path), data)),
      update: (path, data) =>
        write((transaction) => transaction.update(doc(db, path), data)),
      remove: (path) =>
        write((transaction) => transaction.delete(doc(db, path))),
      removeAll,
      transform: (path, change) => transformAll([{ path, change }]),
      transformAll,
    },
    files: {
      upload: (path, file) => photoToDataUrl(file),
    },
  };
};

export default createFirebaseGateways;
