import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Building2, Phone, User } from "lucide-react";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import useAuth from "../../hooks/useAuth";
import { GOVERNORATES } from "../../constants/governorates";
import { ACADEMIC_YEARS } from "../../constants/academicYears";
import { RULES } from "../public/register/rules";
import { getProfileDoc, saveStudentProfile } from "../../services/profileService";

export default function Profile() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [readOnly, setReadOnly] = useState({ email: "", clinicName: "" });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null); // { ok, text }

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      getProfileDoc("users", user.uid),
      getProfileDoc("students", user.uid),
    ])
      .then(([u, s]) => {
        if (cancelled) return;
        reset({
          fullName: u?.fullName ?? "",
          phone: u?.phone ?? "",
          governorate: u?.governorate ?? "",
          university: s?.university ?? "",
          college: s?.college ?? "",
          academicYear: s?.academicYear ? String(s.academicYear) : "",
        });
        setReadOnly({ email: u?.email ?? "", clinicName: s?.clinicName ?? "" });
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.code ?? err.message);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user.uid, reset]);

  const onSubmit = async (values) => {
    setMessage(null);
    setSaving(true);
    try {
      const clean = {
        ...values,
        fullName: values.fullName.trim(),
        university: values.university.trim(),
        college: values.college.trim(),
      };
      await saveStudentProfile(user.uid, clean);
      reset(clean);
      setMessage({ ok: true, text: "تم حفظ التعديلات" });
    } catch (err) {
      setMessage({ ok: false, text: `تعذر الحفظ (${err.code ?? err.message})` });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-slate-500">جاري التحميل...</p>;

  if (loadError) {
    return (
      <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
        حصل خطأ في تحميل البيانات ({loadError})
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-bold text-slate-800">الملف الشخصي</h1>

      <div className="mb-4 grid gap-3 rounded-2xl bg-surface p-5 shadow-sm sm:grid-cols-2">
        <div>
          <p className="text-xs text-slate-500">البريد الإلكتروني</p>
          <p className="text-sm font-semibold text-slate-800" dir="ltr">
            {readOnly.email || "—"}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">العيادة التابع لها</p>
          <p className="text-sm font-semibold text-slate-800">
            {readOnly.clinicName || "—"}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="grid gap-4 rounded-2xl bg-surface p-5 shadow-sm sm:grid-cols-2"
      >
        <Input
          label="الاسم الكامل"
          icon={User}
          error={errors.fullName?.message}
          {...register("fullName", { required: "الاسم مطلوب" })}
        />
        <Input
          label="رقم الهاتف"
          icon={Phone}
          error={errors.phone?.message}
          {...register("phone", RULES.phone)}
        />
        <Select
          label="المحافظة"
          error={errors.governorate?.message}
          {...register("governorate", { required: "المحافظة مطلوبة" })}
        >
          <option value="">اختر المحافظة</option>
          {GOVERNORATES.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </Select>
        <Input
          label="الجامعة"
          icon={Building2}
          error={errors.university?.message}
          {...register("university", { required: "الجامعة مطلوبة" })}
        />
        <Input
          label="الكلية"
          error={errors.college?.message}
          {...register("college", { required: "الكلية مطلوبة" })}
        />
        <Select
          label="الفرقة الدراسية"
          error={errors.academicYear?.message}
          {...register("academicYear", { required: "الفرقة الدراسية مطلوبة" })}
        >
          <option value="">اختر الفرقة الدراسية</option>
          {ACADEMIC_YEARS.map((y) => (
            <option key={y.value} value={y.value}>{y.label}</option>
          ))}
        </Select>

        {message && (
          <p
            className={`text-sm sm:col-span-2 ${
              message.ok ? "text-emerald-700" : "text-red-600"
            }`}
          >
            {message.text}
          </p>
        )}

        <div className="sm:col-span-2">
          <Button type="submit" size="lg" loading={saving}>
            حفظ التعديلات
          </Button>
        </div>
      </form>
    </div>
  );
}