import { FiPhoneCall, FiSend, FiHeadphones } from "react-icons/fi";

const queries = [
  {
    Icon: FiHeadphones,
    title: "Customer Support",
    phones: ["+91 98950 48018", "+91 98470 33403"],
    email: "customersupport@mm.co.in",
  },
  {
    Icon: FiSend,
    title: "News Desk",
    phones: ["+91 98950 48018", "+91 98470 33403"],
    email: "onlineadvertising@mm.co.in",
  },
  {
    Icon: FiSend,
    title: "Advertising Related",
    phones: ["+91 98950 48018", "+91 98470 33403"],
    email: "onlineadvertising@mm.co.in",
  },
];

export default function ContactSection() {
  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-8 sm:py-[50px] grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-8 lg:gap-7 items-start">
        {/* ============ Head Office ============ */}
        <div className="relative overflow-hidden rounded-[6px] bg-gradient-to-r from-[#D9EDF5] to-[#E3E3EE] dark:from-[#0F172A] dark:to-[#1E293B] dark:border dark:border-[#334155] px-5 sm:px-7 pt-[28px] pb-8 sm:pb-[44px] sm:min-h-[275px]">
          <FiPhoneCall className="absolute right-[22px] top-[50px] w-[56px] h-[56px] text-black/[0.07] dark:text-white/[0.06]" aria-hidden="true" />

          <h2 className="text-[19px] leading-[26px] font-bold text-[#161A45] dark:text-white">Head Office</h2>

          <address className="not-italic mt-2 text-[15px] leading-[22px] font-normal text-[#2B2F55] dark:text-[#CBD5E1]">
            Travancore Post Building
            <br />
            MG Road, Ernakulam
            <br />
            Kochi, Kerala 682011
          </address>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-bold text-[#0BB4F0] dark:text-[#38BDF8]">
            <a href="tel:+919895048018" className="hover:underline">
              +91 98950 48018
            </a>
            <span className="text-[#2B2F55]/40 dark:text-white/30">|</span>
            <a href="tel:+919847033403" className="hover:underline">
              +91 98470 33403
            </a>
          </div>

          <div className="mt-[44px] text-[11px] leading-[16px] text-[#333] dark:text-[#9CA3AF]">
            <p>Newsroom: 24×7</p>
            <p>Ad Sales: Mon–Sat, 9am–6pm</p>
          </div>
        </div>

        {/* ============ Other Queries ============ */}
        <div>
          <h2 className="text-[20px] leading-[28px] font-bold text-[#161A45] dark:text-white">Other Queries:</h2>

          <ul className="mt-[7px] grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-[11px]">
            {queries.map(({ Icon, title, phones, email }) => (
              <li
                key={title}
                className="relative overflow-hidden rounded-[5px] bg-gradient-to-r from-[#E41E2B] via-[#8E1C34] to-[#1B1B47] px-[12px] py-[12px] text-white"
              >
                {/* Faint arc on the right, like the design */}
                <span
                  className="pointer-events-none absolute -right-[30px] top-1/2 -translate-y-1/2 w-[110px] h-[110px] rounded-full border-[10px] border-white/[0.06]"
                  aria-hidden="true"
                />

                <div className="relative flex items-center gap-2">
                  <Icon className="w-[13px] h-[13px] shrink-0" />
                  <h3 className="text-[11px] leading-[15px] font-medium">{title}</h3>
                </div>

                <div className="relative mt-[6px] pl-[3px] text-[11px] leading-[15px]">
                  <div className="ml-[2px] flex flex-wrap items-center gap-x-2">
                    {phones.map((phone, i) => (
                      <span key={phone} className="inline-flex items-center gap-2">
                        {i > 0 && <span className="opacity-50">/</span>}
                        <a
                          href={`tel:${phone.replace(/\s/g, "")}`}
                          className="hover:underline"
                        >
                          {phone}
                        </a>
                      </span>
                    ))}
                  </div>
                  <a href={`mailto:${email}`} className="block mt-[1px] hover:underline">
                    {email}
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}