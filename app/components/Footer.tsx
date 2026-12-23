"use client";

import Link from "next/link";
import { useSiteSettings } from "./SiteSettingsProvider";
import Brand from "./Brand";

export default function Footer() {
  const settings = useSiteSettings();

  return (
    <footer className="footer">
      <div className="footer-main">
        <div>
          <Brand className="footer-brand" />
          <p className="footer-description">
            {settings.footerTagline}
          </p>
        </div>

        <div className="footer-links">
          <span>EXPLORE</span>
          <Link href="/blog">Blogs</Link>
          <Link href="/categories">Categories</Link>
          <Link href="/featured">Featured</Link>
        </div>

        <div className="footer-links">
          <span>TECHBLOGSDAILY</span>
          <Link href="/about">About Us</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/terms-conditions">Terms &amp; Conditions</Link>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} TECHBLOGSDAILY. ALL RIGHTS RESERVED.</span>
        <span>BUILT FOR THE CURIOUS. ↗</span>
      </div>
    </footer>
  );
}

