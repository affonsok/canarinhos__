"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ActionIcon,
  Button,
  Group,
  Modal,
  MultiSelect,
  SegmentedControl,
  Stack,
  Text,
  Textarea,
  TextInput,
  Tooltip,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconBook,
  IconCalendar,
  IconEdit,
  IconFileText,
  IconMusic,
  IconPlayerPlay,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";
import type { Material } from "./types";
import {
  CATEGORY_INFO,
  groupMaterialsIntoWorks,
  KNOWN_WORKS,
} from "@/lib/repertoireMetadata";

export interface RehearsalPlanGroup {
  id: string;
  name: string;
  slug: string;
  materials: {
    id: string;
    title: string;
    type: string;
    voicePart: string | null;
  }[];
}

export interface RehearsalPlanItem {
  id: string;
  title: string | null;
  classDate: string;
  dayOfWeek: string;
  notes: string | null;
  groups: RehearsalPlanGroup[];
}

interface UpcomingClassOption {
  isoDate: string;
  dayOfWeek: "quarta" | "sexta";
  label: string;
}

function getUpcomingWedFri(count = 6): UpcomingClassOption[] {
  const results: UpcomingClassOption[] = [];
  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);

  for (let i = 0; i < 35 && results.length < count; i++) {
    const d = new Date(cursor);
    d.setDate(cursor.getDate() + i);
    const day = d.getDay(); // 3 = Wed, 5 = Fri
    if (day === 3 || day === 5) {
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      const dayOfWeek = day === 3 ? "quarta" : "sexta";
      const shortDay = day === 3 ? "Qua" : "Sex";
      results.push({
        isoDate: `${yyyy}-${mm}-${dd}`,
        dayOfWeek,
        label: `${shortDay} ${dd}/${mm}`,
      });
    }
  }
  return results;
}

function toInputDate(isoString: string): string {
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return "";
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function StudyScheduleCard({
  initialPlans,
  allMaterials,
  currentUserVoice,
  isAdmin = false,
}: {
  initialPlans: RehearsalPlanItem[];
  allMaterials: Material[];
  currentUserVoice?: string | null;
  isAdmin?: boolean;
}) {
  const [plans, setPlans] = useState<RehearsalPlanItem[]>(initialPlans);
  const [opened, { open, close }] = useDisclosure(false);
  const [editingPlan, setEditingPlan] = useState<RehearsalPlanItem | null>(null);

  const upcomingOptions = useMemo(() => getUpcomingWedFri(6), []);

  const [title, setTitle] = useState("");
  const [classDate, setClassDate] = useState(upcomingOptions[0]?.isoDate || "");
  const [dayOfWeek, setDayOfWeek] = useState<"quarta" | "sexta">(
    upcomingOptions[0]?.dayOfWeek || "quarta"
  );
  const [notes, setNotes] = useState("");
  const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const workOptions = useMemo(() => {
    const works = groupMaterialsIntoWorks(allMaterials);
    return works
      .filter((w) => Boolean(w.allMaterials[0]?.groupId))
      .map((w) => ({
        value: w.allMaterials[0].groupId!,
        label: `${w.name} (${w.categoryLabel})`,
      }));
  }, [allMaterials]);

  const normalizedVoice = currentUserVoice?.toLowerCase() || "";

  function handleOpenCreate() {
    setEditingPlan(null);
    setTitle("");
    setClassDate(upcomingOptions[0]?.isoDate || "");
    setDayOfWeek(upcomingOptions[0]?.dayOfWeek || "quarta");
    setNotes("");
    setSelectedGroupIds([]);
    setError(null);
    open();
  }

  function handleOpenEdit(plan: RehearsalPlanItem) {
    setEditingPlan(plan);
    setTitle(plan.title || "");
    setClassDate(toInputDate(plan.classDate));
    setDayOfWeek(plan.dayOfWeek === "sexta" ? "sexta" : "quarta");
    setNotes(plan.notes || "");
    setSelectedGroupIds(plan.groups.map((g) => g.id));
    setError(null);
    open();
  }

  function handleDateChange(val: string) {
    setClassDate(val);
    const parsed = new Date(`${val}T12:00:00`);
    if (!isNaN(parsed.getTime())) {
      const day = parsed.getDay();
      if (day === 3) setDayOfWeek("quarta");
      else if (day === 5) setDayOfWeek("sexta");
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!classDate) {
      setError("Selecione a data da aula.");
      return;
    }
    if (selectedGroupIds.length === 0) {
      setError("Selecione pelo menos uma música para estudar.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const isEdit = Boolean(editingPlan);
      const res = await fetch("/api/rehearsal-plans", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingPlan?.id,
          title: title.trim() || null,
          classDate,
          dayOfWeek,
          notes: notes.trim() || null,
          groupIds: selectedGroupIds,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro ao salvar roteiro de estudo");
      }

      if (data.ok && data.plan) {
        setPlans((prev) => {
          const next = isEdit
            ? prev.map((p) => (p.id === data.plan.id ? data.plan : p))
            : [...prev, data.plan];
          return [...next].sort(
            (a, b) =>
              new Date(a.classDate).getTime() - new Date(b.classDate).getTime()
          );
        });
        close();
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Falha ao salvar músicas da aula.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Remover este roteiro de estudo das próximas aulas?")) {
      return;
    }
    try {
      const res = await fetch(`/api/rehearsal-plans?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Erro ao remover roteiro");
      }
      setPlans((prev) => prev.filter((p) => p.id !== id));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Erro ao remover roteiro.");
    }
  }

  return (
    <div className="ds-card p-4 sm:p-5">
      {/* Cabeçalho do Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 mb-4 border-b border-dashed border-[#dfe3e8] dark:border-[#2d3741]">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#c8fad6]/80 text-[#007867] dark:bg-[#00a76f]/20 dark:text-[#5be49b] flex items-center justify-center shrink-0">
            <IconBook size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-bold text-[#1c252e] dark:text-white leading-tight">
                Músicas para Estudar — Próximas Aulas
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#fff5cc] text-[#b76e00] dark:bg-[#ffab00]/20 dark:text-[#ffd666]">
                Quartas e Sextas
              </span>
            </div>
            <p className="text-xs text-[#637381] dark:text-[#919eab] mt-0.5">
              Roteiro definido pela regência para estudo individual antes dos ensaios fixos.
            </p>
          </div>
        </div>

        {isAdmin && (
          <Button
            onClick={handleOpenCreate}
            size="sm"
            radius="md"
            color="dasherPrimary"
            leftSection={<IconPlus size={15} />}
            className="font-semibold self-start sm:self-auto min-h-[40px]"
          >
            Adicionar Estudo de Aula
          </Button>
        )}
      </div>

      {/* Lista de Roteiros de Estudo */}
      {plans.length === 0 ? (
        <div className="p-6 rounded-xl bg-[#f9fafb] dark:bg-[#141a21] border border-dashed border-[#dfe3e8] dark:border-[#2d3741] text-center">
          <p className="text-xs sm:text-sm font-semibold text-[#454f5b] dark:text-[#c4cdd5]">
            Nenhuma lista de estudo cadastrada para as próximas quartas e sextas ainda.
          </p>
          {isAdmin && (
            <p className="text-xs text-[#919eab] mt-1">
              Clique em &ldquo;Adicionar Estudo de Aula&rdquo; acima para indicar as músicas do período.
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {plans.map((plan) => {
            const d = new Date(plan.classDate);
            const dateFormatted = d.toLocaleDateString("pt-BR", {
              day: "2-digit",
              month: "long",
            });
            const isSexta = plan.dayOfWeek === "sexta";

            return (
              <div
                key={plan.id}
                className="p-4 rounded-xl bg-[#f9fafb] dark:bg-[#141a21] border border-[#dfe3e8] dark:border-[#2d3741] flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          isSexta
                            ? "bg-[#cafdf5] text-[#006c9c] dark:bg-[#00b8d9]/20 dark:text-[#61f3f3]"
                            : "bg-[#c8fad6] text-[#007867] dark:bg-[#00a76f]/20 dark:text-[#5be49b]"
                        }`}
                      >
                        <IconCalendar size={12} />
                        <span>{isSexta ? "Sexta-feira" : "Quarta-feira"}</span>
                      </span>
                      <span className="text-xs font-bold text-[#454f5b] dark:text-[#dfe3e8] capitalize">
                        {dateFormatted}
                      </span>
                    </div>

                    {isAdmin && (
                      <div className="flex items-center gap-1 shrink-0">
                        <Tooltip label="Editar estudo da aula">
                          <ActionIcon
                            variant="light"
                            color="dasherPrimary"
                            size="sm"
                            radius="md"
                            onClick={() => handleOpenEdit(plan)}
                            aria-label="Editar estudo"
                          >
                            <IconEdit size={14} />
                          </ActionIcon>
                        </Tooltip>
                        <Tooltip label="Remover estudo">
                          <ActionIcon
                            variant="light"
                            color="red"
                            size="sm"
                            radius="md"
                            onClick={() => handleDelete(plan.id)}
                            aria-label="Remover estudo"
                          >
                            <IconTrash size={14} />
                          </ActionIcon>
                        </Tooltip>
                      </div>
                    )}
                  </div>

                  {plan.title && (
                    <h3 className="text-sm font-bold text-[#1c252e] dark:text-white mb-1">
                      {plan.title}
                    </h3>
                  )}

                  {plan.notes && (
                    <p className="text-xs text-[#637381] dark:text-[#919eab] mb-2.5 leading-relaxed">
                      {plan.notes}
                    </p>
                  )}

                  {/* Músicas do período */}
                  <div className="space-y-1.5">
                    {plan.groups.map((grp) => {
                      const known = KNOWN_WORKS[grp.slug];
                      const displayTitle = known?.cleanTitle || grp.name;
                      const catLabel = known
                        ? CATEGORY_INFO[known.category]?.label
                        : undefined;
                      const score = grp.materials.find((m) => m.type === "score");
                      const audios = grp.materials.filter((m) => m.type === "audio");
                      const preferredAudio =
                        (normalizedVoice &&
                          audios.find(
                            (a) =>
                              a.voicePart?.toLowerCase() === normalizedVoice ||
                              a.title.toLowerCase().includes(normalizedVoice)
                          )) ||
                        audios[0];

                      return (
                        <div
                          key={grp.id}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-white dark:bg-[#1c252e] border border-[#dfe3e8] dark:border-[#2d3741]"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <IconMusic
                                size={13}
                                className="text-[#00a76f] shrink-0"
                              />
                              <span className="text-xs font-bold text-[#1c252e] dark:text-white truncate">
                                {displayTitle}
                              </span>
                            </div>
                            {catLabel && (
                              <span className="text-[10px] text-[#919eab] font-medium pl-4 block">
                                {catLabel}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {score && (
                              <Link
                                href={`/ensaios/material/${score.id}`}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-bold bg-[#fff5cc] hover:bg-[#ffd666]/50 text-[#b76e00] dark:bg-[#ffab00]/20 dark:text-[#ffd666] transition-colors"
                              >
                                <IconFileText size={11} />
                                <span>PDF</span>
                              </Link>
                            )}
                            {preferredAudio && (
                              <Link
                                href={`/ensaios/material/${preferredAudio.id}`}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-bold bg-[#00a76f] hover:bg-[#007867] text-white transition-colors"
                              >
                                <IconPlayerPlay size={11} />
                                <span className="capitalize">
                                  {preferredAudio.voicePart || "Ouvir"}
                                </span>
                              </Link>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal do Regente para Criar / Editar Roteiro de Aula */}
      <Modal
        opened={opened}
        onClose={close}
        title={
          <Group gap="xs">
            <IconBook size={20} color="#00a76f" />
            <Text fw={700} size="md">
              {editingPlan
                ? "Editar Músicas da Aula"
                : "Adicionar Músicas para Estudo (Qua / Sex)"}
            </Text>
          </Group>
        }
        size="lg"
        radius="md"
      >
        <form onSubmit={handleSave}>
          <Stack gap="md">
            {error && (
              <Text size="sm" c="red" fw={600}>
                {error}
              </Text>
            )}

            <div>
              <Text size="xs" fw={700} c="dimmed" mb={6}>
                Atalho — Próximas Quartas e Sextas:
              </Text>
              <div className="flex flex-wrap gap-1.5">
                {upcomingOptions.map((opt) => {
                  const active = classDate === opt.isoDate;
                  return (
                    <button
                      key={opt.isoDate}
                      type="button"
                      onClick={() => {
                        setClassDate(opt.isoDate);
                        setDayOfWeek(opt.dayOfWeek);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                        active
                          ? "bg-[#00a76f] text-white border-[#00a76f]"
                          : "bg-[#f9fafb] dark:bg-[#141a21] hover:bg-[#f4f6f8] dark:hover:bg-[#25303b] text-[#454f5b] dark:text-[#dfe3e8] border-[#dfe3e8] dark:border-[#2d3741]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <TextInput
                label="Data da Aula"
                type="date"
                value={classDate}
                onChange={(e) => handleDateChange(e.currentTarget.value)}
                required
              />

              <div>
                <Text size="sm" fw={500} mb={4}>
                  Dia Fixo
                </Text>
                <SegmentedControl
                  fullWidth
                  color="dasherPrimary"
                  value={dayOfWeek}
                  onChange={(val) =>
                    setDayOfWeek(val === "sexta" ? "sexta" : "quarta")
                  }
                  data={[
                    { value: "quarta", label: "Quarta-feira" },
                    { value: "sexta", label: "Sexta-feira" },
                  ]}
                />
              </div>
            </div>

            <TextInput
              label="Título do Período (opcional)"
              placeholder="Ex: Semana de Preparação — Missa de Dezembro"
              value={title}
              onChange={(e) => setTitle(e.currentTarget.value)}
            />

            <MultiSelect
              label="Músicas para Estudar"
              placeholder="Selecione as obras musicais desta aula"
              data={workOptions}
              value={selectedGroupIds}
              onChange={setSelectedGroupIds}
              searchable
              clearable
              required
            />

            <Textarea
              label="Orientações de Estudo (opcional)"
              placeholder="Ex: Focar na afinação da entrada do Kyrie e na dicção em latim do Cantate Domino."
              value={notes}
              onChange={(e) => setNotes(e.currentTarget.value)}
              minRows={2}
            />

            <Group justify="flex-end" mt="sm">
              <Button variant="default" onClick={close}>
                Cancelar
              </Button>
              <Button type="submit" color="dasherPrimary" loading={loading}>
                {editingPlan ? "Salvar Alterações" : "Salvar Roteiro de Estudo"}
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </div>
  );
}
