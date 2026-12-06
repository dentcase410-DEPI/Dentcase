import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Button from "../../components/ui/Button";
import CaseStatusBadge from "../../components/cases/CaseStatusBadge";
import CaseSummary from "../../components/cases/CaseSummary";
import ImageGallery from "../../components/cases/ImageGallery";
import { CASE_STATUS } from "../../constants/caseStatus";
import { respondToCase, subscribeToCase } from "../../services/casesService";

export default function StudentCaseDetails() {
  const { id } = useParams();
  const [item, setItem] = useState(undefined); // undefined = تحميل، null = مش موجودة
  const [error, setError] = useState("");
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    setItem(undefined);
    setError("");
    setRejecting(false);
    return subscribeToCase(id, setItem, (err) => setError(err.code ?? err.message));
  }, [id]);

  const respond = async (accept) => {
    setBusy(true);
    setActionError("");
    try {
      await respondToCase(id, { accept, reason: reason.trim() });
      setRejecting(false);
    } catch (err) {
      setActionError(`حصل خطأ (${err.code ?? err.message})`);
    } finally {
      setBusy(false);
    }
  };

  // الحالة المقبولة ترجّع لـ "حالاتي"، وغير كده ترجّع لـ "الحالات المتاحة"
const isAccepted = !!item && item.status !== CASE_STATUS.SENT;  const back = (
    <Link
      to={isAccepted ? "/student/my-cases" : "/student/cases"}
      className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-primary"
    >
      <ArrowRight size={16} />
      {isAccepted ? "حالاتي" : "الحالات المتاحة"}
    </Link>
  );

  if (error) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="mb-4">{back}</div>
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          الحالة دي مش متاحة ليك أو مش موجودة ({error})
        </p>
      </div>
    );
  }
  if (item === undefined) return <p className="text-slate-500">جاري التحميل...</p>;
  if (item === null) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="mb-4">{back}</div>
        <p className="text-slate-500">الحالة مش موجودة.</p>
      </div>
    );
  }

  const { status } = item;
  const accepted = status === CASE_STATUS.ACCEPTED;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        {back}
        <CaseStatusBadge status={status} />
      </div>

      <div className="rounded-2xl bg-surface p-6 shadow-sm">
        <h1 className="mb-1 text-xl font-bold text-slate-800">
          {item.diagnosis || "تفاصيل الحالة"}
        </h1>
        <p className="mb-4 text-sm text-slate-500">
          مرسلة من:{" "}
          <span className="font-semibold text-slate-700">{item.doctorName || "—"}</span>
        </p>

        <CaseSummary item={item} showPatient={accepted} />

        {!accepted && (
          <p className="mt-2 text-xs text-slate-400">
            اسم المريض ورقمه بيظهروا بعد قبول الحالة.
          </p>
        )}

        <ImageGallery images={item.images} />

        {status === CASE_STATUS.SENT && (
          <div className="mt-5 border-t border-slate-100 pt-4">
            {rejecting && (
              <div className="mb-4">
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  سبب الرفض (اختياري)
                </label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="مثال: الحالة خارج مستوى دراستي"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
            )}

            <div className="flex gap-3">
              {!rejecting ? (
                <>
                  <Button loading={busy} onClick={() => respond(true)}>
                    قبول الحالة
                  </Button>
                  <Button variant="outline" onClick={() => setRejecting(true)}>
                    رفض
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="danger" loading={busy} onClick={() => respond(false)}>
                    تأكيد الرفض
                  </Button>
                  <Button variant="ghost" onClick={() => setRejecting(false)}>
                    إلغاء
                  </Button>
                </>
              )}
            </div>
          </div>
        )}

        {accepted && (
          <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
            قبلتي الحالة دي، وبيانات المريض ظاهرة فوق للتواصل معاه.
          </p>
        )}

        {status === CASE_STATUS.REJECTED && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            رفضتي الحالة دي
            {item.studentResponse ? `. السبب: ${item.studentResponse}` : "."}
          </p>
        )}

        {actionError && <p className="mt-3 text-sm text-red-600">{actionError}</p>}
      </div>
    </div>
  );
}