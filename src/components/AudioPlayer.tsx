"use client";

import { useRef, useState, useEffect } from "react";
import { Slider, Tooltip } from "@mantine/core";
import {
  IconPlayerPlay,
  IconPlayerPause,
  IconVolume,
  IconVolumeOff,
  IconRepeat,
  IconCheck,
  IconClock,
} from "@tabler/icons-react";

function formatTime(seconds: number): string {
  if (isNaN(seconds)) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export function AudioPlayer({
  src,
  title,
  materialId,
}: {
  src: string;
  title: string;
  materialId?: string;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [loop, setLoop] = useState(false);
  const [practiceLogged, setPracticeLogged] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoadedMetadata = () => setDuration(audio.duration);
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onEnded = () => setPlaying(false);

    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
    };
  }, []);

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio
        .play()
        .then(() => {
          setPlaying(true);
          if (materialId && !practiceLogged) {
            setPracticeLogged(true);
            fetch("/api/practice-log", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ materialId }),
            }).catch(() => {});
          }
        })
        .catch(() => setPlaying(false));
    }
  }

  function handleSeek(val: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = val;
    setCurrentTime(val);
  }

  function handleVolumeChange(val: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = val;
    setVolume(val);
    setMuted(val === 0);
  }

  function toggleMute() {
    const audio = audioRef.current;
    if (!audio) return;
    if (muted) {
      audio.muted = false;
      audio.volume = volume || 1;
      setMuted(false);
    } else {
      audio.muted = true;
      setMuted(true);
    }
  }

  function changeSpeed(rate: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = rate;
    setPlaybackRate(rate);
  }

  function toggleLoop() {
    const audio = audioRef.current;
    if (!audio) return;
    audio.loop = !loop;
    setLoop(!loop);
  }

  return (
    <div className="ds-card p-5 md:p-6">
      <audio ref={audioRef} src={src} preload="metadata" />

      {/* Topo do Player com Indicador de Registro */}
      <div className="flex items-center justify-between pb-3 border-b border-dashed border-[#dfe3e8] dark:border-[#2d3741] mb-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#919eab] block mb-0.5">
            Console de Reprodução Vocal
          </span>
          <h3 className="text-base font-bold text-[#1c252e] dark:text-white leading-tight">
            {title}
          </h3>
        </div>

        {practiceLogged ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-[#c8fad6] text-[#007867] dark:bg-[#00a76f]/20 dark:text-[#5be49b]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00a76f]" />
            <span>Ensaio Computado no Ranking</span>
          </span>
        ) : (
          <span className="text-xs text-[#919eab] font-medium">
            Escute para computar no ranking
          </span>
        )}
      </div>

      {/* Barra de Progresso e Tempo */}
      <div className="mb-5">
        <Slider
          value={currentTime}
          max={duration || 100}
          onChange={handleSeek}
          label={formatTime}
          color="dasherPrimary"
          size="sm"
          styles={{
            thumb: { borderWidth: 2, borderColor: "#007867" },
            bar: { backgroundColor: "#00a76f" },
          }}
        />
        <div className="flex items-center justify-between mt-1.5 text-xs font-semibold text-[#919eab]">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Controles do Console */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
        {/* Play/Pause e Loop */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={togglePlay}
            className="w-12 h-12 rounded-2xl bg-[#00a76f] hover:bg-[#007867] text-white flex items-center justify-center transition-all shadow-xs active:scale-95"
            aria-label={playing ? "Pausar áudio" : "Reproduzir áudio"}
          >
            {playing ? (
              <IconPlayerPause size={22} />
            ) : (
              <IconPlayerPlay size={22} className="ml-0.5 text-white" />
            )}
          </button>

          <Tooltip label={loop ? "Desativar repetição" : "Repetir continuamente (Loop)"}>
            <button
              type="button"
              onClick={toggleLoop}
              className={`p-2.5 rounded-xl border transition-colors ${
                loop
                  ? "bg-[#c8fad6] text-[#007867] border-[#5be49b] dark:bg-[#00a76f]/25 dark:text-[#5be49b] font-bold"
                  : "bg-[#f9fafb] dark:bg-[#141a21] hover:bg-[#f4f6f8] dark:hover:bg-[#25303b] text-[#637381] dark:text-[#919eab] border-[#dfe3e8] dark:border-[#2d3741]"
              }`}
              aria-label="Repetição contínua"
            >
              <IconRepeat size={18} />
            </button>
          </Tooltip>

          <div className="text-xs text-[#637381] dark:text-[#919eab] font-medium pl-1">
            {playing ? "Tocando..." : "Pronto para ensaiar"}
          </div>
        </div>

        {/* Velocidade de Estudo (0.75x, 1x, 1.25x) */}
        <div className="flex items-center gap-1.5 bg-[#f9fafb] dark:bg-[#141a21] p-1.5 rounded-xl border border-[#dfe3e8] dark:border-[#2d3741]">
          <span className="text-[11px] font-bold text-[#919eab] px-1">
            Velocidade:
          </span>
          {[0.75, 1, 1.25].map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => changeSpeed(rate)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                playbackRate === rate
                  ? "bg-[#00a76f] text-white shadow-2xs"
                  : "bg-transparent hover:bg-white dark:hover:bg-[#1c252e] text-[#637381] dark:text-[#dfe3e8]"
              }`}
            >
              {rate}x
            </button>
          ))}
        </div>

        {/* Volume */}
        <div className="flex items-center gap-2 min-w-[130px]">
          <button
            type="button"
            onClick={toggleMute}
            className="text-[#919eab] hover:text-[#1c252e] dark:hover:text-white transition-colors"
            aria-label={muted ? "Ativar som" : "Silenciar"}
          >
            {muted || volume === 0 ? (
              <IconVolumeOff size={18} />
            ) : (
              <IconVolume size={18} />
            )}
          </button>
          <div className="flex-1">
            <Slider
              value={muted ? 0 : volume}
              max={1}
              step={0.05}
              onChange={handleVolumeChange}
              size="xs"
              color="dasherPrimary"
              label={(val) => `${Math.round(val * 100)}%`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
