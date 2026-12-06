import { Link } from "react-router-dom";

export function ToothIcon({ size = 28, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 5.5c-1.2-1.3-3-1.9-4.6-1.5C5.2 4.5 4 6.4 4 8.7c0 1.7.5 3.1 1 4.6.5 1.6.7 3.2 1.1 4.8.3 1.2.9 2.4 1.9 2.4 1.3 0 1.5-1.8 1.8-3.2.2-1.1.5-2.1 1.2-2.1s1 1 1.2 2.1c.3 1.4.5 3.2 1.8 3.2 1 0 1.6-1.2 1.9-2.4.4-1.6.6-3.2 1.1-4.8.5-1.5 1-2.9 1-4.6 0-2.3-1.2-4.2-3.4-4.7-1.6-.4-3.4.2-4.6 1.5z" />
    </svg>
  );
}

export default function Logo({ light = false }) {
  return (
    <Link
      to="/"
      className={`flex items-center gap-2 font-extrabold ${
        light ? "text-white" : "text-primary-dark"
      }`}
    >
      <ToothIcon className={light ? "text-white" : "text-primary"} />
      <span className="text-xl">DentCase</span>
    </Link>
  );
}