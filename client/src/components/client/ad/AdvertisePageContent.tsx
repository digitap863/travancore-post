import Link from "next/link";

const CONTACT_EMAIL = "info@example.com"; // replace with your real business email

export default function AdvertisePageContent() {
  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 pt-8 sm:pt-[32px] pb-12 sm:pb-[40px]">
        <h1 className="text-[22px] sm:text-[30px] leading-[30px] sm:leading-[36px] font-bold uppercase text-[#161A45] dark:text-white tracking-[-0.005em]">
          Advertise with Travancore Post
        </h1>

        <div className="mt-6 sm:mt-[34px] flex flex-col gap-5 sm:gap-[27px] text-left sm:text-justify text-[13.5px] sm:text-[14px] leading-[24px] sm:leading-[27px] font-light text-[#333] dark:text-[#CBD5E1]">
          <div className="flex flex-col gap-3 sm:gap-0">
            <p>
              Travancore Post – News 24×7 is an emerging digital media platform bringing together
              news, business, cinema, entertainment and creative media services. With a strong
              focus on Ernakulam and the wider Kerala audience, we provide businesses,
              institutions and brands with an effective platform to showcase their products,
              services and ideas.
            </p>
            <p>
              Through our digital news coverage, YouTube channel, social media platforms and
              multimedia content, we help brands connect with audiences through engaging and
              impactful communication. From local business advertisements and monthly promotional
              campaigns to corporate videos, cinema promotions, sponsored content and event
              coverage, we offer a wide range of advertising and marketing opportunities.
            </p>
          </div>

          <p>
            Our goal is to help businesses build visibility, strengthen their brand identity and
            reach their intended audience through creative storytelling and strategic digital
            promotion. Whether you are a growing local business, an established company, an
            entrepreneur or an entertainment brand, Travancore Post offers the right media platform
            to take your message further.
          </p>

          <p className="font-medium text-[#222] dark:text-white">
            Partner with Travancore Post and make your brand visible.
          </p>

          <p>
            For advertising enquiries, promotional partnerships and media collaborations, contact
            us through our advertising enquiry form or email us at{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="font-medium text-[#161A45] dark:text-[#93C5FD] underline underline-offset-2 hover:text-[#E41E2B] dark:hover:text-[#F87171] transition-colors"
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </div>

        {/* Tagline + button */}
        <div className="flex flex-col items-center text-center mt-10 sm:mt-[96px]">
          <h2 className="max-w-[600px] text-[20px] sm:text-[26px] leading-[32px] sm:leading-[35px] font-semibold text-[#111] dark:text-white">
            Connect Your Brand. Reach More People.
            <br />
            Grow Your Business.
          </h2>
          <Link
            href="/contactus"
            className="mt-6 sm:mt-[36px] inline-flex items-center justify-center h-[36px] px-[34px] rounded-[2px] bg-[#E41E2B] hover:bg-[#c91923] transition-colors text-white text-[10px] uppercase"
          >
            Contact us
          </Link>
        </div>
      </div>
    </section>
  );
}