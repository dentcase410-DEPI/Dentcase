import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { MapPin } from "lucide-react";
import AuthLayout from "../../components/layout/AuthLayout";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import useAuth from "../../hooks/useAuth";
import { ROLES } from "../../constants/roles";
import { createBooking } from "../../services/bookingService";
import { getClinicsByGovernorate } from "../../services/clinicsService";
import { homePathFor } from "../../routes/roleRedirect";

const today = new Date().toISOString().slice(0, 10);

function Notice({ title, children }) {
  return (
    <div className="flex flex-col items-center gap-3 py-6 text-center">
      <h1 className="text-xl font-bold text-slate-800">{title}</h1>
      <div className="text-slate-500">{children}</div>
    </div>
  );
}

export default function Book() {
  const { user, role, loading } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [clinics, setClinics] = useState(null); // null = جاري التحميل
  const [clinicsError, setClinicsError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  // عيادات محافظة المريض (الموافق عليها بس)
  const governorate = user?.governorate;
  useEffect(() => {
    if (!governorate) {
      setClinics([]);
      return;
    }
    let cancelled = false;
    setClinics(null);
    setClinicsError("");
    getClinicsByGovernorate(governorate)
      .then((list) => {
        if (!cancelled) setClinics(list);
      })
      .catch((err) => {
        if (cancelled) return;
        setClinicsError(err.code ?? err.message);
        setClinics([]);
      });
    return () => {
      cancelled = true;
    };
  }, [governorate]);

  const selectedClinic = clinics?.find((c) => c.id === watch("clinicId"));

  const onSubmit = async (values) => {
    setServerError("");
    const clinic = clinics?.find((c) => c.id === values.clinicId);
    if (!clinic) {
      setServerError("اختار العيادة");
      return;
    }
    setSubmitting(true);
    try {
      await createBooking({
        patientId: user.uid,
        patientName: user.fullName ?? "",
        phone: user.phone ?? "",
        governorate: user.governorate ?? "",
        clinicId: clinic.id,
        clinicName: clinic.clinicName ?? "",
        complaint: values.complaint.trim(),
        date: values.date,
        time: values.time,
      });
      navigate("/patient/my-booking");
    } catch (err) {
      setServerError(`تعذر إرسال الطلب (${err.code ?? err.message})`);
    } finally {
      setSubmitting(false);
    }
  };

  const currentRole = role ?? user?.role;
  const isPatient = !!user && currentRole === ROLES.PATIENT;

  let content;
  if (loading) {
    content = <p className="py-6 text-center text-slate-500">جاري التحميل...</p>;
  } else if (!user) {
    content = (
      <Notice title="سجّل دخولك لحجز موعد">
        <p>لازم يكون عندك حساب مريض عشان تقدر تبعت طلب حجز.</p>
        <div className="mt-4 flex justify-center gap-3">
          <Link to="/login">
            <Button>تسجيل الدخول</Button>
          </Link>
          <Link to="/register">
            <Button variant="outline">إنشاء حساب</Button>
          </Link>
        </div>
      </Notice>
    );
  } else if (currentRole !== ROLES.PATIENT) {
    content = (
      <Notice title="الحجز متاح لحسابات المرضى فقط">
        <Link
          to={homePathFor(currentRole)}
          className="font-semibold text-primary underline"
        >
          الرجوع للوحة التحكم
        </Link>
      </Notice>
    );
  } else {
    content = (
      <>
        <h1 className="text-center text-2xl font-bold text-slate-800">
          احجز موعد
        </h1>
        <p className="mb-6 mt-1 text-center text-slate-500">
          اختار العيادة واكتب شكواك، وهيتم الرد عليك بعد مراجعة الطلب
        </p>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-4"
        >
          {/* العيادة */}
          <div>
            <Select
              label={`العيادة${governorate ? ` (${governorate})` : ""}`}
              error={errors.clinicId?.message}
              disabled={clinics === null || clinics.length === 0}
              {...register("clinicId", { required: "اختار العيادة" })}
            >
              <option value="">
                {clinics === null ? "جاري تحميل العيادات..." : "اختار العيادة"}
              </option>
              {(clinics ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.clinicName}
                  {c.city ? ` - ${c.city}` : ""}
                </option>
              ))}
            </Select>

            {selectedClinic?.address && (
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <MapPin size={12} />
                {selectedClinic.address}
              </p>
            )}
            {clinics && clinics.length === 0 && !clinicsError && (
              <p className="mt-1 text-xs text-amber-700">
                {governorate
                  ? `مفيش عيادات متاحة في ${governorate} دلوقتي.`
                  : "محافظتك مش متسجلة في حسابك، فمش هنقدر نعرض العيادات."}
              </p>
            )}
            {clinicsError && (
              <p className="mt-1 text-xs text-red-600">
                تعذر تحميل العيادات ({clinicsError})
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              وصف الشكوى
            </label>
            <textarea
              rows={4}
              placeholder="مثال: ألم في الضرس السفلي من أسبوع"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
              {...register("complaint", {
                required: "وصف الشكوى مطلوب",
                minLength: { value: 10, message: "اكتب 10 حروف على الأقل" },
              })}
            />
            {errors.complaint && (
              <p className="mt-1 text-xs text-red-600">
                {errors.complaint.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Input
                label="تاريخ الموعد"
                type="date"
                min={today}
                {...register("date", { required: "اختار التاريخ" })}
              />
              {errors.date && (
                <p className="mt-1 text-xs text-red-600">{errors.date.message}</p>
              )}
            </div>
            <div>
              <Input
                label="الوقت المناسب"
                type="time"
                {...register("time", { required: "اختار الوقت" })}
              />
              {errors.time && (
                <p className="mt-1 text-xs text-red-600">{errors.time.message}</p>
              )}
            </div>
          </div>

          {serverError && <p className="text-sm text-red-600">{serverError}</p>}

          <Button
            type="submit"
            size="lg"
            fullWidth
            loading={submitting}
            disabled={!clinics || clinics.length === 0}
          >
            إرسال الطلب
          </Button>
        </form>
      </>
    );
  }

  return (
    <AuthLayout
      wide
      backTo={isPatient ? "/patient/my-booking" : "/"}
      backLabel={isPatient ? "العودة لحجوزاتي" : "العودة للرئيسية"}
    >
      <div className="mx-auto max-w-xl">{content}</div>
    </AuthLayout>
  );
}