import { Link } from "react-router-dom";
import {
  Bus,
  History,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  SquarePen,
  X,
  type LucideIcon,
} from "lucide-react";
import type { Conversation, UserRole } from "../../types";

interface Props {
  conversations: Conversation[];
  activeId: string | null;
  email: string | null;
  role: UserRole;
  open: boolean; // mobile drawer
  collapsed: boolean; // desktop rail
  onToggleCollapsed: () => void;
  onClose: () => void;
  onNew: () => void;
  onSelect: (id: string) => void;
  onOpenSettings: () => void;
}

interface NavItemProps {
  icon: LucideIcon;
  label: string;
  collapsed: boolean;
  onClick?: () => void;
  to?: string;
  badge?: string;
}

// Labels are hidden only from md up when collapsed, so the mobile drawer always shows them.
function NavItem({ icon: Icon, label, collapsed, onClick, to, badge }: NavItemProps) {
  const cls = `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-zinc-300 transition hover:bg-ink-800 hover:text-white ${
    collapsed ? "md:justify-center md:px-0" : ""
  }`;
  const inner = (
    <>
      <Icon className="h-[18px] w-[18px] shrink-0" />
      <span className={`flex-1 truncate text-left ${collapsed ? "md:hidden" : ""}`}>{label}</span>
      {badge && (
        <span
          className={`rounded-full bg-marta-yellow/15 px-2 py-0.5 text-[10px] font-medium text-marta-yellow ${
            collapsed ? "md:hidden" : ""
          }`}
        >
          {badge}
        </span>
      )}
    </>
  );
  const title = collapsed ? label : undefined;
  return to ? (
    <Link to={to} className={cls} title={title} aria-label={label}>
      {inner}
    </Link>
  ) : (
    <button onClick={onClick} className={cls} title={title} aria-label={label}>
      {inner}
    </button>
  );
}

export default function Sidebar({
  conversations,
  activeId,
  email,
  role,
  open,
  collapsed,
  onToggleCollapsed,
  onClose,
  onNew,
  onSelect,
  onOpenSettings,
}: Props) {
  const initial = (email ?? "G").charAt(0).toUpperCase();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-white/5 bg-ink-900 transition-[transform,width] duration-200 md:static md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "md:w-[68px]" : "md:w-72"}`}
      >
        {/* top: brand + toggle */}
        <div
          className={`flex h-14 shrink-0 items-center justify-between px-3 ${
            collapsed ? "md:justify-center" : ""
          }`}
        >
          <span
            className={`px-2 text-lg font-semibold tracking-tight text-zinc-100 ${
              collapsed ? "md:hidden" : ""
            }`}
          >
            MARTHA
          </span>
          <button
            onClick={onToggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden rounded-xl p-2 text-zinc-400 hover:bg-ink-800 hover:text-white md:block"
          >
            {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
          </button>
          <button
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-xl p-2 text-zinc-400 hover:bg-ink-800 hover:text-white md:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* main navigation */}
        <div className="shrink-0 space-y-1 px-3">
          <NavItem icon={SquarePen} label="New chat" collapsed={collapsed} onClick={onNew} />
          {collapsed && (
            <div className="hidden md:block">
              <NavItem
                icon={History}
                label="Chat history"
                collapsed={collapsed}
                onClick={onToggleCollapsed}
              />
            </div>
          )}
          <NavItem
            icon={Bus}
            label="Atalanta"
            badge="Coming soon"
            collapsed={collapsed}
            to="/atalanta"
          />
        </div>

        {/* chat history (hidden in the collapsed rail) */}
        <div className="chat-scroll mt-4 min-h-0 flex-1 overflow-y-auto px-3">
          <div className={collapsed ? "md:hidden" : ""}>
            <h2 className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Chat History
            </h2>
            <nav aria-label="Chat history" className="space-y-0.5">
              {conversations.length === 0 && (
                <p className="px-3 py-2 text-sm text-zinc-600">No chats yet.</p>
              )}
              {conversations.map((c) => (
                <button
                  key={c.id}
                  onClick={() => onSelect(c.id)}
                  className={`block w-full truncate rounded-xl px-3 py-2 text-left text-sm transition ${
                    c.id === activeId
                      ? "bg-ink-800 text-white"
                      : "text-zinc-400 hover:bg-ink-800 hover:text-zinc-200"
                  }`}
                >
                  {c.title}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* bottom: profile / settings */}
        <div className="shrink-0 border-t border-white/5 p-3">
          <button
            onClick={onOpenSettings}
            aria-label="Profile and settings"
            className={`flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-ink-800 ${
              collapsed ? "md:justify-center" : ""
            }`}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-marta-blue text-sm font-semibold text-white">
              {initial}
            </span>
            <span className={`min-w-0 flex-1 ${collapsed ? "md:hidden" : ""}`}>
              <span className="block truncate text-sm text-zinc-200">{email ?? "Guest"}</span>
              <span className="block text-xs capitalize text-zinc-500">{role} - Settings</span>
            </span>
            <Settings className={`h-4 w-4 text-zinc-500 ${collapsed ? "md:hidden" : ""}`} />
          </button>
        </div>
      </aside>
    </>
  );
}
