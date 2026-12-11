"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useFontSize, usePersistedSidebarCollapsed } from "@/components/AppShell";

const NAV = [
  { href: "/saldos",    label: "saldos",   icon: "list" },
  { href: "/totais",    label: "totais",   icon: "sum" },
  { href: "/tags",      label: "tags",      icon: "tag" },
  { href: "/menu",      label: "menu",      icon: "menu" },
];

const QUICK = [
  { href: "/adicionar", label: "adicionar", icon: "plus" },
  { href: "/hoje",      label: "ir pra hoje", icon: "today" },
  { href: "/horizonte", label: "horizonte", icon: "stack" },
];

function Icon({ name }: { name: string }) {
  const common = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (name) {
    case "list":
      return (<svg {...common}><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>);
    case "sum":
      return (<svg {...common}><path d="M4 7h16M4 12h16M4 17h16"/><path d="M12 3v4M12 17v4"/></svg>);
    case "tag":
      return (<svg {...common}><path d="M20.59 13.41 12 22l-9-9V3h10z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>);
    case "menu":
      return (<svg {...common}><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>);
    case "plus":
      return (<svg {...common}><circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><line x1="12" y1="8" x2="12" y2="16" stroke="white"/><line x1="8" y1="12" x2="16" y2="12" stroke="white"/></svg>);
    case "today":
      return (<svg {...common}><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><circle cx="12" cy="15" r="2.2" fill="currentColor" stroke="none"/></svg>);
    case "stack":
      return (<svg {...common}><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>);
    default:
      return null;
  }
}

export default function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = usePersistedSidebarCollapsed();
  const fontSize = useFontSize();
  return (
    <aside
      className={`sidebar ${isCollapsed ? "collapsed" : ""}`}
      style={{ fontSize: isCollapsed ? 0 : 14.5 }}
    >
      <div className="sidebar-logo">{isCollapsed ? "" : "f"}</div>
      {NAV.map((n) => (
        <Link
          key={n.href}
          href={n.href}
          className={`nav-item ${pathname === n.href ? "active" : ""}`}
        >
          <span className={isCollapsed ? "icon-only" : "icon"}>
            <Icon name={n.icon} />
          </span>
          <span className={isCollapsed ? "" : "label"}>
            {n.label}
          </span>
        </Link>
      ))}
      <div className="nav-divider" />
      {QUICK.map((n) => (
        <Link
          key={n.href}
          href={n.href}
          className={`nav-item ${pathname === n.href ? "active" : ""}`}
        >
          <span className={isCollapsed ? "icon-only" : "icon"}>
            <Icon name={n.icon} />
          </span>
          <span className={isCollapsed ? "" : "label"}>
            {n.label}
          </span>
        </Link>
      ))}
    </aside>
  );
}
