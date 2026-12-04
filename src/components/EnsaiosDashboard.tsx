"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  IconBook,
  IconCalendarEvent,
  IconMicrophone,
  IconMusic,
  IconTrophy,
} from "@tabler/icons-react";
import { DasherShell, type DasherSection } from "@/components/DasherShell";
import { PwaInstallPrompt } from "@/components/PwaInstallPrompt";
import { MaterialsExplorer } from "@/components/MaterialsExplorer";
import { ChoirRanking, type RankingUser } from "@/components/ChoirRanking";
import { EventsManager, type EventItem } from "@/components/EventsManager";
import { StudentsManager, type StudentItem } from "@/components/StudentsManager";
import {
  StudyScheduleCard,
  type RehearsalPlanItem,
} from "@/components/StudyScheduleCard";
import type { Announcement, Material, PracticeStats } from "@/components/types";
import { groupMaterialsIntoWorks } from "@/lib/repertoireMetadata";

interface EnsaiosDashboardProps {
  user: {
    id?: string;
    name?: string | null;
    email?: string | null;
    voicePart?: string | null;
    role?: string;
  };
  stats: PracticeStats;
  materials: Material[];
  announcements: Announcement[];
  ranking: RankingUser[];
  events: EventItem[];
  students: StudentItem[];
  rehearsalPlans: RehearsalPlanItem[];
  isAdmin?: boolean;
}

export function EnsaiosDashboard({
  user,
  stats,
  materials,
  announcements,
  ranking,
  events,
  students,
  rehearsalPlans,
  isAdmin = false,
}: EnsaiosDashboardProps) {
  const [activeTab, setActiveTab] = useState<DasherSection>("repertorio");
  const [quickVoiceFilter, setQuickVoiceFilter] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab");
    if (
      tab === "repertorio" ||
      (isAdmin && (tab === "eventos" || tab === "ranking" || tab === "alunos"))
    ) {
      setActiveTab(tab);
    }
  }, [isAdmin]);

  const totalWorksCount = useMemo(
    () => groupMaterialsIntoWorks(materials).length,
    [materials]
  );

  const nextEvent = events[0];
  const primaryAnnouncement = announcements[0];

  const handleQuickFilterVoice = (voice: string) => {
    setQuickVoiceFilter(voice);
    setActiveTab("repertorio");
  };

  const sectionTitles: Record<DasherSection, string> = {
    repertorio: "Repertório & Ensaios",
    eventos: "Agenda de Compromissos",
    ranking: "Ranking de Dedicação",
    alunos: "Gestão de Alunos",
  };

  return (
    <DasherShell
      user={user}
      isAdmin={isAdmin}
      activeSection={activeTab}
      onSelectSection={(sec) => setActiveTab(sec)}
      counts={{
        works: totalWorksCount,
        events: events.length,
        ranking: ranking.length,
        students: students.length,
      }}
      pageTitle={sectionTitles[activeTab]}
    >
      <div className="space-y-5">
        <PwaInstallPrompt />

        {/* Dasher KPI Stats Row (4 cards com gradientes pastel) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="ds-card ds-gradient-success p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#1c252e] dark:text-[#f9fafb]">
                Obras no Acervo
              </span>
              <span className="text-[#007867] dark:text-[#5be49b]">
                <IconMusic size={22} stroke={1.6} />
              </span>
            </div>
            <div>
              <div className="text-3xl font-bold text-[#1c252e] dark:text-white leading-none">
                {totalWorksCount}
              </div>
              <p className="text-xs text-[#637381] dark:text-[#919eab] mt-2">
                <span className="font-semibold text-[#007867] dark:text-[#5be49b] mr-1">
                  {materials.length}
                </span>
                áudios e partituras
              </p>
            </div>
          </div>

          <div className="ds-card ds-gradient-info p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#1c252e] dark:text-[#f9fafb]">
                Aulas (Qua & Sex)
              </span>
              <span className="text-[#006c9c] dark:text-[#61f3f3]">
                <IconBook size={22} stroke={1.6} />
              </span>
            </div>
            <div>
              <div className="text-3xl font-bold text-[#1c252e] dark:text-white leading-none">
                {rehearsalPlans.length}
              </div>
              <p className="text-xs text-[#637381] dark:text-[#919eab] mt-2">
                <span className="font-semibold text-[#006c9c] dark:text-[#61f3f3] mr-1">
                  Roteiros
                </span>
                de estudo programados
              </p>
            </div>
          </div>

          <div className="ds-card ds-gradient-warning p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#1c252e] dark:text-[#f9fafb]">
                Ensaios na Semana
              </span>
              <span className="text-[#b76e00] dark:text-[#ffd666]">
                <IconTrophy size={22} stroke={1.6} />
              </span>
            </div>
            <div>
              <div className="text-3xl font-bold text-[#1c252e] dark:text-white leading-none">
                {stats.weekSessions}
              </div>
              <p className="text-xs text-[#637381] dark:text-[#919eab] mt-2">
                <span className="font-semibold text-[#b76e00] dark:text-[#ffd666] mr-1">
                  {stats.totalSessions}
                </span>
                sessões registradas no total
              </p>
            </div>
          </div>

          {isAdmin && nextEvent ? (
            <button
              type="button"
              onClick={() => setActiveTab("eventos")}
              className="ds-card ds-gradient-danger p-5 flex flex-col justify-between gap-4 text-left hover:border-[#00a76f] transition-colors"
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-sm font-semibold text-[#1c252e] dark:text-[#f9fafb]">
                  Próximo Compromisso
                </span>
                <span className="text-[#b71d18] dark:text-[#ffac82]">
                  <IconCalendarEvent size={22} stroke={1.6} />
                </span>
              </div>
              <div>
                <div className="text-base font-bold text-[#1c252e] dark:text-white line-clamp-1">
                  {nextEvent.title}
                </div>
                <p className="text-xs text-[#637381] dark:text-[#919eab] mt-1.5">
                  <span className="font-semibold text-[#b71d18] dark:text-[#ffac82] mr-1">
                    {new Date(nextEvent.eventDate).toLocaleDateString("pt-BR", {
                      day: "2-digit",
                      month: "short",
                    })}
                  </span>
                  • {nextEvent.materials.length} faixas
                </p>
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                user.voicePart &&
                handleQuickFilterVoice(user.voicePart.toLowerCase())
              }
              className="ds-card ds-gradient-danger p-5 flex flex-col justify-between gap-4 text-left hover:border-[#00a76f] transition-colors"
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-sm font-semibold text-[#1c252e] dark:text-[#f9fafb]">
                  Meu Naipe Vocal
                </span>
                <span className="text-[#b71d18] dark:text-[#ffac82]">
                  <IconMicrophone size={22} stroke={1.6} />
                </span>
              </div>
              <div>
                <div className="text-2xl font-bold text-[#1c252e] dark:text-white capitalize leading-none">
                  {user.voicePart || "Todos / Tutti"}
                </div>
                <p className="text-xs text-[#637381] dark:text-[#919eab] mt-2">
                  Clique para filtrar suas faixas
                </p>
              </div>
            </button>
          )}
        </div>

        {/* Aviso da Regência (Mural sutil) */}
        {primaryAnnouncement && (
          <div className="ds-card px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#fff5cc] text-[#b76e00] dark:bg-[#ffab00]/20 dark:text-[#ffd666]">
                Aviso
              </span>
              <span className="text-xs font-bold text-[#1c252e] dark:text-white">
                {primaryAnnouncement.title}
              </span>
              <span className="text-xs text-[#637381] dark:text-[#919eab] line-clamp-1">
                — {primaryAnnouncement.content}
              </span>
            </div>
            <span className="text-[11px] text-[#919eab] font-medium shrink-0">
              {new Date(primaryAnnouncement.createdAt).toLocaleDateString("pt-BR")}
            </span>
          </div>
        )}

        {/* Seção Ativa */}
        {activeTab === "repertorio" && (
          <div className="space-y-5">
            <StudyScheduleCard
              initialPlans={rehearsalPlans}
              allMaterials={materials}
              currentUserVoice={user.voicePart}
              isAdmin={isAdmin}
            />

            <MaterialsExplorer
              initialMaterials={materials}
              currentUserVoice={user.voicePart}
              externalVoiceFilter={quickVoiceFilter}
            />
          </div>
        )}

        {isAdmin && activeTab === "eventos" && (
          <div className="ds-card p-5">
            <EventsManager initialEvents={events} allMaterials={materials} />
          </div>
        )}

        {isAdmin && activeTab === "ranking" && (
          <div className="ds-card p-5">
            <ChoirRanking ranking={ranking} />
          </div>
        )}

        {isAdmin && activeTab === "alunos" && (
          <div className="ds-card p-5">
            <StudentsManager initialStudents={students} />
          </div>
        )}

        {/* Rodapé discreto no padrão Dasher */}
        <footer className="pt-4 pb-2 text-center text-xs text-[#919eab] flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[#dfe3e8] dark:border-[#2d3741]">
          <span>
            © {new Date().getFullYear()} Canarinhos de Campo Largo • Portal de Ensaios
          </span>
          <Link href="/" className="hover:text-[#00a76f] font-medium">
            Página Inicial
          </Link>
        </footer>
      </div>
    </DasherShell>
  );
}
