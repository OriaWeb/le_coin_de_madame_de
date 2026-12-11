import type { ServerProps } from "payload";

type Todo = { href: string; icon: string; text: string; tone?: "urgent" | "calm" };

const DAY = 24 * 60 * 60 * 1000;
const plural = (n: number, one: string, many: string) => (n > 1 ? many : one);

/*
 * Accueil de l'atelier : ce qui demande l'attention de la créatrice aujourd'hui
 * (clients qui attendent, brouillons, pièces épuisées, prochain événement),
 * puis l'action principale et quelques raccourcis.
 * Pour la créatrice, les blocs techniques par défaut sont masqués (voir custom.css).
 */
export async function Welcome({ user, payload }: ServerProps) {
  const name = (user as { name?: string } | null)?.name;
  const isCreatrice = (user as { role?: string } | null)?.role !== "superadmin";
  const admin = payload.config.routes.admin;
  const today = new Date(new Date().setHours(0, 0, 0, 0));

  const [{ docs: products }, { docs: interests }, { docs: nextMarkets }] = await Promise.all([
    payload.find({ collection: "products", draft: true, depth: 0, limit: 200, pagination: false, sort: "name" }),
    payload.find({ collection: "interests", where: { status: { equals: "new" } }, depth: 0, limit: 500, pagination: false }),
    payload.find({
      collection: "markets",
      where: { date: { greater_than_equal: today.toISOString() } },
      sort: "date",
      limit: 1,
      depth: 0,
    }),
  ]);

  const todos: Todo[] = [];

  // 1. Des personnes attendent une création
  const waiting = new Map<number, number>();
  for (const i of interests) {
    const id = typeof i.product === "object" ? i.product?.id : i.product;
    if (id) waiting.set(id, (waiting.get(id) ?? 0) + 1);
  }
  for (const p of products) {
    const n = waiting.get(p.id);
    if (!n) continue;
    todos.push({
      href: `${admin}/collections/interests?where[product][equals]=${p.id}`,
      icon: "♡",
      text: `${n} ${plural(n, "personne attend", "personnes attendent")} : ${p.name}`,
      tone: "urgent",
    });
  }

  // 2. Brouillons pas encore en ligne
  for (const p of products.filter((p) => p._status !== "published")) {
    todos.push({ href: `${admin}/collections/products/${p.id}`, icon: "✎", text: `Pas encore en ligne : ${p.name}` });
  }

  // 3. Créations en ligne épuisées dans tous leurs tissus (et que personne n'attend déjà)
  for (const p of products) {
    if (p._status !== "published" || waiting.has(p.id)) continue;
    const fabrics = p.fabrics ?? [];
    if (fabrics.length && fabrics.every((f) => !f.stock)) {
      todos.push({ href: `${admin}/collections/products/${p.id}`, icon: "✂", text: `Épuisée partout : ${p.name}` });
    }
  }

  // 4. Prochain événement
  const next = nextMarkets[0];
  if (next) {
    const date = new Date(next.date);
    const days = Math.round((new Date(date).setHours(0, 0, 0, 0) - today.getTime()) / DAY);
    const when = days === 0 ? "aujourd'hui" : days === 1 ? "demain" : `dans ${days} jours`;
    const day = date.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
    todos.push({
      href: `${admin}/collections/markets/${next.id}`,
      icon: "⛱",
      text: `${next.name}, ${day} (${when})`,
      tone: "calm",
    });
  }

  const shortcuts = [
    { href: `${admin}/collections/products`, label: "Mes créations" },
    { href: `${admin}/collections/interests`, label: "Clients intéressés" },
    { href: `${admin}/collections/markets`, label: "Événements" },
    { href: `${admin}/globals/broderie`, label: "Broderie par défaut" },
  ];

  return (
    <div className={`mdd-welcome${isCreatrice ? " mdd-welcome--creatrice" : ""}`}>
      <div className="mdd-welcome__head">
        <div>
          <h1 className="mdd-welcome__title">Bonjour{name ? ` ${name}` : ""}&nbsp;✿</h1>
          <p className="mdd-welcome__lead">
            {todos.length ? "Voici ce qui vous attend." : "Rien d'urgent, tout est à jour."}
          </p>
        </div>
        <a href={`${admin}/collections/products/create`} className="mdd-welcome__add">
          <span aria-hidden="true">✚</span> Ajouter une création
        </a>
      </div>

      {todos.length > 0 && (
        <section className="mdd-todo" aria-labelledby="mdd-todo-title">
          <h2 id="mdd-todo-title" className="mdd-todo__title">
            À faire
          </h2>
          <ul className="mdd-todo__list">
            {todos.map((t) => (
              <li key={t.href + t.text}>
                <a href={t.href} className={`mdd-todo__item${t.tone ? ` mdd-todo__item--${t.tone}` : ""}`}>
                  <span className="mdd-todo__icon" aria-hidden="true">
                    {t.icon}
                  </span>
                  <span className="mdd-todo__text">{t.text}</span>
                  <span className="mdd-todo__go" aria-hidden="true">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav className="mdd-shortcuts" aria-label="Raccourcis">
        {shortcuts.map((s) => (
          <a key={s.href} href={s.href}>
            {s.label}
          </a>
        ))}
        <a href="/" target="_blank" rel="noopener">
          Voir mon site ↗
        </a>
      </nav>
    </div>
  );
}
