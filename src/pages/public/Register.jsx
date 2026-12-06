import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import AuthLayout from "../../components/layout/AuthLayout";
import Stepper from "../../components/common/Stepper";
import Button from "../../components/ui/Button";
import useAuth from "../../hooks/useAuth";
import { ROLES } from "../../constants/roles";
import { registerUser, authErrorMessage } from "../../services/authService";
import { uploadImage } from "../../services/imageService";
import { homePathFor } from "../../routes/roleRedirect";
import RoleStep from "./register/RoleStep";
import StudentForm from "./register/StudentForm";
import DoctorForm from "./register/DoctorForm";
import PatientForm from "./register/PatientForm";

const STEPS = ["نوع الحساب", "البيانات الأساسية", "إكمال التسجيل"];

const TITLES = {
  [ROLES.STUDENT]: "إنشاء حساب طالب",
  [ROLES.PATIENT]: "إنشاء حساب مريض",
  [ROLES.DOCTOR]: "إنشاء حساب طبيب / عيادة",
};

// الحقول اللي بتتخزن في مستند الدور (students أو clinics)
const PROFILE_FIELDS = {
  [ROLES.STUDENT]: ["university", "college", "academicYear", "clinicId"],
  [ROLES.DOCTOR]: ["clinicName", "university", "city", "address"],
  [ROLES.PATIENT]: [],
};

export default function Register() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState(ROLES.STUDENT);
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const registering = useRef(false);

  // لو داخل بالفعل (ومش في نص عملية التسجيل)، وديه لصفحته
  useEffect(() => {
    if (user && !registering.current) {
      navigate(homePathFor(user.role), { replace: true });
    }
  }, [user, navigate]);

  const handleRegister = async (values) => {
    setServerError("");
    setSubmitting(true);
    registering.current = true;

    const profile = Object.fromEntries(
      PROFILE_FIELDS[role].map((key) => [key, values[key] ?? ""])
    );

    if (role === ROLES.STUDENT) {
      profile.academicYear = Number(profile.academicYear);

      // رفع صورة الكارنيه الأول (لو فشل مبنعملش الحساب)
      try {
        const { url } = await uploadImage(values.idCard?.[0]);
        profile.idCardUrl = url;
      } catch (err) {
        registering.current = false;
        setServerError(err.message || "تعذر رفع صورة الكارنيه");
        setSubmitting(false);
        return;
      }
    }

    try {
      await registerUser({
        role,
        email: values.email,
        password: values.password,
        fullName: values.fullName,
        phone: values.phone,
        governorate: values.governorate,
        profile,
      });
      setStep(3);
    } catch (err) {
      registering.current = false;
      setServerError(authErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const formProps = {
    onSubmit: handleRegister,
    onBack: () => {
      setServerError("");
      setStep(1);
    },
    submitting,
    serverError,
  };

  const isStudent = role === ROLES.STUDENT;

  return (
    <AuthLayout wide>
      <Stepper steps={STEPS} current={step} />

      {step === 1 && (
        <RoleStep role={role} onChange={setRole} onNext={() => setStep(2)} />
      )}

      {step === 2 && (
        <>
          <h1 className="mb-6 text-center text-xl font-bold text-slate-800">
            {TITLES[role]}
          </h1>
          {role === ROLES.STUDENT && <StudentForm {...formProps} />}
          {role === ROLES.DOCTOR && <DoctorForm {...formProps} />}
          {role === ROLES.PATIENT && <PatientForm {...formProps} />}
        </>
      )}

      {step === 3 && (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-white">
            <Check size={32} />
          </span>
          <h1 className="text-2xl font-bold text-slate-800">
            {isStudent ? "تم إرسال طلب التسجيل" : "تم إنشاء حسابك بنجاح"}
          </h1>
          <p className="max-w-sm text-slate-500">
            {isStudent
              ? "طلبك وصل لعيادتك، وهتقدر تدخل لوحة التحكم أول ما الدكتور يقبله."
              : "أهلاً بك في DentCase"}
          </p>
          <Button
            size="lg"
            className="mt-2"
            onClick={() => navigate(homePathFor(user?.role ?? role))}
          >
            {isStudent ? "متابعة" : "الانتقال إلى لوحة التحكم"}
          </Button>
        </div>
      )}

      {step !== 3 && (
        <p className="mt-6 text-center text-sm text-slate-500">
          عندك حساب؟{" "}
          <Link to="/login" className="font-semibold text-primary underline">
            تسجيل الدخول
          </Link>
        </p>
      )}
    </AuthLayout>
  );
}