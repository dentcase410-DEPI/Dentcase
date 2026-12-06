import { forwardRef, useId } from "react";
import clsx from "clsx";

const Input = forwardRef(function Input(
  { label, error, icon: Icon, startAction, className, ...props },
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

      <div className="relative">
        {Icon && (
          <Icon
            size={18}
            className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
        )}
        {startAction && (
          <div className="absolute start-3 top-1/2 -translate-y-1/2">
            {startAction}
          </div>
        )}
        <input
          ref={ref}
          id={id}
          className={clsx(
            "w-full rounded-lg border bg-white py-2.5 text-sm outline-none transition-colors",
            "placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/20",
            startAction ? "ps-10" : "ps-3",
            Icon ? "pe-10" : "pe-3",
            error ? "border-red-500" : "border-slate-200"
          )}
          {...props}
        />
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
});

export default Input;