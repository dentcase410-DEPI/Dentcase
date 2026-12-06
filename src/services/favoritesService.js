import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { db } from "./firebase";

// kind: "case" | "booking"
const favId = (kind, refId) => `${kind}_${refId}`;

export function subscribeToFavorites(studentId, onData, onError) {
  return onSnapshot(
    collection(db, "students", studentId, "favorites"),
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError
  );
}

export function addFavorite(studentId, kind, refId) {
  return setDoc(doc(db, "students", studentId, "favorites", favId(kind, refId)), {
    kind,
    refId,
    createdAt: serverTimestamp(),
  });
}

export function removeFavorite(studentId, kind, refId) {
  return deleteDoc(doc(db, "students", studentId, "favorites", favId(kind, refId)));
}

export { favId };