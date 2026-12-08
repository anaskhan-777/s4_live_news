import type { Metadata } from "next";
import { PolicyPageShell } from "@/components/PolicyPageShell";

export const metadata: Metadata = {
  title: "नियम एवं शर्तें (Terms & Conditions)",
};

export default function TermsPage() {
  return (
    <PolicyPageShell
      titleHi="नियम एवं शर्तें"
      titleEn="Terms & Conditions"
      activePath="/terms"
    >
      <p>
        S4 LIVE INDIA वेबसाइट का उपयोग करके आप इन नियमों एवं शर्तों से सहमत होते हैं। पोर्टल पर प्रकाशित सभी लेख, चित्र, वीडियो और ग्राफिक्स कॉपीराइट कानूनों के अंतर्गत सुरक्षित हैं।
      </p>
      <h2 className="text-xl font-extrabold text-[#0B192C] pt-2">सामग्री का उपयोग</h2>
      <p>
        पाठक व्यक्तिगत और गैर-व्यावसायिक उपयोग के लिए समाचार पढ़ और साझा कर सकते हैं। बिना लिखित अनुमति के सामग्री की पूर्ण नकल या व्यावसायिक पुनर्प्रकाशन प्रतिबंधित है।
      </p>
    </PolicyPageShell>
  );
}
