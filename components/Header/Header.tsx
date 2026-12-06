"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Header.module.css";

const NAV_LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/boutique", label: "Boutique" },
  { href: "/creations", label: "Créations" },
  { href: "/ateliers", label: "Ateliers" },
  { href: "/a-propos", label: "À propos" },
  { href: "/evenements", label: "Événements" },
  { href: "/contact", label: "Contact" },
];

// Au-dessus de cette largeur, menu complet (voir le @media de Header.module.css)
const DESKTOP_QUERY = "(min-width: 1081px)";

export default function Header({ cartCount = 0 }: { cartCount?: number }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Bandeau qui se réduit au défilement
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Menu mobile : bloque le défilement de la page, Échap ferme, retour en grand écran ferme
  useEffect(() => {
    document.body.classList.toggle("no-scroll", menuOpen);
    if (!menuOpen) return;

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onResize = (m: MediaQueryListEvent) => m.matches && setMenuOpen(false);

    // Le reste de la page devient inerte : ni focus clavier, ni clic, ignoré par les lecteurs d'écran
    const header = document.querySelector("header");
    const behind = [...document.body.children].filter(
      (el): el is HTMLElement =>
        el instanceof HTMLElement &&
        el !== header &&
        !el.inert &&
        // l'annonceur de Next doit pouvoir lire le titre de la nouvelle page
        !["SCRIPT", "NEXT-ROUTE-ANNOUNCER"].includes(el.tagName),
    );
    behind.forEach((el) => (el.inert = true));

    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      behind.forEach((el) => (el.inert = false));
      document.body.classList.remove("no-scroll");
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [menuOpen]);

  // Ferme le menu quand on change de page
  useEffect(() => setMenuOpen(false), [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const headerClass = [styles.header, scrolled && styles.scrolled, menuOpen && styles.menuOpen]
    .filter(Boolean)
    .join(" ");

  return (
    <header className={headerClass}>
      <div className={styles.wrap}>
        <Link className={styles.brand} href="/" aria-label="Le coin de Madame de — accueil">
          <Image className={styles.logo} src="/logo.png" alt="" width={72} height={72} priority />
          <span className={styles.brandText}>
            <span className={styles.brandSmall}>le coin de</span>
            <span className={styles.brandName}>Madame de</span>
          </span>
        </Link>

        <nav className={styles.nav} id="main-nav" aria-label="Navigation principale">
          <ul className={styles.navList}>
            {NAV_LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} aria-current={isActive(href) ? "page" : undefined}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.actions}>
          <Link className={styles.iconBtn} href="/recherche" aria-label="Rechercher">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m16 16 4.5 4.5" />
            </svg>
          </Link>
          <Link
            className={styles.iconBtn}
            href="/panier"
            aria-label={`Panier, ${cartCount} article${cartCount > 1 ? "s" : ""}`}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 8h14l-1.2 11.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8Z" />
              <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
            </svg>
            <span className={styles.cartCount} aria-hidden="true">
              {cartCount}
            </span>
          </Link>
          <button
            className={styles.burger}
            type="button"
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
      {/* Couture : la ligne de piqûre sous le bandeau */}
      <div className={styles.seam} aria-hidden="true" />
    </header>
  );
}
