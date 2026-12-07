"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./AdminBar.module.css";

/**
 * Petite barre visible seulement quand la créatrice est connectée à son atelier
 * (le layout ne la rend que dans ce cas : aucune requête pour les visiteurs).
 * Elle part de ce qu'elle voit sur le site pour aller le modifier.
 * Une page peut proposer « Modifier » en posant un élément [data-edit-href].
 */
export default function AdminBar() {
  const pathname = usePathname();
  const [editHref, setEditHref] = useState<string | null>(null);

  useEffect(() => {
    setEditHref(document.querySelector<HTMLElement>("[data-edit-href]")?.dataset.editHref ?? null);
  }, [pathname]);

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
