"use client";

import { motion } from "framer-motion";
import { useHeroCollapsed } from "./HeroLogoProvider";
import NavLinks from "./NavLinks";

const SIGNATURE_CLASSES =
  "w-full max-w-md md:max-w-lg md:w-1/2 md:flex-shrink-0 h-auto -ml-1";

export default function Header() {
  const collapsed = useHeroCollapsed();

  return (
    <header className="flex flex-col md:flex-row md:items-center gap-8 md:gap-12 py-12">
      {collapsed ? (
        // Holds the signature's space while it's up in the sticky header, so
        // the page doesn't jump when it moves.
        <img src="/signature.png" alt="" aria-hidden className={`invisible ${SIGNATURE_CLASSES}`} />
      ) : (
        <motion.img
          layoutId="site-signature"
          src="/signature.png"
          alt="Nathan Garcia"
          className={SIGNATURE_CLASSES}
        />
      )}
      <div className="flex flex-col gap-4">
        <motion.p
          initial={false}
          animate={{ opacity: collapsed ? 0 : 1 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="max-w-2xl md:max-w-sm tracking-tight leading-relaxed text-[#666666]"
        >
          is a graphic designer based in Calgary, Alberta
          working across brand identity, digital and physical assets for
          artists, festivals, and organizations.
        </motion.p>
        {/* Same idea for the links: an invisible stand-in keeps the height. */}
        <div className="h-6 flex items-center">
          {!collapsed && <NavLinks />}
        </div>
      </div>
    </header>
  );
}
