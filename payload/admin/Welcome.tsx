import type { ServerProps } from "payload";

/*
 * Accueil de l'atelier : 3 grosses cartes pour les actions courantes.
 * Pour la créatrice, les blocs techniques par défaut sont masqués (voir custom.css).
 */
export async function Welcome({ user, payload }: ServerProps) {
  const name = (user as { name?: string } | null)?.name;
  const isCreatrice = (user as { role?: string } | null)?.role !== "superadmin";
  const admin = payload.config.routes.admin;

  const [{ totalDocs: published }, { totalDocs: drafts }, { docs: nextMarkets }, { totalDocs: newInterests }] = await Promise.all([
    payload.count({ collection: "products", where: { _status: { equals: "published" } } }),
    payload.count({ collection: "products", where: { _status: { equals: "draft" } } }),
    payload.find({
      collection: "markets",
      where: { date: { greater_than_equal: new Date(new Date().setHours(0, 0, 0, 0)).toISOString() } },
      sort: "date",
      limit: 1,
      depth: 0,
    }),
    payload.count({ collection: "interests", where: { status: { equals: "new" } } }),
  ]);
  const next = nextMarkets[0];
  const nextLabel = next
    ? `${new Date(next.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })} · ${next.name}`
    : "aucun de prévu";

  const cards = [
    {
      href: `${admin}/collections/products/create`,
      emoji: "✚",
      title: "Ajouter une création",
      text: "Photos, prix, tissus… et on publie.",
      primary: true,
    },
    {
      href: `${admin}/collections/products`,
      emoji: "✿",
      title: "Mes créations",
      text: `${published} en ligne${drafts ? ` · ${drafts} en brouillon` : ""}`,
    },
    {
      href: `${admin}/collections/markets`,
      emoji: "⛱",
      title: "Événements",
      text: `Prochain : ${nextLabel}`,
    },
    {
      href: `${admin}/collections/interests`,
      emoji: "♡",
      title: "Clients intéressés",
      text: newInterests ? `${newInterests} nouvelle${newInterests > 1 ? "s" : ""} demande${newInterests > 1 ? "s" : ""}` : "Rien de nouveau",
    },
  ];

  return (
    <div className={`mdd-welcome${isCreatrice ? " mdd-welcome--creatrice" : ""}`}>
      <h1 className="mdd-welcome__title">Bonjour{name ? ` ${name}` : ""}&nbsp;✿</h1>
      <p className="mdd-welcome__lead">Que voulez-vous faire aujourd&apos;hui&nbsp;?</p>

      <div className="mdd-cards">
        {cards.map((card) => (
          <a key={card.href} href={card.href} className={`mdd-card${card.primary ? " mdd-card--primary" : ""}`}>
            <span className="mdd-card__emoji" aria-hidden="true">{card.emoji}</span>
            <span className="mdd-card__title">{card.title}</span>
            <span className="mdd-card__text">{card.text}</span>
          </a>
        ))}
      </div>

      <a href="/" target="_blank" rel="noopener" className="mdd-welcome__site">
        Voir mon site ↗
      </a>
    </div>
  );
}
