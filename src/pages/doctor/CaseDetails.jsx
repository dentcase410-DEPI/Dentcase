import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Send } from "lucide-react";
import Button from "../../components/ui/Button";
import CaseStatusBadge from "../../components/cases/CaseStatusBadge";
import CaseSummary from "../../components/cases/CaseSummary";
import ImageGallery from "../../components/cases/ImageGallery";
import { CASE_STATUS } from "../../constants/caseStatus";
import {
  sendCaseToStudent,
  subscribeToCase,
} from "../../services/casesService";
import StudentPicker from "./caseDetails/StudentPicker";

export default function CaseDetails() {
  const { id } = useParams();
  const [item, setItem] = useState(undefined); // undefined = تحميل، null = مش موجودة
  const [error, setError] = useState("");
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    setItem(undefined);
    setError("");
    setPicking(false);
    return subscribeToCase(id, setItem, (err) => setError(err.code ?? err.message));
  }, [id]);

  const send = async (student) => {
    setBusy(true);
    setActionError("");
    try {
      await sendCaseToStudent(id, {
        studentId: student.id,
        studentName: student.fullName,
      });
      setPicking(false);
    } catch (err) {
      setActionError(`تعذر الإرسال (${err.code ?? err.message})`);
    } finally {
      setBusy(false);
    }
  };

  if (error) {
    return (
      <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
        الحالة مش موجودة أو مش من حالاتك ({error})
      </p>
    );
  }
  if (item === undefined) return <p className="text-slate-500">جاري التحميل...</p>;
  if (item === null) return <p className="text-slate-500">الحالة مش موجودة.</p>;

  const { status } = item;
  const canSend = status === CASE_STATUS.REVIEW || status === CASE_STATUS.REJECTED;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link
          to="/doctor/cases"
          className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-primary"
        >
          <ArrowRight size={16} />
          كل الحالات
        </Link>
        <CaseStatusBadge status={status} />
      </div>

      <div className="rounded-2xl bg-surface p-6 shadow-sm">
        <h1 className="mb-4 text-xl font-bold text-slate-800">
          {item.patientName || "حالة بدون اسم"}
        </h1>

        <CaseSummary item={item} />

        <ImageGallery images={item.values?.images ?? item.images} />

        {status === CASE_STATUS.DRAFT && (
          <p className="mt-4 text-sm text-slate-600">
            الحالة لسه مسودة.{" "}
            <Link
              to={`/doctor/cases/new?draft=${id}`}
              className="font-semibold text-primary underline"
            >
              كمّلي تعديلها
            </Link>
          </p>
        )}

        {status === CASE_STATUS.SENT && (
          <p className="mt-4 rounded-lg bg-sky-50 p-3 text-sm text-sky-700">
            اتبعتت للطالب {item.assignedStudentName}، في انتظار رده.
          </p>
        )}

        {status === CASE_STATUS.ACCEPTED && (
          <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
            الطالب {item.assignedStudentName} قبل الحالة.
          </p>
        )}

        {status === CASE_STATUS.REJECTED && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            الطالب {item.assignedStudentName} رفض الحالة
            {item.studentResponse ? `. السبب: ${item.studentResponse}` : "."}
            {" "}تقدري تبعتيها لطالب تاني.
          </p>
        )}

        {canSend && !picking && (
          <Button className="mt-5" onClick={() => setPicking(true)}>
            <Send size={16} />
            {status === CASE_STATUS.REJECTED ? "إرسال لطالب آخر" : "قبول وإرسال لطالب"}
          </Button>
        )}

        {canSend && picking && (
          <StudentPicker
            governorate={item.governorate}
            busy={busy}
            onSend={send}
            onCancel={() => setPicking(false)}
          />
        )}

        {actionError && <p className="mt-3 text-sm text-red-600">{actionError}</p>}
      </div>
    </div>
  );
}