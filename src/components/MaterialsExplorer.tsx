"use client";

import { useState, useMemo, useEffect } from "react";
import {
  TextInput,
  SegmentedControl,
  Select,
  ActionIcon,
} from "@mantine/core";
import {
  IconSearch,
  IconX,
  IconMicrophone,
  IconLayoutGrid,
  IconListDetails,
  IconFolder,
} from "@tabler/icons-react";
import { MaterialCard } from "./MaterialCard";
import { SongCard } from "./SongCard";
import { CategoryAccordionView } from "./CategoryAccordionView";
import { BentoCollectionsDeck } from "./BentoCollectionsDeck";
import type { Material } from "./types";
import {
  groupMaterialsIntoWorks,
  type RepertoireWork,
} from "@/lib/repertoireMetadata";

interface MaterialsExplorerProps {
  initialMaterials: Material[];
  currentUserVoice?: string | null;
  externalVoiceFilter?: string | null;
}

export function MaterialsExplorer({
  initialMaterials,
  currentUserVoice,
  externalVoiceFilter,
}: MaterialsExplorerProps) {
  // REGRA DE OURO: Se o coralista tem um naipe cadastrado, a visualização DELE é a PADRÃO (DEFAULT)!
  const hasVoice = Boolean(currentUserVoice);
  const normalizedUserVoice = currentUserVoice ? currentUserVoice.toLowerCase() : "";

  const [onlyMyVoice, setOnlyMyVoice] = useState<boolean>(hasVoice);
  const [selectedVoice, setSelectedVoice] = useState<string>(
    externalVoiceFilter || (hasVoice ? normalizedUserVoice : "all")
  );

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"cards" | "accordion" | "flat">("cards");

  // Reage a cliques externos de filtro por voz (ex: vindo do Bento Hero Cockpit)
  useEffect(() => {
    if (externalVoiceFilter) {
      setSelectedVoice(externalVoiceFilter);
      if (externalVoiceFilter === normalizedUserVoice) {
        setOnlyMyVoice(true);
      } else {
        setOnlyMyVoice(false);
      }
    }
  }, [externalVoiceFilter, normalizedUserVoice]);

  // Agrupa os materiais nas obras musicais estruturadas
  const allWorks = useMemo(() => {
    return groupMaterialsIntoWorks(initialMaterials);
  }, [initialMaterials]);

  // Contadores por categoria
  const categoryCounts = useMemo(() => {
    return {
      all: allWorks.length,
      religiosas: allWorks.filter((w) => w.category === "religiosas").length,
      classicos: allWorks.filter((w) => w.category === "classicos").length,
      salmos: allWorks.filter((w) => w.category === "salmos").length,
      hinos: allWorks.filter((w) => w.category === "hinos").length,
      populares: allWorks.filter((w) => w.category === "populares").length,
      natal: allWorks.filter((w) => w.category === "natal").length,
    };
  }, [allWorks]);

  // Filtra as obras musicais com base nos critérios selecionados
  const filteredWorks = useMemo(() => {
    return allWorks.filter((work) => {
      // 1. Filtro de Categoria Principal
      if (selectedCategory !== "all" && work.category !== selectedCategory) {
        return false;
      }

      // 3. Filtro de Naipe Vocal (Padronizado como Meu Naipe por Default)
      if (selectedVoice !== "all") {
        const voiceQuery = selectedVoice.toLowerCase();
        const hasVoiceInAudios = work.audios.some((a) => {
          const v = a.voicePart?.toLowerCase() || "";
          const t = a.title.toLowerCase();
          return v === voiceQuery || t.includes(voiceQuery);
        });
        if (!hasVoiceInAudios) return false;
      }

      // 4. Busca Textual
      if (search.trim()) {
        const query = search.toLowerCase();
        const matchesName = work.name.toLowerCase().includes(query);
        const matchesSub = work.subtitle?.toLowerCase().includes(query) ?? false;
        const matchesCat = work.categoryLabel.toLowerCase().includes(query);
        const matchesMaterials = work.allMaterials.some((m) =>
          m.title.toLowerCase().includes(query)
        );

        if (!matchesName && !matchesSub && !matchesCat && !matchesMaterials) {
          return false;
        }
      }

      return true;
    });
  }, [allWorks, search, selectedCategory, selectedVoice]);

  // Materiais filtrados para a visão "flat"
  const flatMaterials = useMemo(() => {
    return filteredWorks.flatMap((w) => w.allMaterials);
  }, [filteredWorks]);

  // Alterna entre ver apenas o naipe do coralista vs ver todo o repertório
  const toggleOnlyMyVoice = (enable: boolean) => {
    setOnlyMyVoice(enable);
    if (enable && hasVoice) {
      setSelectedVoice(normalizedUserVoice);
    } else {
      setSelectedVoice("all");
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    setSelectedCategory("all");
    setSelectedVoice("all");
    setOnlyMyVoice(false);
  };

  const isFiltered =
    search.trim() !== "" ||
    selectedCategory !== "all" ||
    selectedVoice !== "all";

  return (
    <div id="repertorio" className="space-y-3.5">
      {/* ============================================================== */}
      {/* 1. MASTER TOGGLE BENTO MOBILE-FIRST: "APENAS MEU NAIPE" (DEFAULT) */}
      {/* ============================================================== */}
      {hasVoice && (
        <div className="ds-card flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 border-[#00a76f]/40 bg-gradient-to-r from-[#c8fad6]/40 to-white dark:from-[#00a76f]/15 dark:to-[#1c252e]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#00a76f] text-white flex items-center justify-center shrink-0">
              <IconMicrophone size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-bold text-[#1c252e] dark:text-white">
                  {onlyMyVoice
                    ? `Modo Padrão Ativo: Apenas ${currentUserVoice?.toUpperCase()}`
                    : "Exibindo Todo o Repertório do Coro"}
                </span>
                {onlyMyVoice && (
                  <span className="text-[10px] uppercase tracking-wider font-bold bg-[#c8fad6] text-[#007867] dark:bg-[#00a76f]/30 dark:text-[#5be49b] px-2 py-0.5 rounded-full">
                    Padrão
                  </span>
                )}
              </div>
              <p className="text-xs text-[#637381] dark:text-[#919eab] line-clamp-1 mt-0.5">
                {onlyMyVoice
                  ? "Mostrando somente as músicas que possuem faixas para o seu naipe."
                  : `Todas as ${allWorks.length} obras e todos os naipes estão visíveis.`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onlyMyVoice ? (
              <button
                type="button"
                onClick={() => toggleOnlyMyVoice(false)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white dark:bg-[#141a21] hover:bg-[#f4f6f8] dark:hover:bg-[#25303b] text-[#1c252e] dark:text-white text-xs font-bold border border-[#dfe3e8] dark:border-[#2d3741] transition-all text-center min-h-[42px] flex items-center justify-center gap-1.5"
              >
                <span>Ver Todo o Repertório</span>
                <span className="text-[11px] text-[#637381] dark:text-[#919eab]">
                  ({allWorks.length})
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => toggleOnlyMyVoice(true)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#00a76f] hover:bg-[#007867] text-white text-xs font-bold transition-all text-center min-h-[42px] flex items-center justify-center gap-1.5"
              >
                <IconMicrophone size={14} />
                <span>Filtrar Meu Naipe</span>
                <span className="capitalize font-bold">({currentUserVoice})</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. DECK DE COLEÇÕES BENTO (Ponto de Acesso Rápido)             */}
      {/* ============================================================== */}
      <BentoCollectionsDeck
        selectedCategory={selectedCategory}
        onSelectCategory={(cat) => setSelectedCategory(cat)}
        counts={categoryCounts}
      />

      {/* ============================================================== */}
      {/* 3. CONSOLE DE CONTROLE COMPACTO (Busca, Naipe & Modos)         */}
      {/* ============================================================== */}
      <div className="ds-card p-3.5 sm:p-4 space-y-3">
        {/* Linha Principal de Ferramentas: Busca + Seletor de Naipe + Alternador de Visualização */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          {/* Campo de Busca Rápida */}
          <div className="relative flex-1 min-w-[200px]">
            <TextInput
              placeholder="Buscar por obra, compositor (Mozart, Rutter...)..."
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
              leftSection={<IconSearch size={16} className="text-[#919eab]" />}
              rightSection={
                search ? (
                  <ActionIcon
                    size="sm"
                    variant="subtle"
                    color="gray"
                    onClick={() => setSearch("")}
                    aria-label="Limpar busca"
                  >
                    <IconX size={14} />
                  </ActionIcon>
                ) : null
              }
              radius="md"
              size="md"
            />
          </div>

          <div className="flex items-center gap-2">
            {/* Filtro Rápido por Naipe */}
            <div className="flex-1 sm:flex-none sm:w-[170px]">
              <Select
                placeholder="Naipe Vocal"
                value={selectedVoice}
                onChange={(val) => {
                  const newVoice = val || "all";
                  setSelectedVoice(newVoice);
                  if (hasVoice && newVoice === normalizedUserVoice) {
                    setOnlyMyVoice(true);
                  } else {
                    setOnlyMyVoice(false);
                  }
                }}
                radius="md"
                size="md"
                leftSection={<IconMicrophone size={15} className="text-[#919eab]" />}
                data={[
                  { label: "Todos os Naipes", value: "all" },
                  { label: "Soprano", value: "soprano" },
                  { label: "Contralto", value: "contralto" },
                  { label: "Tenor", value: "tenor" },
                  { label: "Baixo", value: "baixo" },
                  { label: "Barítono", value: "baritono" },
                ]}
              />
            </div>

            {/* Alternador do Modo de Exibição */}
            <SegmentedControl
              size="sm"
              radius="md"
              color="dasherPrimary"
              value={viewMode}
              onChange={(val) => setViewMode(val as any)}
              data={[
                {
                  value: "cards",
                  label: (
                    <div className="flex items-center justify-center gap-1 font-bold py-1">
                      <IconLayoutGrid size={15} />
                      <span className="hidden md:inline">Obras</span>
                    </div>
                  ),
                },
                {
                  value: "accordion",
                  label: (
                    <div className="flex items-center justify-center gap-1 font-bold py-1">
                      <IconFolder size={15} />
                      <span className="hidden md:inline">Pastas</span>
                    </div>
                  ),
                },
                {
                  value: "flat",
                  label: (
                    <div className="flex items-center justify-center gap-1 font-bold py-1">
                      <IconListDetails size={15} />
                      <span className="hidden md:inline">Lista</span>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </div>

        {/* Linha de Feedback e Limpeza de Filtros */}
        <div className="flex flex-wrap items-center justify-between text-xs pt-2 border-t border-dashed border-[#dfe3e8] dark:border-[#2d3741] gap-1.5">
          <span className="text-[#637381] dark:text-[#919eab] font-medium">
            Exibindo <strong className="text-[#1c252e] dark:text-white">{filteredWorks.length}</strong> de{" "}
            {allWorks.length} obras musicais{" "}
            {onlyMyVoice && (
              <span className="text-[#007867] dark:text-[#5be49b] font-bold">
                (filtrado para {currentUserVoice})
              </span>
            )}
          </span>

          {isFiltered && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="text-xs font-bold text-[#637381] hover:text-[#00a76f] underline flex items-center gap-1 py-1"
            >
              <IconX size={12} />
              Limpar todos os filtros
            </button>
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. GRADE PRINCIPAL DE OBRAS MUSICAIS                           */}
      {/* ============================================================== */}
      {filteredWorks.length === 0 ? (
        <div className="ds-card p-8 sm:p-12 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#f4f6f8] dark:bg-[#141a21] text-[#919eab] mx-auto flex items-center justify-center mb-3">
            <IconMicrophone size={24} />
          </div>
          <h3 className="text-sm font-bold text-[#1c252e] dark:text-white">
            Nenhuma obra encontrada para estes filtros
          </h3>
          <p className="text-xs text-[#637381] dark:text-[#919eab] max-w-sm mx-auto mt-1 mb-4 leading-relaxed">
            {onlyMyVoice
              ? `Não há áudios marcados como ${currentUserVoice} para a busca atual. Toque no botão abaixo para ver todo o repertório do coro.`
              : "Tente buscar por outro termo ou limpar os filtros de coleção e naipe."}
          </p>
          <button
            type="button"
            onClick={handleClearFilters}
            className="px-4 py-2.5 rounded-xl bg-[#00a76f] hover:bg-[#007867] text-white text-xs font-bold transition-colors min-h-[42px]"
          >
            Ver Todo o Repertório do Coro
          </button>
        </div>
      ) : viewMode === "cards" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-3.5">
          {filteredWorks.map((work) => (
            <SongCard
              key={work.id}
              work={work}
              selectedVoice={selectedVoice}
              currentUserVoice={currentUserVoice}
            />
          ))}
        </div>
      ) : viewMode === "accordion" ? (
        <CategoryAccordionView
          works={filteredWorks}
          selectedVoice={selectedVoice}
          currentUserVoice={currentUserVoice}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {flatMaterials.map((m) => (
            <MaterialCard key={m.id} material={m} />
          ))}
        </div>
      )}
    </div>
  );
}
