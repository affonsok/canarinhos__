import Link from "next/link";
import {
  Card,
  Text,
  Badge,
  Group,
  ThemeIcon,
  Button,
  Stack,
  Box,
} from "@mantine/core";
import {
  IconHeadphones,
  IconFileText,
  IconNotes,
  IconArrowRight,
  IconCalendar,
} from "@tabler/icons-react";
import type { Material } from "./types";

const typeConfig: Record<
  Material["type"],
  { label: string; color: string; icon: typeof IconHeadphones }
> = {
  audio: {
    label: "Áudio de Ensaio",
    color: "blue",
    icon: IconHeadphones,
  },
  score: {
    label: "Partitura",
    color: "orange",
    icon: IconFileText,
  },
  lyric: {
    label: "Letra",
    color: "yellow",
    icon: IconNotes,
  },
};

const voiceColors: Record<string, string> = {
  soprano: "pink",
  contralto: "grape",
  tenor: "cyan",
  baixo: "indigo",
  baritono: "teal",
  todos: "green",
  solo: "violet",
  guia: "yellow",
};

export function MaterialCard({ material }: { material: Material }) {
  const config = typeConfig[material.type] || typeConfig.audio;
  const Icon = config.icon;

  return (
    <Link
      href={`/ensaios/material/${material.id}`}
      className="ds-card p-4 sm:p-5 flex flex-col justify-between hover:border-[#00a76f] transition-all cursor-pointer group"
    >
      <div>
        <Group justify="space-between" align="center" mb="sm">
          <Group gap="xs">
            <ThemeIcon size={32} radius="md" color={config.color} variant="light">
              <Icon size={18} />
            </ThemeIcon>
            <Badge size="sm" color={config.color} variant="light">
              {config.label}
            </Badge>
          </Group>

          {material.voicePart && (
            <Badge
              size="xs"
              variant="light"
              color={voiceColors[material.voicePart.toLowerCase()] || "gray"}
              style={{ textTransform: "capitalize" }}
            >
              {material.voicePart}
            </Badge>
          )}
        </Group>

        <p className="font-bold text-sm sm:text-base text-[#1c252e] dark:text-white leading-snug mb-2">
          {material.title}
        </p>
      </div>

      <div className="mt-3 pt-2.5 border-t border-dashed border-[#dfe3e8] dark:border-[#2d3741] flex items-center justify-between">
        <span className="text-xs text-[#919eab]">
          {new Date(material.uploadedAt).toLocaleDateString("pt-BR")}
        </span>

        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#00a76f] group-hover:translate-x-0.5 transition-transform">
          Abrir
          <IconArrowRight size={14} />
        </span>
      </div>
    </Link>
  );
}
