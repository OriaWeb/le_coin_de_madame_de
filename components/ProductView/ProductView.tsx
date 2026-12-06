"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import InterestButton from "@/components/InterestButton/InterestButton";
import type { ProductView as Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import Personalizer from "./Personalizer";
import styles from "./ProductView.module.css";

type Props = {
  product: Product;
  /** Description (texte riche rendu côté serveur) */
  children?: ReactNode;
};

/** « 3 en stock », « Dernière pièce ! » */
function stockLabel(stock: number) {
  if (stock === 1) return "Dernière pièce !";
  return `${stock} en stock`;
}

/** Fiche produit : galerie, choix du tissu, stock, personnalisation */
export default function ProductView({ product, children }: Props) {
  const { fabrics } = product;
  const firstAvailable = fabrics.findIndex((f) => f.available);
  const [fabricIndex, setFabricIndex] = useState(firstAvailable === -1 ? 0 : firstAvailable);
  const [photoIndex, setPhotoIndex] = useState(0);

  const fabric = fabrics[fabricIndex];
  const photo = fabric?.photos[photoIndex] ?? fabric?.photos[0];
  const inStock = Boolean(fabric?.available);

  const chooseFabric = (i: number) => {
    setFabricIndex(i);
    setPhotoIndex(0);
  };

  return (
    <div className={styles.layout}>
      {/* ---------- En-tête : nom et prix (au-dessus de la photo sur mobile) ---------- */}
      <div className={styles.head}>
        {(product.category || product.themes.length > 0) && (
          <p className={styles.category}>
            {product.category}
            {product.themes.map((t) => (
              <span key={t} className={styles.theme}>
                {t}
              </span>
            ))}
          </p>
        )}
        <h1 className={styles.title}>{product.name}</h1>

        <p className={styles.price}>
          <span className={styles.priceHole} aria-hidden="true" />
          {formatPrice(fabric?.price ?? product.price)}
        </p>
      </div>

      {/* ---------- Galerie ---------- */}
      <div className={styles.gallery}>
        <div className={styles.mainPhoto}>
          {photo && (
            <Image
              key={photo.large.src}
              src={photo.large.src}
              alt={photo.large.alt}
              fill
              sizes="(max-width: 860px) 100vw, 560px"
              priority
            />
          )}
          {fabric && !inStock && <span className={styles.soldBadge}>Épuisé · peut revenir</span>}
        </div>
        {fabric && fabric.photos.length > 1 && (
          <div className={styles.thumbs}>
            {fabric.photos.map((p, i) => (
              <button
                key={p.thumb.src}
                type="button"
                className={`${styles.thumb} ${i === photoIndex ? styles.thumbActive : ""}`}
                onClick={() => setPhotoIndex(i)}
                aria-label={`Photo ${i + 1}`}
                aria-pressed={i === photoIndex}
              >
                <Image src={p.thumb.src} alt="" fill sizes="80px" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ---------- Infos ---------- */}
      <div className={styles.info}>
        {fabrics.length > 0 && (
          <fieldset className={styles.fabrics}>
            <legend>
              Tissu&nbsp;: <strong>{fabric?.name}</strong>
            </legend>
            <div className={styles.swatches}>
              {fabrics.map((f, i) => (
                <button
                  key={f.id}
                  type="button"
                  className={`${styles.swatch} ${i === fabricIndex ? styles.swatchActive : ""} ${f.available ? "" : styles.swatchOff}`}
                  onClick={() => chooseFabric(i)}
                  aria-pressed={i === fabricIndex}
                  title={f.available ? f.name : `${f.name} (épuisé, peut revenir)`}
                >
                  <span className={styles.swatchImg} style={{ backgroundImage: `url(${f.photos[0].thumb.src})` }} />
                  <span className={styles.swatchName}>
                    {f.name}
                    {!f.available && <em> · épuisé</em>}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {/* Stock du tissu choisi */}
        {inStock ? (
          <p className={`${styles.stock} ${fabric.stock <= 3 ? styles.stockLow : ""}`}>
            <span className={styles.stockDot} aria-hidden="true" />
            {stockLabel(fabric.stock)}
            <span className={styles.limited}>· quantités limitées</span>
          </p>
        ) : (
          <div className={styles.soldOut}>
            <p className={styles.soldOutTitle}>Épuisé pour le moment</p>
            <p>
              Ce modèle peut revenir&nbsp;! Dites-moi qu&apos;il vous intéresse et laissez votre e-mail pour être
              prévenu·e de son retour.
            </p>
            <InterestButton productId={product.id} fabric={fabric?.name} emphasis />
          </div>
        )}

        {inStock && product.personalization && <Personalizer options={product.personalization} />}

        {inStock && (
          <>
            {/* PROVISOIRE — le panier (Stripe) arrive à l'étape suivante */}
            <button type="button" className={styles.cta} disabled>
              Ajouter au panier
            </button>
            <p className={styles.ctaNote}>Commande en ligne bientôt disponible.</p>
            <div className={styles.interest}>
              <InterestButton productId={product.id} fabric={fabric?.name} />
            </div>
          </>
        )}

        <ul className={styles.promises}>
          <li>Cousu main</li>
          <li>Livraison soignée</li>
        </ul>

        {children}

        {(product.dimensions || product.care) && (
          <dl className={styles.details}>
            {product.dimensions && (
              <div>
                <dt>Dimensions</dt>
                <dd>{product.dimensions}</dd>
              </div>
            )}
            {product.care && (
              <div>
                <dt>Entretien</dt>
                <dd>{product.care}</dd>
              </div>
            )}
          </dl>
        )}
      </div>
    </div>
  );
}
