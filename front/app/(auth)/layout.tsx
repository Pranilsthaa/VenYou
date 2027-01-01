import { Brand } from "@/shared/Brand";
import Image from "next/image";
import Link from "next/link";
import type { Viewport } from "next";

export const viewport: Viewport = {
  themeColor: "#1b1530",
  colorScheme: "dark",
};

function ConcertScene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute inset-0 bg-radial-[ellipse_at_20%_36%] from-dusk via-dusk/35 via-43% to-transparent to-74% max-[901px]:bg-radial-[ellipse_at_40%_8%] max-[901px]:to-55%" />
      <div className="absolute inset-0 bg-radial-[ellipse_at_96%_110%] from-dusk/45 to-transparent to-50%" />
      <div className="absolute -top-[14vw] left-0 aspect-1000/740 w-[132%] min-[901px]:top-[43%] min-[901px]:w-[min(71vw,124svh)] min-[901px]:-translate-y-1/2 min-[901px]:[mask-image:linear-gradient(to_right,black_44%,transparent_81%)]">
        <div className="absolute inset-0 [mask-image:linear-gradient(black_57%,transparent_82%)] min-[901px]:[mask-image:linear-gradient(transparent,black_18%,black_75%,transparent)]">
          <Image
            src="/live-show.svg"
            alt=""
            width={1000}
            height={740}
            preload
            unoptimized
            className="size-full"
          />
          <div className="absolute top-[37%] -left-[35%] aspect-1600/375 w-[146%] bg-[url('/landing/audience.svg')] bg-cover bg-no-repeat" />
        </div>
      </div>
      <div className="absolute inset-0 bg-linear-to-b from-night/70 to-transparent to-20% max-[901px]:from-night/95 max-[901px]:to-[115px]" />
      <div className="absolute inset-0 bg-[url('/landing/grain.svg')] opacity-15 mix-blend-soft-light" />
    </div>
  );
}

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="auth relative isolate grid min-h-svh max-w-none grid-cols-1 bg-canvas p-0 text-ink min-[901px]:grid-cols-[54%_46%]">
      <ConcertScene />
      <Link
        href="/welcome"
        aria-label="VenYou home"
        className="absolute top-6 left-6 rounded-md min-[901px]:top-[5.5svh] min-[901px]:left-[5.5vw]"
      >
        <Brand inverse className="w-32 min-[901px]:w-40" />
      </Link>
      <div
        aria-hidden
        className="hidden self-end pb-[9svh] pl-[6vw] min-[901px]:block"
      >
        <p className="text-[clamp(44px,min(5.25vw,8svh),110px)] leading-[1.04] font-[650] tracking-[-.065em] text-cream">
          Every venue
          <br />
          starts with{" "}
          <em className="font-editorial text-[1.08em] font-normal text-peach">
            You.
          </em>
        </p>
      </div>
      <div className="mx-auto w-full max-w-[480px] self-center px-6 pt-[max(172px,52vw)] pb-9 max-[360px]:px-5 min-[901px]:mr-auto min-[901px]:ml-[9%] min-[901px]:w-[76%] min-[901px]:max-w-[420px] min-[901px]:px-0 min-[901px]:py-18">
        {children}
      </div>
    </main>
  );
}
