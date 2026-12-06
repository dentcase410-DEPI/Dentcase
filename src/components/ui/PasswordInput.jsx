import { forwardRef, useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import Input from "./Input";

const PasswordInput = forwardRef(function PasswordInput(props, ref) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      ref={ref}
      type={visible ? "text" : "password"}
      icon={Lock}
      startAction={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="text-slate-400 hover:text-primary"
          aria-label={visible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      }
      {...props}
    />
  );
});

export default PasswordInput;