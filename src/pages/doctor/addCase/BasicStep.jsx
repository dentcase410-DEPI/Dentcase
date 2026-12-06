import { MapPin, Phone, User } from "lucide-react";
import Input from "../../../components/ui/Input";
import Select from "../../../components/ui/Select";
import { GOVERNORATES } from "../../../constants/governorates";
import { REFERRAL_SOURCES } from "../../../constants/caseOptions";
import { RULES } from "../../public/register/rules";

export default function BasicStep({ register, errors }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Input
        label="الاسم الكامل للمريض"
        icon={User}
        error={errors.patientName?.message}
        {...register("patientName", { required: "الاسم مطلوب" })}
      />
      <Input
        label="رقم الهاتف"
        icon={Phone}
        placeholder="01xxxxxxxxx"
        error={errors.patientPhone?.message}
        {...register("patientPhone", RULES.phone)}
      />
      <Input
        label="تاريخ الميلاد"
        type="date"
        error={errors.birthDate?.message}
        {...register("birthDate", { required: "تاريخ الميلاد مطلوب" })}
      />

      <div>
        <span className="mb-1 block text-sm font-semibold text-slate-700">النوع</span>
        <div className="flex gap-6 pt-2 text-sm text-slate-700">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              value="female"
              className="accent-primary"
              {...register("gender", { required: "النوع مطلوب" })}
            />
            أنثى
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" value="male" className="accent-primary" {...register("gender")} />
            ذكر
          </label>
        </div>
        {errors.gender && (
          <p className="mt-1 text-xs text-red-600">{errors.gender.message}</p>
        )}
      </div>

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
        error={errors.city?.message}
        {...register("city", { required: "المدينة مطلوبة" })}
      />
      <Input
        label="العنوان التفصيلي"
        className="sm:col-span-2"
        {...register("address")}
      />

      <Input label="المهنة / الوظيفة" {...register("profession")} />
      <Input label="جهة الإحالة (إن وجدت)" {...register("referralEntity")} />

      <div className="sm:col-span-2">
        <span className="mb-1 block text-sm font-semibold text-slate-700">مصدر الحالة</span>
        <div className="flex flex-wrap gap-6 pt-1 text-sm text-slate-700">
          {REFERRAL_SOURCES.map((s) => (
            <label key={s.value} className="flex items-center gap-2">
              <input
                type="radio"
                value={s.value}
                className="accent-primary"
                {...register("source", { required: "مصدر الحالة مطلوب" })}
              />
              {s.label}
            </label>
          ))}
        </div>
        {errors.source && (
          <p className="mt-1 text-xs text-red-600">{errors.source.message}</p>
        )}
      </div>
    </div>
  );
}