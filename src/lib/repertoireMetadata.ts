import type { Material } from "@/components/types";

export type RepertoireCategory =
  | "religiosas"
  | "classicos"
  | "salmos"
  | "hinos"
  | "populares"
  | "natal";

export interface RepertoireWork {
  id: string; // group id or slug
  name: string; // clean title
  subtitle?: string; // composer, liturgical moment, arrangement
  category: RepertoireCategory;
  categoryLabel: string;
  categoryColor: string;
  categoryIcon: string;
  subCategory?: string;
  scores: Material[];
  audios: Material[];
  allMaterials: Material[];
  availableVoices: string[];
}

// Mapeamento enriquecido das obras conhecidas do repertório dos Canarinhos
interface WorkMeta {
  cleanTitle: string;
  subtitle: string;
  category: RepertoireCategory;
  subCategory?: string;
}

export const KNOWN_WORKS: Record<string, WorkMeta> = {
  // 01. Religiosas e Litúrgicas
  "religiosas-e-liturgicas-aclamacao-ao-evangelho-aleluia": {
    cleanTitle: "Aclamação ao Evangelho (Aleluia)",
    subtitle: "Manuel Simões • Canto Litúrgico",
    category: "religiosas",
  },
  "religiosas-e-liturgicas-alma-de-cristo": {
    cleanTitle: "Alma de Cristo (Anima Christi)",
    subtitle: "Marco Frisina • Pós-Comunhão",
    category: "religiosas",
  },
  "religiosas-e-liturgicas-maos-abertas": {
    cleanTitle: "Mãos Abertas (Ofertório)",
    subtitle: "Canto de Oferendas",
    category: "religiosas",
  },
  "religiosas-e-liturgicas-missa-simplex-agnus-dei": {
    cleanTitle: "Agnus Dei (Cordeiro de Deus)",
    subtitle: "Theo de Petrus • Missa Simplex",
    category: "religiosas",
  },
  "religiosas-e-liturgicas-missa-simplex-kyrie": {
    cleanTitle: "Kyrie Eleison (Senhor, Tende Piedade)",
    subtitle: "Theo de Petrus • Missa Simplex",
    category: "religiosas",
  },
  "religiosas-e-liturgicas-missa-simplex-sanctus": {
    cleanTitle: "Sanctus (Santo)",
    subtitle: "Theo de Petrus • Missa Simplex",
    category: "religiosas",
  },
  "religiosas-e-liturgicas-pacem-in-terris-marco-frisina": {
    cleanTitle: "Pacem in Terris",
    subtitle: "Marco Frisina • Canto Sacro",
    category: "religiosas",
  },
  "religiosas-e-liturgicas-panis-angelicus": {
    cleanTitle: "Panis Angelicus (Comunhão)",
    subtitle: "Claudio Casciolini • Canto Eucarístico",
    category: "religiosas",
  },
  "religiosas-e-liturgicas-pater-noster": {
    cleanTitle: "Pater Noster (Pai Nosso Gregoriano)",
    subtitle: "Canto Gregoriano Tradicional",
    category: "religiosas",
  },
  "religiosas-e-liturgicas-somos-os-teus-servidores-senhor": {
    cleanTitle: "Somos os Teus Servidores, Senhor!",
    subtitle: "Coro Paulus • Spotify",
    category: "religiosas",
  },

  // 02. Clássicos
  "classicos-ave-maria-bach-e-gounod": {
    cleanTitle: "Ave Maria",
    subtitle: "J. S. Bach / Charles Gounod",
    category: "classicos",
  },
  "classicos-ave-verum-corpus-mozart": {
    cleanTitle: "Ave Verum Corpus",
    subtitle: "W. A. Mozart • KV 618",
    category: "classicos",
  },
  "classicos-cantate-domino-handel": {
    cleanTitle: "Cantate Domino",
    subtitle: "G. F. Händel • Canto Coral Clássico",
    category: "classicos",
  },
  "classicos-the-lord-bless-you-and-keep-you": {
    cleanTitle: "The Lord Bless You and Keep You",
    subtitle: "John Rutter • Bênção Coral",
    category: "classicos",
  },

  // 03. Salmos
  "salmos-salmo-150-ernani-aguiar": {
    cleanTitle: "Salmo 150 (Laudate Dominum)",
    subtitle: "Ernani Aguiar • Moteto Sacro",
    category: "salmos",
  },

  // 04. Hinos
  "hinos-hino-de-sao-pio-x": {
    cleanTitle: "Hino a São Pio X",
    subtitle: "Canto Solene",
    category: "hinos",
  },
  "hinos-hino-de-sao-vicente-de-paulo": {
    cleanTitle: "Hino de São Vicente de Paulo",
    subtitle: "Canto Festivo",
    category: "hinos",
  },

  // 05. Populares
  "populares-baiana": {
    cleanTitle: "Baianá",
    subtitle: "Barbatuques • Percussão Vocal & Coral",
    category: "populares",
  },
  "populares-carinhoso": {
    cleanTitle: "Carinhoso",
    subtitle: "Pixinguinha e João de Barro • Arranjo Coral",
    category: "populares",
  },
  "populares-vilarejo": {
    cleanTitle: "Vilarejo",
    subtitle: "Marisa Monte • Arranjo a 3 Vozes",
    category: "populares",
  },
  "populares-vois-sur-ton-chemin": {
    cleanTitle: "Vois Sur Ton Chemin",
    subtitle: "Bruno Coulais • Filme 'Les Choristes'",
    category: "populares",
  },

  // 06. Natal
  "natal-batuque-natalino": {
    cleanTitle: "Batuque Natalino",
    subtitle: "Especial de Natal",
    category: "natal",
  },
  "natal-carol-of-the-bells": {
    cleanTitle: "Carol of the Bells",
    subtitle: "Mykola Leontovych • Especial de Natal",
    category: "natal",
  },
  "natal-christmas-time-is-here": {
    cleanTitle: "Christmas Time Is Here",
    subtitle: "Vince Guaraldi • Especial de Natal",
    category: "natal",
  },
  "natal-gloria": {
    cleanTitle: "Glória (Gloria in Excelsis Deo)",
    subtitle: "Tradicional Francês de Natal",
    category: "natal",
  },
  "natal-jingle-bell-rock": {
    cleanTitle: "Jingle Bell Rock",
    subtitle: "Joe Beal & Jim Boothe • Coral Canarinhos",
    category: "natal",
  },
  "natal-los-reyes-magos": {
    cleanTitle: "Los Reyes Magos",
    subtitle: "Ariel Ramírez • Navidad Nuestra",
    category: "natal",
  },
  "natal-oh-happy-day": {
    cleanTitle: "Oh, Happy Day",
    subtitle: "Edwin Hawkins • Especial de Natal",
    category: "natal",
  },
  "natal-sing-we-now-of-christmas": {
    cleanTitle: "Sing We Now of Christmas",
    subtitle: "Tradicional Francês de Natal",
    category: "natal",
  },
};

export const CATEGORY_INFO = {
  all: {
    label: "Todas as Obras",
    color: "canarinhosBlue",
    icon: "",
  },
  religiosas: {
    label: "Religiosas & Litúrgicas",
    color: "blue",
    icon: "",
  },
  classicos: {
    label: "Clássicos",
    color: "violet",
    icon: "",
  },
  salmos: {
    label: "Salmos",
    color: "amber",
    icon: "",
  },
  hinos: {
    label: "Hinos",
    color: "indigo",
    icon: "",
  },
  populares: {
    label: "Populares",
    color: "teal",
    icon: "",
  },
  natal: {
    label: "Natal",
    color: "red",
    icon: "",
  },
} as const;

export const VOICE_ORDER: Record<string, number> = {
  soprano: 1,
  contralto: 2,
  tenor: 3,
  baixo: 4,
  baritono: 5,
  solo: 6,
  todos: 7,
  tutti: 7,
  guia: 8,
};

export const VOICE_COLORS: Record<string, { color: string; label: string; badge: string }> = {
  soprano: { color: "pink", label: "Soprano", badge: "" },
  contralto: { color: "grape", label: "Contralto", badge: "" },
  tenor: { color: "cyan", label: "Tenor", badge: "" },
  baixo: { color: "indigo", label: "Baixo", badge: "" },
  baritono: { color: "teal", label: "Barítono", badge: "" },
  solo: { color: "orange", label: "Solo", badge: "" },
  todos: { color: "green", label: "Tutti / Todos", badge: "" },
  tutti: { color: "green", label: "Tutti / Todos", badge: "" },
  guia: { color: "yellow", label: "Áudio Guia", badge: "" },
};

/**
 * Limpa o título do áudio para exibição no botão do naipe
 */
export function formatVoiceButtonLabel(material: Material): string {
  const title = material.title.trim();
  const lower = title.toLowerCase();

  if (lower === "baixo") return "Baixo";
  if (lower === "contralto") return "Contralto";
  if (lower === "soprano") return "Soprano";
  if (lower === "tenor") return "Tenor";
  if (lower === "baritono" || lower === "baritonos") return "Barítono";
  if (lower === "todos") return "Todos (Tutti)";

  // Detalhes extras (ex: fila da frente, fila de trás, voz 1, etc.)
  if (lower.includes("fila da frente")) {
    const voice = material.voicePart ? capitalize(material.voicePart) : "Voz";
    return `${voice} (Fila da frente)`;
  }
  if (lower.includes("fila de tras")) {
    const voice = material.voicePart ? capitalize(material.voicePart) : "Voz";
    return `${voice} (Fila de trás)`;
  }
  if (lower.includes("baixo e tenor graves") || lower.includes("tenor e baixo")) {
    return "Tenor & Baixo";
  }
  if (lower.includes("soprano e tenor")) {
    return "Soprano & Tenor";
  }
  if (lower.includes("contralto e baixo")) {
    return "Contralto & Baixo";
  }
  if (lower.includes("contralto baritonos")) {
    return "Contralto & Barítono";
  }

  // Se tem voicePart definido, usa ele formatado
  if (material.voicePart) {
    return capitalize(material.voicePart);
  }

  return title;
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

/**
 * Agrupa a lista de materiais em Obras Musicais estruturadas
 */
export function groupMaterialsIntoWorks(materials: Material[]): RepertoireWork[] {
  const groupsMap = new Map<string, { groupMeta: any; items: Material[] }>();

  for (const m of materials) {
    const groupKey = m.group?.slug || (m.groupId ? `group-${m.groupId}` : "sem-grupo");
    if (!groupsMap.has(groupKey)) {
      groupsMap.set(groupKey, { groupMeta: m.group, items: [] });
    }
    groupsMap.get(groupKey)!.items.push(m);
  }

  const works: RepertoireWork[] = [];

  for (const [key, { groupMeta, items }] of Array.from(groupsMap.entries())) {
    const known = KNOWN_WORKS[key];

    // Categoria e Títulos
    let cleanTitle = known?.cleanTitle || groupMeta?.name || "Obra Musical";
    let subtitle = known?.subtitle || groupMeta?.description || "";
    let category: RepertoireCategory = known?.category || "religiosas";
    let subCategory = known?.subCategory;

    if (!known) {
      const lower = key.toLowerCase();
      if (lower.startsWith("religiosas") || lower.includes("missa")) {
        category = "religiosas";
      } else if (lower.startsWith("classicos") || lower.includes("mozart") || lower.includes("bach")) {
        category = "classicos";
      } else if (lower.startsWith("salmos") || lower.includes("salmo")) {
        category = "salmos";
      } else if (lower.startsWith("hinos") || lower.includes("hino")) {
        category = "hinos";
      } else if (lower.startsWith("natal") || lower.includes("natal")) {
        category = "natal";
      } else {
        category = "populares";
      }
    }

    const catInfo = CATEGORY_INFO[category] || CATEGORY_INFO.religiosas;

    const scores = items.filter((m: Material) => m.type === "score");
    const audios = items
      .filter((m: Material) => m.type === "audio")
      .sort((a: Material, b: Material) => {
        const orderA = VOICE_ORDER[a.voicePart?.toLowerCase() || ""] || 99;
        const orderB = VOICE_ORDER[b.voicePart?.toLowerCase() || ""] || 99;
        return orderA - orderB;
      });

    const voiceSet = new Set<string>();
    for (const a of audios) {
      if (a.voicePart) {
        voiceSet.add(a.voicePart.toLowerCase());
      }
    }

    works.push({
      id: groupMeta?.id || key,
      name: cleanTitle,
      subtitle,
      category,
      categoryLabel: catInfo.label,
      categoryColor: catInfo.color,
      categoryIcon: catInfo.icon,
      subCategory,
      scores,
      audios,
      allMaterials: items,
      availableVoices: Array.from(voiceSet),
    });
  }

  // Ordena obras: por categoria (Religiosas, Clássicos, Salmos, Hinos, Populares, Natal), depois alfabeticamente
  const categoryOrder: Record<string, number> = {
    religiosas: 1,
    classicos: 2,
    salmos: 3,
    hinos: 4,
    populares: 5,
    natal: 6,
  };

  return works.sort((a, b) => {
    const catDiff = (categoryOrder[a.category] || 9) - (categoryOrder[b.category] || 9);
    if (catDiff !== 0) return catDiff;
    return a.name.localeCompare(b.name, "pt-BR");
  });
}
