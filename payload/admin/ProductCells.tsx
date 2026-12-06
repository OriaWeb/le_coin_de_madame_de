import type { DefaultServerCellComponentProps } from "payload";

type Fabric = { stock?: number | null; photos?: (number | { id: number })[] | null };
type Row = { fabrics?: Fabric[] | null };

const fabricsOf = (rowData: unknown) => ((rowData as Row)?.fabrics ?? []).filter(Boolean);

/* Liste « Mes créations » : vignette de la première photo du premier tissu */
export async function CoverCell({ rowData, payload }: DefaultServerCellComponentProps) {
  const first = fabricsOf(rowData)[0]?.photos?.[0];
  const id = typeof first === "object" ? first?.id : first;
  if (!id) return <span className="mdd-cover mdd-cover--empty" aria-hidden="true" />;

  const media = await payload
    .findByID({ collection: "media", id, depth: 0, overrideAccess: true })
    .catch(() => null);
  const src = media?.sizes?.thumbnail?.url || media?.url;
  if (!src) return <span className="mdd-cover mdd-cover--empty" aria-hidden="true" />;

  // eslint-disable-next-line @next/next/no-img-element
  return <img className="mdd-cover" src={src} alt="" width={48} height={48} loading="lazy" />;
}

/* Liste « Mes créations » : stock total, ou « épuisé » */
export function StockCell({ rowData }: DefaultServerCellComponentProps) {
  const fabrics = fabricsOf(rowData);
  const total = fabrics.reduce((sum, f) => sum + (typeof f.stock === "number" ? f.stock : 0), 0);
  const count = fabrics.length;
  return (
    <span className={total > 0 ? "mdd-pill mdd-pill--ok" : "mdd-pill mdd-pill--off"}>
      {total > 0 ? `${total} en stock` : "épuisé"}
      {count > 1 && ` · ${count} tissus`}
    </span>
  );
}
