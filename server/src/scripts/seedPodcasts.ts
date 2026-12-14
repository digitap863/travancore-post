import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import { env } from "../config/env.js";
import { Podcast, type PodcastStatus } from "../models/Podcast.js";
import { User } from "../models/User.js";

interface SeedPodcastItem {
  slug: string;
  title: string;
  description: string;
  podcasterName: string;
  guestName?: string;
  youtubeUrl: string;
  youtubeVideoId: string;
  durationMinutes: number;
  isFeatured: boolean;
  status: PodcastStatus;
  hoursAgo: number;
  order: number;
}

const PODCASTS_SEED: SeedPodcastItem[] = [
  // Malayalam (1 featured + 5 published + 1 draft)
  {
    slug: "seed-podcast-ml-01-kochi-metro-future",
    title: "കൊച്ചി മെട്രോയുടെ അടുത്ത ഘട്ടവും നഗരഗതാഗതത്തിന്റെ ഭാവിയും",
    description:
      "കൊച്ചിയിലെ പൊതുഗതാഗത വികസനത്തെക്കുറിച്ചും മെട്രോ ഫീഡർ സർവീസുകളെക്കുറിച്ചും നഗരവികസന വിദഗ്ധരുമായി നടത്തിയ പ്രത്യേക സംഭാഷണം.",
    podcasterName: "അരുൺ നായർ",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    youtubeVideoId: "dQw4w9WgXcQ",
    durationMinutes: 28,
    isFeatured: true,
    status: "published",
    hoursAgo: 2,
    order: 1,
  },
  {
    slug: "seed-podcast-ml-02-startup-kerala",
    title: "കേരളത്തിലെ ചെറുകിട സ്റ്റാർട്ടപ്പുകൾ എങ്ങനെ ആഗോള വിപണി കീഴടക്കുന്നു?",
    description:
      "സാങ്കേതികവിദ്യയും പ്രാദേശിക പ്രതിഭകളെയും ഉപയോഗിച്ച് വളരുന്ന യുവ സംരംഭകരുടെ അനുഭവങ്ങൾ.",
    podcasterName: "മീര കൃഷ്ണൻ",
    guestName: "രാഹുൽ വർമ്മ",
    youtubeUrl: "https://youtu.be/M7lc1UVf-VE",
    youtubeVideoId: "M7lc1UVf-VE",
    durationMinutes: 18,
    isFeatured: false,
    status: "published",
    hoursAgo: 6,
    order: 2,
  },
  {
    slug: "seed-podcast-ml-03-monsoon-health",
    title: "മഴക്കാല ആരോഗ്യ സംരക്ഷണവും പ്രതിരോധ മാർഗ്ഗങ്ങളും",
    description:
      "പകർച്ചവ്യാധികൾ തടയുന്നതിനും ദൈനംദിന ആരോഗ്യം നിലനിർത്തുന്നതിനും ഡോക്ടർമാർ നൽകുന്ന പ്രധാന നിർദ്ദേശങ്ങൾ.",
    podcasterName: "ഡോ. സന്ദീപ് മേനോൻ",
    guestName: "ഡോ. ലക്ഷ്മി പിള്ള",
    youtubeUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    youtubeVideoId: "aqz-KE-bpKQ",
    durationMinutes: 15,
    isFeatured: false,
    status: "published",
    hoursAgo: 14,
    order: 3,
  },
  {
    slug: "seed-podcast-ml-04-malayalam-cinema-music",
    title: "മലയാള സിനിമയിലെ പുതിയ ശബ്ദങ്ങളും പശ്ചാത്തല സംഗീതവും",
    description:
      "പുതിയ തലമുറയിലെ സംഗീത സംവിധായകരുമായി നടത്തിയ സംഗീത ചർച്ച.",
    podcasterName: "കാർത്തിക് ജോസ്",
    guestName: "നിഖിൽ രാജ്",
    youtubeUrl: "https://www.youtube.com/shorts/aqz-KE-bpKQ",
    youtubeVideoId: "aqz-KE-bpKQ",
    durationMinutes: 22,
    isFeatured: false,
    status: "published",
    hoursAgo: 26,
    order: 4,
  },
  {
    slug: "seed-podcast-ml-05-personal-finance",
    title: "സാധാരണക്കാർക്കായി ലളിതമായ നിക്ഷേപ-സമ്പാദ്യ മാർഗ്ഗരേഖ",
    description:
      "മാസവരുമാനത്തിൽ നിന്ന് കൃത്യമായ സമ്പാദ്യം എങ്ങനെ വളർത്താം എന്നതിനെക്കുറിച്ചുള്ള പ്രായോഗിക നിർദ്ദേശങ്ങൾ.",
    podcasterName: "വിവേക് ശങ്കർ",
    guestName: "അനിത കുമാർ",
    youtubeUrl: "https://www.youtube.com/watch?v=ysz5S6PUM-U",
    youtubeVideoId: "ysz5S6PUM-U",
    durationMinutes: 24,
    isFeatured: false,
    status: "published",
    hoursAgo: 40,
    order: 5,
  },
  {
    slug: "seed-podcast-ml-06-draft-episode",
    title: "കേരളത്തിലെ തീരദേശ വിനോദസഞ്ചാര സാധ്യതകൾ — കരട് എപ്പിസോഡ്",
    description: "പ്രസിദ്ധീകരണത്തിന് തയ്യാറാകുന്ന കരട് പോഡ്‌കാസ്റ്റ് എപ്പിസോഡ്.",
    podcasterName: "അരുൺ നായർ",
    guestName: "സുനിൽ ദാസ്",
    youtubeUrl: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
    youtubeVideoId: "jNQXAC9IVRw",
    durationMinutes: 12,
    isFeatured: false,
    status: "draft",
    hoursAgo: 1,
    order: 6,
  },
];

async function seedPodcasts(): Promise<void> {
  if (!env.MONGODB_URI) {
    console.error("MONGODB_URI must be set in .env to seed podcasts.");
    process.exit(1);
  }

  await connectDatabase();

  try {
    const adminUser = await User.findOne({ role: "admin" }).sort({ createdAt: 1 });
    if (!adminUser) {
      console.error("No admin user found. Run 'npm run seed:admin' first.");
      process.exit(1);
    }

    const now = Date.now();
    let upserted = 0;

    for (const item of PODCASTS_SEED) {
      const publishedAt =
        item.status === "published"
          ? new Date(now - item.hoursAgo * 60 * 60 * 1000)
          : undefined;

      await Podcast.findOneAndUpdate(
        { slug: item.slug },
        {
          $set: {
            slug: item.slug,
            title: item.title,
            description: item.description,
            podcasterName: item.podcasterName,
            ...(item.guestName ? { guestName: item.guestName } : {}),
            youtubeUrl: item.youtubeUrl,
            youtubeVideoId: item.youtubeVideoId,
            durationMinutes: item.durationMinutes,
            isFeatured: item.isFeatured,
            status: item.status,
            ...(publishedAt ? { publishedAt } : {}),
            order: item.order,
            createdBy: adminUser._id,
          },
        },
        { upsert: true, new: true },
      );

      upserted += 1;
    }

    console.log(`Podcast seed complete: upserted=${upserted}`);
  } finally {
    await mongoose.disconnect();
  }
}

seedPodcasts().catch((error: unknown) => {
  console.error("Failed to seed podcasts:", error);
  process.exit(1);
});
