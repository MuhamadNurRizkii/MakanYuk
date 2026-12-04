import React, { useEffect, useRef, useState } from "react";
import {
  Minimize2,
  Music2,
  Pause,
  Play,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";

const MUSIC_SOURCE = "/audio/savora-piano.mp3";
const DEFAULT_VOLUME = 0.5;

/**
 * Music player khusus layout pelanggan.
 * Browser dapat memblokir autoplay audio bersuara sampai ada interaksi pengguna.
 * Saat itu terjadi, tampilkan tombol "Aktifkan Musik" yang jelas.
 */
const MusicPlayer = () => {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [volume, setVolume] = useState(DEFAULT_VOLUME);
  const [isMinimized, setIsMinimized] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    let isMounted = true;
    audio.volume = DEFAULT_VOLUME;

    // Coba putar otomatis ketika layout pelanggan pertama kali dimuat.
    // Browser tetap berhak menolak autoplay bersuara tanpa interaksi pengguna.
    audio
      .play()
      .then(() => {
        if (isMounted) {
          setIsPlaying(true);
          setAutoplayBlocked(false);
          setIsMinimized(true);
        }
      })
      .catch(() => {
        if (isMounted) {
          setIsPlaying(false);
          setAutoplayBlocked(true);
        }
      });

    return () => {
      isMounted = false;
      audio.pause();
    };
  }, []);

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      try {
        // Dipanggil langsung dari klik pengguna agar memenuhi aturan autoplay browser.
        await audio.play();
        setIsPlaying(true);
        setAutoplayBlocked(false);
        setIsMinimized(true);
      } catch (error) {
        setIsPlaying(false);
        setAutoplayBlocked(true);
      }
      return;
    }

    audio.pause();
    setIsPlaying(false);
  };

  const handleVolumeChange = (event) => {
    const nextVolume = Number(event.target.value);
    setVolume(nextVolume);

    if (audioRef.current) {
      audioRef.current.volume = nextVolume;
    }
  };

  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <>
      <audio
        ref={audioRef}
        src={MUSIC_SOURCE}
        loop
        preload="auto"
        onPlay={() => {
          setIsPlaying(true);
          setAutoplayBlocked(false);
          setIsMinimized(true);
        }}
        onPause={() => setIsPlaying(false)}
        onError={() => {
          setIsPlaying(false);
          setAutoplayBlocked(true);
        }}
      />

      <aside
        className="fixed bottom-20 sm:bottom-5 right-4 sm:right-5 z-[45]"
        aria-label="Pemutar musik Savora Resto"
      >
        {isMinimized ? (
          <button
            type="button"
            onClick={() => setIsMinimized(false)}
            className="group relative flex h-[45px] w-[45px] items-center justify-center rounded-full border border-luxury-gold/60 bg-[#17130f] shadow-2xl shadow-black/30 transition-transform duration-300 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-luxury-gold focus-visible:ring-offset-2"
            aria-label="Buka kontrol musik Savora"
            title="Buka pemutar musik"
          >
            <span
              className={`absolute inset-[5px] rounded-full border border-white/10 bg-[repeating-radial-gradient(circle_at_center,#39332c_0px,#39332c_1px,#17130f_2px,#17130f_4px)] shadow-inner ${isPlaying ? "animate-[spin_5s_linear_infinite]" : ""}`}
            >
              <span className="absolute inset-[25%] rounded-full border border-luxury-gold/50 bg-[radial-gradient(circle_at_35%_30%,#d8bd83,#98733b_55%,#5e4527)]" />
              <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#241b12]" />
            </span>
            <span className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#17130f] bg-luxury-gold text-luxury-black">
              {isPlaying ? (
                <Music2 className="h-3 w-3" />
              ) : (
                <Play className="h-3 w-3" fill="currentColor" />
              )}
            </span>
          </button>
        ) : (
          <div className="w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-luxury-gold/35 bg-luxury-black/95 p-3.5 text-white shadow-2xl shadow-black/25 backdrop-blur-md">
            <div className="flex items-start gap-3">
              <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-luxury-gold/40 bg-[#17130f]">
                <div
                  className={`absolute inset-[4px] rounded-full bg-[repeating-radial-gradient(circle_at_center,#39332c_0px,#39332c_1px,#17130f_2px,#17130f_4px)] ${isPlaying ? "animate-[spin_5s_linear_infinite]" : ""}`}
                >
                  <div className="absolute inset-[25%] rounded-full border border-luxury-gold/50 bg-[radial-gradient(circle_at_35%_30%,#d8bd83,#98733b_55%,#5e4527)]" />
                  <div className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#241b12]" />
                </div>
              </div>

              <div className="min-w-0 flex-1 pt-0.5">
                <p className="truncate text-xs font-semibold tracking-wide text-white">
                  Savora Piano
                </p>
                <p
                  className="mt-1 truncate text-[10px] text-white/60"
                  aria-live="polite"
                >
                  {autoplayBlocked && !isPlaying
                    ? "Autoplay diblokir · Aktifkan musik"
                    : isPlaying
                      ? "Classical ambience · Now playing"
                      : "Musik sedang dijeda"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsMinimized(true)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-luxury-gold"
                aria-label="Minimalkan pemutar musik"
                title="Minimalkan"
              >
                <Minimize2 className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 flex items-center gap-2.5">
              <button
                type="button"
                onClick={togglePlayback}
                className="flex h-9 shrink-0 items-center justify-center gap-2 rounded-full bg-luxury-gold px-3.5 text-luxury-black transition-colors hover:bg-luxury-gold-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-luxury-gold focus-visible:ring-offset-2 focus-visible:ring-offset-luxury-black"
                aria-label={isPlaying ? "Jeda musik" : "Putar musik"}
                title={
                  isPlaying
                    ? "Pause"
                    : autoplayBlocked
                      ? "Aktifkan Musik"
                      : "Play"
                }
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4" fill="currentColor" />
                ) : (
                  <Play className="h-4 w-4" fill="currentColor" />
                )}
                <span className="text-[11px] font-semibold">
                  {isPlaying
                    ? "Pause"
                    : autoplayBlocked
                      ? "Aktifkan Musik"
                      : "Play"}
                </span>
              </button>

              <VolumeIcon
                className="h-4 w-4 shrink-0 text-luxury-gold"
                aria-hidden="true"
              />
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={handleVolumeChange}
                aria-label="Atur volume musik"
                title="Atur volume musik"
                className="h-1 min-w-0 flex-1 cursor-pointer accent-luxury-gold"
              />
              <span className="w-8 shrink-0 text-right text-[10px] tabular-nums text-white/55">
                {Math.round(volume * 100)}%
              </span>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default MusicPlayer;
