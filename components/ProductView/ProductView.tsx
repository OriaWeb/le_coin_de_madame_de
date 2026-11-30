"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import type { ProductView as Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import styles from "./ProductView.module.css";

type Props = {
  product: Product;
  /** Description (texte riche rendu côté serveur) */
  children?: ReactNode;
};

/** Fiche produit : galerie + choix du tissu */
export default function ProductView({ product, children }: Props) {
  // Tissus affichés : ceux qui ont des photos ; on présélectionne le premier disponible
  const fabrics = product.fabrics.filter((f) => f.photos.length > 0);
  const firstAvailable = fabrics.findIndex((f) => f.available);
  const [fabricIndex, setFabricIndex] = useState(firstAvailable === -1 ? 0 : firstAvailable);
  const [photoIndex, setPhotoIndex] = useState(0);

  const fabric = fabrics[fabricIndex];
  const soldOut = firstAvailable === -1;
  const photo = fabric?.photos[photoIndex] ?? fabric?.photos[0];

  const chooseFabric = (i: number) => {
    setFabricIndex(i);
    setPhotoIndex(0);
  };

  return (
    <div className={styles.layout}>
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
          {fabric && !fabric.available && <span className={styles.soldBadge}>Victime de son succès</span>}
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
        {product.category && <p className={styles.category}>{product.category}</p>}
        <h1 className={styles.title}>{product.name}</h1>

        <p className={styles.price}>
          <span className={styles.priceHole} aria-hidden="true" />
          {formatPrice(fabric?.price ?? product.price)}
        </p>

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
                  title={f.available ? f.name : `${f.name} (épuisé)`}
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

        <p className={styles.limited}>
          <span aria-hidden="true">✂</span> Quantités limitées
        </p>

        {/* PROVISOIRE — le panier (Stripe) arrive à l'étape suivante */}
        <button type="button" className={styles.cta} disabled>
          {soldOut || !fabric?.available ? "Ce tissu est épuisé" : "Ajouter au panier"}
        </button>
        <p className={styles.ctaNote}>Commande en ligne bientôt disponible.</p>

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
