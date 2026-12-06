import Badge from "../ui/Badge";
import { CASE_STATUS, APPOINTMENT_STATUS } from "../../constants/status";

const STATUS_MAP = {
  // الحالات
  [CASE_STATUS.DRAFT]: { label: "مسودة", variant: "neutral" },
  [CASE_STATUS.UNDER_REVIEW]: { label: "قيد المراجعة", variant: "warning" },
  [CASE_STATUS.AVAILABLE]: { label: "متاحة", variant: "success" },
  [CASE_STATUS.ASSIGNED]: { label: "تم الإسناد", variant: "info" },
  [CASE_STATUS.IN_TREATMENT]: { label: "قيد التنفيذ", variant: "info" },
  [CASE_STATUS.COMPLETED]: { label: "مكتملة", variant: "success" },
  // المواعيد
  [APPOINTMENT_STATUS.PENDING]: { label: "قيد التنفيذ", variant: "warning" },
  [APPOINTMENT_STATUS.CONFIRMED]: { label: "تم تأكيد الطلب", variant: "success" },
  [APPOINTMENT_STATUS.CANCELLED]: { label: "ملغي", variant: "danger" },
};

export default function StatusBadge({ status }) {
  const item = STATUS_MAP[status] ?? { label: status, variant: "neutral" };
  return <Badge variant={item.variant}>{item.label}</Badge>;
}