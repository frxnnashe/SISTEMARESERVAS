// src/data/firebaseUtils.js
import { db, auth } from "../firebase";
import {
  doc,
  getDoc,
  setDoc,
  onSnapshot,
} from "firebase/firestore";

const USERS_COLLECTION = "users";

// Obtener datos del usuario (planillas o gastos)
export const getUserData = async (type = "calendarData") => {
  const user = auth.currentUser;
  if (!user) return {};

  const ref = doc(db, USERS_COLLECTION, user.uid);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data()[type] || {} : {};
};

// Guardar datos del usuario
export const saveUserData = async (type = "calendarData", data = {}) => {
  const user = auth.currentUser;
  if (!user) return;

  const ref = doc(db, USERS_COLLECTION, user.uid);
  const existing = await getDoc(ref);
  const updated = { ...(existing.data() || {}), [type]: data };
  await setDoc(ref, updated);
};

// Escuchar cambios en tiempo real
export const listenUserData = (type = "calendarData", callback) => {
  const user = auth.currentUser;
  if (!user) return;

  const ref = doc(db, USERS_COLLECTION, user.uid);
  return onSnapshot(ref, (snap) => {
    callback(snap.exists() ? snap.data()[type] || {} : {});
  });
};