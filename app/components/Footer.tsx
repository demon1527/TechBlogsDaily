import Link from "next/link";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div>
          <Link href="/" className="brand footer-brand">
            <span className="brand-icon">TP</span>
            <span className="brand-name">
              Tech<span>Pulse</span>
            </span>
          </Link>
          <p className="footer-description">
            Exploring the ideas and innovations shaping our world.
          </p>
        </div>

        <div className="footer-links">
          <span>EXPLORE</span>
          <Link href="/blog">Latest Stories</Link>
          <Link href="/#categories">Categories</Link>
          <Link href="/#featured">Featured</Link>
        </div>

        <div className="footer-links">
          <span>TECHPULSE</span>
          <Link href="/about">About Us</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy-policy">Privacy Policy</Link>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} TECHPULSE. ALL RIGHTS RESERVED.</span>
        <span>BUILT FOR THE CURIOUS. ↗</span>
      </div>
    </footer>
  );
}
