import clsx from "clsx";
import { Check, GraduationCap, Stethoscope, User } from "lucide-react";
import Button from "../../../components/ui/Button";
import { ROLES } from "../../../constants/roles";

const OPTIONS = [
  {
    value: ROLES.STUDENT,
    icon: GraduationCap,
    title: "طالب طب أسنان",
    desc: "الوصول إلى الحالات التعليمية وتطوير مهاراتك العملية",
  },
  {
    value: ROLES.PATIENT,
    icon: User,
    title: "مريض",
    desc: "احجز موعدك في العيادة وتابع حالة طلبك",
  },
  {
    value: ROLES.DOCTOR,
    icon: Stethoscope,
    title: "طبيب أسنان / عيادة",
    desc: "شارك خبراتك وحالاتك وساهم في تعليم الطلبة",
  },
];

export default function RoleStep({ role, onChange, onNext }) {
  return (
    <div>
      <h1 className="text-center text-2xl font-bold text-slate-800">
        إنشاء حساب جديد
      </h1>
      <p className="mb-6 mt-1 text-center text-slate-500">
        اختر نوع الحساب المناسب لك للمتابعة
      </p>

      <div className="grid gap-4 sm:grid-cols-3">
        {OPTIONS.map(({ value, icon: Icon, title, desc }) => {
          const selected = role === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => onChange(value)}
              className={clsx(
                "flex flex-col items-center gap-3 rounded-xl border-2 p-5 text-center transition-colors",
                selected
                  ? "border-primary bg-primary-soft"
                  : "border-slate-200 bg-white hover:border-primary/50"
              )}
            >
              <Icon size={40} className="text-primary" />
              <span className="font-bold text-slate-800">{title}</span>
              <span className="text-sm text-slate-500">{desc}</span>
              <span
                className={clsx(
                  "mt-auto flex h-6 w-6 items-center justify-center rounded-full border-2",
                  selected
                    ? "border-primary bg-primary text-white"
                    : "border-slate-300"
                )}
              >
                {selected && <Check size={14} />}
              </span>
            </button>
          );
        })}
      </div>

      <Button size="lg" fullWidth className="mt-6" onClick={onNext}>
        التالي
      </Button>
    </div>
  );
}