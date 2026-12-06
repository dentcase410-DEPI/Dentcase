import { Check } from "lucide-react";
import clsx from "clsx";

export default function Stepper({ steps, current }) {
  return (
    <ol className="mb-8 flex w-full items-start">
      {steps.map((label, i) => {
        const n = i + 1;
        const done = n < current;
        const active = n === current;
        const isLast = n === steps.length;

        return (
          <li
            key={label}
            className={clsx("flex items-start", !isLast && "flex-1")}
          >
            <div className="flex w-14 flex-col items-center gap-1 sm:w-20">
              <span
                className={clsx(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                  done || active
                    ? "bg-primary text-white"
                    : "bg-slate-200 text-slate-500"
                )}
              >
                {done ? <Check size={16} /> : n}
              </span>
              <span
                className={clsx(
                  "text-center text-[11px] leading-tight sm:text-xs",
                  active ? "font-semibold text-primary-dark" : "text-slate-500"
                )}
              >
                {label}
              </span>
            </div>

            {!isLast && (
              <span
                className={clsx(
                  "mt-[15px] h-0.5 min-w-3 flex-1",
                  done ? "bg-primary" : "bg-slate-200"
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}