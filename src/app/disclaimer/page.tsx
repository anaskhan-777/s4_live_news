import type { Metadata } from "next";
import { PolicyPageShell } from "@/components/PolicyPageShell";

export const metadata: Metadata = {
  title: "अस्वीकरण (Disclaimer)",
};

export default function DisclaimerPage() {
  return (
    <PolicyPageShell
      titleHi="अस्वीकरण"
      titleEn="Disclaimer"
      activePath="/disclaimer"
    >
      <p>
        S4 LIVE INDIA पर प्रकाशित सभी समाचार और जानकारी सद्भाव और सामान्य सूचना के उद्देश्य से प्रस्तुत की जाती है। यद्यपि हम जानकारी की सटीकता बनाए रखने का पूरा प्रयास करते हैं, किसी भी बाहरी लिंक या तृतीय-पक्ष सामग्री की पूर्णता के लिए पोर्टल उत्तरदायी नहीं है।
      </p>
      <p>
        लेखों में व्यक्त विचार संबंधित लेखकों या उद्धृत व्यक्तियों के हो सकते हैं और आवश्यक नहीं कि वे चैनल के आधिकारिक दृष्टिकोण को दर्शाते हों।
      </p>
    </PolicyPageShell>
  );
}
