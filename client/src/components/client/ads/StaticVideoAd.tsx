"use client";

import { useEffect, useId, useRef, useState } from "react";
import { FiVolume2, FiVolumeX } from "react-icons/fi";
import type { StaticVideoAdItem } from "@/constants/staticVideoAds";

const UNMUTE_EVENT = "tp-video-ad-unmute";

function shuffleVideos(
  items: readonly StaticVideoAdItem[],
): StaticVideoAdItem[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

interface StaticVideoAdProps {
  videos: readonly StaticVideoAdItem[];
  width: number;
  height: number;
  mobileHidden?: boolean;
  className?: string;
}

export default function StaticVideoAd({
  videos,
  width,
  height,
  mobileHidden = false,
  className = "",
}: StaticVideoAdProps) {
  const instanceId = useId();
  const [playlist, setPlaylist] = useState<readonly StaticVideoAdItem[]>(videos);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Shuffle order once on mount so each slot starts with a different random sequence.
  useEffect(() => {
    setPlaylist(shuffleVideos(videos));
    setCurrentIndex(0);
  }, [videos]);

  // Ensure only ONE video ad slot plays sound at a time.
  useEffect(() => {
    const handleOtherUnmute = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (detail !== instanceId) {
        setMuted(true);
        if (videoRef.current) {
          videoRef.current.muted = true;
        }
      }
    };

    window.addEventListener(UNMUTE_EVENT, handleOtherUnmute);
    return () => window.removeEventListener(UNMUTE_EVENT, handleOtherUnmute);
  }, [instanceId]);

  const safeIndex = playlist.length > 0 ? currentIndex % playlist.length : 0;
  const activeVideo = playlist[safeIndex];

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = muted;
    void el.play().catch(() => {
      // Autoplay may be blocked by browser policy until user interaction.
    });
  }, [safeIndex, muted, activeVideo?.src]);

  if (!activeVideo) return null;

  const visibilityClass = mobileHidden ? "hidden md:block" : "block";

  const advanceToNext = () => {
    if (playlist.length <= 1) return;
    if (safeIndex + 1 >= playlist.length) {
      // Reshuffle for the next cycle, avoiding immediately repeating the current video when possible.
      const nextList = shuffleVideos(videos);
      if (nextList.length > 1 && nextList[0]?.src === activeVideo.src) {
        const swapIdx = 1 + Math.floor(Math.random() * (nextList.length - 1));
        [nextList[0], nextList[swapIdx]] = [nextList[swapIdx]!, nextList[0]!];
      }
      setPlaylist(nextList);
      setCurrentIndex(0);
      return;
    }
    setCurrentIndex((prev) => prev + 1);
  };

  const toggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (!nextMuted) {
      window.dispatchEvent(new CustomEvent(UNMUTE_EVENT, { detail: instanceId }));
    }
  };

  const videoElement = (
    <video
      ref={videoRef}
      key={activeVideo.src}
      src={activeVideo.src}
      aria-label={activeVideo.label}
      autoPlay
      muted={muted}
      playsInline
      preload="metadata"
      loop={playlist.length === 1}
      onEnded={advanceToNext}
      onError={advanceToNext}
      className="h-full w-full object-cover"
    />
  );

  return (
    <div
      className={`${visibilityClass} relative w-full max-w-full overflow-hidden bg-black ${className}`}
      style={{ maxWidth: `${width}px`, aspectRatio: `${width} / ${height}` }}
    >
      {activeVideo.href ? (
        <a
          href={activeVideo.href}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className="block h-full w-full"
        >
          {videoElement}
        </a>
      ) : (
        videoElement
      )}

      <button
        type="button"
        onClick={toggleMute}
        aria-label={muted ? "Unmute video ad" : "Mute video ad"}
        title={muted ? "Unmute (mutes other video ads)" : "Mute"}
        className="absolute bottom-2 right-2 z-10 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80"
      >
        {muted ? (
          <FiVolumeX className="h-3.5 w-3.5" />
        ) : (
          <FiVolume2 className="h-3.5 w-3.5" />
        )}
      </button>
    </div>
  );
}
