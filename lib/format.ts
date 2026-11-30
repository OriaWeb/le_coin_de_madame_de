/** 28 → « 28 € », 7.5 → « 7,50 € » */
export const formatPrice = (price: number) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: price % 1 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(price);
