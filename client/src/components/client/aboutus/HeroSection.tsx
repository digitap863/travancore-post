"use client"
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FaSquareFacebook, FaSquareInstagram, FaXTwitter } from "react-icons/fa6";

const LINES = ["News", "Business", "Cinema", "Video Production", "Advertising"];

function malayalamDate(d: Date) {
    const weekday = new Intl.DateTimeFormat("ml-IN", { weekday: "long" }).format(d);
    const day = new Intl.DateTimeFormat("en-IN", { day: "numeric" }).format(d);
    const month = new Intl.DateTimeFormat("ml-IN", { month: "long" }).format(d);
    const time = d
        .toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })
        .replace(":", ".")
        .toLowerCase();
    return `${weekday}  ${day}- ${month}  ${time}`;
}
function useNow() {
    const [now, setNow] = useState<Date | null>(null);
    useEffect(() => {
        setNow(new Date());
        const id = setInterval(() => setNow(new Date()), 30_000);
        return () => clearInterval(id);
    }, []);
    return now;
}

function TopBar({ now }: { now: Date | null }) {
    return (
        <div className="bg-[#04162F] text-white">
            <div className={`mx-auto max-w-[1400px] flex h-[30px] items-center justify-between px-4 text-[12px]`}>
                <span className="truncate">{now ? malayalamDate(now) : "\u00A0"}</span>

                <div className="flex items-center gap-5 sm:gap-7">
                    <Link href="/epaper" className="hidden hover:opacity-80 md:inline">
                        ഇ- പേപ്പർ
                    </Link>
                    <Link href="/advertise" className="hidden hover:opacity-80 md:inline">
                        പരസ്യത്തിന്
                    </Link>
                    <span className="hidden lg:inline">Ph: 98950 48018 / 98470 33403</span>

                    <div className="flex items-center gap-4">
                        <a href="#" aria-label="X" className="hover:opacity-80">
                            <FaXTwitter className="h-[16px] w-[16px]" />
                        </a>
                        <a href="#" aria-label="Facebook" className="hover:opacity-80">
                            <FaSquareFacebook className="h-[18px] w-[18px]" />
                        </a>
                        <a href="#" aria-label="Instagram" className="hover:opacity-80">
                            <FaSquareInstagram className="h-[18px] w-[18px]" />
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
export default function HeroSection() {
    const now = useNow();
    return (
        <section className="relative w-full overflow-hidden ">
            <TopBar now={now} />
            <div className="relative w-full min-h-[260px] aspect-[4/3] sm:aspect-[1038/345] sm:min-h-0">
                <Image
                    src="/images/about/hero.png"
                    alt="Travancore Post studio"
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover"
                />

                {/* Left-side darkening so the text stays readable */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/25 to-transparent" />

                {/* Text block */}
                <div className="absolute inset-y-0 left-0 flex items-center pl-4 sm:pl-[4%]">
                    <ul className="text-center text-white font-bold text-[20px] sm:text-[28px] md:text-[34px] lg:text-[42px] leading-[1.15]">
                        {LINES.map((line) => (
                            <li key={line}>{line}</li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Logo, top left */}
            <Link
                href="/"
                aria-label="Travancore Post home"
                className="absolute top-10 sm:top-12 lg:top-14 left-4 sm:left-[6%] z-10"
            >
                <Image
                    src="/images/logo.png"
                    alt="Travancore Post"
                    width={72}
                    height={45}
                    className="w-[44px] sm:w-[72px] h-auto"
                />
            </Link>
        </section>
    );
}
