"use client";

import { useState } from "react";
import { IconBrandSpotify, IconCheck, IconExternalLink } from "@tabler/icons-react";

function extractSpotifyTrackId(url: string): string | null {
  const match = url.match(/open\.spotify\.com\/track\/([a-zA-Z0-9]+)/);
  return match ? match[1] : null;
}

export function SpotifyPlayer({
  src,
  title,
  materialId,
}: {
  src: string;
  title: string;
  materialId?: string;
}) {
  const trackId = extractSpotifyTrackId(src);
  const [practiceLogged, setPracticeLogged] = useState(false);
  const [logging, setLogging] = useState(false);

  async function handleLogPractice() {
    if (!materialId || practiceLogged || logging) return;
    setLogging(true);
    try {
      const res = await fetch("/api/practice-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ materialId }),
      });
      if (res.ok) {
        setPracticeLogged(true);
      }
    } catch {
      // Silencioso
    } finally {
      setLogging(false);
    }
  }

  return (
    <div className="p-5 md:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <IconBrandSpotify size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Reprodução via Spotify
            </span>
            <h3 className="text-base font-bold text-slate-900 leading-tight">
              {title}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {practiceLogged ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <IconCheck size={14} />
              <span>Ensaio Computado no Ranking</span>
            </span>
          ) : (
            materialId && (
              <button
                type="button"
                onClick={handleLogPractice}
                disabled={logging}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#0c1e38] hover:bg-[#162c4a] text-white transition-colors disabled:opacity-60"
              >
                <IconCheck size={14} className="text-[#fde047]" />
                <span>{logging ? "Registrando..." : "Computar Ensaio no Ranking"}</span>
              </button>
            )
          )}

          <a
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
          >
            <span>Abrir no Spotify</span>
            <IconExternalLink size={13} />
          </a>
        </div>
      </div>

      {trackId ? (
        <iframe
          style={{ borderRadius: "12px" }}
          src={`https://open.spotify.com/embed/track/${trackId}?utm_source=generator`}
          width="100%"
          height="152"
          frameBorder="0"
          allowFullScreen
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          title={`Spotify Player: ${title}`}
        />
      ) : (
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-600">
          Não foi possível carregar o player incorporado.{" "}
          <a href={src} target="_blank" rel="noopener noreferrer" className="underline font-bold">
            Abrir faixa no Spotify
          </a>
        </div>
      )}
    </div>
  );
}
