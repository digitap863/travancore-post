const CONTACT_EMAIL = "info@example.com"; // replace with your real business email

export default function VideoProductionContent() {
  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 pt-8 sm:pt-[38px] pb-10 sm:pb-[30px]">
        <h1 className="text-[22px] sm:text-[28px] leading-[30px] sm:leading-[34px] font-bold uppercase text-[#0B1F4B] dark:text-white tracking-[-0.01em]">
          Video Production – Travancore Post
        </h1>

        <div className="mt-6 sm:mt-[34px] flex flex-col gap-5 sm:gap-[22px] text-left sm:text-justify text-[13.5px] sm:text-[13.5px] leading-[24px] sm:leading-[26px] font-light text-[#333] dark:text-[#CBD5E1]">
          <p>
            Travancore Post – News 24×7 offers creative and professional video production services
            designed to help businesses, brands, institutions and individuals communicate their
            stories through impactful visual content. From concept development to final production,
            we bring together creativity, technical expertise and storytelling to create videos that
            capture attention and leave a lasting impression.
          </p>

          <p>
            Our video production services cover a wide range of creative requirements, including
            advertisement films, corporate videos, business promotional videos, product showcases,
            interviews, event coverage, documentaries and social media content. We focus on
            understanding your objectives and transforming your ideas into engaging visual
            experiences that connect with your target audience.
          </p>

          <p>
            With professional filming, creative direction, quality editing and modern production
            techniques, we help brands present their identity, showcase their services and
            communicate their message effectively across digital platforms. Whether you are a
            growing business looking to promote your products, an established organisation seeking
            corporate video content, or an event organiser looking for professional coverage,
            Travancore Post provides creative video solutions tailored to your needs.
          </p>

          <p className="font-medium text-[#222] dark:text-white">
            Your Story. Our Creativity. Powerful Visual Impact.
          </p>

          <p>
            Let’s bring your vision to the screen. For video production enquiries, project
            discussions and creative collaborations, contact our team through our enquiry form or
            email us at{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="font-medium text-[#0B1F4B] dark:text-[#93C5FD] underline underline-offset-2 hover:text-[#E41E2B] dark:hover:text-[#F87171] transition-colors"
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}