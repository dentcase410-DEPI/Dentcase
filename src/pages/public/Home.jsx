import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Check,
  ChevronDown,
  ClipboardList,
  FileText,
  GraduationCap,
  Search,
  Stethoscope,
  UserCheck,
  Users,
} from "lucide-react";
import clsx from "clsx";
import { ToothIcon } from "../../components/common/Logo";

// أرقام تجريبية لحد ما المنصة تشتغل بجد، بدّليها بعدين
const STATS = [
  { icon: GraduationCap, value: "10+", label: "جامعات" },
  { icon: Building2, value: "30+", label: "عيادة وطبيب" },
  { icon: Users, value: "1000+", label: "طالب مسجل" },
  { icon: FileText, value: "500+", label: "حالة متاحة" },
];

const STEPS = [
  {
    icon: Search,
    title: "ابحث عن حالة",
    desc: "المريض بيحجز موعد، والدكتور بيضيف حالات، والطلاب بيشوفوا المتاح ليهم.",
  },
  {
    icon: UserCheck,
    title: "تواصل واحجز",
    desc: "الدكتور بيراجع الطلب ويوجّهه لطالب مناسب، والطالب بيقبل الموعد.",
  },
  {
    icon: Stethoscope,
    title: "ابدأ التدريب",
    desc: "الجلسة بتتم تحت إشراف الدكتور، وبعدها المريض بيقيّم تجربته.",
  },
];

const FEATURES = [
  {
    icon: Users,
    title: "للمرضى",
    card: "border-amber-100 bg-amber-50",
    iconTone: "bg-amber-100 text-amber-700",
    check: "text-amber-600",
    points: [
      "حجز موعد بالتاريخ والوقت المناسبين ليك.",
      "متابعة حالة طلبك لحظة بلحظة.",
      "طالب بيعالجك تحت إشراف دكتور متخصص.",
      "تقييم تجربتك بعد الجلسة.",
    ],
  },
  {
    icon: GraduationCap,
    title: "للطلاب",
    card: "border-emerald-100 bg-emerald-50",
    iconTone: "bg-emerald-100 text-emerald-700",
    check: "text-emerald-600",
    points: [
      "حالات وحجوزات حقيقية من عيادتك.",
      "قبول أو رفض الطلبات من مكان واحد.",
      "جدول مواعيد منظم لجلساتك.",
      "تقييمات المرضى بتبني سجلك.",
    ],
  },
  {
    icon: ClipboardList,
    title: "للأطباء",
    card: "border-sky-100 bg-sky-50",
    iconTone: "bg-sky-100 text-sky-700",
    check: "text-sky-600",
    points: [
      "مراجعة الحجوزات وتوزيعها على طلابك.",
      "إضافة حالات وإرسالها للطلاب.",
      "تقارير وأداء كل طالب.",
      "آراء وشكاوى المرضى.",
    ],
  },
];

const FAQ = [
  {
    q: "إيه هي DentCase؟",
    a: "منصة بتربط المرضى بعيادات طب الأسنان وطلاب الطب. المريض بيحجز، والدكتور بيراجع ويوجّه الحالة لطالب مناسب، والطالب بيتدرب تحت إشراف الدكتور.",
  },
  {
    q: "هل تكلفة العلاج محددة؟",
    a: "المنصة بتربطك بالعيادة وبتنظم الحجز، وتفاصيل التكلفة بتتحدد مع العيادة نفسها.",
  },
  {
    q: "كيف يتم التأكد من تأهيل الطالب؟",
    a: "الطالب بيسجل تحت عيادة معينة، والدكتور هو اللي بيختار الطالب المناسب لكل حجز أو حالة، وبيشرف على الجلسة.",
  },
  {
    q: "هل يمكنني إلغاء أو تعديل الموعد؟",
    a: "الدكتور بيراجع الطلب قبل ما يتأكد. ولو عايزة ميعاد تاني، تواصلي مع العيادة أو ابعتي طلب جديد بالميعاد المناسب ليكي.",
  },
  {
    q: "هل معلوماتي الشخصية آمنة؟",
    a: "بياناتك محمية بحساب وصلاحيات وصول، ورقم تليفونك مبيظهرش للطالب غير بعد ما يقبل الحجز.",
  },
  {
    q: "إزاي العيادة تنضم للمنصة؟",
    a: "الدكتور بيسجل حساب عيادة، وبعد موافقة الأدمن على العيادة بتبدأ تستقبل الحجوزات وتضيف الطلاب.",
  },
];

const FAQ_PREVIEW = 4;

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl bg-surface shadow-sm">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-3 p-4 text-start font-bold text-slate-800"
      >
        {q}
        <ChevronDown
          size={18}
          className={clsx("shrink-0 text-slate-400 transition-transform", open && "rotate-180")}
        />
      </button>
      {open && <p className="px-4 pb-4 text-sm leading-relaxed text-slate-600">{a}</p>}
    </div>
  );
}

export default function Home() {
  const [showAllFaq, setShowAllFaq] = useState(false);
  const faqList = showAllFaq ? FAQ : FAQ.slice(0, FAQ_PREVIEW);

  return (
    <div>
      {/* الهيرو */}
      <section className="bg-gradient-to-b from-primary-soft to-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 md:grid-cols-2 md:py-20">
          <div>
            <h1 className="text-3xl font-extrabold leading-snug text-slate-800 sm:text-4xl">
              الحالة المناسبة لتدريبك...
              <br />
              أقرب وأسهل.
            </h1>
            <p className="mt-4 max-w-md text-slate-600">
              DentCase يربط طلاب طب الأسنان بحالات حقيقية للتدريب العملي، تحت
              إشراف أطباء متخصصين، ويوفّر للمرضى حجزاً سهلاً ومتابعة لحالة طلبهم.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/register"
                className="rounded-xl bg-primary px-6 py-3 font-bold text-white hover:opacity-90"
              >
                إنشاء حساب
              </Link>
              <Link
                to="/login"
                className="rounded-xl border border-slate-200 bg-white px-6 py-3 font-bold text-slate-700 hover:bg-slate-50"
              >
                تسجيل الدخول
              </Link>
            </div>
          </div>

          {/* الصورة: حطي الصورة في public/images/hero.jpg */}
          <div className="overflow-hidden rounded-3xl bg-primary-soft shadow-sm">
            <img
              src="/images/hero.jpg"
              alt="طبيب أسنان يفحص مريضاً"
              className="h-64 w-full object-cover sm:h-80"
              onError={(e) => {
                e.currentTarget.parentElement.style.display = "none";
              }}
            />
          </div>
        </div>
      </section>

      {/* الإحصائيات */}
      <section className="mx-auto -mt-4 max-w-6xl px-4">
        <div className="grid grid-cols-2 gap-3 rounded-2xl bg-white p-4 shadow-sm md:grid-cols-4">
          {STATS.map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex items-center gap-3 p-2">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Icon size={22} />
              </div>
              <div>
                <p className="text-xl font-extrabold text-slate-800">{value}</p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* الفكرة */}
      <section id="about" className="mx-auto max-w-6xl px-4 pt-14">
        <h2 className="mb-2 text-center text-2xl font-bold text-slate-800">
          DentCase إيه؟
        </h2>
        <p className="mx-auto mb-10 max-w-2xl text-center text-slate-500">
          جسر بين طلاب طب الأسنان والمجتمع: المريض بيلاقي رعاية، والطالب بيلاقي
          حالات حقيقية يتدرب عليها، والدكتور بيدير كل ده من مكان واحد.
        </p>
      </section>

      {/* كيف تعمل المنصة */}
      <section id="how" className="mx-auto max-w-6xl px-4 pb-14">
        <h2 className="mb-8 text-center text-2xl font-bold text-slate-800">
          كيف تعمل المنصة؟
        </h2>
        <div className="flex flex-col items-stretch gap-4 md:flex-row">
          {STEPS.map(({ icon: Icon, title, desc }, i) => (
            <div key={title} className="flex flex-1 flex-col items-stretch gap-4 md:flex-row md:items-center">
              <div className="relative flex-1 self-stretch rounded-2xl bg-surface p-6 text-center shadow-sm">
                <span className="absolute -top-3 right-5 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                  {i + 1}
                </span>
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
                  <Icon size={24} />
                </div>
                <h3 className="mb-1 font-bold text-slate-800">{title}</h3>
                <p className="text-sm text-slate-500">{desc}</p>
              </div>
              {i < STEPS.length - 1 && (
                <ArrowLeft size={22} className="hidden shrink-0 text-primary md:block" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* المميزات */}
      <section id="features" className="bg-white py-14">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="mb-8 text-center text-2xl font-bold text-slate-800">
            مميزات المنصة
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, card, iconTone, check, points }) => (
              <div key={title} className={clsx("rounded-2xl border p-6", card)}>
                <div className="mb-4 flex items-center gap-3">
                  <span className={clsx("flex h-10 w-10 items-center justify-center rounded-full", iconTone)}>
                    <Icon size={20} />
                  </span>
                  <h3 className="text-lg font-bold text-slate-800">{title}</h3>
                </div>
                <ul className="flex flex-col gap-3 text-sm text-slate-700">
                  {points.map((p) => (
                    <li key={p} className="flex items-start gap-2">
                      <Check size={16} className={clsx("mt-0.5 shrink-0", check)} />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* الأسئلة الشائعة */}
      <section id="faq" className="mx-auto max-w-3xl px-4 py-14">
        <div className="mb-6 flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-slate-800">الأسئلة الشائعة</h2>
          {FAQ.length > FAQ_PREVIEW && (
            <button
              type="button"
              onClick={() => setShowAllFaq(!showAllFaq)}
              className="text-sm font-semibold text-primary hover:underline"
            >
              {showAllFaq ? "عرض أقل" : "عرض الكل"}
            </button>
          )}
        </div>
        <div className="flex flex-col gap-3">
          {faqList.map((f) => (
            <FaqItem key={f.q} {...f} />
          ))}
        </div>
      </section>

      {/* شريط الدعوة */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-gradient-to-l from-primary-soft to-white p-8 shadow-sm md:flex-row">
          <div className="flex items-center gap-4 text-center md:text-start">
            <ToothIcon size={48} className="hidden shrink-0 text-primary sm:block" />
            <div>
              <h2 className="text-2xl font-extrabold text-slate-800">
                معاً لبناء مجتمع أسنان أكثر صحة
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                انضم إلى DentCase الآن وكن جزءاً من رحلة تعلم وعلاج أفضل.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap justify-center gap-3">
            <Link
              to="/login"
              className="rounded-xl border border-slate-200 bg-white px-6 py-3 font-bold text-slate-700 hover:bg-slate-50"
            >
              تسجيل الدخول
            </Link>
            <Link
              to="/register"
              className="rounded-xl bg-primary px-6 py-3 font-bold text-white hover:opacity-90"
            >
              إنشاء حساب
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}