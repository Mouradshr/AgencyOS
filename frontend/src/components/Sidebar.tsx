"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import type { Role } from "@/lib/utils";

interface SidebarProps {
  role: Role;
  userName: string;
}

const navItems: Record<Role, Array<{ label: string; href: string }>> = {
  ceo: [
    { label: "Dashboard", href: "/dashboard/ceo" },
  ],
  cold_caller: [
    { label: "My Leads", href: "/dashboard/cold-caller" },
  ],
  developer: [
    { label: "My Projects", href: "/dashboard/developer" },
  ],
};

const roleLabels: Record<Role, string> = {
  ceo: "CEO",
  cold_caller: "Cold Caller",
  developer: "Web Developer",
};

const roleBadgeColors: Record<Role, string> = {
  ceo: "bg-purple-600",
  cold_caller: "bg-blue-600",
  developer: "bg-emerald-600",
};

export default function Sidebar({ role, userName }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.refresh();
    router.push("/login");
  }

  const items = navItems[role];

  return (
    <aside className="flex min-h-screen w-64 flex-col border-r border-gray-200 bg-white">
      <div className="flex items-center gap-3 border-b border-gray-200 px-6 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-900 text-sm font-bold text-white">
          A
        </div>
        <div>
          <h2 className="text-lg font-semibold tracking-tight">AgencyOS</h2>
        </div>
      </div>

      <div className="border-b border-gray-200 px-6 py-4">
        <p className="text-sm font-medium text-gray-900">{userName}</p>
        <span
          className={`mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium text-white ${roleBadgeColors[role]}`}
        >
          {roleLabels[role]}
        </span>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {items.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-gray-200 px-3 py-4">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}
