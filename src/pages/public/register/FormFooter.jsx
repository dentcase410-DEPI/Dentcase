import Button from "../../../components/ui/Button";

export default function FormFooter({
  register,
  errors,
  serverError,
  submitting,
  onBack,
}) {
  return (
    <div className="flex flex-col gap-4 sm:col-span-2">
      <div>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            className="h-4 w-4 accent-primary"
            {...register("terms", { required: "لازم الموافقة على الشروط" })}
          />
          أوافق على سياسة الخصوصية وشروط استخدام المنصة
        </label>
        {errors.terms && (
          <p className="mt-1 text-xs text-red-600">{errors.terms.message}</p>
        )}
      </div>

      {serverError && <p className="text-sm text-red-600">{serverError}</p>}

      <div className="flex gap-3">
        <Button variant="outline" size="lg" onClick={onBack} className="flex-1">
          السابق
        </Button>
        <Button type="submit" size="lg" loading={submitting} className="flex-[2]">
          إنشاء الحساب
        </Button>
      </div>
    </div>
  );
}