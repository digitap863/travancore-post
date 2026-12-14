import { v2 as cloudinary } from "cloudinary";
import mongoose from "mongoose";
import sharp from "sharp";
import { connectDatabase } from "../config/db.js";
import { env } from "../config/env.js";
import { Event } from "../models/Event.js";
import { User } from "../models/User.js";

const SEED_EVENTS_CLOUDINARY_FOLDER = "travancore-post/seed/events";

interface SeedEventSpec {
  slug: string;
  title: string;
  monthsAgo: number;
  dayType: "first" | "last" | "mid";
  endDaysOffset?: number;
  dateLabel?: string;
  description: string;
  linkUrl?: string;
  status: "published" | "draft";
}

const SEED_EVENTS: SeedEventSpec[] = [
  {
    slug: "seed-event-01-kochi-maritime-summit",
    title: "കൊച്ചി മാരിടൈം ആൻഡ് ലോജിസ്റ്റിക്സ് ഉച്ചകോടി 2026",
    monthsAgo: 0,
    dayType: "first",
    endDaysOffset: 2,
    dateLabel: "01-03 Current Month",
    description:
      "കേരളത്തിലെ തുറമുഖ വികസനവും സമുദ്രവ്യാപാര സാധ്യതകളും ചർച്ച ചെയ്യുന്ന ദ്വിദിന അന്താരാഷ്ട്ര ഉച്ചകോടി.\nവ്യവസായ പ്രമുഖരും നയരൂപീകരണ വിദഗ്ധരും പങ്കെടുക്കും.",
    linkUrl: "https://example.com/events/kochi-maritime-summit",
    status: "published",
  },
  {
    slug: "seed-event-02-thiruvananthapuram-book-fest",
    title: "തിരുവനന്തപുരം അന്താരാഷ്ട്ര പുസ്തകോത്സവം",
    monthsAgo: 1,
    dayType: "last",
    description:
      "പ്രമുഖ പ്രസാധകരുടെ പുസ്തക പ്രദർശനവും എഴുത്തുകാരുമായുള്ള സംവാദ വേദികളും ഉൾപ്പെടുന്ന സാംസ്കാരിക മേള.",
    linkUrl: "https://example.com/events/tvm-book-fest",
    status: "published",
  },
  {
    slug: "seed-event-03-malabar-tech-conclave",
    title: "Malabar Startup & AI Innovation Conclave",
    monthsAgo: 2,
    dayType: "first",
    endDaysOffset: 1,
    dateLabel: "2-Day Tech Summit",
    description:
      "Founders, engineers, and investors gather in Kozhikode for product demos, workshops, and keynote panels.\nOpen registration for early-stage builders.",
    linkUrl: "https://example.com/events/malabar-tech-conclave",
    status: "published",
  },
  {
    slug: "seed-event-04-thrissur-heritage-expo",
    title: "തൃശൂർ പൈതൃക കലാ-കരകൗശല പ്രദർശനം",
    monthsAgo: 3,
    dayType: "mid",
    description:
      "പരമ്പരാഗത കരകൗശല വസ്തുക്കളുടെയും നാടൻ കലാരൂപങ്ങളുടെയും പ്രദർശനവും വിപണനവും.",
    status: "published",
  },
  {
    slug: "seed-event-05-kottayam-agri-fair",
    title: "കോട്ടയം കാർഷിക-സുഗന്ധവ്യഞ്ജന മേള",
    monthsAgo: 4,
    dayType: "last",
    description:
      "കാർഷികോൽപ്പന്നങ്ങളുടെ മൂല്യവർദ്ധിത സാധ്യതകളും ജൈവകൃഷി പരിശീലനങ്ങളും പരിചയപ്പെടുത്തുന്ന മേള.",
    linkUrl: "https://example.com/events/kottayam-agri-fair",
    status: "published",
  },
  {
    slug: "seed-event-06-alappuzha-backwater-symposium",
    title: "Alappuzha Sustainable Backwater Tourism Forum",
    monthsAgo: 5,
    dayType: "first",
    description:
      "Stakeholders from hospitality, ecology, and local bodies discuss eco-friendly backwater tourism practices.",
    status: "published",
  },
  {
    slug: "seed-event-07-palakkad-classical-music",
    title: "പാലക്കാട് ശാസ്ത്രീയ സംഗീതോത്സവം",
    monthsAgo: 6,
    dayType: "mid",
    endDaysOffset: 3,
    description:
      "പ്രമുഖ സംഗീതജ്ഞർ അണിനിരക്കുന്ന നാല് ദിവസത്തെ സന്ധ്യാ സംഗീത സദസ്സ്.",
    status: "published",
  },
  {
    slug: "seed-event-08-kannur-handloom-week",
    title: "കണ്ണൂർ കൈത്തറി ഡിസൈൻ വാരം",
    monthsAgo: 7,
    dayType: "last",
    description:
      "കൈത്തറി നെയ്ത്തുശാലകളിലെ പുതിയ ഡിസൈനുകളുടെ പ്രദർശനവും യുവ ഡിസൈനർമാരുടെ ശിൽപ്പശാലയും.",
    linkUrl: "https://example.com/events/kannur-handloom-week",
    status: "published",
  },
  {
    slug: "seed-event-09-kollam-coastal-run",
    title: "Kollam Coastal Half Marathon & Wellness Expo",
    monthsAgo: 8,
    dayType: "first",
    description:
      "Community marathon along the Kollam coastline followed by a public health and fitness exhibition.",
    status: "published",
  },
  {
    slug: "seed-event-10-idukki-spice-trail",
    title: "ഇടുക്കി ഹൈറേഞ്ച് പരിസ്ഥിതി-ടൂറിസം സംഗമം",
    monthsAgo: 9,
    dayType: "mid",
    description:
      "പശ്ചിമഘട്ട സംരക്ഷണവും ഉത്തരവാദിത്ത വിനോദസഞ്ചാരവും വിഷയമാക്കിയുള്ള പ്രാദേശിക സമ്മേളനം.",
    status: "published",
  },
  {
    slug: "seed-event-11-wayanad-tribal-craft",
    title: "വയനാട് പരമ്പരാഗത കലാ-ഭക്ഷ്യ മേള",
    monthsAgo: 11,
    dayType: "last",
    description:
      "വയനാട്ടിലെ തനത് കാർഷിക വിഭവങ്ങളുടെയും കരകൗശല ഉൽപ്പന്നങ്ങളുടെയും വാർഷിക പ്രദർശനം.",
    status: "published",
  },
  {
    slug: "seed-event-draft-01-ernakulam-media-forum",
    title: "എറണാകുളം ഡിജിറ്റൽ മീഡിയ ശിൽപ്പശാല (കരട്)",
    monthsAgo: 0,
    dayType: "mid",
    description:
      "പ്രസിദ്ധീകരണത്തിന് മുന്നോടിയായി തയ്യാറാക്കിയ കരട് ഇവന്റ് വിവരണം.",
    status: "draft",
  },
];

function configureCloudinary(): void {
  if (
    !env.CLOUDINARY_CLOUD_NAME ||
    !env.CLOUDINARY_API_KEY ||
    !env.CLOUDINARY_API_SECRET
  ) {
    throw new Error(
      "CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET must be set in server/.env",
    );
  }
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  });
}

function uploadBufferToCloudinary(
  buffer: Buffer,
  folder: string,
  publicId: string,
): Promise<{ url: string; publicId: string }> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        overwrite: true,
        resource_type: "image",
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Cloudinary upload returned no result"));
          return;
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      },
    );
    stream.end(buffer);
  });
}

async function generatePlaceholderBanner(
  index: number,
  bgHex: string,
): Promise<Buffer> {
  const width = 1200;
  const height = 625;
  const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <rect width="100%" height="100%" fill="${bgHex}" />
    <rect x="6" y="6" width="${width - 12}" height="${height - 12}" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="2" />
    <text x="50%" y="48%" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="44" fill="#FFFFFF">TRAVANCORE POST EVENT #${index}</text>
    <text x="50%" y="58%" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="rgba(255,255,255,0.85)">1200 x 625 Cover Banner</text>
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function fetchOrGenerateEventImage(index: number): Promise<Buffer> {
  const url = `https://picsum.photos/seed/travancore-event-${index}/1200/625`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (res.ok) {
      const arr = await res.arrayBuffer();
      if (arr.byteLength > 1000) {
        return sharp(Buffer.from(arr))
          .resize(1200, 625, { fit: "cover" })
          .png()
          .toBuffer();
      }
    }
  } catch {
    // Fall back to sharp-generated banner
  }

  const palette = ["#14306E", "#991B1B", "#0F766E", "#4338CA", "#7C2D12", "#0369A1"];
  return generatePlaceholderBanner(index, palette[index % palette.length] ?? "#14306E");
}

function getCurrentISTYearMonth(): { year: number; monthIndex: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
  }).format(new Date());
  const [y, m] = parts.split("-").map(Number);
  return { year: y!, monthIndex: (m ?? 1) - 1 };
}

function makeISTEventDate(
  monthsAgo: number,
  dayType: "first" | "last" | "mid",
): Date {
  const { year, monthIndex } = getCurrentISTYearMonth();
  const targetUtc = new Date(Date.UTC(year, monthIndex - monthsAgo, 1));
  const y = targetUtc.getUTCFullYear();
  const m = targetUtc.getUTCMonth();

  const pad = (n: number) => String(n).padStart(2, "0");
  if (dayType === "first") {
    return new Date(`${y}-${pad(m + 1)}-01T00:30:00+05:30`);
  }
  if (dayType === "last") {
    const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return new Date(`${y}-${pad(m + 1)}-${pad(lastDay)}T23:30:00+05:30`);
  }
  return new Date(`${y}-${pad(m + 1)}-15T10:00:00+05:30`);
}

async function seedEvents(): Promise<void> {
  if (!env.MONGODB_URI) {
    console.error("MONGODB_URI must be set in .env to seed events.");
    process.exit(1);
  }

  configureCloudinary();
  await connectDatabase();

  try {
    const adminUser = await User.findOne({ role: "admin" }).sort({ createdAt: 1 });
    if (!adminUser) {
      console.error("No admin user found. Run 'npm run seed:admin' first.");
      process.exit(1);
    }

    const now = Date.now();
    let publishedCount = 0;
    let draftCount = 0;

    for (let i = 0; i < SEED_EVENTS.length; i += 1) {
      const spec = SEED_EVENTS[i]!;
      const imgBuffer = await fetchOrGenerateEventImage(i + 1);
      const uploaded = await uploadBufferToCloudinary(
        imgBuffer,
        SEED_EVENTS_CLOUDINARY_FOLDER,
        `event-${String(i + 1).padStart(2, "0")}`,
      );

      const eventDate = makeISTEventDate(spec.monthsAgo, spec.dayType);
      const endDate = spec.endDaysOffset
        ? new Date(eventDate.getTime() + spec.endDaysOffset * 24 * 60 * 60 * 1000)
        : undefined;
      const publishedAt =
        spec.status === "published" ? new Date(now - i * 3600 * 1000) : undefined;

      await Event.findOneAndUpdate(
        { slug: spec.slug },
        {
          $set: {
            title: spec.title,
            slug: spec.slug,
            coverImage: {
              url: uploaded.url,
              publicId: uploaded.publicId,
              alt: spec.title,
            },
            eventDate,
            ...(endDate ? { endDate } : {}),
            ...(spec.dateLabel ? { dateLabel: spec.dateLabel } : {}),
            description: spec.description,
            ...(spec.linkUrl ? { linkUrl: spec.linkUrl } : {}),
            status: spec.status,
            ...(publishedAt ? { publishedAt } : {}),
            createdBy: adminUser._id,
          },
          $unset: {
            ...(endDate ? {} : { endDate: "" }),
            ...(spec.dateLabel ? {} : { dateLabel: "" }),
            ...(spec.linkUrl ? {} : { linkUrl: "" }),
            ...(publishedAt ? {} : { publishedAt: "" }),
          },
        },
        { upsert: true, new: true },
      );

      if (spec.status === "published") {
        publishedCount += 1;
      } else {
        draftCount += 1;
      }
    }

    console.log(
      `Events seed complete: published=${publishedCount}, draft=${draftCount}, total=${SEED_EVENTS.length}`,
    );
  } finally {
    await mongoose.disconnect();
  }
}

seedEvents().catch((error: unknown) => {
  console.error("Failed to seed events:", error);
  process.exit(1);
});
