import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import {
  IconArrowLeft,
  IconCalendar,
  IconMicrophone,
  IconFileText,
  IconPlayerPlay,
} from "@tabler/icons-react";
import { AudioPlayer } from "@/components/AudioPlayer";
import { SpotifyPlayer } from "@/components/SpotifyPlayer";
import { PdfViewer } from "@/components/PdfViewer";
import { DasherShell } from "@/components/DasherShell";
import type { Material } from "@/components/types";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatVoiceButtonLabel } from "@/lib/repertoireMetadata";

export default async function MaterialDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email && !session?.user?.name) redirect("/login");

  const dbMaterial = await prisma.material.findUnique({
    where: { id: params.id },
    include: {
      group: {
        include: {
          materials: {
            select: {
              id: true,
              title: true,
              type: true,
              voicePart: true,
            },
          },
        },
      },
    },
  });

  if (!dbMaterial) notFound();

  const material: Material = {
    id: dbMaterial.id,
    title: dbMaterial.title,
    type: dbMaterial.type as Material["type"],
    voicePart: dbMaterial.voicePart,
    driveId: dbMaterial.driveId,
    localPath: dbMaterial.localPath,
    uploadedAt: dbMaterial.uploadedAt.toISOString(),
    groupId: dbMaterial.groupId,
    group: dbMaterial.group
      ? {
          id: dbMaterial.group.id,
          name: dbMaterial.group.name,
          slug: dbMaterial.group.slug,
          description: dbMaterial.group.description,
        }
      : null,
  };

  const rawPath = material.localPath || material.driveId || "";
  const mediaSrc =
    rawPath && !rawPath.startsWith("http") && !rawPath.startsWith("/")
      ? `/${rawPath}`
      : rawPath;

  const isAudio = material.type === "audio";

  // Identifica partituras e outros naipes da mesma obra
  const siblingMaterials = dbMaterial.group?.materials || [];
  const scoreSibling = siblingMaterials.find((m) => m.type === "score");
  const audioSiblings = siblingMaterials.filter(
    (m) => m.type === "audio" && m.id !== material.id
  );

  const userIdentifier = session.user.email || session.user.name;
  const currentUser = await prisma.user.findFirst({
    where: {
      OR: [{ email: userIdentifier || "" }, { username: userIdentifier || "" }],
    },
    select: { name: true, username: true, voicePart: true, role: true },
  });
  const isAdmin = currentUser?.role === "admin" || session.user.role === "admin";

  return (
    <DasherShell
      user={{
        name: currentUser?.name || session.user.name,
        email: currentUser?.username || session.user.email,
        voicePart: currentUser?.voicePart || null,
      }}
      isAdmin={isAdmin}
      activeSection="repertorio"
      pageTitle={dbMaterial.group?.name || material.title}
    >
      <div className="space-y-4">
        {/* ============================================================== */}
        {/* NAVEGAÇÃO DE RETORNO                                           */}
        {/* ============================================================== */}
        <div className="flex items-center justify-between">
          <Link
            href="/ensaios"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#1c252e] hover:bg-[#f4f6f8] dark:hover:bg-[#25303b] text-[#454f5b] dark:text-[#dfe3e8] text-xs font-bold border border-[#dfe3e8] dark:border-[#2d3741] transition-colors"
          >
            <IconArrowLeft size={14} />
            <span>Voltar ao Acervo de Ensaios</span>
          </Link>

          {dbMaterial.group && (
            <span className="text-xs font-semibold text-[#637381] dark:text-[#919eab] hidden sm:inline">
              Obra: <strong className="text-[#1c252e] dark:text-white">{dbMaterial.group.name}</strong>
            </span>
          )}
        </div>

        {/* ============================================================== */}
        {/* CABEÇALHO DA OBRA                                              */}
        {/* ============================================================== */}
        <div className="ds-card p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  isAudio
                    ? "bg-[#cafdf5] text-[#006c9c] dark:bg-[#00b8d9]/20 dark:text-[#61f3f3]"
                    : "bg-[#fff5cc] text-[#b76e00] dark:bg-[#ffab00]/20 dark:text-[#ffd666]"
                }`}
              >
                {isAudio ? (
                  <IconMicrophone size={13} />
                ) : (
                  <IconFileText size={13} />
                )}
                <span>{isAudio ? "Áudio de Ensaio Vocal" : "Partitura Geral (PDF)"}</span>
              </span>

              {material.voicePart && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#c8fad6] text-[#007867] dark:bg-[#00a76f]/20 dark:text-[#5be49b] capitalize">
                  Naipe: {material.voicePart}
                </span>
              )}

              {dbMaterial.group && (
                <span className="text-xs font-medium text-[#637381] dark:text-[#919eab]">
                  {dbMaterial.group.name}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-xs text-[#919eab] font-medium">
              <IconCalendar size={13} />
              <span>
                {new Date(material.uploadedAt).toLocaleDateString("pt-BR")}
              </span>
            </div>
          </div>

          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-[#1c252e] dark:text-white leading-tight">
            {material.title}
          </h1>

          {/* Atalhos Rápidos da Mesma Obra (Troca de Naipe / Partitura) */}
          {(scoreSibling && isAudio) || audioSiblings.length > 0 ? (
            <div className="mt-4 pt-3 border-t border-dashed border-[#dfe3e8] dark:border-[#2d3741] flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#919eab] mr-1">
                Acesso Rápido na mesma obra:
              </span>

              {scoreSibling && isAudio && (
                <Link
                  href={`/ensaios/material/${scoreSibling.id}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-[#fff5cc] hover:bg-[#ffd666]/50 text-[#b76e00] dark:bg-[#ffab00]/20 dark:text-[#ffd666] transition-colors"
                >
                  <IconFileText size={13} />
                  <span>Ver Partitura Oficial</span>
                </Link>
              )}

              {audioSiblings.map((sib) => {
                const label = formatVoiceButtonLabel(sib as Material);
                return (
                  <Link
                    key={sib.id}
                    href={`/ensaios/material/${sib.id}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-[#f9fafb] dark:bg-[#141a21] hover:bg-[#f4f6f8] dark:hover:bg-[#25303b] text-[#454f5b] dark:text-[#dfe3e8] border border-[#dfe3e8] dark:border-[#2d3741] transition-colors"
                  >
                    <IconPlayerPlay size={11} className="text-[#00a76f]" />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* ============================================================== */}
        {/* PLAYER DE ÁUDIO OU VISUALIZADOR DE PARTITURA                   */}
        {/* ============================================================== */}
        <div>
          {!mediaSrc ? (
            <div className="ds-card p-8 text-center">
              <p className="text-sm font-semibold text-[#637381] dark:text-[#919eab]">
                Arquivo de mídia não encontrado para este registro.
              </p>
            </div>
          ) : isAudio && mediaSrc.includes("open.spotify.com/track/") ? (
            <SpotifyPlayer
              src={mediaSrc}
              title={material.title}
              materialId={material.id}
            />
          ) : isAudio ? (
            <AudioPlayer
              src={mediaSrc}
              title={material.title}
              materialId={material.id}
            />
          ) : (
            <PdfViewer src={mediaSrc} title={material.title} />
          )}
        </div>

        {/* ============================================================== */}
        {/* DICAS DE ENSAIO VOCAL                                          */}
        {/* ============================================================== */}
        {isAudio && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="ds-card p-4">
              <div className="w-7 h-7 rounded-lg bg-[#c8fad6] text-[#007867] dark:bg-[#00a76f]/20 dark:text-[#5be49b] flex items-center justify-center font-bold text-xs mb-2">
                1
              </div>
              <h4 className="text-xs font-bold text-[#1c252e] dark:text-white mb-0.5">
                Uso de Fones de Ouvido
              </h4>
              <p className="text-[11px] text-[#637381] dark:text-[#919eab] leading-relaxed">
                Utilize fones estéreo para perceber com clareza a afinação, o timbre e a entrada exata da sua linha melódica.
              </p>
            </div>

            <div className="ds-card p-4">
              <div className="w-7 h-7 rounded-lg bg-[#fff5cc] text-[#b76e00] dark:bg-[#ffab00]/20 dark:text-[#ffd666] flex items-center justify-center font-bold text-xs mb-2">
                2
              </div>
              <h4 className="text-xs font-bold text-[#1c252e] dark:text-white mb-0.5">
                Velocidade 0.75x para Trechos Rápidos
              </h4>
              <p className="text-[11px] text-[#637381] dark:text-[#919eab] leading-relaxed">
                Em passagens com muitas semicolcheias ou texto em latim/espanhol, diminua a velocidade para memorizar a dicção.
              </p>
            </div>

            <div className="ds-card p-4">
              <div className="w-7 h-7 rounded-lg bg-[#cafdf5] text-[#006c9c] dark:bg-[#00b8d9]/20 dark:text-[#61f3f3] flex items-center justify-center font-bold text-xs mb-2">
                3
              </div>
              <h4 className="text-xs font-bold text-[#1c252e] dark:text-white mb-0.5">
                Repetição em Loop
              </h4>
              <p className="text-[11px] text-[#637381] dark:text-[#919eab] leading-relaxed">
                Ative o botão de repetição para cantar junto repetidas vezes até que a afinação e respiração fiquem automáticas.
              </p>
            </div>
          </div>
        )}
      </div>
    </DasherShell>
  );
}
