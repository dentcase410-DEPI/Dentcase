export const CASE_STATUS = {
  DRAFT: "draft",
  UNDER_REVIEW: "under_review",
  AVAILABLE: "available",
  ASSIGNED: "assigned",
  IN_TREATMENT: "in_treatment",
  COMPLETED: "completed",
};

export const APPOINTMENT_STATUS = {
  PENDING: "pending",     // قيد التنفيذ
  CONFIRMED: "confirmed", // تم تأكيد الطلب
  COMPLETED: "completed",
  CANCELLED: "cancelled",
};

export const CASE_SOURCE = {
  BOOKING: "booking",
  CLINIC: "clinic",
  STUDENT_REFERRAL: "student_referral",
  OTHER: "other",
};