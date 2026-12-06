import { doc, getDoc, writeBatch } from "firebase/firestore";
import { db } from "./firebase";

// بيرجّع بيانات مستند (users أو students أو clinics) أو null لو مش موجود
export async function getProfileDoc(collectionName, uid) {
  const snap = await getDoc(doc(db, collectionName, uid));
  return snap.exists() ? snap.data() : null;
}

// الطالب: بنحدّث users و students مع بعض (الاسم والمحافظة مكررين في الاتنين)
export function saveStudentProfile(uid, v) {
  const batch = writeBatch(db);

  batch.update(doc(db, "users", uid), {
    fullName: v.fullName,
    phone: v.phone,
    governorate: v.governorate,
  });
  batch.update(doc(db, "students", uid), {
    fullName: v.fullName,
    governorate: v.governorate,
    university: v.university,
    college: v.college,
    academicYear: Number(v.academicYear),
  });

  return batch.commit();
}

// الدكتور: بنحدّث users و clinics مع بعض
export function saveClinicProfile(uid, v) {
  const batch = writeBatch(db);

  batch.update(doc(db, "users", uid), {
    fullName: v.fullName,
    phone: v.phone,
    governorate: v.governorate,
  });
  batch.update(doc(db, "clinics", uid), {
    doctorName: v.fullName,
    governorate: v.governorate,
    clinicName: v.clinicName,
    university: v.university,
    city: v.city,
    address: v.address,
  });

  return batch.commit();
}