import Image from "next/image";
import Link from "next/link";
import type { ProductView } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import styles from "./ProductCard.module.css";

type Props = {
  product: ProductView;
  /** Charge la photo en priorité (produits visibles sans défiler) */
  priority?: boolean;
};

const MAX_SWATCHES = 4;

export default function ProductCard({ product, priority = false }: Props) {
  const fabrics = product.availableFabrics;
  const [first] = fabrics;
  const main = first.photos[0].card;
  // Au survol : 2e photo du même tissu, sinon 1re photo du tissu suivant
  const hover = first.photos[1]?.card ?? fabrics[1]?.photos[0]?.card;
  const sizes = "(max-width: 760px) 46vw, (max-width: 1080px) 30vw, 280px";

  return (
    <Link href={`/boutique/${product.slug}`} className={styles.card}>
      <div className={styles.photo}>
        <Image src={main.src} alt={main.alt} fill sizes={sizes} priority={priority} className={styles.main} />
        {hover && <Image src={hover.src} alt="" fill sizes={sizes} className={styles.hover} />}
      </div>

      <div className={styles.body}>
        <div className={styles.names}>
          <h3 className={styles.name}>{product.name}</h3>
          {fabrics.length === 1 ? (
            <p className={styles.fabric}>{first.name}</p>
          ) : (
            <p className={styles.fabric}>
              <span className={styles.swatches} aria-hidden="true">
                {fabrics.slice(0, MAX_SWATCHES).map((f) => (
                  <span key={f.id} className={styles.swatch} style={{ backgroundImage: `url(${f.photos[0].thumb.src})` }} />
                ))}
              </span>
              {fabrics.length} tissus au choix
            </p>
          )}
        </div>
        <span className={styles.price}>
          <span className={styles.priceHole} aria-hidden="true" />
          {product.hasPriceRange && <small>dès </small>}
          {formatPrice(product.price)}
        </span>
      </div>
    </Link>
  );
}
