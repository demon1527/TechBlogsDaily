import type { Metadata } from "next";
import Link from "next/link";
import "./admin.css";

// Keep the admin area out of search results.
export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

const adminLinks = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/articles", label: "Articles" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/featured-stories", label: "Featured Stories" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/authors", label: "Authors" },
  { href: "/admin/newsletter", label: "Newsletter" },
  { href: "/admin/advertisements", label: "Advertisements" },
  { href: "/admin/settings", label: "Settings" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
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
            <Link href={item.href} key={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="tp-admin-sidebar-bottom">
          <span>TECHBLOGSDAILY</span>
          <Link className="tp-admin-site-link" href="/">
            <span aria-hidden="true">↗</span> View website
          </Link>
        </div>
      </aside>

      <main className="tp-admin-main">{children}</main>
    </div>
  );
}
