import clsx from "clsx";
import { CASE_STATUS_UI } from "../../constants/caseStatus";

export default function CaseStatusBadge({ status }) {
  const ui = CASE_STATUS_UI[status] ?? CASE_STATUS_UI.draft;
  return (
    <span
      className={clsx(
        "rounded-full border px-3 py-1 text-xs font-semibold",
        ui.color
      )}
    >
      {ui.label}
    </span>
  );
}