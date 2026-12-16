import type { Metadata } from "next";
import LegalPageContent, {
  type LegalSection,
} from "@/components/client/legal/LegalPageContent";

export const metadata: Metadata = {
  title: "Privacy Policy – Travancore Post",
  description:
    "How Travancore Post – News 24×7 collects, uses, and protects your information.",
};

const sections: LegalSection[] = [
  {
    heading: "1. Information We Collect",
    paragraphs: [
      "We collect information you voluntarily provide when you contact our newsroom, submit advertising or video production enquiries, subscribe to updates, or participate in events.",
    ],
    bullets: [
      "Contact details such as your name, email address, phone number, company name, and message.",
      "Basic technical data such as browser type, device information, and pages visited, used to keep the site fast and reliable.",
      "Preferences stored locally in your browser, such as your selected light/dark theme and language preference.",
    ],
  },
  {
    heading: "2. How We Use Your Information",
    paragraphs: [
      "Travancore Post – News 24×7 uses collected information strictly to operate and improve our journalism, reader experience, and business services.",
    ],
    bullets: [
      "Responding to editorial tips, customer support requests, and advertising enquiries.",
      "Delivering newsletters, event updates, or promotional communications you have opted into.",
      "Monitoring site security, preventing abuse, and understanding general readership trends.",
    ],
  },
  {
    heading: "3. Cookies & Third-Party Services",
    paragraphs: [
      "We use essential cookies and local storage to remember your preferences (such as dark mode and translation language). Embedded media such as YouTube videos, social feeds, or third-party advertisements may set their own cookies subject to their respective privacy policies.",
      "We do not sell your personal information to third parties.",
    ],
  },
  {
    heading: "4. Data Security & Retention",
    paragraphs: [
      "We apply reasonable administrative and technical safeguards to protect information submitted through our platform. Enquiry details are retained only for as long as needed to handle your request or comply with applicable Indian law.",
    ],
  },
  {
    heading: "5. Your Rights & Contact",
    paragraphs: [
      "You may request access to, correction of, or deletion of personal details you have shared with us at any time by reaching out via our Contact Us page or writing to our Ernakulam head office.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPageContent
      title="Privacy Policy"
      lastUpdated="December 2026"
      intro="Travancore Post – News 24×7 respects your privacy. This Privacy Policy explains what information we collect when you visit our website, how we use it, and the choices available to you."
      sections={sections}
    />
  );
}
