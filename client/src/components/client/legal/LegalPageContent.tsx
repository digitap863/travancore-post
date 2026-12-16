import Link from "next/link";

export interface LegalSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

interface LegalPageContentProps {
  title: string;
  lastUpdated: string;
  intro: string;
  sections: LegalSection[];
}

export default function LegalPageContent({
  title,
  lastUpdated,
  intro,
  sections,
}: LegalPageContentProps) {
  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 pt-8 sm:pt-[34px] pb-12 sm:pb-[48px]">
        <div className="border-b border-[#E3E5E9] dark:border-[#1E293B] pb-4">
          <h1 className="text-[24px] sm:text-[30px] leading-[36px] font-bold uppercase text-[#161A45] dark:text-white tracking-[-0.005em]">
            {title}
          </h1>
          <p className="mt-1.5 text-[12px] text-[#6B7280] dark:text-[#9CA3AF]">
            Last updated: {lastUpdated}
          </p>
        </div>

        <p className="mt-6 text-[13.5px] sm:text-[14px] leading-[25px] text-[#333] dark:text-[#CBD5E1] text-left sm:text-justify">
          {intro}
        </p>

        <div className="mt-8 flex flex-col gap-7">
          {sections.map((section) => (
            <div key={section.heading}>
              <h2 className="text-[16px] sm:text-[18px] leading-[24px] font-semibold text-[#161A45] dark:text-white">
                {section.heading}
              </h2>
              <div className="mt-2.5 flex flex-col gap-3 text-[13.5px] sm:text-[14px] leading-[25px] text-[#333] dark:text-[#CBD5E1] text-left sm:text-justify">
                {section.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="list-disc pl-5 flex flex-col gap-1.5">
                    {section.bullets.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t border-[#E3E5E9] dark:border-[#1E293B] text-[13px] text-[#555] dark:text-[#9CA3AF]">
          Questions about this document?{" "}
          <Link
            href="/contactus"
            className="font-semibold text-[#161A45] dark:text-[#93C5FD] underline underline-offset-2 hover:text-[#E41E2B] dark:hover:text-[#F87171] transition-colors"
          >
            Contact Travancore Post
          </Link>
          .
        </div>
      </div>
    </section>
  );
}
