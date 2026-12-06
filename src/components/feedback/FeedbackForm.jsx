import { useState } from "react";
import clsx from "clsx";
import Button from "../ui/Button";
import StarRating from "./StarRating";
import { createFeedback } from "../../services/feedbackService";

const TYPES = [
  { value: "opinion", label: "رأي وتقييم" },
  { value: "complaint", label: "شكوى" },
];

export default function FeedbackForm({ booking, onDone, onCancel }) {
  const [type, setType] = useState("opinion");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    const text = comment.trim();
    if (type === "opinion" && !rating) return setError("اختار عدد النجوم");
    if (text.length < 5) return setError("اكتب 5 حروف على الأقل");

    setBusy(true);
    setError("");
    try {
      await createFeedback(booking, {
        type,
        rating: type === "opinion" ? rating : 0,
        comment: text,
      });
      onDone();
    } catch (err) {
      setError(`تعذر الإرسال (${err.code ?? err.message})`);
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-slate-600">
        بخصوص الطالب{" "}
        <span className="font-semibold text-slate-800">{booking.studentName}</span>
        . رأيك هيوصل للطالب والدكتور.
      </p>

      <div className="flex gap-2">
        {TYPES.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => {
              setType(t.value);
              setError("");
            }}
            className={clsx(
              "rounded-lg border px-4 py-2 text-sm font-semibold transition-colors",
              type === t.value
                ? t.value === "complaint"
                  ? "border-red-500 bg-red-50 text-red-700"
                  : "border-primary bg-primary-soft text-primary-dark"
                : "border-slate-200 text-slate-600 hover:border-primary/50"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {type === "opinion" && (
        <div>
          <p className="mb-1 text-sm font-semibold text-slate-700">التقييم</p>
          <StarRating value={rating} onChange={setRating} size={26} />
        </div>
      )}

      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          {type === "complaint" ? "اكتب شكواك" : "اكتب رأيك"}
        </label>
        <textarea
          rows={4}
          maxLength={1000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={
            type === "complaint"
              ? "اشرح اللي حصل بالتفصيل"
              : "إيه رأيك في تعامل الطالب وشغله؟"
          }
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-3">
        <Button loading={busy} onClick={submit}>
          إرسال
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          إلغاء
        </Button>
      </div>
    </div>
  );
}