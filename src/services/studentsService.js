import {
  collection,
  deleteField,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "./firebase";

const byClinic = (clinicId) =>
  query(collection(db, "students"), where("clinicId", "==", clinicId));

const toList = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));

// الطلبة القدامى من غير status بيتعاملوا كأنهم مقبولين
const isApproved = (s) => (s.status ?? "approved") === "approved";

// الطلبة المقبولين في عيادة معينة (مرة واحدة)
export async function getClinicStudents(clinicId) {
  return toList(await getDocs(byClinic(clinicId))).filter(isApproved);
}

// الطلبة المقبولين في عيادة معينة (لحظياً)
export function subscribeToClinicStudents(clinicId, onData, onError) {
  return onSnapshot(
    byClinic(clinicId),
    (snap) => onData(toList(snap).filter(isApproved)),
    onError
  );
}

// طلبات الانضمام اللي مستنية قرار العيادة (لحظياً)
export function subscribeToJoinRequests(clinicId, onData, onError) {
  const q = query(
    collection(db, "students"),
    where("clinicId", "==", clinicId),
    where("status", "==", "pending")
  );
  return onSnapshot(q, (snap) => onData(toList(snap)), onError);
}

// الدكتور يقبل أو يرفض طلب انضمام (والسبب اختياري عند الرفض)
export function decideStudent(id, { approve, reason }) {
  return updateDoc(
    doc(db, "students", id),
    approve
      ? {
          status: "approved",
          rejectionReason: deleteField(),
          decidedAt: serverTimestamp(),
        }
      : {
          status: "rejected",
          rejectionReason: reason || "",
          decidedAt: serverTimestamp(),
        }
  );
}

// مستند الطالب نفسه (لحظياً) - بترجّع null لو مش موجود
export function subscribeToStudentDoc(uid, onData, onError) {
  return onSnapshot(
    doc(db, "students", uid),
    (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    onError
  );
}