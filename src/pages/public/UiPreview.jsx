import { Mail } from "lucide-react";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Card from "../../components/ui/Card";
import StatusBadge from "../../components/common/StatusBadge";
import { useState } from "react";

export default function UiPreview() {
  return (
    <div className="mx-auto max-w-xl space-y-6 p-6">
      <h1 className="text-2xl font-bold text-primary-dark">معاينة المكونات</h1>

      <Card className="space-y-4">
        <Input label="البريد الإلكتروني" icon={Mail} placeholder="example@university.edu" />
        <Input label="حقل فيه خطأ" error="الحقل ده مطلوب" />
        <Select label="الفرقة الدراسية">
          <option>الفرقة الرابعة</option>
          <option>الفرقة الخامسة</option>
        </Select>
      </Card>

      <Card className="flex flex-wrap gap-3">
        <Button>أساسي</Button>
        <Button variant="outline">إطار</Button>
        <Button variant="ghost">خفيف</Button>
        <Button variant="danger">حذف</Button>
        <Button loading>تحميل</Button>
        <Button disabled>معطّل</Button>
      </Card>

      <Card className="flex flex-wrap gap-2">
        <StatusBadge status="draft" />
        <StatusBadge status="under_review" />
        <StatusBadge status="available" />
        <StatusBadge status="in_treatment" />
        <StatusBadge status="confirmed" />
        <StatusBadge status="cancelled" />
      </Card>
    </div>
  );
}