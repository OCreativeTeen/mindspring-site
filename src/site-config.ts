/**
 * 網站功能開關與設定
 * 修改後需重新 build / 重新整理
 */

import type { Locale } from "@/i18n/config";

/**
 * 首頁 YouTube 置頂區塊文案（依介面語言）。
 * 頻道網址仍用 `siteConfig.youtubeChannelUrl`。
 */
export const youtubeFeaturedCopy: Record<
  Locale,
  { tab: string; channelTitle: string; outboundCta: string }
> = {
  en: {
    tab: "Melody",
    channelTitle: "MindSpringMelody",
    outboundCta: "Subscribe",
  },
  zh: {
    tab: "心源旋律",
    channelTitle: "MindSpringMelody · 心源旋律",
    outboundCta: "订阅",
  },
  "zh-TW": {
    tab: "心源旋律",
    channelTitle: "MindSpringMelody · 心源旋律",
    outboundCta: "訂閱",
  },
};

/**
 * 首頁「心晴一刻」頁籤：一小段輕鬆遊戲，和心源的休息、照顧心情連在一起。
 * 遊戲本體在 `public/games/smurf-monopoly/`。
 */
export const joyBreakCopy: Record<
  Locale,
  { tab: string; title: string; desc: string; play: string; back: string }
> = {
  en: {
    tab: "Joy Break",
    title: "Joy Break",
    desc: "A short pause for your mood. Pick a Smurf, roll the dice, and wander the village for a little while.",
    play: "Play now",
    back: "Back to site",
  },
  zh: {
    tab: "心晴一刻",
    title: "心晴一刻",
    desc: "忙的时候，也留一小段空白给心情。选一位蓝精灵，在村庄里掷骰走走，轻松玩一会儿。",
    play: "开始玩",
    back: "回到网站",
  },
  "zh-TW": {
    tab: "心晴一刻",
    title: "心晴一刻",
    desc: "忙的時候，也留一小段空白給心情。選一位藍精靈，在村莊裡擲骰走走，輕鬆玩一會兒。",
    play: "開始玩",
    back: "回到網站",
  },
};

export const JOY_BREAK_GAME_URL = "/games/smurf-monopoly/index.html";

export const siteConfig = {
  /** 是否顯示 YouTube 頻道區塊（首頁 hero 下方） */
  showYouTubeSection: true,
  /**
   * 首頁置頂宣傳用 YouTube 影片清單。可填完整網址（watch / youtu.be）或 11 位影片 ID；
   * 使用者每次開啟首頁時從清單中隨機選一支播放。空陣列則仍顯示頻道連結與訂閱提示，但不顯示播放器。
   */
  featuredYoutubeVideos: [
    "https://youtu.be/CfSLOOfV9ng",
    "https://youtu.be/K868lG3id9g",
    "https://youtu.be/acGKBkUxN8Y",
    "https://youtu.be/JUahDh8Kf28",
  ],
  /** YouTube 頻道連結（@ 或 channel URL） */
  youtubeChannelUrl: "https://www.youtube.com/@creativeteen4995",
  /** e-Transfer 收款信箱（彈窗內顯示） */
  eTransferEmail: "admin@mindspringwellness.ca",
} as const;

/** Stripe 付款連結（與預約區塊「信用卡付款」彈窗對應） */
export const stripePaymentOptions = [
  {
    id: "custom",
    url: "https://buy.stripe.com/7sY4gs2If1WicG3gx9dEs08",
  },
  {
    id: "single",
    url: "https://buy.stripe.com/9B6bIU1Eb7gC49xdkXdEs03",
  },
  {
    id: "couple",
    url: "https://buy.stripe.com/aFa9AMbeLcAWfSfep1dEs00",
  },
] as const;

/** 區塊標題前的圖示（可改為其他 emoji 或字元） */
export const sectionIcons = {
  why: "🌍",
  vision: "✨",
  principles: "💎",
  mission: "🧭",
  offeringsServices: "📋",
  offeringsSpecialities: "🎯",
  offeringsServe: "👥",
  services: "🗂️",
  positioning: "📍",
  trustMethod: "⏱️",
  trustApproach: "🧠",
  trustConfidentiality: "🔒",
  about: "👤",
  booking: "📅",
  privacy: "🔐",
  faq: "❓",
  youtube: "▶️",
} as const;

/** 從網址或 ID 解析可用於 /embed/ 的 YouTube 影片 ID */
export function getYoutubeVideoIdForEmbed(input: string): string | null {
  const s = input.trim();
  if (!s) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  try {
    const u = new URL(s);
    if (u.hostname === "youtu.be" || u.hostname.endsWith(".youtu.be")) {
      const id = u.pathname.replace(/^\//, "").split("/")[0];
      return id?.length === 11 ? id : null;
    }
    if (u.hostname.includes("youtube.com")) {
      const v = u.searchParams.get("v");
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = u.pathname.split("/").filter(Boolean);
      const embedIdx = parts.indexOf("embed");
      if (
        embedIdx >= 0 &&
        parts[embedIdx + 1] &&
        /^[a-zA-Z0-9_-]{11}$/.test(parts[embedIdx + 1])
      ) {
        return parts[embedIdx + 1];
      }
    }
  } catch {
    return null;
  }
  return null;
}

/** 將設定中的影片清單解析為可嵌入的 YouTube 影片 ID */
export function getYoutubeVideoIdsForEmbed(
  inputs: readonly string[],
): string[] {
  return inputs
    .map(getYoutubeVideoIdForEmbed)
    .filter((id): id is string => id !== null);
}

/** 從影片清單中隨機選一支可嵌入的 YouTube 影片 ID */
export function pickRandomYoutubeVideoIdForEmbed(
  inputs: readonly string[],
): string | null {
  const ids = getYoutubeVideoIdsForEmbed(inputs);
  if (ids.length === 0) return null;
  return ids[Math.floor(Math.random() * ids.length)];
}
