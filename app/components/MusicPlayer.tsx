"use client";

import { Howl } from "howler";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { FaMusic, FaPause, FaPlay, FaVolumeUp } from "react-icons/fa";
import { Music } from "@/app/lib/music";

export default function MusicPlayer() {
  const howl = useRef<Howl | null>(null);
  const [open, setOpen] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);

  useEffect(() => {
    const savedTrack = Number(localStorage.getItem("music-track"));
    if (Number.isInteger(savedTrack) && savedTrack >= 0 && savedTrack < Music.length) {
      setTrackIndex(savedTrack);
    }
    const savedVolume = localStorage.getItem("music-volume");
    if (savedVolume !== null) {
      const value = Number(savedVolume);
      if (value >= 0 && value <= 1) setVolume(value);
    }
    return () => void howl.current?.unload();
  }, []);

  function load(index: number) {
    howl.current?.unload();
    howl.current = new Howl({
      src: [Music[index].url],
      html5: true,
      loop: true,
      volume,
      onplay: () => setPlaying(true),
      onpause: () => setPlaying(false),
      onstop: () => setPlaying(false),
    });
    return howl.current;
  }

  function togglePlay() {
    const sound = howl.current ?? load(trackIndex);
    if (sound.playing()) sound.pause();
    else sound.play();
  }

  function selectTrack(index: number) {
    if (index === trackIndex && howl.current) return togglePlay();
    setTrackIndex(index);
    localStorage.setItem("music-track", String(index));
    load(index).play();
  }

  function changeVolume(value: number) {
    setVolume(value);
    localStorage.setItem("music-volume", String(value));
    howl.current?.volume(value);
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="fixed right-4 bottom-20 z-50 flex flex-col items-end gap-2">
        <AnimatePresence>
          {open && (
            <motion.div
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="card w-64 origin-bottom-right bg-base-100 p-4 shadow-xl"
              exit={{ opacity: 0, scale: 0.9, y: 8, transition: { duration: 0.15 } }}
              initial={{ opacity: 0, scale: 0.9, y: 8 }}
              transition={{ type: "spring", duration: 0.3, bounce: 0.15 }}
            >
              <ul className="menu w-full p-0">
                {Music.map((track, i) => (
                  <li key={track.url}>
                    <button
                      className={i === trackIndex ? "menu-active" : ""}
                      onClick={() => selectTrack(i)}
                    >
                      {i === trackIndex && playing ? <FaPause /> : <FaPlay />}
                      {track.name}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex items-center gap-2">
                <motion.button
                  aria-label={playing ? "一時停止" : "再生"}
                  className="btn btn-circle btn-primary btn-sm"
                  onClick={togglePlay}
                  whileTap={{ scale: 0.9 }}
                >
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.span
                      key={playing ? "pause" : "play"}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      initial={{ opacity: 0, scale: 0.5 }}
                      transition={{ duration: 0.15 }}
                    >
                      {playing ? <FaPause /> : <FaPlay />}
                    </motion.span>
                  </AnimatePresence>
                </motion.button>
                <FaVolumeUp className="shrink-0" />
                <input
                  aria-label="音量"
                  className="range range-xs"
                  max={1}
                  min={0}
                  step={0.01}
                  type="range"
                  value={volume}
                  onChange={(e) => changeVolume(Number(e.target.value))}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <motion.button
          aria-expanded={open}
          aria-label="音楽プレーヤー"
          className={`btn btn-circle btn-lg shadow-lg ${playing ? "btn-primary" : ""}`}
          onClick={() => setOpen(!open)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.92 }}
        >
          <motion.span
            animate={playing ? { rotate: [0, -12, 12, 0] } : { rotate: 0 }}
            transition={
              playing ? { duration: 1.2, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }
            }
          >
            <FaMusic />
          </motion.span>
        </motion.button>
      </div>
    </MotionConfig>
  );
}
