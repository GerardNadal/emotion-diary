import type { AppRole } from "@/lib/supabase/database.types";
import { homeForRole } from "@/modules/auth/roles";

export function navigationForRole(role: AppRole) {
  const personal = [
    {
      href: role === "employee" ? "/employee" : "/journal",
      label: "Mi espacio",
      icon: "home",
    },
    { href: "/insights", label: "Mi evolución", icon: "chart" },
    { href: "/profile", label: "Mi perfil", icon: "profile" },
  ] as const;
  const administration =
    role === "employee"
      ? []
      : [
          { href: homeForRole(role), label: "Resumen", icon: "chart" },
          { href: "/admin/users", label: "Personas", icon: "users" },
          { href: "/admin/teams", label: "Equipos", icon: "teams" },
          {
            href: "/admin/insights",
            label: "Bienestar agregado",
            icon: "heart",
          },
        ];
  return { personal, administration };
}

export function isNavigationActive(pathname: string, href: string) {
  if (href === "/employee")
    return [href, "/journal", "/journal/new"].includes(pathname);
  if (href === "/journal")
    return pathname === href || pathname === "/journal/new";
  // Entry details and edits are opened from the calendar in "Mi evolución".
  if (href === "/insights")
    return pathname === href || /^\/journal\/(?!new$)[^/]+/.test(pathname);
  return pathname === href || pathname.startsWith(`${href}/`);
}
