"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { homeFor, isViewAsRole, VIEW_AS_COOKIE } from "./view-as";

/** An administrator switches the role the site is shown as (or back to their own with "ADMIN"). */
export async function switchViewAs(formData: FormData): Promise<void> {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/");
  const value = formData.get("role");
  const store = await cookies();
  if (isViewAsRole(value)) {
    store.set(VIEW_AS_COOKIE, value, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" });
    redirect(homeFor(value));
  }
  store.delete(VIEW_AS_COOKIE);
  redirect("/teacher/accounts");
}
