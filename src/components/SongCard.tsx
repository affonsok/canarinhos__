"use client";

import Link from "next/link";
import {
  IconFileText,
  IconPlayerPlay,
  IconExternalLink,
  IconMicrophone,
} from "@tabler/icons-react";
import type { RepertoireWork } from "@/lib/repertoireMetadata";
import {
  formatVoiceButtonLabel,
  VOICE_COLORS,
} from "@/lib/repertoireMetadata";

interface SongCardProps {
  work: RepertoireWork;
  selectedVoice?: string | null;
  currentUserVoice?: string | null;
}

export function SongCard({
  work,
  selectedVoice,
  currentUserVoice,
}: SongCardProps) {
  const activeVoiceFilter =
    selectedVoice && selectedVoice !== "all"
      ? selectedVoice.toLowerCase()
      : null;

  const normalizedUserVoice = currentUserVoice
    ? currentUserVoice.toLowerCase()
    : null;

  return (
    <div className="ds-card flex flex-col justify-between p-4 sm:p-5 hover:border-[#00a76f]/60 transition-all relative overflow-hidden group">
      <div>
        {/* ============================================================== */}
        {/* TOPO: CATEGORIA & CONTADORES                                   */}
        {/* ============================================================== */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold"
              style={{
                backgroundColor:
                  work.category === "natal"
                    ? "#ffe9d5"
                    : work.category === "religiosas"
                    ? "#cafdf5"
                    : work.category === "classicos"
                    ? "#ede9fe"
                    : work.category === "salmos"
                    ? "#fff5cc"
                    : work.category === "hinos"
                    ? "#e0e7ff"
                    : "#d3fcd2",
                color:
                  work.category === "natal"
                    ? "#b71d18"
                    : work.category === "religiosas"
                    ? "#006c9c"
                    : work.category === "classicos"
                    ? "#5b21b6"
                    : work.category === "salmos"
                    ? "#b76e00"
                    : work.category === "hinos"
                    ? "#3730a3"
                    : "#118d57",
              }}
            >
              <span>{work.subCategory || work.categoryLabel}</span>
            </span>

            {work.scores.length > 0 && (
              <span className="text-[10px] font-semibold text-[#b76e00] bg-[#fff5cc] dark:bg-[#ffab00]/20 dark:text-[#ffd666] px-2 py-0.5 rounded-full">
                Partitura
              </span>
            )}
          </div>

          <span className="text-[11px] font-medium text-[#919eab] shrink-0">
            {work.audios.length} {work.audios.length === 1 ? "voz" : "vozes"}
          </span>
        </div>

        {/* ============================================================== */}
        {/* TÍTULO EDITORIAL & COMPOSITOR                                  */}
        {/* ============================================================== */}
        <h3 className="text-base sm:text-lg font-bold text-[#1c252e] dark:text-white leading-snug tracking-tight">
          {work.name}
        </h3>

        {work.subtitle && (
          <p className="text-xs text-[#637381] dark:text-[#919eab] font-medium mt-0.5 line-clamp-1 mb-3.5">
            {work.subtitle}
          </p>
        )}
      </div>

      {/* ============================================================== */}
      {/* DECK DE AÇÕES COMPACTO: PARTITURA + GRADE DE NAIPES            */}
      {/* ============================================================== */}
      <div className="space-y-2.5 mt-2 pt-3 border-t border-dashed border-[#dfe3e8] dark:border-[#2d3741]">
        {/* Bloco de Partitura Integrada */}
        {work.scores.length > 0 && (
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#fff5cc]/60 dark:bg-[#ffab00]/10 border border-[#ffd666]/60 dark:border-[#ffab00]/30">
            <div className="flex items-center gap-2 min-w-0 pr-2">
              <div className="w-7 h-7 rounded-lg bg-[#fff5cc] dark:bg-[#ffab00]/20 text-[#b76e00] dark:text-[#ffd666] flex items-center justify-center shrink-0">
                <IconFileText size={15} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#1c252e] dark:text-white leading-tight">
                  Partitura Geral
                </p>
                <p className="text-[10px] text-[#637381] dark:text-[#919eab] truncate">
                  Visualizar partitura em PDF
                </p>
              </div>
            </div>

            <Link
              href={`/ensaios/material/${work.scores[0].id}`}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-[#ffab00] hover:bg-[#e69a00] active:scale-95 text-[#141a21] shrink-0 transition-colors min-h-[36px]"
            >
              <span>Ver PDF</span>
              <IconExternalLink size={13} />
            </Link>
          </div>
        )}

        {/* Grade de Naipes de Áudio */}
        {work.audios.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#919eab]">
                Áudios de Naipe:
              </span>
              <span className="text-[10px] text-[#919eab]">
                Clique para praticar
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {work.audios.map((audio) => {
                const voiceKey = audio.voicePart?.toLowerCase() || "";
                const buttonLabel = formatVoiceButtonLabel(audio);

                const isSelectedByFilter = Boolean(
                  activeVoiceFilter &&
                    (voiceKey === activeVoiceFilter ||
                      audio.title.toLowerCase().includes(activeVoiceFilter))
                );

                const isUserVoice = Boolean(
                  normalizedUserVoice &&
                    (voiceKey === normalizedUserVoice ||
                      audio.title.toLowerCase().includes(normalizedUserVoice))
                );

                return (
                  <Link
                    key={audio.id}
                    href={`/ensaios/material/${audio.id}`}
                    className={`flex items-center justify-between p-2.5 rounded-xl text-xs font-semibold border transition-all min-h-[42px] active:scale-98 ${
                      isSelectedByFilter
                        ? "bg-[#00a76f] text-white border-[#00a76f] font-bold"
                        : isUserVoice
                        ? "bg-[#c8fad6]/60 text-[#007867] border-[#5be49b] dark:bg-[#00a76f]/20 dark:text-[#5be49b] dark:border-[#00a76f]/50 font-bold hover:bg-[#c8fad6]"
                        : "bg-[#f9fafb] dark:bg-[#141a21] hover:bg-[#f4f6f8] dark:hover:bg-[#25303b] text-[#1c252e] dark:text-[#dfe3e8] border-[#dfe3e8] dark:border-[#2d3741]"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0 pr-1">
                      <IconMicrophone
                        size={12}
                        className={
                          isSelectedByFilter
                            ? "text-white shrink-0"
                            : isUserVoice
                            ? "text-[#00a76f] dark:text-[#5be49b] shrink-0"
                            : "text-[#919eab] shrink-0"
                        }
                      />
                      <span className="truncate text-xs">{buttonLabel}</span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {isUserVoice && !isSelectedByFilter && (
                        <span
                          title="Seu Naipe"
                          className="w-1.5 h-1.5 rounded-full bg-[#00a76f]"
                        />
                      )}
                      <IconPlayerPlay
                        size={11}
                        className={
                          isSelectedByFilter
                            ? "text-white"
                            : isUserVoice
                            ? "text-[#007867] dark:text-[#5be49b]"
                            : "text-[#919eab]"
                        }
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
