import { forwardRef, useId } from "react";
import clsx from "clsx";

const Select = forwardRef(function Select(
  { label, error, className, children, ...props },
  ref
) {
  const id = useId();

  return (
    <div className={clsx("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={id} className="text-sm font-semibold text-slate-700">
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={id}
        className={clsx(
          "w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none transition-colors",
          "focus:border-primary focus:ring-2 focus:ring-primary/20",
          error ? "border-red-500" : "border-slate-200"
        )}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
});

export default Select;