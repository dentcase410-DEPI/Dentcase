import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Mail } from "lucide-react";
import AuthLayout from "../../components/layout/AuthLayout";
import Input from "../../components/ui/Input";
import PasswordInput from "../../components/ui/PasswordInput";
import Button from "../../components/ui/Button";
import useAuth from "../../hooks/useAuth";
import { loginUser, authErrorMessage } from "../../services/authService";
import { homePathFor } from "../../routes/roleRedirect";

export default function Login() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  // لو المستخدم داخل بالفعل، وديه لصفحته
  useEffect(() => {
    if (user) navigate(homePathFor(user.role), { replace: true });
  }, [user, navigate]);

  const onSubmit = async ({ email, password }) => {
    setServerError("");
    try {
      await loginUser(email, password);
    } catch (err) {
      setServerError(authErrorMessage(err));
    }
  };

  return (
    <AuthLayout subtitle="سجل الدخول لمتابعة رحلتك في عالم طب الأسنان">
      {/* التبويبات */}
      <div className="mb-6 grid grid-cols-2 rounded-lg bg-slate-100 p-1 text-sm font-semibold">
        <span className="rounded-md bg-white py-2 text-center text-primary shadow-sm">
          تسجيل الدخول
        </span>
        <Link
          to="/register"
          className="py-2 text-center text-slate-500 hover:text-primary"
        >
          إنشاء حساب
        </Link>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <Input
          label="البريد الإلكتروني"
          type="email"
          icon={Mail}
          placeholder="example@university.edu"
          error={errors.email?.message}
          {...register("email", { required: "البريد الإلكتروني مطلوب" })}
        />

        <PasswordInput
          label="كلمة المرور"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register("password", { required: "كلمة المرور مطلوبة" })}
        />

        <div className="-mt-2 text-start">
          <Link
            to="/forgot-password"
            className="text-sm font-semibold text-primary hover:underline"
          >
            هل نسيت كلمة المرور؟
          </Link>
        </div>

        {serverError && <p className="text-sm text-red-600">{serverError}</p>}

        <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
          تسجيل الدخول
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500">
        ليس لديك حساب؟{" "}
        <Link to="/register" className="font-semibold text-primary underline">
          إنشاء حساب
        </Link>
      </p>
    </AuthLayout>
  );
}