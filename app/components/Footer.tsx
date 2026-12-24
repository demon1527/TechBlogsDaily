import Link from "next/link";
import Brand from "./Brand";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div>
          <Brand className="footer-brand" />
          <p className="footer-description">
            Exploring the ideas and innovations shaping our world.
          </p>
          <p className="footer-credit">
            Made with 💜 by{" "}
            <a href="https://starrextechnologies.com" target="_blank" rel="noopener noreferrer">
              Starrex Technologies Inc.
            </a>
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
        <span>Copyright © {new Date().getFullYear()} TechBlogsDaily. All rights reserved.</span>
        <span>BUILT FOR THE CURIOUS. ↗</span>
      </div>
    </footer>
  );
}

