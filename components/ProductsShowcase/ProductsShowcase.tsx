import Link from "next/link";
import ProductCard from "@/components/ProductCard/ProductCard";
import { getAvailableProducts } from "@/lib/catalog";
import styles from "./ProductsShowcase.module.css";

const INSTAGRAM = "https://www.instagram.com/le_coin_de_madame_de/";
/** 8 en desktop ; le CSS en masque pour n'en garder que 6 en tablette et 4 en mobile */
const MAX = 8;
/** En dessous, on complète la grille avec une carte « bientôt » */
const MIN_FULL_ROW = 4;

export default async function ProductsShowcase() {
  const products = await getAvailableProducts(MAX);

  return (
    <section className={styles.showcase} aria-labelledby="showcase-title">
      <div className={styles.inner}>
        <header className={styles.head}>
          <div>
            {/* PROVISOIRE — accroche et titre en lorem ipsum, textes choisis par la cliente */}
            <p className={styles.hello}>
              Lorem ipsum dolor <span aria-hidden="true">✿</span>
            </p>
            <h2 id="showcase-title" className={styles.title}>
              Lorem ipsum <em>dolor sit</em>
            </h2>
          </div>

          <aside className={styles.note}>
            <span className={styles.noteTape} aria-hidden="true" />
            <span className={styles.scissors} aria-hidden="true">✂</span>
            {/* PROVISOIRE — texte en lorem, seul « quantités limitées » est gardé comme repère */}
            <p>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod
              tempor&nbsp;! <strong>Quantités limitées.</strong>
            </p>
          </aside>
        </header>

        {products.length === 0 ? (
          <div className={styles.empty}>
            <p className={styles.emptyTitle}>L&apos;atelier tourne à plein régime&nbsp;✿</p>
            <p>De nouvelles pièces arrivent très bientôt. En attendant, venez voir les coulisses&nbsp;!</p>
            <div className={styles.emptyLinks}>
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Suivre l&apos;atelier sur Instagram</a>
              <Link href="/marches">Me retrouver en marché</Link>
            </div>
          </div>
        ) : (
          <>
            <ul className={styles.grid}>
              {products.map((product, i) => (
                <li key={product.slug}>
                  <ProductCard product={product} priority={i < 4} />
                </li>
              ))}
              {products.length < MIN_FULL_ROW && (
                <li>
                  <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className={styles.soon}>
                    <span className={styles.soonTitle}>Nouveautés bientôt&nbsp;✿</span>
                    <span>Suivez l&apos;atelier sur Instagram pour les voir en premier</span>
                  </a>
                </li>
              )}
            </ul>

            <div className={styles.more}>
              <Link href="/boutique" className={styles.btn}>
                Voir toutes les pièces disponibles <span aria-hidden="true">→</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
