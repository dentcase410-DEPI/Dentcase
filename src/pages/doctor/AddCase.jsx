import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { ArrowRight, FolderOpen, Save } from "lucide-react";
import Stepper from "../../components/common/Stepper";
import ImageUploader from "../../components/common/ImageUploader";
import Button from "../../components/ui/Button";
import useAuth from "../../hooks/useAuth";
import { getCase, saveCase } from "../../services/casesService";
import BasicStep from "./addCase/BasicStep";
import HistoryStep from "./addCase/HistoryStep";
import DetailsStep from "./addCase/DetailsStep";
import ReviewStep from "./addCase/ReviewStep";
import DraftsPanel from "./addCase/DraftsPanel";

const STEPS = ["البيانات الأساسية", "التاريخ الطبي", "تفاصيل الحالة", "الصور والمرفقات", "مراجعة وإرسال"];

// الحقول اللي بنتحقق منها قبل الانتقال من كل خطوة
const STEP_FIELDS = {
  1: ["patientName", "patientPhone", "birthDate", "gender", "governorate", "city", "source"],
  2: [],
  3: ["diagnosis", "caseType", "specialty", "description", "painLevel", "affectedTeeth"],
  4: [],
};

const DEFAULTS = { hadPreviousTreatments: "no", images: [] };

export default function AddCase() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const draftId = params.get("draft");

  const [step, setStep] = useState(1);
  const [caseId, setCaseId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loadingDraft, setLoadingDraft] = useState(false);
  const [showDrafts, setShowDrafts] = useState(false);
  const [message, setMessage] = useState("");

  const {
    register,
    control,
    watch,
    trigger,
    getValues,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: DEFAULTS });

  // فتح مسودة (أو بدء حالة جديدة لو مفيش draft في العنوان)
  useEffect(() => {
    let cancelled = false;
    setStep(1);
    setMessage("");

    if (!draftId) {
      reset(DEFAULTS);
      setCaseId(null);
      return;
    }

    setLoadingDraft(true);
    getCase(draftId)
      .then((found) => {
        if (cancelled) return;
        if (!found || found.doctorId !== user.uid) {
          setMessage("المسودة مش موجودة");
          return;
        }
        reset({ ...DEFAULTS, ...found.values });
        setCaseId(draftId);
      })
      .catch((err) => !cancelled && setMessage(`تعذر فتح المسودة (${err.code ?? err.message})`))
      .finally(() => !cancelled && setLoadingDraft(false));

    return () => {
      cancelled = true;
    };
  }, [draftId, user.uid, reset]);

  const next = async () => {
    const ok = await trigger(STEP_FIELDS[step]);
    if (ok) setStep((s) => Math.min(s + 1, STEPS.length));
  };

  const persist = async (status) => {
    const id = await saveCase({
      id: caseId,
      doctorId: user.uid,
      doctorName: user.fullName ?? "",
      values: getValues(),
      status,
    });
    setCaseId(id);
    return id;
  };

  const saveDraft = async () => {
    setSaving(true);
    setMessage("");
    try {
      await persist("draft");
      setMessage("تم حفظ المسودة");
    } catch (err) {
      setMessage(`تعذر الحفظ (${err.code ?? err.message})`);
    } finally {
      setSaving(false);
    }
  };

  const submitCase = async () => {
    setMessage("");

    // نتأكد من الخطوات المطلوبة كلها، ونرجع لأول خطوة فيها نقص
    for (const s of [1, 3]) {
      const ok = await trigger(STEP_FIELDS[s]);
      if (!ok) {
        setStep(s);
        return;
      }
    }

    setSaving(true);
    try {
      await persist("review");
      navigate("/doctor/cases/review");
    } catch (err) {
      setMessage(`تعذر الإرسال (${err.code ?? err.message})`);
      setSaving(false);
    }
  };

  const openDraft = (id) => {
    setShowDrafts(false);
    navigate(`/doctor/cases/new?draft=${id}`);
  };

  // لو مسحنا المسودة المفتوحة، نبدأ حالة جديدة فاضية
  const handleDeleted = (id) => {
    if (id === caseId) navigate("/doctor/cases/new");
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/doctor/cases")}
            className="text-slate-500 hover:text-primary"
            aria-label="رجوع"
          >
            <ArrowRight size={22} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-800">إضافة حالة مريض جديدة</h1>
            <p className="text-sm text-slate-500">سجّل بيانات المريض وتشخيص حالته الطبية بالتفصيل</p>
          </div>
        </div>

        <Button variant="outline" onClick={() => setShowDrafts((v) => !v)}>
          <FolderOpen size={16} />
          المسودات
        </Button>
      </div>

      {showDrafts && (
        <DraftsPanel
          doctorId={user.uid}
          currentId={caseId}
          onOpen={openDraft}
          onClose={() => setShowDrafts(false)}
          onDeleted={handleDeleted}
        />
      )}

      <div className="rounded-2xl bg-surface p-6 shadow-sm">
        <Stepper steps={STEPS} current={step} />

        {loadingDraft ? (
          <p className="py-10 text-center text-slate-500">جاري فتح المسودة...</p>
        ) : (
          <>
            {step === 1 && <BasicStep register={register} errors={errors} />}
            {step === 2 && <HistoryStep register={register} watch={watch} />}
            {step === 3 && <DetailsStep register={register} errors={errors} control={control} />}
            {step === 4 && (
              <Controller
                name="images"
                control={control}
                defaultValue={[]}
                render={({ field }) => (
                  <ImageUploader
                    value={field.value ?? []}
                    onChange={field.onChange}
                  />
                )}
              />
            )}
            {step === 5 && <ReviewStep values={watch()} />}
          </>
        )}

        {message && <p className="mt-4 text-sm text-slate-600">{message}</p>}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <Button variant="outline" loading={saving} onClick={saveDraft}>
            <Save size={16} />
            حفظ كمسودة
          </Button>

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate("/doctor/cases")}>
              إلغاء
            </Button>
            {step > 1 && (
              <Button variant="outline" onClick={() => setStep((s) => s - 1)}>
                السابق
              </Button>
            )}
            {step < STEPS.length ? (
              <Button onClick={next}>التالي</Button>
            ) : (
              <Button loading={saving} onClick={submitCase}>
                إرسال الحالة
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}