import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  FileText,
  BookOpen,
  Upload,
  CircleDollarSign,
  ScrollText,
  Flag,
  MessageSquareText,
  Megaphone,
  Trash2,
  CreditCard,
  MessagesSquare,
  Filter,
  Inbox,
  TriangleAlert,
  Library,
  CalendarDays,
  Timer,
} from "lucide-react";
import { cn } from "../../lib/utils.js";

// Grouped: the skill gym first (M13), the rest after. The "Old app" pages
// go in M14 (MVP_PLAN.md §3.21); until then they still work.
const NAV = [
  {
    heading: null,
    items: [
      { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
      { to: "/admin/users", label: "Users", icon: Users },
    ],
  },
  {
    heading: "Skill gym",
    items: [
      { to: "/admin/feedback", label: "Feedback", icon: Inbox },
      { to: "/admin/reports", label: "Problem reports", icon: TriangleAlert },
      { to: "/admin/funnel", label: "Funnel", icon: Filter },
      { to: "/admin/items", label: "Items", icon: Library },
      { to: "/admin/daily", label: "Daily schedule", icon: CalendarDays },
      { to: "/admin/sprints", label: "Sprints", icon: Timer },
      { to: "/admin/discussion", label: "Discussion", icon: MessagesSquare },
      { to: "/admin/bulletins", label: "Bulletins", icon: Megaphone },
    ],
  },
  {
    heading: "Running costs",
    items: [
      { to: "/admin/costs", label: "AI Costs", icon: CircleDollarSign },
      { to: "/admin/logs", label: "API Logs", icon: ScrollText },
    ],
  },
  {
    heading: "Old app",
    items: [
      { to: "/admin/questions", label: "Drills", icon: FileText },
      { to: "/admin/passages", label: "Coach", icon: BookOpen },
      { to: "/admin/import", label: "Import", icon: Upload },
      { to: "/admin/flags", label: "Drills flags", icon: Flag },
      { to: "/admin/payments", label: "Payments", icon: CreditCard },
      { to: "/admin/prompts", label: "AI Prompts", icon: MessageSquareText },
      { to: "/admin/deleted", label: "Deleted", icon: Trash2 },
    ],
  },
];

export default function AdminLayout() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar */}
        <aside className="md:w-56 flex-none">
          <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3 px-2">
            Admin
          </div>
          <nav className="flex md:flex-col gap-1 overflow-x-auto" aria-label="Admin">
            {NAV.map((group, g) => (
              <div key={g} className="flex md:flex-col gap-1 md:mb-3">
                {group.heading && (
                  <div className="hidden md:block px-3 pt-2 pb-1 text-[11px] font-semibold text-muted-foreground/80">
                    {group.heading}
                  </div>
                )}
                {group.items.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
