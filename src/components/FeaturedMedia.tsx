"use client";

import { useEffect, useId, useState } from "react";
import FeaturedYoutubeEmbed from "@/components/FeaturedYoutubeEmbed";
import { JOY_BREAK_GAME_URL } from "@/site-config";

type YoutubeCopy = {
  tab: string;
  channelTitle: string;
  outboundCta: string;
};

type JoyBreakCopy = {
  tab: string;
  title: string;
  desc: string;
  play: string;
  back: string;
};

type FeaturedMediaProps = {
  videos: readonly string[];
  showPlayer: boolean;
  channelUrl: string;
  youtube: YoutubeCopy;
  joyBreak: JoyBreakCopy;
};

type TabId = "video" | "play";

export default function FeaturedMedia({
  videos,
  showPlayer,
  channelUrl,
  youtube,
  joyBreak,
}: FeaturedMediaProps) {
  const [tab, setTab] = useState<TabId>("video");
  const [gameOpen, setGameOpen] = useState(false);
  const baseId = useId();
  const videoTabId = `${baseId}-video-tab`;
  const playTabId = `${baseId}-play-tab`;
  const videoPanelId = `${baseId}-video-panel`;
  const playPanelId = `${baseId}-play-panel`;

  useEffect(() => {
    if (!gameOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setGameOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [gameOpen]);

  function openGame() {
    setTab("play");
    setGameOpen(true);
  }

  return (
    <>
      <div className="section-card px-4 py-4 md:px-6 md:py-5">
        <div
          role="tablist"
          aria-label={`${youtube.tab} / ${joyBreak.tab}`}
          className="flex justify-center"
        >
          <div className="inline-flex max-w-full rounded-full border border-[var(--border)] bg-[var(--background)] p-1">
            <button
              type="button"
              role="tab"
              id={videoTabId}
              aria-selected={tab === "video"}
              aria-controls={videoPanelId}
              onClick={() => {
                setTab("video");
                setGameOpen(false);
              }}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors md:px-5 md:py-2 ${
                tab === "video"
                  ? "bg-[var(--accent)] text-white"
                  : "text-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
            >
              {youtube.tab}
            </button>
            <button
              type="button"
              role="tab"
              id={playTabId}
              aria-selected={tab === "play"}
              aria-controls={playPanelId}
              onClick={openGame}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors md:px-5 md:py-2 ${
                tab === "play"
                  ? "bg-[var(--accent)] text-white"
                  : "text-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
            >
              {joyBreak.tab}
            </button>
          </div>
        </div>

        {tab === "video" ? (
          <div
            role="tabpanel"
            id={videoPanelId}
            aria-labelledby={videoTabId}
          >
            <h2 className="mt-4 flex flex-wrap items-center justify-center gap-2 text-center text-base font-semibold leading-snug md:text-lg">
              <a
                href={channelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#ff0000] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#cc0000] md:px-4 md:py-2 md:text-sm"
              >
                <svg
                  className="h-4 w-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden
                >
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
                {youtube.outboundCta}
              </a>
              <span className="min-w-0">{youtube.channelTitle}</span>
            </h2>
            {showPlayer ? (
              <FeaturedYoutubeEmbed
                videos={videos}
                title={youtube.channelTitle}
              />
            ) : null}
          </div>
        ) : (
          <div
            role="tabpanel"
            id={playPanelId}
            aria-labelledby={playTabId}
            className="mx-auto mt-4 flex w-full max-w-3xl flex-col items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--accent-soft)] px-6 py-10 text-center md:aspect-video md:py-8"
          >
            <p className="text-3xl" aria-hidden>
              🍄
            </p>
            <h2 className="mt-3 text-xl font-semibold md:text-2xl">
              {joyBreak.title}
            </h2>
            <p className="mt-3 max-w-md text-sm leading-7 text-[var(--muted)]">
              {joyBreak.desc}
            </p>
            <button
              type="button"
              onClick={openGame}
              className="mt-6 rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-medium text-white"
            >
              {joyBreak.play}
            </button>
          </div>
        )}

        <div className="mt-3 h-px w-full bg-[var(--border)]" aria-hidden />
      </div>

      {gameOpen && (
        <div
          className="fixed inset-0 z-[80] flex flex-col bg-[#10243a]"
          role="dialog"
          aria-modal="true"
          aria-label={joyBreak.title}
        >
          <div className="flex items-center justify-between gap-3 bg-[var(--accent)] px-3 py-2 pt-[max(0.5rem,env(safe-area-inset-top))] text-white">
            <p className="min-w-0 truncate text-sm font-medium">
              <span aria-hidden>🍄 </span>
              {joyBreak.title}
            </p>
            <button
              type="button"
              onClick={() => setGameOpen(false)}
              className="shrink-0 rounded-full bg-white/15 px-3 py-1.5 text-sm font-medium hover:bg-white/25"
            >
              {joyBreak.back}
            </button>
          </div>
          <iframe
            src={JOY_BREAK_GAME_URL}
            title={joyBreak.title}
            className="min-h-0 w-full flex-1 border-0 bg-[#7ec8e3]"
            allow="fullscreen; autoplay; gamepad"
          />
        </div>
      )}
    </>
  );
}
