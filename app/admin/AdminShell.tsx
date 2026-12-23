"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import AdminAuthGuard from "../components/AdminAuthGuard";
import { auth } from "../lib/firebase/auth";
import { IconGlobe, IconLogOut } from "./icons";

const adminLinks = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/activity", label: "Activity" },
  { href: "/admin/articles", label: "Articles" },
  { href: "/admin/submissions", label: "Submissions" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/featured-stories", label: "Featured Stories" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/authors", label: "Authors" },
  { href: "/admin/newsletter", label: "Newsletter" },
  { href: "/admin/advertisements", label: "Advertisements" },
  { href: "/admin/settings", label: "Settings" },
];

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await signOut(auth);
    router.replace("/admin/login");
  }

  if (pathname === "/admin/login") {
    return <AdminAuthGuard>{children}</AdminAuthGuard>;
  }

  return (
    <AdminAuthGuard>
      <div className="tp-admin">
        <aside className="tp-admin-sidebar">
          <Link href="/" className="tp-admin-brand">
            <img
              src="/branding/techblogsdaily-white-transparent.png"
              alt="TechBlogsDaily"
            />
          </Link>

          <div className="tp-admin-sidebar-label">WORKSPACE</div>

          <nav aria-label="Admin sections">
            {adminLinks.map((item) => (
              <Link
                href={item.href}
                key={item.href}
                className={
                  pathname === item.href ||
                  (item.href !== "/admin" && pathname.startsWith(item.href + "/"))
                    ? "active"
                    : ""
                }
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="tp-admin-sidebar-bottom">
            <span>TECHBLOGSDAILY</span>

            <Link className="tp-admin-site-link" href="/">
              <IconGlobe size={16} /> View website
            </Link>

            <button
              type="button"
              className="tp-admin-logout"
              onClick={handleLogout}
            >
              <IconLogOut size={16} /> Log out
            </button>
          </div>
        </aside>

        <main className="tp-admin-main">{children}</main>
      </div>
    </AdminAuthGuard>
  );
}
