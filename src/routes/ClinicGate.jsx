import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { Clock, XCircle } from "lucide-react";
import Button from "../components/ui/Button";
import useAuth from "../hooks/useAuth";
import { logoutUser } from "../services/authService";
import { subscribeToClinic } from "../services/clinicsService";

function Notice({ icon: Icon, tone, title, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
        <span className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ${tone}`}>
          <Icon size={32} />
        </span>
        <h1 className="mb-2 text-xl font-bold text-slate-800">{title}</h1>
        <div className="mb-6 text-sm text-slate-600">{children}</div>
        <Button variant="outline" onClick={logoutUser}>
          تسجيل الخروج
        </Button>
      </div>
    </div>
  );
}

export default function ClinicGate() {
  const { user } = useAuth();
  const [clinic, setClinic] = useState(undefined); // undefined = جاري التحميل
  const [error, setError] = useState("");

  useEffect(
    () =>
      subscribeToClinic(user.uid, setClinic, (err) =>
        setError(err.code ?? err.message)
      ),
    [user.uid]
  );

  if (error) {
    return (
      <Notice icon={XCircle} tone="bg-red-50 text-red-600" title="حصل خطأ">
        تعذر التحقق من حالة العيادة ({error})
      </Notice>
    );
  }

  if (clinic === undefined) {
    return <p className="p-6 text-slate-500">جاري التحميل...</p>;
  }

  if (clinic?.status === "approved") return <Outlet />;

  if (clinic?.status === "rejected") {
    return (
      <Notice icon={XCircle} tone="bg-red-50 text-red-600" title="تم رفض طلب عيادتك">
        {clinic.rejectionReason ? `السبب: ${clinic.rejectionReason}` : "تواصلي مع إدارة المنصة لمعرفة التفاصيل."}
      </Notice>
    );
  }

  return (
    <Notice icon={Clock} tone="bg-amber-50 text-amber-700" title="حسابك قيد المراجعة">
      طلب تسجيل عيادتك وصل لإدارة المنصة. هتقدري تستخدمي الحساب أول ما تتم الموافقة، والصفحة هتتحدث لوحدها.
    </Notice>
  );
}