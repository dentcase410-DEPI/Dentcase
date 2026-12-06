import Input from "../../../components/ui/Input";
import {
  ALLERGIES,
  CHRONIC_DISEASES,
  CURRENT_MEDS,
} from "../../../constants/caseOptions";

const today = new Date().toISOString().slice(0, 10);

function CheckGroup({ title, name, options, detailsName, register }) {
  return (
    <fieldset className="rounded-xl border border-slate-200 p-4">
      <legend className="px-2 text-sm font-bold text-slate-700">{title}</legend>
      <div className="flex flex-col gap-2 text-sm text-slate-700">
        {options.map((o) => (
          <label key={o} className="flex items-center gap-2">
            <input
              type="checkbox"
              value={o}
              className="h-4 w-4 accent-primary"
              {...register(name)}
            />
            {o}
          </label>
        ))}
      </div>
      <input
        placeholder="اذكر التفاصيل"
        className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-primary"
        {...register(detailsName)}
      />
    </fieldset>
  );
}

export default function HistoryStep({ register, watch }) {
  const hadTreatments = watch("hadPreviousTreatments") === "yes";

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-3">
        <CheckGroup
          title="هل يوجد أمراض مزمنة؟"
          name="chronicDiseases"
          options={CHRONIC_DISEASES}
          detailsName="chronicDetails"
          register={register}
        />
        <CheckGroup
          title="الأدوية الحالية"
          name="currentMeds"
          options={CURRENT_MEDS}
          detailsName="medsDetails"
          register={register}
        />
        <CheckGroup
          title="الحساسية"
          name="allergies"
          options={ALLERGIES}
          detailsName="allergiesDetails"
          register={register}
        />
      </div>

      <fieldset className="rounded-xl border border-slate-200 p-4">
        <legend className="px-2 text-sm font-bold text-slate-700">التاريخ السني</legend>
        <p className="mb-2 text-sm text-slate-700">هل هناك علاجات سابقة؟</p>
        <div className="mb-3 flex gap-6 text-sm text-slate-700">
          <label className="flex items-center gap-2">
            <input type="radio" value="no" defaultChecked className="accent-primary" {...register("hadPreviousTreatments")} />
            لا
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" value="yes" className="accent-primary" {...register("hadPreviousTreatments")} />
            نعم
          </label>
        </div>

        {hadTreatments && (
          <textarea
            rows={3}
            placeholder="اذكر تفاصيل العلاجات السابقة"
            className="mb-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-primary"
            {...register("previousTreatmentsDetails")}
          />
        )}

        <Input
          label="تاريخ آخر زيارة"
          type="date"
          max={today}
          {...register("lastVisitDate")}
        />
      </fieldset>
    </div>
  );
}