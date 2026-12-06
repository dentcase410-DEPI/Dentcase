import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from "firebase/auth";
import { doc, getDoc, writeBatch, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";
import { ROLES } from "../constants/roles";

export async function registerUser({
  email,
  password,
  role,
  fullName,
  phone,
  governorate,
  profile = {},
}) {
  // الطالب لازم يكون مختار عيادة موجودة فعلاً (بنتأكد قبل ما نعمل الحساب)
  let clinicName = "";
  if (role === ROLES.STUDENT) {
    const clinicSnap = profile.clinicId
      ? await getDoc(doc(db, "clinics", profile.clinicId))
      : null;
    if (!clinicSnap?.exists()) {
      throw Object.assign(new Error("clinic-not-found"), {
        code: "app/clinic-not-found",
      });
    }
    clinicName = clinicSnap.data().clinicName ?? "";
  }

  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const uid = cred.user.uid;

  try {
    const batch = writeBatch(db);

    batch.set(doc(db, "users", uid), {
      uid,
      email,
      fullName,
      phone,
      governorate: governorate ?? "",
      role,
      status: "approved",
      createdAt: serverTimestamp(),
    });

    if (role === ROLES.STUDENT) {
      // الاسم والمحافظة مكررين هنا عشان الدكتور يقرا طلبة عيادته من غير ما يقرا users
      // الطالب بيبدأ pending لحد ما دكتور العيادة يقبله
      batch.set(doc(db, "students", uid), {
        ...profile,
        clinicName,
        fullName,
        governorate: governorate ?? "",
        status: "pending",
        createdAt: serverTimestamp(),
      });
    }
    if (role === ROLES.DOCTOR) {
      // العيادة بتبدأ pending ومبتظهرش للطلبة غير بعد موافقة الأدمن
      batch.set(doc(db, "clinics", uid), {
        ...profile,
        doctorName: fullName,
        governorate: governorate ?? "",
        status: "pending",
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (err) {
    await cred.user.delete(); // نمسح الحساب لو الكتابة فشلت
    throw err;
  }
}

export function loginUser(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export function logoutUser() {
  return signOut(auth);
}

export function resetPassword(email) {
  return sendPasswordResetEmail(auth, email);
}

// تحويل أكواد Firebase لرسائل بالعربي
export function authErrorMessage(error) {
  switch (error.code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "الإيميل أو كلمة المرور غير صحيحة";
    case "auth/email-already-in-use":
      return "الإيميل ده مسجل قبل كده";
    case "auth/weak-password":
      return "كلمة المرور ضعيفة، لازم 6 حروف على الأقل";
    case "auth/invalid-email":
      return "صيغة الإيميل غير صحيحة";
    case "auth/operation-not-allowed":
      return "تسجيل الإيميل مش مفعّل في Firebase";
    case "app/clinic-not-found":
      return "العيادة المختارة مش موجودة، اختاري عيادة تانية";
    default:
      return `حصل خطأ (${error.code ?? error.message})`;
  }
}