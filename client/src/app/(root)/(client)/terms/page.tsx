import type { Metadata } from "next";
import LegalPageContent, {
  type LegalSection,
} from "@/components/client/legal/LegalPageContent";

export const metadata: Metadata = {
  title: "Terms of Use – Travancore Post",
  description:
    "Terms and conditions governing your access to and use of Travancore Post – News 24×7.",
};

const sections: LegalSection[] = [
  {
    heading: "1. Acceptance of Terms",
    paragraphs: [
      "By accessing or using Travancore Post – News 24×7, you agree to be bound by these Terms of Use and all applicable laws. If you do not agree with any part of these terms, please discontinue using the website.",
    ],
  },
  {
    heading: "2. Intellectual Property & Content",
    paragraphs: [
      "All news articles, photographs, videos, podcasts, graphics, logos, and trademarks published on Travancore Post are owned by or licensed to Travancore Post – News 24×7 unless otherwise credited.",
    ],
    bullets: [
      "You may read, share links to, and quote brief excerpts with clear attribution to Travancore Post.",
      "You may not republish, scrape, redistribute, or commercially exploit our content without prior written permission.",
    ],
  },
  {
    heading: "3. User Submissions & Acceptable Use",
    paragraphs: [
      "When submitting news tips, event details, or enquiry forms, you confirm that the information is accurate and does not infringe any third-party rights or violate any law.",
      "You agree not to attempt unauthorized access to our systems, interfere with site availability, or use automated tools to harvest content.",
    ],
  },
  {
    heading: "4. Third-Party Links & Advertisements",
    paragraphs: [
      "Our platform displays advertisements, sponsored features, and links to external websites. Travancore Post is not responsible for the content, accuracy, or practices of third-party websites or advertisers.",
    ],
  },
  {
    heading: "5. Disclaimer & Limitation of Liability",
    paragraphs: [
      "While our newsroom strives for accuracy and timely reporting, all content is provided on an 'as is' basis without warranties of any kind. Travancore Post shall not be liable for any indirect or consequential damages arising from your use of the website.",
    ],
  },
  {
    heading: "6. Changes & Governing Law",
    paragraphs: [
      "We may update these Terms of Use from time to time. Continued use of the website after updates constitutes acceptance of the revised terms. These terms are governed by the laws of India, with jurisdiction in Ernakulam, Kerala.",
    ],
  },
];

export default function TermsOfUsePage() {
  return (
    <LegalPageContent
      title="Terms of Use"
      lastUpdated="December 2026"
      intro="Welcome to Travancore Post – News 24×7. Please read these Terms of Use carefully before using our website, digital news services, podcasts, or advertising enquiry forms."
      sections={sections}
    />
  );
}
