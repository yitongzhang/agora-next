"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings, FileText, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  {
    name: "Overview",
    href: "/admin",
    icon: Settings,
    description: "General admin settings",
  },
  {
    name: "Proposal Types",
    href: "/admin/proposal-types",
    icon: FileText,
    description: "Manage proposal types",
  },
  {
    name: "Membership",
    href: "/admin/membership",
    icon: Users,
    description: "Manage members",
  },
];

export default function AdminNavigation() {
  const pathname = usePathname();

  return (
    <div className="border-b border-line pb-4 mb-6">
      <h1 className="font-extrabold text-3xl text-primary mb-6">
        Admin Dashboard
      </h1>
      <nav className="flex flex-wrap gap-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                isActive
                  ? "bg-primary text-neutral"
                  : "bg-wash text-secondary hover:bg-line hover:text-primary"
              )}
            >
              <Icon className="w-4 h-4" />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
