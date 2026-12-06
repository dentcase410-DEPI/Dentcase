import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { MessageSquare, Star, ThumbsUp } from "lucide-react";
import FeedbackCard from "../../components/feedback/FeedbackCard";
import StarRating from "../../components/feedback/StarRating";
import { ToothIcon } from "../../components/common/Logo";
import useAuth from "../../hooks/useAuth";
import { subscribeToStudentFeedback } from "../../services/feedbackService";

const BANNER_IMAGE = "/images/reports.png";
const BANNER_FALLBACK = "/images/hero.jpg";

// صورة البانر: بتجرب reports.png، وبعدين hero.jpg، ولو مفيش بتختفي
function BannerImage() {
  const [src, setSrc] = useState(BANNER_IMAGE);
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <img
      src={src}
      alt=""
      className="absolute bottom-0 left-0 hidden h-full w-1/2 object-cover object-center sm:block"
      onError={() => {
        if (src === BANNER_IMAGE) setSrc(BANNER_FALLBACK);
        else setHidden(true);
      }}
    />
  );
}

function Stat({ icon: Icon, tone, label, children }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-surface p-4 shadow-sm">
      <span
        className={clsx(
          "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
          tone
        )}
      >
        <Icon size={22} />
      </span>
      <div>
        <div className="text-2xl font-bold leading-none text-slate-800">{children}</div>
        <p className="mt-1 text-xs text-slate-500">{label}</p>
      </div>
    </div>
  );
}

export default function Evaluations() {
  const { user } = useAuth();
  const [items, setItems] = useState(null); // null = جاري التحميل
  const [error, setError] = useState("");
  const [tab, setTab] = useState("all");

  useEffect(
    () =>
      subscribeToStudentFeedback(user.uid, setItems, (err) =>
        setError(err.code ?? err.message)
      ),
    [user.uid]
  );

  const stats = useMemo(() => {
    const list = items ?? [];
    const rated = list.filter((f) => f.rating);
    const avg = rated.length
      ? rated.reduce((sum, f) => sum + f.rating, 0) / rated.length
      : 0;
    return {
      avg,
      ratedCount: rated.length,
      opinions: list.filter((f) => f.type !== "complaint").length,
      complaints: list.filter((f) => f.type === "complaint").length,
    };
  }, [items]);

  const tabs = [
    { key: "all", label: "الكل", count: items?.length ?? 0 },
    { key: "opinion", label: "آراء", count: stats.opinions },
    { key: "complaint", label: "شكاوى", count: stats.complaints },
  ];

  const visible = (items ?? []).filter((f) =>
    tab === "all"
      ? true
      : tab === "complaint"
      ? f.type === "complaint"
      : f.type !== "complaint"
  );

  const loading = !error && items === null;

  return (
    <div className="mx-auto max-w-3xl">
      {/* البانر */}
      <section className="relative mb-6 min-h-[11rem] overflow-hidden rounded-3xl bg-gradient-to-l from-primary-soft to-white p-6 shadow-sm sm:min-h-[14rem] sm:p-10">
        <div className="relative z-10 sm:w-1/2">
          <h1 className="text-2xl font-extrabold text-slate-800 sm:text-3xl">
            التقييمات
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            آراء المرضى في جلساتك. التقييمات الحلوة بتبني سجلك، والملاحظات بتساعدك تتحسني.
          </p>
        </div>

        {/* أيقونة بديلة لو مفيش صورة */}
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/2 items-center justify-center text-primary/20 sm:flex">
          <ToothIcon size={120} />
        </div>

        <BannerImage />
      </section>

      {error && (
        <p className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-600">
          حصل خطأ في تحميل التقييمات ({error})
        </p>
      )}
      {loading && <p className="text-slate-500">جاري التحميل...</p>}

      {!loading && !error && (
        <>
          {/* الإحصائيات: بتظهر دايماً */}
          <div className="mb-6 grid gap-3 sm:grid-cols-3">
            <Stat icon={Star} tone="bg-amber-50 text-amber-700" label="متوسط التقييم">
              <div className="flex items-center gap-2">
                <span>{stats.ratedCount ? stats.avg.toFixed(1) : "—"}</span>
                {stats.ratedCount > 0 && <StarRating value={Math.round(stats.avg)} />}
              </div>
            </Stat>
            <Stat icon={ThumbsUp} tone="bg-emerald-50 text-emerald-700" label="إجمالي الآراء">
              {items.length}
            </Stat>
            <Stat icon={MessageSquare} tone="bg-red-50 text-red-700" label="شكاوى">
              <span className={stats.complaints ? "text-red-600" : ""}>
                {stats.complaints}
              </span>
            </Stat>
          </div>

          {items.length === 0 ? (
            <div className="rounded-2xl bg-surface p-10 text-center shadow-sm">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-soft text-primary">
                <ToothIcon size={36} />
              </div>
              <p className="mb-1 font-bold text-slate-800">لسه مفيش آراء من المرضى</p>
              <p className="text-sm text-slate-500">
                بعد ما تخلصي جلسة، المريض بيقدر يقيّمك ويسيب رأيه، وهيظهر هنا.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-4 flex gap-2">
                {tabs.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTab(t.key)}
                    className={clsx(
                      "rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
                      tab === t.key
                        ? "bg-primary text-white"
                        : "bg-white text-slate-600 hover:bg-primary-soft"
                    )}
                  >
                    {t.label} ({t.count})
                  </button>
                ))}
              </div>

              {visible.length === 0 ? (
                <div className="rounded-2xl bg-surface p-8 text-center text-slate-500 shadow-sm">
                  مفيش حاجة في التاب ده.
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {visible.map((f) => (
                    <FeedbackCard key={f.id} item={f} showStudent={false} />
                  ))}
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}