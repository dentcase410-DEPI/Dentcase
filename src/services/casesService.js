import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "./firebase";
import { CASE_STATUS } from "../constants/caseStatus";

const millis = (t) => t?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
const sortByUpdated = (list) =>
  list.sort((a, b) => millis(b.updatedAt) - millis(a.updatedAt));

const toList = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));

// ---------- بيانات المريض الخاصة (الاسم والتليفون) ----------

const patientRef = (caseId) => doc(db, "cases", caseId, "private", "patient");

// بيدمج بيانات المريض في الحالة. لو القواعد منعت القراءة، بنرجّع الحالة زي ما هي.
async function attachPatient(c) {
  try {
    const snap = await getDoc(patientRef(c.id));
    return snap.exists() ? { ...c, ...snap.data() } : c;
  } catch {
    return c;
  }
}

// listener بيعمل معالجة async، ومبيرجّعش غير آخر نتيجة
function listen(source, transform, onData, onError) {
  let seq = 0;
  return onSnapshot(
    source,
    async (snap) => {
      const mine = ++seq;
      const result = await transform(snap);
      if (mine === seq) onData(result);
    },
    onError
  );
}

// ---------- حفظ وقراءة ----------

// بيحفظ الحالة (جديدة أو موجودة) ويرجّع الـ id
export async function saveCase({ id, doctorId, doctorName, values, status }) {
  // JSON بيشيل أي undefined لأن Firestore مبيقبلهاش
  const { patientName, patientPhone, ...publicData } = JSON.parse(
    JSON.stringify(values)
  );
  const privateData = {
    patientName: patientName ?? "",
    patientPhone: patientPhone ?? "",
  };

  if (id) {
    await updateDoc(doc(db, "cases", id), {
      ...publicData,
      // بيمسح أي نسخة قديمة من الاسم والتليفون كانت متخزنة في الحالة نفسها
      patientName: deleteField(),
      patientPhone: deleteField(),
      status,
      updatedAt: serverTimestamp(),
    });
    await setDoc(patientRef(id), privateData);
    return id;
  }

  const ref = await addDoc(collection(db, "cases"), {
    ...publicData,
    doctorId,
    doctorName,
    status,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  await setDoc(patientRef(ref.id), privateData);
  return ref.id;
}

// بيجيب حالة واحدة (لفتح مسودة) من غير الحقول اللي بيديرها النظام
export async function getCase(id) {
  const snap = await getDoc(doc(db, "cases", id));
  if (!snap.exists()) return null;

  const { createdAt, updatedAt, status, doctorId, doctorName, ...rest } =
    snap.data();
  const withPatient = await attachPatient({ id, ...rest });
  const { id: _id, ...values } = withPatient;
  return { doctorId, status, values };
}

export async function deleteCase(id) {
  // نمسح بيانات المريض الأول، ولو فشل مبنوقفش مسح الحالة
  await deleteDoc(patientRef(id)).catch(() => {});
  await deleteDoc(doc(db, "cases", id));
}

// ---------- الدكتور ----------

const withPatients = async (snap) =>
  sortByUpdated(await Promise.all(toList(snap).map(attachPatient)));

// كل حالات الدكتور (لحظياً)
export function subscribeToDoctorCases(doctorId, onData, onError) {
  const q = query(collection(db, "cases"), where("doctorId", "==", doctorId));
  return listen(q, withPatients, onData, onError);
}

// مسودات الدكتور (لحظياً)
export function subscribeToDoctorDrafts(doctorId, onData, onError) {
  const q = query(
    collection(db, "cases"),
    where("doctorId", "==", doctorId),
    where("status", "==", CASE_STATUS.DRAFT)
  );
  return listen(q, withPatients, onData, onError);
}

// حالة واحدة (لحظياً) - بترجّع null لو مش موجودة
export function subscribeToCase(id, onData, onError) {
  return listen(
    doc(db, "cases", id),
    (snap) =>
      snap.exists() ? attachPatient({ id: snap.id, ...snap.data() }) : null,
    onData,
    onError
  );
}

// الدكتور يبعت الحالة لطالب (ويصفّر أي رد قديم)
export function sendCaseToStudent(id, { studentId, studentName }) {
  return updateDoc(doc(db, "cases", id), {
    status: CASE_STATUS.SENT,
    assignedStudentId: studentId,
    assignedStudentName: studentName ?? "",
    studentResponse: "",
    respondedAt: deleteField(),
    sentAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

// ---------- الطالب ----------

// الحالات المرسلة للطالب (لحظياً). بيانات المريض بتتجاب للمقبولة بس.
export function subscribeToStudentCases(studentId, onData, onError) {
  const q = query(
    collection(db, "cases"),
    where("assignedStudentId", "==", studentId)
  );
  return listen(
    q,
    async (snap) =>
      sortByUpdated(
        await Promise.all(
          toList(snap).map((c) =>
            c.status === CASE_STATUS.ACCEPTED ? attachPatient(c) : c
          )
        )
      ),
    onData,
    onError
  );
}

// الطالب يقبل أو يرفض (والسبب اختياري)
export function respondToCase(id, { accept, reason }) {
  return updateDoc(doc(db, "cases", id), {
    status: accept ? CASE_STATUS.ACCEPTED : CASE_STATUS.REJECTED,
    studentResponse: reason || "",
    respondedAt: serverTimestamp(),
  });
}