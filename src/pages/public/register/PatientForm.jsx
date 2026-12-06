import { useForm } from "react-hook-form";
import { Mail, Phone, User } from "lucide-react";
import Input from "../../../components/ui/Input";
import PasswordInput from "../../../components/ui/PasswordInput";
import Select from "../../../components/ui/Select";
import { GOVERNORATES } from "../../../constants/governorates";
import { RULES, confirmRule } from "./rules";
import FormFooter from "./FormFooter";

export default function PatientForm({ onSubmit, onBack, submitting, serverError }) {
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm();

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="grid gap-4 sm:grid-cols-2"
    >
      <Input
        label="الاسم الكامل"
        icon={User}
        placeholder="مثال: سارة أحمد محمد"
        error={errors.fullName?.message}
        {...register("fullName", { required: "الاسم مطلوب" })}
      />
      <Input
        label="البريد الإلكتروني"
        type="email"
        icon={Mail}
        placeholder="example@mail.com"
        error={errors.email?.message}
        {...register("email", RULES.email)}
      />
      <Input
        label="رقم الهاتف"
        icon={Phone}
        placeholder="01xxxxxxxxx"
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
      <PasswordInput
        label="كلمة المرور"
        placeholder="••••••••"
        error={errors.password?.message}
        {...register("password", RULES.password)}
      />
      <PasswordInput
        label="تأكيد كلمة المرور"
        placeholder="••••••••"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword", confirmRule(getValues))}
      />

      <FormFooter
        register={register}
        errors={errors}
        serverError={serverError}
        submitting={submitting}
        onBack={onBack}
      />
    </form>
  );
}