import React from "react";
import { EnglishLevelHub } from "@/components/english/EnglishLevelHub";

export const metadata = {
  title: "أُسُس — ركن المحادثة الإنجليزية",
  description:
    "مسار تأسيسي شفهي للمحادثة الإنجليزية لأطفال ما قبل القراءة والكتابة (٣–٦ سنوات) عبر بطاقات تعليمية مطبوعة ذات وجهين (A6).",
};

export default function EnglishPage(): React.ReactElement {
  return <EnglishLevelHub />;
}
