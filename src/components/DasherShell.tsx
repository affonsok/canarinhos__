"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ActionIcon,
  Drawer,
  Tooltip,
  useComputedColorScheme,
  useMantineColorScheme,
} from "@mantine/core";
import {
  IconArrowBarLeft,
  IconArrowBarRight,
  IconCalendarEvent,
  IconLogout,
  IconMenu2,
  IconMicrophone,
  IconMoon,
  IconMusic,
  IconSun,
  IconTrophy,
  IconUsersGroup,
} from "@tabler/icons-react";

export type DasherSection = "repertorio" | "eventos" | "ranking" | "alunos";

interface DasherShellProps {
  user: {
    name?: string | null;
    email?: string | null;
    voicePart?: string | null;
  };
  isAdmin?: boolean;
  activeSection?: DasherSection;
  onSelectSection?: (section: DasherSection) => void;
  counts?: {
    works?: number;
    events?: number;
    ranking?: number;
    students?: number;
  };
  pageTitle?: string;
  children: React.ReactNode;
}

export function DasherShell({
  user,
  isAdmin = false,
  activeSection = "repertorio",
  onSelectSection,
  counts,
  pageTitle = "Portal de Ensaios",
  children,
}: DasherShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { setColorScheme } = useMantineColorScheme();
  const computedColorScheme = useComputedColorScheme("light", {
    getInitialValueInEffect: true,
  });
  const isDark = computedColorScheme === "dark";

  const mainNav = [
    {
      id: "repertorio" as DasherSection,
      label: "Repertório & Ensaios",
      icon: IconMusic,
      badge: counts?.works,
    },
  ];

  const adminNav = isAdmin
    ? [
        {
          id: "eventos" as DasherSection,
          label: "Agenda de Compromissos",
          icon: IconCalendarEvent,
          badge: counts?.events,
        },
        {
          id: "ranking" as DasherSection,
          label: "Ranking de Dedicação",
          icon: IconTrophy,
          badge: counts?.ranking,
        },
        {
          id: "alunos" as DasherSection,
          label: "Gestão de Alunos",
          icon: IconUsersGroup,
          badge: counts?.students,
        },
      ]
    : [];

  const renderNavItem = (
    item: {
      id: DasherSection;
      label: string;
      icon: typeof IconMusic;
      badge?: number;
    },
    isMobile = false
  ) => {
    const Icon = item.icon;
    const active = activeSection === item.id;
    const baseClasses = `w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-all ${
      active
        ? "bg-[#c8fad6]/80 text-[#007867] dark:bg-[#00a76f]/20 dark:text-[#5be49b] font-semibold"
        : "text-[#637381] dark:text-[#919eab] hover:bg-[#f4f6f8] dark:hover:bg-[#25303b] hover:text-[#1c252e] dark:hover:text-white font-medium"
    }`;

    const content = (
      <>
        <div className="flex items-center gap-2.5 min-w-0">
          <Icon
            size={19}
            stroke={1.75}
            className={
              active
                ? "text-[#00a76f] dark:text-[#5be49b] shrink-0"
                : "text-[#637381] dark:text-[#919eab] shrink-0"
            }
          />
          {(!collapsed || isMobile) && (
            <span className="truncate">{item.label}</span>
          )}
        </div>
        {(!collapsed || isMobile) && typeof item.badge === "number" && (
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
              active
                ? "bg-white/90 text-[#007867] dark:bg-[#004b50] dark:text-[#c8fad6]"
                : "bg-[#f4f6f8] text-[#637381] dark:bg-[#25303b] dark:text-[#919eab]"
            }`}
          >
            {item.badge}
          </span>
        )}
      </>
    );

    if (onSelectSection) {
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => {
            onSelectSection(item.id);
            if (isMobile) setMobileOpen(false);
          }}
          title={collapsed && !isMobile ? item.label : undefined}
          className={baseClasses}
        >
          {content}
        </button>
      );
    }

    return (
      <Link
        key={item.id}
        href={`/ensaios?tab=${item.id}`}
        onClick={() => {
          if (isMobile) setMobileOpen(false);
        }}
        title={collapsed && !isMobile ? item.label : undefined}
        className={baseClasses}
      >
        {content}
      </Link>
    );
  };

  const SidebarInner = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className="flex flex-col h-full justify-between">
      <div>
        {/* Brand Header */}
        <div
          className={`flex items-center gap-2.5 px-4 h-16 border-b border-dashed border-[#dfe3e8] dark:border-[#2d3741] ${
            collapsed && !isMobile ? "justify-center px-2" : ""
          }`}
        >
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <img
              src="/images/logo-canarinhos-transparent.png"
              alt="Logo Canarinhos"
              className="w-8 h-8 object-contain shrink-0"
            />
            {(!collapsed || isMobile) && (
              <div className="min-w-0">
                <span className="font-bold text-base tracking-tight text-[#1c252e] dark:text-white block leading-none truncate">
                  Canarinhos
                </span>
                <span className="text-[11px] font-semibold text-[#00a76f] block mt-0.5 truncate">
                  Portal Coral
                </span>
              </div>
            )}
          </Link>
        </div>

        {/* Navigation Sections */}
        <div className="p-3 space-y-5">
          <div>
            {(!collapsed || isMobile) && (
              <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-[#919eab]">
                Principal
              </p>
            )}
            <div className="space-y-1">
              {mainNav.map((item) => renderNavItem(item, isMobile))}
            </div>
          </div>

          {adminNav.length > 0 && (
            <div>
              {(!collapsed || isMobile) ? (
                <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-[#919eab]">
                  Regência
                </p>
              ) : (
                <hr className="mx-2 my-2 border-dashed border-[#dfe3e8] dark:border-[#2d3741]" />
              )}
              <div className="space-y-1">
                {adminNav.map((item) => renderNavItem(item, isMobile))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom User Card */}
      <div className="p-3 border-t border-dashed border-[#dfe3e8] dark:border-[#2d3741]">
        {collapsed && !isMobile ? (
          <div className="flex justify-center">
            <div className="w-9 h-9 rounded-full bg-[#c8fad6] text-[#007867] dark:bg-[#00a76f]/20 dark:text-[#5be49b] flex items-center justify-center font-bold text-sm">
              {(user.name || "C").charAt(0).toUpperCase()}
            </div>
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-[#f4f6f8] dark:bg-[#141a21] border border-[#dfe3e8] dark:border-[#2d3741]">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#00a76f] text-white flex items-center justify-center font-bold text-sm shrink-0">
                {(user.name || "C").charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#1c252e] dark:text-white truncate">
                  {user.name || "Coralista"}
                </p>
                <p className="text-[11px] text-[#637381] dark:text-[#919eab] truncate">
                  {isAdmin ? "Regente / Admin" : "Coralista"}
                  {user.voicePart ? ` • ${user.voicePart}` : ""}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f9fafb] text-[#1c252e] dark:bg-[#141a21] dark:text-[#f9fafb]">
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 sticky top-0 h-screen bg-white dark:bg-[#1c252e] border-r border-dashed border-[#dfe3e8] dark:border-[#2d3741] transition-all duration-200 z-30 ${
          collapsed ? "w-[72px]" : "w-[260px]"
        }`}
      >
        <SidebarInner />
      </aside>

      {/* Mobile Drawer */}
      <Drawer
        opened={mobileOpen}
        onClose={() => setMobileOpen(false)}
        size="270px"
        padding={0}
        withCloseButton={false}
        classNames={{
          body: "h-full bg-white dark:bg-[#1c252e] p-0",
        }}
      >
        <SidebarInner isMobile />
      </Drawer>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Glassmorphic Topbar */}
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-6 flex items-center justify-between gap-3 backdrop-blur-md bg-[#f9fafb]/85 dark:bg-[#141a21]/85 border-b border-dashed border-[#dfe3e8] dark:border-[#2d3741]">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Mobile Menu Trigger */}
            <ActionIcon
              variant="subtle"
              color="gray"
              size="lg"
              radius="md"
              className="lg:hidden text-[#637381] dark:text-[#919eab]"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menu"
            >
              <IconMenu2 size={20} />
            </ActionIcon>

            {/* Desktop Sidebar Collapse Toggle */}
            <Tooltip
              label={collapsed ? "Expandir menu" : "Recolher menu"}
              position="bottom"
            >
              <ActionIcon
                variant="subtle"
                color="gray"
                size="lg"
                radius="md"
                className="hidden lg:inline-flex text-[#637381] dark:text-[#919eab]"
                onClick={() => setCollapsed((c) => !c)}
                aria-label="Alternar barra lateral"
              >
                {collapsed ? (
                  <IconArrowBarRight size={20} stroke={1.6} />
                ) : (
                  <IconArrowBarLeft size={20} stroke={1.6} />
                )}
              </ActionIcon>
            </Tooltip>

            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-[#1c252e] dark:text-white truncate">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {user.voicePart && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#c8fad6]/80 text-[#007867] dark:bg-[#00a76f]/20 dark:text-[#5be49b]">
                <IconMicrophone size={13} />
                <span className="capitalize">{user.voicePart}</span>
              </span>
            )}

            {/* Light / Dark Mode Toggle */}
            <Tooltip label={isDark ? "Modo Claro" : "Modo Escuro"}>
              <ActionIcon
                variant="default"
                size="lg"
                radius="xl"
                onClick={() => setColorScheme(isDark ? "light" : "dark")}
                aria-label="Alternar tema claro/escuro"
                className="border-[#dfe3e8] dark:border-[#2d3741] bg-white dark:bg-[#1c252e] text-[#454f5b] dark:text-[#dfe3e8]"
              >
                {isDark ? <IconSun size={18} /> : <IconMoon size={18} />}
              </ActionIcon>
            </Tooltip>

            <Link
              href="/api/auth/signout"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#dfe3e8] dark:border-[#2d3741] bg-white dark:bg-[#1c252e] text-[#454f5b] dark:text-[#dfe3e8] hover:bg-[#f4f6f8] dark:hover:bg-[#25303b] transition-colors"
            >
              <IconLogout size={14} />
              <span className="hidden sm:inline">Sair</span>
            </Link>
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
