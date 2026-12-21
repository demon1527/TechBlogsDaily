"use client";

import { useState } from "react";
import Link from "next/link";

const links = [
  { href: "/", label: "Home" },
  { href: "/blog", label: "Latest" },
  { href: "/#categories", label: "Categories" },
  { href: "/#featured", label: "Featured" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <div className="announcement">
        <span>TECHNOLOGY. SCIENCE. INNOVATION.</span>
        <Link href="/blog" className="announcement-right">
          EXPLORE WHAT'S NEXT ↗
        </Link>
      </div>

      <header className="site-header">
        <Link href="/" className="brand" aria-label="TechPulse homepage" onClick={close}>
          <span className="brand-icon">TP</span>
          <span className="brand-name">
            Tech<span>Pulse</span>
          </span>
        </Link>

        <nav
          id="main-nav"
          className={`main-nav${open ? " open" : ""}`}
          aria-label="Main navigation"
        >
          {links.map((l) => (
            <Link key={l.label} href={l.href} onClick={close}>
              {l.label}
            </Link>
          ))}
        </nav>

        <Link href="/blog" className="header-button">
          Explore Stories <span aria-hidden="true">↗</span>
        </Link>

        <button
          type="button"
          className={`menu-toggle${open ? " active" : ""}`}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
      </header>
    </>
  );
}
