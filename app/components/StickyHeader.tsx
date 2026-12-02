"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useHeroCollapsed } from "./HeroLogoProvider";
import NavLinks from "./NavLinks";

export default function StickyHeader() {
  const collapsed = useHeroCollapsed();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white px-4 md:px-13 py-4 md:py-6">
      <div className="mx-auto flex items-center justify-between h-8">
        <Link href="/" className="flex items-center h-8">
          {collapsed && (
            <motion.img
              layoutId="site-signature"
              src="/signature.png"
              alt="Nathan Garcia"
              className="h-7 w-auto"
            />
          )}
        </Link>
        {collapsed && <NavLinks className="ml-4" />}
      </div>
    </header>
  );
}
