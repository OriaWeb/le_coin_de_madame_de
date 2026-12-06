import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RichText } from "@payloadcms/richtext-lexical/react";
import ProductView from "@/components/ProductView/ProductView";
import { getPayloadClient, getProductBySlug } from "@/lib/catalog";
import { googleFontsHref } from "@/payload/fonts";
import styles from "./page.module.css";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ apercu?: string }>;
};

/** Aperçu d'un brouillon : seulement si on arrive de l'atelier ET qu'on y est connecté */
async function isPreview(searchParams: Props["searchParams"]) {
  if ((await searchParams).apercu === undefined) return false;
  const payload = await getPayloadClient();
  const { user } = await payload.auth({ headers: await headers() });
  return Boolean(user);
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug, { draft: await isPreview(searchParams) });
  if (!product) return {};
  const image = (product.availableFabrics[0] ?? product.fabrics[0])?.photos[0]?.large;
  return {
    title: product.name,
    description: `${product.name}, cousu main par Le coin de Madame de. Pièce en quantité limitée.`,
    openGraph: image ? { images: [image.src] } : undefined,
  };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const preview = await isPreview(searchParams);
  const product = await getProductBySlug((await params).slug, { draft: preview });
  if (!product) notFound();
  // Écritures de personnalisation (Google Fonts), chargées seulement sur cette page
  const fontsHref = googleFontsHref(product.personalization?.fonts.map((f) => f.family) ?? []);

  return (
    <main className={styles.page}>
      {fontsHref && <link rel="stylesheet" href={fontsHref} precedence="default" />}
      {/* Repère pour la barre de l'atelier : « Modifier cette création » */}
      <span hidden data-edit-href={`/atelier/collections/products/${product.id}`} />

      {preview && (
        <p className={styles.previewBanner}>
          Aperçu — cette version n&apos;est peut-être pas encore publiée sur le site.
        </p>
      )}

      <nav className={styles.crumbs} aria-label="Fil d'Ariane">
        <Link href="/">Accueil</Link>
        <span aria-hidden="true">·</span>
        <Link href="/boutique">Boutique</Link>
        {product.category && (
          <>
            <span aria-hidden="true">·</span>
            <span>{product.category}</span>
          </>
        )}
      </nav>

      <ProductView product={product}>
        {product.description && (
          <div className={styles.description}>
            <RichText data={product.description} />
          </div>
        )}
      </ProductView>
    </main>
  );
}
