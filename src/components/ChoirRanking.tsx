"use client";

import {
  IconClock,
  IconMicrophone,
} from "@tabler/icons-react";

export interface RankingUser {
  id: string;
  name: string;
  voicePart: string;
  totalSessions: number;
  weekSessions: number;
  totalMinutes: number;
  lastPracticeAt: string | null;
  rank: number;
  medal: string;
}

export function ChoirRanking({ ranking }: { ranking: RankingUser[] }) {
  const topThree = ranking.slice(0, 3);
  const rest = ranking.slice(3);

  return (
    <div className="space-y-6">
      {/* Cabeçalho do Ranking */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-dashed border-[#dfe3e8] dark:border-[#2d3741]">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-[#1c252e] dark:text-white tracking-tight">
            Ranking de Dedicação Vocal dos Canarinhos
          </h3>
          <p className="text-xs text-[#637381] dark:text-[#919eab] mt-1">
            Pontuação baseada na constância semanal de treinos e minutos de escuta das gravações de naipe.
          </p>
        </div>

        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#c8fad6] text-[#007867] dark:bg-[#00a76f]/20 dark:text-[#5be49b] self-start sm:self-auto">
          {ranking.length} cantores ativos
        </span>
      </div>

      {/* Pódio dos 3 Primeiros */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {topThree.map((user, idx) => {
            const isFirst = idx === 0;
            const rankLabel = idx === 0 ? "1º Lugar" : idx === 1 ? "2º Lugar" : "3º Lugar";

            return (
              <div
                key={user.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                  isFirst
                    ? "ds-gradient-warning border-[#ffab00]"
                    : "bg-[#f9fafb] dark:bg-[#141a21] border-[#dfe3e8] dark:border-[#2d3741]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-white dark:bg-[#1c252e] border border-[#dfe3e8] dark:border-[#2d3741] text-[#1c252e] dark:text-white">
                      {rankLabel}
                    </span>

                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full capitalize bg-[#c8fad6]/80 text-[#007867] dark:bg-[#00a76f]/20 dark:text-[#5be49b] inline-flex items-center gap-1">
                      <IconMicrophone size={12} />
                      {user.voicePart}
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-[#1c252e] dark:text-white leading-tight truncate">
                    {user.name}
                  </h4>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-dashed border-[#dfe3e8] dark:border-[#2d3741]">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#919eab] block">
                      Esta Semana
                    </span>
                    <span className="text-lg font-bold text-[#1c252e] dark:text-white">
                      {user.weekSessions}x
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#919eab] flex items-center justify-end gap-1">
                      <IconClock size={11} />
                      Tempo Total
                    </span>
                    <span className="text-lg font-bold text-[#00a76f] dark:text-[#5be49b]">
                      {user.totalMinutes} min
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tabela do Restante do Coro */}
      {rest.length > 0 && (
        <div className="rounded-2xl border border-[#dfe3e8] dark:border-[#2d3741] overflow-hidden bg-white dark:bg-[#1c252e]">
          <div className="px-4 py-3 bg-[#f4f6f8] dark:bg-[#141a21] border-b border-[#dfe3e8] dark:border-[#2d3741] text-xs font-bold text-[#637381] dark:text-[#919eab] uppercase tracking-wider">
            Demais Cantores Participantes
          </div>

          <div className="divide-y divide-[#dfe3e8]/60 dark:divide-[#2d3741]">
            {rest.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between px-4 py-3 hover:bg-[#f9fafb] dark:hover:bg-[#141a21] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 text-center text-xs font-bold text-[#919eab]">
                    #{user.rank}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#1c252e] dark:text-white leading-tight">
                      {user.name}
                    </p>
                    <span className="text-[10px] font-semibold text-[#637381] dark:text-[#919eab] capitalize inline-flex items-center gap-1">
                      <IconMicrophone size={11} />
                      {user.voicePart}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs">
                  <span className="text-[#637381] dark:text-[#919eab] font-semibold">
                    {user.weekSessions} sessões/sem
                  </span>
                  <span className="font-bold text-[#1c252e] dark:text-white">
                    {user.totalMinutes} min
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
