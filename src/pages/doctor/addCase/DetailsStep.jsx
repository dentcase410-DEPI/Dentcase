import { Controller } from "react-hook-form";
import Select from "../../../components/ui/Select";
import {
  CASE_TYPES,
  DIAGNOSES,
  PAIN_LEVELS,
  SPECIALTIES,
} from "../../../constants/caseOptions";
import ToothChart from "./ToothChart";

export default function DetailsStep({ register, errors, control }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="flex flex-col gap-4">
        <Select
          label="التشخيص المبدئي"
          error={errors.diagnosis?.message}
          {...register("diagnosis", { required: "التشخيص مطلوب" })}
        >
          <option value="">اختر التشخيص</option>
          {DIAGNOSES.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </Select>

        <Select
          label="نوع الحالة"
          error={errors.caseType?.message}
          {...register("caseType", { required: "نوع الحالة مطلوب" })}
        >
          <option value="">اختر نوع الحالة</option>
          {CASE_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </Select>

        <Select
          label="التخصص المرتبط"
          error={errors.specialty?.message}
          {...register("specialty", { required: "التخصص مطلوب" })}
        >
          <option value="">اختر التخصص</option>
          {SPECIALTIES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </Select>

        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-700">
            وصف الحالة بالتفصيل <span className="text-red-600">*</span>
          </label>
          <textarea
            rows={4}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
            {...register("description", {
              required: "وصف الحالة مطلوب",
              minLength: { value: 10, message: "اكتب 10 حروف على الأقل" },
            })}
          />
          {errors.description && (
            <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
          )}
        </div>

        <div>
          <span className="mb-1 block text-sm font-semibold text-slate-700">
            درجة الألم (حسب وصف المريض)
          </span>
          <div className="flex flex-wrap gap-5 text-sm text-slate-700">
            {PAIN_LEVELS.map((p) => (
              <label key={p.value} className="flex items-center gap-2">
                <input
                  type="radio"
                  value={p.value}
                  className="accent-primary"
                  {...register("painLevel", { required: "درجة الألم مطلوبة" })}
                />
                {p.label}
              </label>
            ))}
          </div>
          {errors.painLevel && (
            <p className="mt-1 text-xs text-red-600">{errors.painLevel.message}</p>
          )}
        </div>
      </div>

      <Controller
        name="affectedTeeth"
        control={control}
        defaultValue={[]}
        rules={{
          validate: (v) => (v && v.length > 0) || "اختاري سن واحد على الأقل",
        }}
        render={({ field, fieldState }) => (
          <ToothChart
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />
    </div>
  );
}