import type { Metadata } from "next";
import { PolicyPageShell } from "@/components/PolicyPageShell";

export const metadata: Metadata = {
  title: "संपादकीय नीति (Editorial Policy)",
};

export default function EditorialPolicyPage() {
  return (
    <PolicyPageShell
      titleHi="संपादकीय नीति"
      titleEn="Editorial Policy"
      activePath="/editorial-policy"
    >
      <p>
        S4 LIVE INDIA पत्रकारिता के उच्च नैतिक मानकों का पालन करता है। हमारा संपादकीय विभाग प्रत्येक समाचार को प्रकाशित करने से पहले तथ्यों, स्रोतों और संदर्भों की पुष्टि करता है।
      </p>
      <h2 className="text-xl font-extrabold text-[#0B192C] pt-2">तथ्य-जांच और निष्पक्षता</h2>
      <p>
        समाचार रिपोर्टिंग में किसी भी राजनीतिक, व्यावसायिक या व्यक्तिगत पूर्वाग्रह से बचते हुए सभी पक्षों का संतुलित दृष्टिकोण प्रस्तुत करने का प्रयास किया जाता है। अफवाहों और अपुष्ट दावों को समाचार के रूप में प्रकाशित नहीं किया जाता।
      </p>
      <h2 className="text-xl font-extrabold text-[#0B192C] pt-2">सुधार नीति (Corrections)</h2>
      <p>
        यदि किसी प्रकाशित समाचार में कोई तथ्यात्मक त्रुटि पाई जाती है, तो संपादकीय टीम उसे शीघ्र संशोधित कर अद्यतन जानकारी पाठकों के सामने रखती है।
      </p>
    </PolicyPageShell>
  );
}
