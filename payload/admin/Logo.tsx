/* Logo affiché sur la page de connexion de l'atelier */
export function Logo() {
  return (
    <div className="mdd-logo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" alt="" width={96} height={96} />
      <span className="mdd-logo__text">
        <small>le coin de</small>
        Madame de
      </span>
      <span className="mdd-logo__sub">Mon atelier ✿</span>
    </div>
  );
}
