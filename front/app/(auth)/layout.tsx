import { MapPin } from "lucide-react";
import Image from "next/image";
import styles from "./auth.module.css";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className={styles.page}>
      <div className={styles.left}>
        <div className={styles.brand}>
          <Image src="/icon.svg" width={36} height={36} alt="" unoptimized />
          VenueOS
        </div>
        <div className={styles.panel}>{children}</div>
      </div>
      <div className={styles.poster} aria-hidden="true">
        <div className={styles.stub}>
          <span>
            <MapPin size={18} />
            Annapurna, Nepal
          </span>
          <div className={styles.barcode} />
        </div>
      </div>
    </main>
  );
}
