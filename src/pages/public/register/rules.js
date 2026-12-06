export const RULES = {
  email: {
    required: "البريد الإلكتروني مطلوب",
    pattern: { value: /^\S+@\S+\.\S+$/, message: "صيغة الإيميل غير صحيحة" },
  },
  phone: {
    required: "رقم الهاتف مطلوب",
    pattern: { value: /^01[0125]\d{8}$/, message: "رقم هاتف مصري غير صحيح (11 رقم)" },
  },
  password: {
    required: "كلمة المرور مطلوبة",
    minLength: { value: 6, message: "6 حروف على الأقل" },
  },
};

export const confirmRule = (getValues) => ({
  required: "تأكيد كلمة المرور مطلوب",
  validate: (v) => v === getValues("password") || "كلمتا المرور غير متطابقتين",
});