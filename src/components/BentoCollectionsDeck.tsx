"use client";

interface BentoCollectionsDeckProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  counts: {
    all: number;
    religiosas: number;
    classicos: number;
    salmos: number;
    hinos: number;
    populares: number;
    natal: number;
  };
}

export function BentoCollectionsDeck({
  selectedCategory,
  onSelectCategory,
  counts,
}: BentoCollectionsDeckProps) {
  const cards = [
    {
      id: "all",
      label: "Todas as Obras",
      count: counts.all,
      subtitle: "Acervo Completo",
      borderActive: "border-[#00a76f]",
      bgActive: "bg-[#c8fad6]/60 dark:bg-[#00a76f]/20",
    },
    {
      id: "religiosas",
      label: "Religiosas & Litúrgicas",
      count: counts.religiosas,
      subtitle: "Simplex, Pacem, Ofertório",
      borderActive: "border-[#00b8d9]",
      bgActive: "bg-[#cafdf5]/60 dark:bg-[#00b8d9]/20",
    },
    {
      id: "classicos",
      label: "Clássicos",
      count: counts.classicos,
      subtitle: "Mozart, Händel, Rutter, Bach",
      borderActive: "border-[#6f42c1]",
      bgActive: "bg-purple-50 dark:bg-purple-500/20",
    },
    {
      id: "salmos",
      label: "Salmos",
      count: counts.salmos,
      subtitle: "Salmos Musicados",
      borderActive: "border-[#ffab00]",
      bgActive: "bg-[#fff5cc]/70 dark:bg-[#ffab00]/20",
    },
    {
      id: "hinos",
      label: "Hinos",
      count: counts.hinos,
      subtitle: "Padroeiros & Solenes",
      borderActive: "border-[#6610f2]",
      bgActive: "bg-indigo-50 dark:bg-indigo-500/20",
    },
    {
      id: "populares",
      label: "Populares",
      count: counts.populares,
      subtitle: "MPB & Coral Geral",
      borderActive: "border-[#00a76f]",
      bgActive: "bg-[#d3fcd2]/60 dark:bg-[#00a76f]/20",
    },
    {
      id: "natal",
      label: "Natal",
      count: counts.natal,
      subtitle: "Repertório Natalino",
      borderActive: "border-[#ff5630]",
      bgActive: "bg-[#ffe9d5]/70 dark:bg-[#ff5630]/20",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 mb-4">
      {cards.map((card, idx) => {
        const isSelected = selectedCategory === card.id;
        const isFirst = idx === 0;

        return (
          <button
            key={card.id}
            type="button"
            onClick={() => onSelectCategory(card.id)}
            className={`flex flex-col justify-between text-left p-3.5 rounded-xl border transition-all relative overflow-hidden group min-h-[74px] active:scale-98 ${
              isFirst ? "col-span-2 sm:col-span-1" : ""
            } ${
              isSelected
                ? `${card.bgActive} ${card.borderActive} shadow-xs font-bold`
                : "bg-white dark:bg-[#1c252e] border-[#dfe3e8] dark:border-[#2d3741] hover:border-[#00a76f]/60 hover:bg-[#f9fafb] dark:hover:bg-[#25303b]"
            }`}
          >
            <div className="flex items-center justify-between gap-1 mb-1.5 w-full">
              <span
                className={`text-[10px] font-bold uppercase tracking-wider ${
                  isSelected
                    ? "text-[#007867] dark:text-[#5be49b]"
                    : "text-[#919eab]"
                }`}
              >
                Coleção
              </span>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  isSelected
                    ? "bg-white dark:bg-[#141a21] text-[#1c252e] dark:text-white font-bold shadow-2xs"
                    : "bg-[#f4f6f8] dark:bg-[#141a21] text-[#637381] dark:text-[#919eab]"
                }`}
              >
                {card.count} {card.count === 1 ? "obra" : "obras"}
              </span>
            </div>

            <div>
              <span
                className={`text-xs font-bold leading-snug truncate block ${
                  isSelected
                    ? "text-[#1c252e] dark:text-white font-extrabold"
                    : "text-[#1c252e] dark:text-[#dfe3e8]"
                }`}
              >
                {card.label}
              </span>

              <span className="text-[10px] text-[#637381] dark:text-[#919eab] font-medium truncate block mt-0.5">
                {card.subtitle}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
