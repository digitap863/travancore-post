import type { Metadata } from "next";
import { Montserrat, Noto_Sans_Malayalam } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { PublicFooter, PublicNavbar } from "@/components/client/PublicChrome";

const notoSansMalayalam = Noto_Sans_Malayalam({
  variable: "--font-noto-sans-malayalam",
  subsets: ["malayalam"],
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Travancore Post – News 24×7",
  description:
    "Travancore Post brings you the latest Malayalam news, breaking stories, Kerala updates, podcasts, and events 24×7.",
  icons: {
    icon: "/images/logo.png",
    shortcut: "/images/logo.png",
    apple: "/images/logo.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${notoSansMalayalam.variable} ${montserrat.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <Suspense fallback={null}>
          <PublicNavbar />
        </Suspense>
        {children}
        <Suspense fallback={null}>
          <PublicFooter />
        </Suspense>
      </body>
    </html>
  );
}