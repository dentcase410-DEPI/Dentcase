import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { FaFacebookF, FaInstagram, FaTiktok } from "react-icons/fa6";
import Logo from "../common/Logo";

// اسم الحساب على كل المنصات
const HANDLE = "DentCase";

// بدّلي الإيميل ببيانات المشروع الحقيقية لما تعملي الحسابات
const EMAIL = "info@dentcase.com";

const SOCIAL = [
  { label: "فيسبوك", icon: FaFacebookF, href: `https://facebook.com/${HANDLE}` },
  { label: "إنستجرام", icon: FaInstagram, href: `https://instagram.com/${HANDLE}` },
  { label: "تيك توك", icon: FaTiktok, href: `https://tiktok.com/@${HANDLE}` },
];

export default function Footer() {
  return (
    <footer className="bg-[#0b4f4a] text-white/80">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <Logo light />
          <p className="mt-3 font-bold text-white">طلاب اليوم... أطباء الغد</p>
          <p className="mt-1 max-w-xs text-sm text-white/70">
            بنبني جسراً بين طلاب طب الأسنان والمجتمع، علاج متقن وتدريب ممتع.
          </p>
        </div>

        <div>
          <h3 className="mb-3 font-bold text-white">روابط سريعة</h3>
          <div className="flex flex-col gap-2 text-sm font-semibold">
            <a href="#about" className="hover:text-white">عن المنصة</a>
            <a href="#how" className="hover:text-white">كيف تعمل المنصة</a>
            <a href="#features" className="hover:text-white">المميزات</a>
            <a href="#faq" className="hover:text-white">الأسئلة الشائعة</a>
            <Link to="/login" className="hover:text-white">تسجيل الدخول</Link>
            <Link to="/register" className="hover:text-white">إنشاء حساب</Link>
          </div>
        </div>

        <div>
          <h3 className="mb-3 font-bold text-white">تواصل معنا</h3>
          <a
            href={`mailto:${EMAIL}`}
            className="flex items-center gap-2 text-sm font-semibold hover:text-white"
          >
            <Mail size={16} />
            <span dir="ltr">{EMAIL}</span>
          </a>

          <p className="mb-2 mt-5 text-sm font-bold text-white">تابعنا على</p>
          <div className="flex flex-wrap gap-3">
            {SOCIAL.map(({ label, icon: Icon, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${label} - ${HANDLE}`}
                title={`${HANDLE} على ${label}`}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white hover:text-[#0b4f4a]"
              >
                <Icon size={16} />
              </a>
            ))}
          </div>
          <p className="mt-3 text-xs text-white/60" dir="ltr">@{HANDLE}</p>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-white/60">
        © {new Date().getFullYear()} DentCase. كل الحقوق محفوظة.
      </div>
    </footer>
  );
}