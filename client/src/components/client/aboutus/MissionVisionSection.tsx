import { FiTarget, FiEye, FiFileText, FiBarChart2, FiFilm, FiVideo, FiVolume2, FiCalendar } from "react-icons/fi";

const services = [
  { Icon: FiFileText, title: "News 24 * 7", desc: "Local, regional and in-depth coverage." },
  { Icon: FiBarChart2, title: "Business Media", desc: "Industry updates, trade and entrepreneur stories." },
  { Icon: FiFilm, title: "Cinema & Entertainment", desc: "Movie news, interviews and promotions." },
  { Icon: FiVideo, title: "Video Production", desc: "Ad films, corporate videos and event coverage." },
  { Icon: FiVolume2, title: "Advertising & Promotion", desc: "Result-driven media campaigns for businesses." },
  { Icon: FiCalendar, title: "Events & Sponsorship", desc: "Live events, coverage and brand partnerships." },
];

export default function MissionVisionSection() {
  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 pt-8 sm:pt-6 pb-8 sm:pb-6">
        {/* ---------- Mission | divider | Vision ---------- */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_64px_1fr] gap-8 lg:gap-0 pb-10 lg:pb-9 items-start">
          {/* Mission */}
          <div className="lg:justify-self-end lg:pr-10">
            <div className="flex items-center gap-4">
              <FiTarget className="w-[28px] h-[28px] text-[#E41E2B] shrink-0" />
              <h2 className="text-[26px] sm:text-[30px] leading-[36px] font-medium text-[#1A1A1A] dark:text-white">
                Our Mission
              </h2>
            </div>
            <p className="mt-5 text-[14px] sm:text-[15px] leading-[29px] text-[#555] dark:text-[#CBD5E1] max-w-[400px]">
              To deliver accurate, timely, and meaningful content while empowering local businesses,
              creators, and the community through the power of digital media.
            </p>
          </div>

          {/* Red double slash divider (desktop only) */}
          <div className="hidden lg:flex justify-center">
            <svg width="48" height="190" viewBox="0 0 48 190" fill="none" aria-hidden="true">
              <line x1="34" y1="2" x2="6" y2="186" stroke="#E41E2B" strokeWidth="3" strokeLinecap="round" />
              <line x1="44" y1="2" x2="16" y2="186" stroke="#E41E2B" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>

          {/* Vision: sits about 10px lower than Mission, like the design */}
          <div className="lg:justify-self-start lg:pl-10 lg:pt-[10px]">
            <div className="flex items-center gap-4">
              <FiEye className="w-[28px] h-[28px] text-[#E41E2B] shrink-0" />
              <h2 className="text-[26px] sm:text-[30px] leading-[36px] font-medium text-[#1A1A1A] dark:text-white">
                Our Vision
              </h2>
            </div>
            <p className="mt-5 text-[14px] sm:text-[15px] leading-[29px] text-[#555] dark:text-[#CBD5E1] max-w-[400px]">
              To be Kerala’s most trusted and influential digital media platform, connecting people,
              businesses, and opportunities across the region and beyond.
            </p>
          </div>
        </div>

        {/* ---------- What We Do (dark panel) ---------- */}
        <div className="bg-[#061A3A] px-5 sm:px-8 lg:px-[44px] py-8 lg:py-[32px] grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-8 lg:gap-[14px] items-center">
          {/* Left text */}
          <div>
            <p className="text-[11px] uppercase tracking-[0.02em] text-[#E41E2B]">What we do</p>
            <h2 className="text-[26px] sm:text-[30px] leading-[29px] sm:leading-[30px] font-semibold text-white mt-3">
              More Than News.
              <br />
              A Complete Media
              <br />
              Platform.
            </h2>
            <p className="text-[14px] leading-[21px] text-white/85 mt-4 max-w-[360px]">
              Travancore Post brings together news, business media, cinema, video production, and
              advertising under one dynamic platform.
            </p>
          </div>

          {/* Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[6px]">
            {services.map(({ Icon, title, desc }) => (
              <div
                key={title}
                className="flex gap-3 rounded-[6px] border border-white/20 bg-[#0C2347] px-[14px] py-[12px] min-h-[106px]"
              >
                <Icon className="w-[20px] h-[20px] text-[#E41E2B] shrink-0 mt-[2px]" />
                <div className="min-w-0">
                  <h3 className="text-[15px] leading-[20px] font-semibold text-white">{title}</h3>
                  <p className="text-[12px] leading-[21px] text-white/70 mt-1">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}