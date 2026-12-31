import Link from "next/link";
import { FiFilm } from "react-icons/fi";
import { MdOutlineNewspaper } from "react-icons/md";

const services = [
  {
    Icon: MdOutlineNewspaper,
    title: "Ad Films",
    desc: "Television, digital, and social media ad films.",
    points: ["Concept & Script", "Shoot & Direction", "Post-Production & VFX"],
  },
  {
    Icon: MdOutlineNewspaper,
    title: "Corporate Videos",
    desc: "Company profile, training, international communication videos.",
    points: ["Brand Stories", "Product Demos", "HR & Training"],
  },
  {
    Icon: FiFilm,
    title: "Event Coverage",
    desc: "Multi-camera coverage for conference, festivals, lounge events.",
    points: ["Live Streaming", "Highlight Reels", "Same-Day Edit"],
  },
];

export default function VideoServicesSection() {
  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 pt-6 pb-10 sm:pb-[30px]">
        {/* Panel */}
        <div className="rounded-[10px] bg-[#F4F5F7] dark:bg-[#111827] dark:border dark:border-[#1E293B] shadow-[0_2px_5px_rgba(0,0,0,0.22)] px-4 sm:px-8 lg:px-[60px] py-8 sm:py-[58px]">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-[48px]">
            {services.map(({ Icon, title, desc, points }) => (
              <div
                key={title}
                className="rounded-[6px] bg-[#F6F7F9] dark:bg-[#0F172A] dark:border dark:border-[#1E293B] shadow-[0_2px_4px_rgba(0,0,0,0.25)] px-5 pt-5 pb-6"
              >
                <Icon className="w-[40px] h-[40px] text-[#E41E2B]" />
                <h3 className="mt-3 text-[18px] leading-[26px] font-semibold text-[#111] dark:text-white">
                  {title}
                </h3>
                <p className="mt-1 text-[13px] leading-[22px] text-[#555] dark:text-[#CBD5E1]">{desc}</p>

                <ul className="mt-4 flex flex-col gap-[6px]">
                  {points.map((p) => (
                    <li key={p} className="flex items-center gap-2 text-[13px] leading-[18px] text-[#555] dark:text-[#CBD5E1]">
                      <span className="w-[3px] h-[3px] rounded-full bg-[#555] dark:bg-[#CBD5E1] ml-1 shrink-0" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Tagline + button */}
        <div className="flex flex-col items-center text-center mt-10 sm:mt-[54px]">
          <h2 className="max-w-[570px] text-[20px] sm:text-[24px] leading-[32px] sm:leading-[34px] font-semibold text-[#111] dark:text-white">
            Bringing Your Ideas To Life Through The Power Of Visual Storytelling.
          </h2>
          <Link
            href="/contactus"
            className="mt-6 sm:mt-[30px] inline-flex items-center justify-center h-[30px] px-[30px] rounded-[2px] bg-[#E41E2B] hover:bg-[#c91923] transition-colors text-white text-[10px] uppercase"
          >
            Contact us
          </Link>
        </div>
      </div>
    </section>
  );
}