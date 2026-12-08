import type { Metadata } from "next";
import { PolicyPageShell } from "@/components/PolicyPageShell";

export const metadata: Metadata = {
  title: "गोपनीयता नीति (Privacy Policy)",
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyPageShell
      titleHi="गोपनीयता नीति"
      titleEn="Privacy Policy"
      activePath="/privacy-policy"
    >
      <p>
        S4 LIVE INDIA अपने पाठकों की गोपनीयता का सम्मान करता है। जब आप हमारी वेबसाइट का उपयोग करते हैं या संपर्क फ़ॉर्म के माध्यम से संदेश भेजते हैं, तो हम केवल आवश्यक जानकारी एकत्र करते हैं।
      </p>
      <h2 className="text-xl font-extrabold text-[#0B192C] pt-2">डेटा उपयोग और सुरक्षा</h2>
      <p>
        संपर्क फ़ॉर्म के माध्यम से दी गई जानकारी केवल पाठकों के प्रश्नों या समाचार सुझावों का उत्तर देने के लिए उपयोग की जाती है। हम बिना अनुमति किसी तीसरे पक्ष को व्यक्तिगत डेटा नहीं बेचते या साझा नहीं करते।
      </p>
      <h2 className="text-xl font-extrabold text-[#0B192C] pt-2">कुकीज़ और एनालिटिक्स</h2>
      <p>
        वेबसाइट के प्रदर्शन को बेहतर बनाने और पाठकों की रुचि समझने के लिए सामान्य एनालिटिक्स एवं आवश्यक सेशन कुकीज़ का उपयोग किया जा सकता है।
      </p>
    </PolicyPageShell>
  );
}
