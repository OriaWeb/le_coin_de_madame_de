import Image from "next/image";
import Link from "next/link";
import { formatPrice, type Product } from "@/lib/products";
import styles from "./ProductCard.module.css";

type Props = {
  product: Product;
  /** Charge la photo en priorité (produits visibles sans défiler) */
  priority?: boolean;
};

export default function ProductCard({ product, priority = false }: Props) {
  const [main, hover] = product.images;
  const sizes = "(max-width: 760px) 46vw, (max-width: 1080px) 30vw, 280px";
  const crop = "?auto=format&fit=crop&w=700&h=700&q=70";

  return (
    <Link href={`/boutique/${product.slug}`} className={styles.card}>
      <div className={styles.photo}>
        <Image src={main.src + crop} alt={main.alt} fill sizes={sizes} priority={priority} className={styles.main} />
        {hover && <Image src={hover.src + crop} alt="" fill sizes={sizes} className={styles.hover} />}      </div>

      <div className={styles.body}>
        <div className={styles.names}>
          <h3 className={styles.name}>{product.name}</h3>
          <p className={styles.fabric}>{product.fabric}</p>
        </div>
        <span className={styles.price}>
          <span className={styles.priceHole} aria-hidden="true" />
          {formatPrice(product.price)}
        </span>
      </div>
    </Link>
  );
}
