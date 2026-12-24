"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Elements that fade in as they scroll into view. Ad slots are left out on purpose.
const SELECTOR = [
  ".latest-card",
  ".home-article-card",
  ".compact-blog-card",
  ".blog-folder-card",
  ".featured-article-grid .home-article-card",
  ".article-sidebar-block",
  ".article-comments",
  ".comment-item",
  ".contact-details-card",
  ".contact-form-card",
  ".featured-main",
  ".side-story",
  ".topic-card",
  ".section-heading",
  ".newsletter",
  ".footer-main",
  ".footer-bottom",
  ".pagination",
  ".prose > p",
  ".prose > h2",
  ".prose > div > p",
].join(",");

export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Only things below the fold are hidden, so the top of the page never flashes.
    const vh = window.innerHeight;
    const pending = Array.from(document.querySelectorAll<HTMLElement>(SELECTOR)).filter(
      (el) => el.getBoundingClientRect().top > vh * 0.92,
    );

    pending.forEach((el) => {
      const siblings = el.parentElement
        ? Array.from(el.parentElement.children).filter((c) => c.matches(SELECTOR))
        : [el];
      const i = Math.max(0, siblings.indexOf(el));
      el.style.transitionDelay = `${Math.min(i % 4, 3) * 90}ms`;
      el.classList.add("reveal-pending");
    });

    const timers: number[] = [];

    const reveal = (el: HTMLElement) => {
      if (!el.classList.contains("reveal-pending") || el.classList.contains("in-view")) return;
      el.classList.add("in-view");
      io.unobserve(el);
      // Once it has faded in, remove the helper classes so hover effects work normally.
      timers.push(
        window.setTimeout(() => {
          el.classList.remove("reveal-pending", "in-view");
          el.style.transitionDelay = "";
        }, 1200),
      );
    };

    const io: IntersectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) reveal(entry.target as HTMLElement);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -5% 0px" },
    );
    pending.forEach((el) => io.observe(el));

    // Safety net: once the visitor reaches the bottom of the page, show everything left,
    // so nothing near the very end can stay hidden.
    const onScroll = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        pending.forEach(reveal);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
      pending.forEach((el) => {
        el.classList.remove("reveal-pending", "in-view");
        el.style.transitionDelay = "";
      });
    };
  }, [pathname]);

  return null;
}
