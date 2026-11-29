import Hero from "@/components/Hero/Hero";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main>
      <Hero />
      <section className={styles.placeholder}>
        <p>La suite du site arrive ici…</p>
      </section>
    </main>
  );
}
