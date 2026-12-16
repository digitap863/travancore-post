import Image from "next/image";
import Link from "next/link";

export default function TeamSection() {
  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 pt-8 sm:pt-[22px] pb-10 sm:pb-[32px] flex flex-col items-center text-center">
        {/* Slanted image: 595 x 257 at design width */}
        <div className="relative w-full max-w-[595px] aspect-[595/257]">
          <Image
            src="/images/about/team.png"
            alt="Travancore Post camera crew in the studio"
            fill
            sizes="(max-width: 640px) 100vw, 595px"
            className="object-cover"
          />
        </div>

        {/* Heading */}
        <h2 className="mt-10 sm:mt-[54px] text-[22px] sm:text-[32px] leading-[30px] sm:leading-[40px] font-semibold text-[#111] dark:text-white">
          A Passionate Team Behind The Stories
        </h2>

        {/* Paragraph */}
        <p className="mt-2 max-w-[710px] text-[14px] sm:text-[16px] leading-[24px] text-[#444] dark:text-[#CBD5E1]">
          A team of experienced journalists, content creators, video professionals and media
          strategists working together to bring impactful stories and powerful brand narratives to
          life.
        </p>

        {/* Button */}
        <Link
          href="/careers"
          className="mt-8 sm:mt-[40px] inline-flex items-center justify-center h-[40px] px-[27px] rounded-[3px] bg-[#E41E2B] hover:bg-[#c91923] transition-colors text-white text-[12px] font-medium uppercase"
        >
          Join our community
        </Link>
      </div>
    </section>
  );
}