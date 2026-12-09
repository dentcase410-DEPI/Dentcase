import { Routes, Route } from "react-router-dom";
import { ROLES } from "../constants/roles";
import ProtectedRoute from "./ProtectedRoute";
import ClinicGate from "./ClinicGate";
import StudentGate from "./StudentGate";
import DashboardLayout from "../components/layout/DashboardLayout";
import PublicLayout from "../layouts/PublicLayout";
import Placeholder from "../components/common/Placeholder";
import Home from "../pages/public/Home";
import Login from "../pages/public/Login";
import Register from "../pages/public/Register";
import Book from "../pages/public/Book";
import UiPreview from "../pages/public/UiPreview";
import MyBooking from "../pages/patient/MyBooking";
import Appointments from "../pages/doctor/Appointments";
import AddCase from "../pages/doctor/AddCase";
import CasesList from "../pages/doctor/CasesList";
import CaseDetails from "../pages/doctor/CaseDetails";
import DoctorDashboard from "../pages/doctor/DoctorDashboard";
import DoctorFeedback from "../pages/doctor/Feedback";
import DoctorSettings from "../pages/doctor/Settings";
import Students from "../pages/doctor/Students";
import StudentCases from "../pages/student/StudentCases";
import StudentCaseDetails from "../pages/student/StudentCaseDetails";
import StudentBookingDetails from "../pages/student/StudentBookingDetails";
import StudentMyCases from "../pages/student/StudentMyCases";
import StudentFavorites from "../pages/student/StudentFavorites";
import StudentDashboard from "../pages/student/StudentDashboard";
import StudentSchedule from "../pages/student/Schedule";
import StudentEvaluations from "../pages/student/Evaluations";
import StudentProfile from "../pages/student/Profile";
import AdminClinics from "../pages/admin/AdminClinics";
import DoctorReports from "../pages/doctor/Reports";
import ForgotPassword from "../pages/public/ForgotPassword";

const page = (title) => <Placeholder title={title} />;

export default function AppRoutes() {
  return (
    <Routes>
      {/* عام */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
      </Route>
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/register" element={<Register />} />
      <Route path="/book" element={<Book />} />
      <Route path="/ui-preview" element={<UiPreview />} />
      <Route path="/ui" element={<UiPreview />} />

      {/* الأدمن */}
      <Route element={<ProtectedRoute allowedRole={ROLES.ADMIN} />}>
        <Route path="/admin" element={<AdminClinics />} />
      </Route>

      {/* الطالب (بعد قبول دكتور العيادة) */}
      <Route element={<ProtectedRoute allowedRole={ROLES.STUDENT} />}>
        <Route element={<StudentGate />}>
          <Route path="/student" element={<DashboardLayout />}>
            <Route index element={<StudentDashboard />} />
            <Route path="cases" element={<StudentCases />} />
            <Route path="cases/:id" element={<StudentCaseDetails />} />
            <Route path="bookings/:id" element={<StudentBookingDetails />} />
            <Route path="my-cases" element={<StudentMyCases />} />
            <Route path="schedule" element={<StudentSchedule />} />
            <Route path="favorites" element={<StudentFavorites />} />
            <Route path="evaluations" element={<StudentEvaluations />} />
            <Route path="profile" element={<StudentProfile />} />
          </Route>
        </Route>
      </Route>

      {/* المريض */}
      <Route element={<ProtectedRoute allowedRole={ROLES.PATIENT} />}>
        <Route path="/patient" element={<DashboardLayout />}>
          <Route path="my-booking" element={<MyBooking />} />
        </Route>
      </Route>

      {/* الدكتور (بعد موافقة الأدمن على العيادة) */}
      <Route element={<ProtectedRoute allowedRole={ROLES.DOCTOR} />}>
        <Route element={<ClinicGate />}>
          <Route path="/doctor" element={<DashboardLayout />}>
            <Route index element={<DoctorDashboard />} />
            <Route path="cases" element={<CasesList key="all" />} />
            <Route path="cases/new" element={<AddCase />} />
            <Route path="cases/review" element={<CasesList key="review" initialTab="review" />} />
            <Route path="cases/:id" element={<CaseDetails />} />
            <Route path="appointments" element={<Appointments />} />
            <Route path="feedback" element={<DoctorFeedback />} />
            <Route path="reports" element={<DoctorReports />} />
            <Route path="students" element={<Students />} />
            <Route path="settings" element={<DoctorSettings />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={page("الصفحة غير موجودة")} />
    </Routes>
  );
}