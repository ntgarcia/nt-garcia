"use client";

import { motion } from "framer-motion";

const LINKS = [
  { label: "Contact", href: "mailto:naninf.work@gmail.com" },
  { label: "Instagram", href: "https://www.instagram.com/nan____inf/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ntns/" },
  {
    label: "CV",
    href: "https://drive.google.com/file/d/1KPDohm-_RfX1UokEPrMhu2JRlBBkNl2l/view?usp=sharing",
  },
];

/**
 * The site links. Rendered under the hero tagline while the hero is visible
 * and in the sticky header once it collapses; the shared layoutId makes them
 * glide between the two spots, the same way the signature does.
 */
export default function NavLinks({ className = "" }: { className?: string }) {
  return (
    <motion.nav
      layoutId="site-nav"
      className={`flex items-center gap-6 ${className}`}
    >
      {LINKS.map(({ label, href }) => {
        const external = href.startsWith("http");
        return (
          <a
            key={label}
            href={href}
            {...(external && { target: "_blank", rel: "noopener noreferrer" })}
            className="font-medium text-black underline transition-opacity hover:opacity-70"
          >
            {label}
          </a>
        );
      })}
    </motion.nav>
  );
}
