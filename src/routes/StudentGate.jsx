import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { Clock, XCircle } from "lucide-react";
import AuthLayout from "../components/layout/AuthLayout";
import Button from "../components/ui/Button";
import useAuth from "../hooks/useAuth";
import { logoutUser } from "../services/authService";
import { subscribeToStudentDoc } from "../services/studentsService";

function Screen({ icon: Icon, tone, title, children }) {
  return (
    <AuthLayout wide>
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-8 text-center">
        <span className={`flex h-16 w-16 items-center justify-center rounded-full ${tone}`}>
          <Icon size={32} />
        </span>
        <h1 className="text-xl font-bold text-slate-800">{title}</h1>
        <div className="text-sm text-slate-500">{children}</div>
        <Button variant="outline" className="mt-3" onClick={logoutUser}>
          تسجيل الخروج
        </Button>
      </div>
    </AuthLayout>
  );
}

export default function StudentGate() {
  const { user } = useAuth();
  const [student, setStudent] = useState(undefined); // undefined = جاري التحميل
  const [error, setError] = useState("");

  useEffect(
    () =>
      subscribeToStudentDoc(user.uid, setStudent, (err) =>
        setError(err.code ?? err.message)
      ),
    [user.uid]
  );

  if (error) {
    return (
      <Screen icon={XCircle} tone="bg-red-50 text-red-600" title="تعذر تحميل حسابك">
        <p>({error})</p>
      </Screen>
    );
  }
  if (student === undefined) {
    return <p className="p-6 text-slate-500">جاري التحميل...</p>;
  }

  // الطلبة القدامى من غير status بيتعاملوا كأنهم مقبولين
  const status = student?.status ?? "approved";
  if (status === "approved") return <Outlet />;

  if (status === "rejected") {
    return (
      <Screen icon={XCircle} tone="bg-red-50 text-red-600" title="تم رفض طلب انضمامك">
        <p>
          {student.clinicName ? `عيادة ${student.clinicName} ` : "العيادة "}
          رفضت طلبك.
        </p>
        {student.rejectionReason && (
          <p className="mt-2">
            <span className="font-semibold">السبب: </span>
            {student.rejectionReason}
          </p>
        )}
        <p className="mt-2">لو شايف إن في خطأ، تواصل مع العيادة مباشرة.</p>
      </Screen>
    );
  }

  return (
    <Screen icon={Clock} tone="bg-amber-50 text-amber-700" title="طلبك قيد مراجعة العيادة">
      <p>
        {student?.clinicName ? `عيادة ${student.clinicName} ` : "العيادة "}
        بتراجع بياناتك وصورة الكارنيه.
      </p>
      <p className="mt-2">
        هتقدر تدخل لوحة التحكم أول ما الدكتور يقبل طلبك، والصفحة هتتحدث لوحدها من غير Refresh.
      </p>
    </Screen>
  );
}