import { useForm } from "react-hook-form";
import { Building2, Mail, MapPin, Phone, User } from "lucide-react";
import Input from "../../../components/ui/Input";
import PasswordInput from "../../../components/ui/PasswordInput";
import Select from "../../../components/ui/Select";
import { GOVERNORATES } from "../../../constants/governorates";
import { RULES, confirmRule } from "./rules";
import FormFooter from "./FormFooter";

export default function DoctorForm({ onSubmit, onBack, submitting, serverError }) {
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
        label="اسم الدكتور"
        icon={User}
        placeholder="مثال: د. أحمد محمد علي"
        error={errors.fullName?.message}
        {...register("fullName", { required: "الاسم مطلوب" })}
      />
      <Input
        label="اسم العيادة / المركز"
        icon={Building2}
        placeholder="مثال: Smile Dental Clinic"
        error={errors.clinicName?.message}
        {...register("clinicName", { required: "اسم العيادة مطلوب" })}
      />
      <Input
        label="البريد الإلكتروني"
        type="email"
        icon={Mail}
        placeholder="clinic@example.com"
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
      <Input
        label="الجامعة التابعة (إن وجدت)"
        placeholder="اختياري"
        {...register("university")}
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
        label="المدينة / المنطقة"
        icon={MapPin}
        placeholder="مثال: مدينة نصر"
        error={errors.city?.message}
        {...register("city", { required: "المدينة مطلوبة" })}
      />
      <Input
        label="العنوان التفصيلي"
        placeholder="اكتب العنوان بالتفصيل"
        error={errors.address?.message}
        {...register("address", { required: "العنوان مطلوب" })}
      />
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