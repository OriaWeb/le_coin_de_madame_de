import Image from "next/image";
import Link from "next/link";
import styles from "./Hero.module.css";

/*
 * PROVISOIRE — photos libres de droits (licence Unsplash), à remplacer par celles de la créatrice.
 * Pages d'origine : unsplash.com/photos/r4oGH_91jrU · 5ZQn_gWKvLE · NKbQgFfnqXw · (coquillages, recherche « craft market stall »)
 */
const PHOTOS = [
  {
    src: "https://images.unsplash.com/photo-1622378158084-f2221260e688",
    alt: "Tambour à broder avec une couronne de fleurs brodées",
    caption: "lorem ipsum",
  },
  {
    src: "https://images.unsplash.com/photo-1568288796918-03e7d93306bd",
    alt: "Mains qui cousent un tissu blanc à l'aiguille",
    caption: "dolor sit amet",
  },
  {
    src: "https://images.unsplash.com/photo-1771409046893-d5c43a196743",
    alt: "Fleurs roses et bleues brodées sur du lin",
    caption: "consectetur",
  },
  {
    src: "https://images.unsplash.com/photo-1792457637681-b41c80fd0a77",
    alt: "Coquillages suspendus à un stand de marché",
    caption: "adipiscing elit",
  },
];

// PROVISOIRE — viendra de l'admin (prochain événement)
const NEXT_MARKET = {
  day: "Samedi 12 décembre",
  name: "Lorem ipsum dolor",
  href: "/marches",
};

export default function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.inner}>
        <div className={styles.text}>
          {/* PROVISOIRE — textes en lorem ipsum, à remplacer par ceux de la créatrice */}
          <p className={styles.hello}>
            Lorem ipsum dolor sit <span aria-hidden="true">✿</span>
          </p>
          <h1 id="hero-title" className={styles.title}>
            Lorem ipsum dolor sit amet, <em>consectetur adipiscing</em>
          </h1>
          <p className={styles.lead}>
            Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
            Ut enim ad minim veniam, quis nostrud.
          </p>
          <div className={styles.ctas}>
            <Link href="/boutique" className={styles.btn}>
              Voir mes créations
            </Link>
            <Link href="/contact" className={styles.softLink}>
              Une idée en tête&nbsp;? Parlons-en <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <div className={styles.table}>
          {/* Le fil qui se coud entre les photos */}
          <svg className={styles.thread} viewBox="0 0 600 560" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <mask id="thread-reveal">
                <path
                  className={styles.threadReveal}
                  d="M-20 120 C 90 60, 160 210, 250 160 S 420 40, 470 150 S 380 330, 300 300 S 120 360, 170 450 S 420 560, 620 470"
                  pathLength={1}
                />
              </mask>
            </defs>
            <path
              className={styles.threadLine}
              mask="url(#thread-reveal)"
              d="M-20 120 C 90 60, 160 210, 250 160 S 420 40, 470 150 S 380 330, 300 300 S 120 360, 170 450 S 420 560, 620 470"
            />
          </svg>

          {PHOTOS.map((photo, i) => (
            <figure key={photo.src} className={`${styles.polaroid} ${styles[`p${i + 1}`]}`}>
              <span className={styles.tape} aria-hidden="true" />
              <div className={styles.photo}>
                <Image
                  src={`${photo.src}?auto=format&fit=crop&w=600&h=600&q=70`}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 760px) 40vw, 240px"
                  priority={i < 2}
                />
              </div>
              <figcaption>{photo.caption}</figcaption>
            </figure>
          ))}

          {/* Petits gribouillis */}
          <svg className={`${styles.doodle} ${styles.star}`} viewBox="0 0 40 40" aria-hidden="true">
            <path d="M20 4 l4 11 12 1-9 7 3 12-10-7-10 7 3-12-9-7 12-1z" />
          </svg>
          <div className={`${styles.doodle} ${styles.byMe}`} aria-hidden="true">
            <span>lorem ipsum</span>
            <svg viewBox="0 0 70 50">
              <path d="M4 6 C 20 4, 44 10, 52 34" />
              <path d="M42 30 l10 6 3-11" />
            </svg>
          </div>
          <svg className={`${styles.doodle} ${styles.heart}`} viewBox="0 0 56 50" aria-hidden="true">
            {/* cœur au point de croix */}
            {[
              [1, 0], [2, 0], [4, 0], [5, 0],
              [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1],
              [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2],
              [1, 3], [2, 3], [3, 3], [4, 3], [5, 3],
              [2, 4], [3, 4], [4, 4],
              [3, 5],
            ].map(([x, y]) => (
              <path key={`${x}-${y}`} d={`M${x * 8 + 2} ${y * 8 + 2} l5 5 M${x * 8 + 7} ${y * 8 + 2} l-5 5`} />
            ))}
          </svg>

          {/* Étiquette kraft du prochain marché */}
          <Link href={NEXT_MARKET.href} className={styles.tag}>
            <svg className={styles.string} viewBox="0 0 60 70" aria-hidden="true">
              <path d="M58 2 C 40 20, 50 40, 22 62" />
            </svg>
            <span className={styles.tagHole} aria-hidden="true" />
            <span className={styles.tagSmall}>On se voit&nbsp;?</span>
            <span className={styles.tagDay}>{NEXT_MARKET.day}</span>
            <span className={styles.tagName}>{NEXT_MARKET.name}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
