import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Mail } from "lucide-react";
import AuthLayout from "../../components/layout/AuthLayout";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { resetPassword } from "../../services/authService";

function resetErrorMessage(err) {
  switch (err?.code) {
    case "auth/invalid-email":
      return "صيغة البريد الإلكتروني غير صحيحة";
    case "auth/user-not-found":
      return "هذا البريد الإلكتروني غير مسجل بالفعل";
    case "auth/too-many-requests":
      return "محاولات كثيرة، حاول مرة أخرى بعد قليل";
    case "auth/network-request-failed":
      return "تأكد من اتصالك بالإنترنت";
    default:
      return "حدث خطأ، حاول مرة أخرى";
  }
}

export default function ForgotPassword() {
  const [serverError, setServerError] = useState("");
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async ({ email }) => {
    setServerError("");
    setSent(false);
    try {
      await resetPassword(email.trim());
      setSent(true);
    } catch (err) {
      setServerError(resetErrorMessage(err));
    }
  };

  return (
    <AuthLayout subtitle="أدخل بريدك الإلكتروني وسنرسل لك رابط إعادة تعيين كلمة المرور">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <Input
          label="البريد الإلكتروني"
          type="email"
          icon={Mail}
          placeholder="example@university.edu"
          error={errors.email?.message}
          {...register("email", { required: "البريد الإلكتروني مطلوب" })}
        />

        {serverError && <p className="text-sm text-red-600">{serverError}</p>}

        {sent && (
          <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
            تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني. تحقق من
            صندوق الوارد أو الرسائل غير المرغوبة (Spam).
          </p>
        )}

        <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
          إرسال رابط إعادة التعيين
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500">
        تذكرت كلمة المرور؟{" "}
        <Link to="/login" className="font-semibold text-primary underline">
          تسجيل الدخول
        </Link>
      </p>
    </AuthLayout>
  );
}