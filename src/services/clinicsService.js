import {
  collection,
  deleteField,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "./firebase";

// العيادات الموافق عليها في محافظة معينة (للطلبة وهما بيسجلوا)
export async function getClinicsByGovernorate(governorate) {
  const snap = await getDocs(
    query(
      collection(db, "clinics"),
      where("governorate", "==", governorate),
      where("status", "==", "approved")
    )
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// عيادة واحدة (لحظياً) - بترجّع null لو مش موجودة
export function subscribeToClinic(uid, onData, onError) {
  return onSnapshot(
    doc(db, "clinics", uid),
    (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    onError
  );
}

// كل العيادات للأدمن (مع إيميل وتليفون صاحب العيادة من users)
export function subscribeToAllClinics(onData, onError) {
  let seq = 0;
  return onSnapshot(
    collection(db, "clinics"),
    async (snap) => {
      const mine = ++seq;
      const list = await Promise.all(
        snap.docs.map(async (d) => {
          const clinic = { id: d.id, ...d.data() };
          try {
            const u = await getDoc(doc(db, "users", d.id));
            if (u.exists()) {
              clinic.email = u.data().email;
              clinic.phone = u.data().phone;
            }
          } catch {
            // لو القراءة اتمنعت نكمل من غير الإيميل والتليفون
          }
          return clinic;
        })
      );
      list.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER) -
          (a.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER)
      );
      if (mine === seq) onData(list);
    },
    onError
  );
}

// الأدمن يوافق أو يرفض (والسبب اختياري عند الرفض)
export function decideClinic(id, { approve, reason }) {
  return updateDoc(
    doc(db, "clinics", id),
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