import Link from "next/link";
import { Brand } from "@/components/brand";
import { UserMenu, ViewAsBanner, type MenuViewer } from "@/components/user-menu";
import type { Role } from "@/lib/generated/prisma/enums";

type Section = "problems" | "review" | "courses" | "usage" | "accounts";

const LINKS: { id: Section; href: string; label: string; roles: Role[] }[] = [
  { id: "problems", href: "/teacher/problems", label: "題庫", roles: ["ADMIN", "TEACHER"] },
  { id: "review", href: "/teacher", label: "審核作答", roles: ["ADMIN", "TEACHER", "TA"] },
  { id: "courses", href: "/teacher/courses", label: "我的課程", roles: ["ADMIN", "TEACHER", "TA"] },
  { id: "usage", href: "/teacher/usage", label: "用量與一致率", roles: ["ADMIN", "TEACHER"] },
  { id: "accounts", href: "/teacher/accounts", label: "帳號管理", roles: ["ADMIN"] },
];

export function TeacherHeader({ name, viewer, current }: { name: string; viewer: MenuViewer; current: Section | null }) {
  return (
    <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-6">
          <Brand />
          <nav aria-label="教師功能" className="flex min-w-0 items-center gap-1 overflow-x-auto whitespace-nowrap text-sm">
            {LINKS.filter((link) => link.roles.includes(viewer.role)).map((link) => (
              <Link
                key={link.id}
                href={link.href}
                aria-current={current === link.id ? "page" : undefined}
                className={`rounded-md px-2.5 py-1.5 ${
                  current === link.id
                    ? "bg-zinc-100 font-medium text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <UserMenu name={name} viewer={viewer} />
      </div>
      <ViewAsBanner viewer={viewer} />
    </header>
  );
}
