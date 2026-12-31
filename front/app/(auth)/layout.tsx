import { MapPin } from "lucide-react";
import Image from "next/image";
import styles from "./auth.module.css";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="auth grid min-h-svh max-w-none grid-cols-1 grid-rows-[auto_1fr] bg-surface p-0 text-ink min-[801px]:grid-cols-2 min-[801px]:grid-rows-1 min-[801px]:p-5">
      <div className="grid grid-cols-1 grid-rows-[auto_1fr] px-[max(24px,calc((100%_-_400px)/2))] py-6 min-[801px]:p-[clamp(16px,3vw,52px)]">
        <div className="flex items-center gap-2.5 text-[23px] font-bold tracking-[-.05em] max-[801px]:text-xl max-[801px]:[&_img]:size-7.5">
          <Image src="/icon.svg" width={36} height={36} alt="" unoptimized />
          VenueOS
        </div>
        <div className="w-full max-w-100 place-self-center pt-8 pb-3.5 min-[801px]:pt-12 min-[801px]:pb-19 [&_h1]:text-[clamp(30px,3vw,40px)] [&_h1]:leading-[1.15] [&_h1]:font-[670] [&_h1]:tracking-[-.05em] [&_a]:font-semibold hover:[&_a]:underline">
          {children}
        </div>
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
