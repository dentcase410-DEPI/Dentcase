import clsx from "clsx";
import StarRating from "./StarRating";

export default function FeedbackCard({
  item,
  showPatient = true,
  showStudent = true,
}) {
  const complaint = item.type === "complaint";
  const date = item.createdAt?.toDate?.().toLocaleDateString("ar-EG");

  return (
    <div
      className={clsx(
        "rounded-2xl bg-surface p-5 shadow-sm",
        complaint && "border border-red-200"
      )}
    >
      <div className="mb-2 flex items-center justify-between gap-3">
        <span
          className={clsx(
            "rounded-full px-3 py-1 text-xs font-semibold",
            complaint ? "bg-red-50 text-red-700" : "bg-sky-50 text-sky-700"
          )}
        >
          {complaint ? "شكوى" : "رأي"}
        </span>
        {date && <span className="text-xs text-slate-400">{date}</span>}
      </div>

      {item.rating ? <StarRating value={item.rating} /> : null}

      <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
        {item.comment}
      </p>

      {(showPatient || showStudent) && (
        <p className="mt-3 text-xs text-slate-500">
          {showPatient && (
            <>
              المريض:{" "}
              <span className="font-semibold text-slate-700">
                {item.patientName || "—"}
              </span>
            </>
          )}
          {showPatient && showStudent && " • "}
          {showStudent && (
            <>
              الطالب:{" "}
              <span className="font-semibold text-slate-700">
                {item.studentName || "—"}
              </span>
            </>
          )}
        </p>
      )}
    </div>
  );
}