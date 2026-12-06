import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Building2, IdCard, Mail, Phone, User } from "lucide-react";
import Input from "../../../components/ui/Input";
import PasswordInput from "../../../components/ui/PasswordInput";
import Select from "../../../components/ui/Select";
import { GOVERNORATES } from "../../../constants/governorates";
import { ACADEMIC_YEARS } from "../../../constants/academicYears";
import { RULES, confirmRule } from "./rules";
import FormFooter from "./FormFooter";
import ClinicSelect from "./ClinicSelect";

const MAX_MB = 10;

export default function StudentForm({ onSubmit, onBack, submitting, serverError }) {
  const {
    register,
    control,
    watch,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm();

  // معاينة صورة الكارنيه
  const idFile = watch("idCard")?.[0];
  const [preview, setPreview] = useState("");
  useEffect(() => {
    if (!idFile || !idFile.type?.startsWith("image/")) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(idFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [idFile]);

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="grid gap-4 sm:grid-cols-2"
    >
      <Input
        label="الاسم الكامل"
        icon={User}
        placeholder="مثال: أحمد محمد علي"
        error={errors.fullName?.message}
        {...register("fullName", { required: "الاسم مطلوب" })}
      />
      <Input
        label="البريد الإلكتروني"
        type="email"
        icon={Mail}
        placeholder="example@univ.edu.eg"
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
      <Input
        label="الجامعة"
        icon={Building2}
        placeholder="مثال: جامعة القاهرة"
        error={errors.university?.message}
        {...register("university", { required: "الجامعة مطلوبة" })}
      />
      <Input
        label="الكلية"
        placeholder="مثال: كلية طب الأسنان"
        error={errors.college?.message}
        {...register("college", { required: "الكلية مطلوبة" })}
      />
      <Select
        label="الفرقة الدراسية"
        className="sm:col-span-2"
        error={errors.academicYear?.message}
        {...register("academicYear", { required: "الفرقة الدراسية مطلوبة" })}
      >
        <option value="">اختر الفرقة الدراسية</option>
        {ACADEMIC_YEARS.map((y) => (
          <option key={y.value} value={y.value}>{y.label}</option>
        ))}
      </Select>

      <div className="sm:col-span-2">
        <Controller
          name="clinicId"
          control={control}
          defaultValue=""
          rules={{ required: "اختاري العيادة" }}
          render={({ field, fieldState }) => (
            <ClinicSelect
              governorate={watch("governorate")}
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
            />
          )}
        />
      </div>

      {/* كارنيه الجامعة */}
      <div className="sm:col-span-2">
        <label className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
          <IdCard size={16} className="text-primary" />
          صورة كارنيه الجامعة <span className="text-red-600">*</span>
        </label>
        <input
          type="file"
          accept="image/*"
          className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-600 file:me-3 file:rounded-md file:border-0 file:bg-primary-soft file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-primary"
          {...register("idCard", {
            required: "ارفع صورة الكارنيه",
            validate: {
              type: (f) =>
                !f?.[0] || f[0].type.startsWith("image/") || "الملف لازم يكون صورة",
              size: (f) =>
                !f?.[0] ||
                f[0].size <= MAX_MB * 1024 * 1024 ||
                `حجم الصورة أكبر من ${MAX_MB} ميجا`,
            },
          })}
        />
        <p className="mt-1 text-xs text-slate-500">
          الصورة بتظهر لدكتور العيادة اللي اخترتها عشان يراجع طلبك ويقبله.
        </p>
        {errors.idCard && (
          <p className="mt-1 text-xs text-red-600">{errors.idCard.message}</p>
        )}
        {preview && (
          <img
            src={preview}
            alt="معاينة الكارنيه"
            className="mt-3 max-h-48 rounded-lg border border-slate-200 object-contain"
          />
        )}
      </div>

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