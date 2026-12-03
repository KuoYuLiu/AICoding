import { signOut } from "@/auth";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { switchViewAs } from "@/lib/auth/view-as-action";
import { VIEW_AS_ROLES } from "@/lib/auth/view-as";
import type { Viewer } from "@/lib/auth/viewer";
import type { Role } from "@/lib/generated/prisma/enums";

export type MenuViewer = Pick<Viewer, "role" | "actualRole" | "viewingAs">;

const BADGE: Record<Role, string> = {
  ADMIN: "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300",
  TEACHER: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  TA: "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300",
  STUDENT: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
};

function initials(name: string): string {
  const trimmed = name.trim();
  // CJK names: last character reads naturally (e.g. 「明」); Latin names: first letters.
  if (/[㐀-鿿]/.test(trimmed)) return trimmed.slice(-1);
  return trimmed
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/** Administrators pick the role the site is shown as; the form works without JavaScript. */
function ViewAsSwitcher({ viewer }: { viewer: MenuViewer }) {
  return (
    <form action={switchViewAs} className="hidden items-center gap-1 lg:flex" data-testid="view-as">
      <label htmlFor="view-as-role" className="text-xs text-zinc-500">
        視角
      </label>
      <select
        id="view-as-role"
        name="role"
        defaultValue={viewer.viewingAs ?? "ADMIN"}
        className="rounded-md border border-zinc-300 bg-white px-1.5 py-1 text-xs text-zinc-800 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
      >
        <option value="ADMIN">{ROLE_LABELS.ADMIN}</option>
        {VIEW_AS_ROLES.map((role) => (
          <option key={role} value={role}>
            {ROLE_LABELS[role]}
          </option>
        ))}
      </select>
      <button type="submit" className="rounded-md border border-zinc-300 px-2 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800">
        切換
      </button>
    </form>
  );
}

export function UserMenu({ name, viewer }: { name: string; viewer: MenuViewer }) {
  return (
    <div className="flex items-center gap-3">
      {viewer.actualRole === "ADMIN" && <ViewAsSwitcher viewer={viewer} />}
      <span data-testid="role-badge" className={`hidden rounded-full px-2 py-0.5 text-xs font-medium sm:inline ${BADGE[viewer.role]}`}>
        {ROLE_LABELS[viewer.role]}
      </span>
      <span className="hidden max-w-40 truncate text-sm text-zinc-700 md:inline dark:text-zinc-300">{name}</span>
      <span
        aria-hidden
        className="grid size-8 place-items-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200"
      >
        {initials(name)}
      </span>
      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/" });
        }}
      >
        <button
          type="submit"
          className="rounded-md px-2.5 py-1.5 text-sm text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          登出
        </button>
      </form>
    </div>
  );
}

/** Shown under the header while an administrator looks at the site as another role. */
export function ViewAsBanner({ viewer }: { viewer: MenuViewer }) {
  if (!viewer.viewingAs) return null;
  return (
    <div role="status" data-testid="view-as-banner" className="border-b border-violet-200 bg-violet-50 dark:border-violet-500/30 dark:bg-violet-500/10">
      <form action={switchViewAs} className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm text-violet-900 sm:px-6 dark:text-violet-200">
        <p>
          目前以<strong className="mx-1 font-semibold">「{ROLE_LABELS[viewer.viewingAs]}」</strong>視角瀏覽：看得到的頁面和按鈕、能做的動作都和{ROLE_LABELS[viewer.viewingAs]}相同。
        </p>
        <input type="hidden" name="role" value="ADMIN" />
        <button type="submit" className="rounded-md bg-violet-600 px-3 py-1 text-xs font-medium text-white hover:bg-violet-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600">
          回到系統管理者
        </button>
      </form>
    </div>
  );
}
