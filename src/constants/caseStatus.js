export const CASE_STATUS = {
  DRAFT: "draft",
  REVIEW: "review",
  SENT: "sent",
  ACCEPTED: "accepted",
  REJECTED: "rejected",
};

export const CASE_STATUS_UI = {
  [CASE_STATUS.DRAFT]: {
    label: "مسودة",
    color: "text-slate-600 bg-slate-100 border-slate-200",
  },
  [CASE_STATUS.REVIEW]: {
    label: "قيد المراجعة",
    color: "text-amber-700 bg-amber-50 border-amber-200",
  },
  [CASE_STATUS.SENT]: {
    label: "مرسلة للطالب",
    color: "text-sky-700 bg-sky-50 border-sky-200",
  },
  [CASE_STATUS.ACCEPTED]: {
    label: "مقبولة",
    color: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
  [CASE_STATUS.REJECTED]: {
    label: "مرفوضة",
    color: "text-red-700 bg-red-50 border-red-200",
  },
};