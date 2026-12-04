"use client";

import Link from "next/link";
import {
  Accordion,
} from "@mantine/core";
import {
  IconFileText,
  IconPlayerPlay,
} from "@tabler/icons-react";
import type { RepertoireWork } from "@/lib/repertoireMetadata";
import {
  formatVoiceButtonLabel,
} from "@/lib/repertoireMetadata";

interface CategoryAccordionViewProps {
  works: RepertoireWork[];
  selectedVoice?: string | null;
  currentUserVoice?: string | null;
}

export function CategoryAccordionView({
  works,
  selectedVoice,
  currentUserVoice,
}: CategoryAccordionViewProps) {
  const sections = [
    {
      id: "religiosas",
      title: "Religiosas & Litúrgicas (Missa Simplex, Pacem in Terris & Ofertório)",
      color: "blue",
      works: works.filter((w) => w.category === "religiosas"),
    },
    {
      id: "classicos",
      title: "Clássicos (Mozart, Händel, Bach & Rutter)",
      color: "violet",
      works: works.filter((w) => w.category === "classicos"),
    },
    {
      id: "salmos",
      title: "Salmos Musicados",
      color: "amber",
      works: works.filter((w) => w.category === "salmos"),
    },
    {
      id: "hinos",
      title: "Hinos (Padroeiros & Solenes)",
      color: "indigo",
      works: works.filter((w) => w.category === "hinos"),
    },
    {
      id: "populares",
      title: "Populares (MPB, Trilha Sonora & Coral Geral)",
      color: "teal",
      works: works.filter((w) => w.category === "populares"),
    },
    {
      id: "natal",
      title: "Natal (Repertório Natalino)",
      color: "red",
      works: works.filter((w) => w.category === "natal"),
    },
  ];

  const activeSections = sections.filter((s) => s.works.length > 0);

  if (activeSections.length === 0) {
    return null;
  }

  const defaultOpenedValues = activeSections.map((s) => s.id);

  return (
    <Accordion
      multiple
      defaultValue={defaultOpenedValues}
      variant="separated"
      radius="lg"
    >
      {activeSections.map((sec) => (
        <Accordion.Item
          key={sec.id}
          value={sec.id}
          className="ds-card mb-3 overflow-hidden"
        >
          <Accordion.Control className="px-4 py-3 hover:bg-[#f4f6f8] dark:hover:bg-[#25303b] transition-colors">
            <div className="flex items-center justify-between pr-3">
              <div className="text-left">
                <h4 className="text-sm font-bold text-[#1c252e] dark:text-white leading-tight">
                  {sec.title}
                </h4>
                <p className="text-[11px] text-[#919eab] font-medium mt-0.5">
                  {sec.works.length}{" "}
                  {sec.works.length === 1 ? "música catalogada" : "músicas catalogadas"}
                </p>
              </div>

              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#f4f6f8] dark:bg-[#141a21] text-[#637381] dark:text-[#919eab]">
                {sec.works.reduce((acc, w) => acc + w.allMaterials.length, 0)} materiais
              </span>
            </div>
          </Accordion.Control>

          <Accordion.Panel className="px-3 pb-3 pt-1">
            <div className="space-y-2">
              {sec.works.map((work) => (
                <div
                  key={work.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-[#f9fafb] dark:bg-[#141a21] border border-[#dfe3e8] dark:border-[#2d3741] hover:border-[#00a76f]/50 transition-all"
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#1c252e] dark:text-white truncate">
                        {work.name}
                      </span>
                      {work.scores.length > 0 && (
                        <span className="text-[10px] font-bold text-[#b76e00] bg-[#fff5cc] dark:bg-[#ffab00]/20 dark:text-[#ffd666] px-1.5 py-0.5 rounded">
                          PDF
                        </span>
                      )}
                    </div>
                    {work.subtitle && (
                      <p className="text-xs text-[#637381] dark:text-[#919eab] font-medium truncate mt-0.5">
                        {work.subtitle}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {/* Botão de Partitura */}
                    {work.scores.length > 0 && (
                      <Link
                        href={`/ensaios/material/${work.scores[0].id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-[#fff5cc] hover:bg-[#ffd666]/50 text-[#b76e00] dark:bg-[#ffab00]/20 dark:text-[#ffd666] transition-colors"
                      >
                        <IconFileText size={13} />
                        <span>Partitura</span>
                      </Link>
                    )}

                    {/* Naipes */}
                    {work.audios.map((audio) => {
                      const voiceKey = audio.voicePart?.toLowerCase() || "";
                      const buttonLabel = formatVoiceButtonLabel(audio);

                      const isSelectedByFilter = Boolean(
                        selectedVoice &&
                          selectedVoice !== "all" &&
                          (voiceKey === selectedVoice.toLowerCase() ||
                            audio.title.toLowerCase().includes(selectedVoice.toLowerCase()))
                      );

                      const isUserVoice = Boolean(
                        currentUserVoice &&
                          (voiceKey === currentUserVoice.toLowerCase() ||
                            audio.title.toLowerCase().includes(currentUserVoice.toLowerCase()))
                      );

                      return (
                        <Link
                          key={audio.id}
                          href={`/ensaios/material/${audio.id}`}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                            isSelectedByFilter
                              ? "bg-[#00a76f] text-white border-[#00a76f] font-bold"
                              : isUserVoice
                              ? "bg-[#c8fad6]/70 text-[#007867] border-[#5be49b] dark:bg-[#00a76f]/20 dark:text-[#5be49b] dark:border-[#00a76f]/50 font-bold"
                              : "bg-white dark:bg-[#1c252e] hover:bg-[#f4f6f8] dark:hover:bg-[#25303b] text-[#1c252e] dark:text-[#dfe3e8] border-[#dfe3e8] dark:border-[#2d3741]"
                          }`}
                        >
                          <IconPlayerPlay size={11} />
                          <span>{buttonLabel}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion>
  );
}
