import { Header } from "@/components/shared/Header";
import styles from "../page.module.css";

export default function CaseworkerPage() {
  return (
    <>
      <Header role="caseworker" />
      <main className={styles.main}>
        <p className={styles.placeholder}>Caseworker view. The map, Act now queue and panel arrive in steps 3 and 4.</p>
      </main>
    </>
  );
}
