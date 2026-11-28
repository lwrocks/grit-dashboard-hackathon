import { Header } from "@/components/shared/Header";
import styles from "../page.module.css";

export default function AnalystPage() {
  return (
    <>
      <Header role="analyst" />
      <main className={styles.main}>
        <p className={styles.placeholder}>Analyst view, aggregates only. Charts and tables arrive in step 5.</p>
      </main>
    </>
  );
}
