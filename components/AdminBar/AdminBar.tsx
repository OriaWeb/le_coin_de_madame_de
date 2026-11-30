"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./AdminBar.module.css";

type Me = { name?: string } | null;

/**
 * Petite barre visible seulement quand la créatrice est connectée à son atelier.
 * Elle part de ce qu'elle voit sur le site pour aller le modifier.
 * Une page peut proposer « Modifier » en posant un élément [data-edit-href].
 */
export default function AdminBar() {
  const pathname = usePathname();
  const [me, setMe] = useState<Me>(null);
  const [editHref, setEditHref] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/users/me", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => !cancelled && setMe(data?.user ?? null))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setEditHref(document.querySelector<HTMLElement>("[data-edit-href]")?.dataset.editHref ?? null);
  }, [pathname]);

  if (!me) return null;

  return (
    <nav className={styles.bar} aria-label="Raccourcis de l'atelier">
      <a href="/atelier" className={styles.home}>
        ✿ <span>Mon atelier</span>
      </a>
      {editHref && (
        <a href={editHref} className={styles.primary}>
          ✎ Modifier cette création
        </a>
      )}
      <a href="/atelier/collections/products/create" className={editHref ? styles.link : styles.primary}>
        ＋ Ajouter une création
      </a>
    </nav>
  );
}
