import Image from "next/image";

export default function AboutSection() {
  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 pt-8 sm:pt-[42px] pb-8 sm:pb-[34px] flex flex-col items-center">
        {/* Logo */}
        <Image
          src="/images/fulllogo.png"
          alt="Travancore Post - News 24x7"
          width={700}
          height={162}
          className="w-[190px] sm:w-[700px] h-auto"
        />

        {/* Description */}
        <p className="mt-8 sm:mt-[44px] w-full text-justify text-[13px] sm:text-base leading-[24px] sm:leading-[27px] font-light text-[#444] dark:text-[#CBD5E1]">
          <strong className="font-semibold text-[#111] dark:text-white">Travancore Post – News 24×7</strong> is a
          dynamic digital media platform based in Ernakulam, Kerala, bringing together news,
          business, cinema, entertainment and creative media services under one roof. We are
          committed to delivering timely and meaningful news coverage while creating opportunities
          for businesses, entrepreneurs and brands to connect with their audiences. From local and
          regional journalism to business interviews, cinema promotions, advertisement campaigns,
          corporate videos and digital marketing, we provide a comprehensive media platform that
          informs, engages and inspires. With a strong focus on digital innovation, creative
          storytelling and community connection, our vision is to grow into a trusted media brand
          across Kerala and beyond.
        </p>
      </div>
    </section>
  );
}