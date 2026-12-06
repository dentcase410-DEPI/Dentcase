import {
  LayoutDashboard,
  BookOpen,
  FolderOpen,
  CalendarDays,
  Heart,
  ClipboardCheck,
  User,
  ClipboardList,
  PlusCircle,
  BarChart3,
  Users,
  Settings,
  CalendarCheck,
  MessageSquare,
} from "lucide-react";
import { ROLES } from "./roles";

// end: true معناها التظليل بس لما المسار يطابق بالظبط
export const NAV_ITEMS = {
  [ROLES.STUDENT]: [
    { to: "/student", label: "الرئيسية", icon: LayoutDashboard, end: true },
    { to: "/student/cases", label: "الحالات المتاحة", icon: BookOpen },
    { to: "/student/my-cases", label: "حالاتي", icon: FolderOpen },
    { to: "/student/schedule", label: "جدول المواعيد", icon: CalendarDays },
    { to: "/student/favorites", label: "المفضلة", icon: Heart },
    { to: "/student/evaluations", label: "التقييمات", icon: ClipboardCheck },
    { to: "/student/profile", label: "الملف الشخصي", icon: User },
  ],
  [ROLES.DOCTOR]: [
    { to: "/doctor", label: "الرئيسية", icon: LayoutDashboard, end: true },
    { to: "/doctor/cases", label: "جميع الحالات", icon: ClipboardList, end: true },
    { to: "/doctor/cases/new", label: "إضافة حالة جديدة", icon: PlusCircle },
    { to: "/doctor/appointments", label: "المواعيد", icon: CalendarDays },
    { to: "/doctor/feedback", label: "آراء وشكاوى المرضى", icon: MessageSquare },
    { to: "/doctor/reports", label: "التقارير", icon: BarChart3 },
    { to: "/doctor/students", label: "الطلاب", icon: Users },
    { to: "/doctor/settings", label: "الإعدادات", icon: Settings },
  ],
  [ROLES.PATIENT]: [
    { to: "/patient/my-booking", label: "حالة طلب الحجز", icon: CalendarCheck },
  ],
};

export const ROLE_LABELS = {
  [ROLES.STUDENT]: "طالب",
  [ROLES.DOCTOR]: "طبيب / عيادة",
  [ROLES.PATIENT]: "مريض",
};