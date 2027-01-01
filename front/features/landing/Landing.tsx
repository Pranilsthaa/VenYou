import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Plus,
  Ticket,
} from "lucide-react";
import Hero from "./Hero";

const reserved = new Set([4, 5, 9, 16, 17, 21, 22, 24, 28, 29, 34, 39, 43]);

const questions = [
  [
    "Do I need an account to book?",
    "Yes. Sign in to browse events, reserve seats and keep your tickets in one place.",
  ],
  [
    "How long will you hold my seats?",
    "You have 10 minutes to complete checkout. Open My tickets to resume an active reservation. Unpaid seats go back on sale when the hold expires.",
  ],
  [
    "What do I show at the door?",
    "Open My tickets and show the QR code for each seat. You can also print your pass or give the door team the ticket code.",
  ],
  [
    "Can I host events with my buyer account?",
    "Yes. Choose Become an organizer in Discover and set up your organization. Your existing tickets stay on the same account.",
  ],
];

const inlineLink = "inline-flex items-center justify-center gap-2";
const navLink = `${inlineLink} text-inherit hover:text-[#ffc79e]`;
const heroAction = `${inlineLink} h-13.5 rounded-full px-6.25 text-[16px] font-[590] tracking-[-.02em] max-[761px]:h-12 max-[761px]:px-4.25 max-[761px]:text-[14px] max-[375px]:px-3.5 max-[375px]:[&_svg]:hidden`;
const section =
  "grid scroll-mt-5 gap-[10%] border-t border-[#ffffff26] py-[clamp(60px,8vw,122px)] first:border-0 max-[961px]:gap-[6%] max-[761px]:gap-9";
const feature = `${section} items-center desk:grid-cols-2`;
const title =
  "text-[clamp(36px,4.25vw,64px)] leading-[1.06] tracking-[-.065em]";
const copy =
  "mt-5.5 max-w-[48ch] text-[clamp(16px,1.25vw,19px)] leading-[1.65] text-[#c4bfd6]";
const featureLink = `${inlineLink} mt-7 border-b border-current pb-1.25 text-[17px] text-peach hover:text-[#ffc79e]`;

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 text-[22px] font-bold tracking-[-.05em] text-white ${compact ? "max-[551px]:text-[19px] max-[551px]:[&_img]:size-7" : ""}`}
      translate="no"
    >
      <Image src="/icon.svg" width={35} height={35} unoptimized alt="" />
      VenueOS
    </span>
  );
}

function Navigation() {
  return (
    <nav
      aria-label="Main"
      className="relative mx-auto flex h-19 w-[91%] items-center justify-between text-caption desk:h-23.5 desk:w-[min(89%,1420px)] desk:text-[15px]"
    >
      <a href="#top" aria-label="VenueOS home" className={navLink}>
        <Brand compact />
      </a>
      <div className="hidden items-center gap-9 min-[901px]:flex">
        <a href="#how" className={navLink}>
          How it works
        </a>
        <a href="#organizers" className={navLink}>
          For organizers
        </a>
        <a href="#faq" className={navLink}>
          FAQ
        </a>
      </div>
      <div className="flex items-center gap-4 desk:gap-7">
        <Link href="/login" className={navLink}>
          Sign in
        </Link>
        <Link
          href="/register"
          className={`${navLink} rounded-full border border-[#ffffff65] px-4.5 py-2.5 hover:bg-[#ffffff12] max-desk:gap-1 max-desk:px-3 max-desk:py-2.25`}
        >
          Get started{" "}
          <ArrowUpRight className="max-[375px]:hidden" size={16} aria-hidden />
        </Link>
      </div>
    </nav>
  );
}

function Introduction() {
  return (
    <div className="absolute top-[18%] w-full px-4 text-center max-[761px]:top-[15%] max-[551px]:top-[13%]">
      <h1
        id="welcome-title"
        className="text-[clamp(78px,min(8.6vw,13.8svh),166px)] leading-[1.03] font-[650] tracking-[-.07em] [word-spacing:.035em] max-[761px]:text-[clamp(62px,12.6vw,87px)] max-[551px]:text-[clamp(66px,min(18vw,9.8svh),94px)] max-[551px]:leading-[.94]"
      >
        Find your{" "}
        <em className="font-editorial font-normal tracking-[-.065em] text-peach max-[551px]:block">
          crowd.
        </em>
      </h1>
      <p className="mx-auto mt-[min(2.5svh,28px)] text-[clamp(17px,1.5vw,22px)] leading-[1.45] tracking-[-.022em] text-[#fff9f5] max-[761px]:mt-4.25 max-[761px]:max-w-[32ch] max-[761px]:text-[17px] max-[551px]:max-w-[29ch]">
        Discover live events and book tickets across Nepal.
      </p>
      <div className="mt-6 flex items-center justify-center gap-2.5 desk:mt-[min(3.7svh,42px)] desk:gap-3.5">
        <Link
          href="/discover"
          className={`${heroAction} gap-2.5 bg-cream text-[#19122f] hover:bg-[#ffdbb9]`}
        >
          <Ticket aria-hidden size={19} />
          Explore events
        </Link>
        <Link
          href="/onboarding/organizer"
          className={`${heroAction} border border-[#ffffff88] bg-[#26194c80] text-cream hover:bg-[#26194c]/60`}
        >
          Host an event <ArrowRight size={17} aria-hidden />
        </Link>
      </div>
    </div>
  );
}

function TicketIllustration() {
  const stub =
    "flex flex-col justify-between gap-4.5 p-[7%] font-medium max-[961px]:p-[5%] max-desk:gap-3.5 max-desk:text-[12px]";
  const caption =
    "text-[clamp(26px,3.5vw,46px)] leading-[1.1] tracking-[-.065em]";
  const notch = "absolute -left-3.5 size-6.5 rounded-full bg-night";
  return (
    <div
      aria-hidden
      className="relative flex rotate-5 rounded-2xl bg-[#ffe2c0] text-[#241942] shadow-[-10px_12px_0_#8263e6] max-desk:my-3 max-desk:w-[min(94%,430px)] max-desk:justify-self-center"
    >
      <div className={`${stub} flex-1`}>
        <span className="font-bold">VenueOS</span>
        <strong className={caption}>Afterglow</strong>
        Echo Grounds · Kathmandu
      </div>
      <div
        className={`${stub} relative border-l-2 border-dashed border-[#32225055] text-center`}
      >
        <i className={`${notch} -top-3.25`} />
        <span className="font-bold">Seat</span>
        <strong className={caption}>A7</strong>
        <i className="h-6.25 min-w-15 bg-[repeating-linear-gradient(to_right,currentColor_0_2px,transparent_2px_5px,currentColor_5px_9px,transparent_9px_11px,currentColor_11px_12px,transparent_12px_14px)] max-[375px]:min-w-9.5" />
        <i className={`${notch} -bottom-3.25`} />
      </div>
    </div>
  );
}

function SeatingIllustration() {
  return (
    <div
      aria-hidden
      className="grid grid-cols-13 gap-[clamp(4px,.7vw,10px)] [transform:perspective(550px)_rotateX(21deg)_rotateZ(-7deg)] max-desk:mb-6.5 desk:col-start-1 desk:row-start-1"
    >
      <span className="col-span-full mx-auto mb-5 w-[77%] border-t-2 border-[#b6a1ff] pt-3 text-center text-[12px] tracking-[.32em] uppercase">
        Stage
      </span>
      {Array.from({ length: 48 }, (_, i) => (
        <i
          key={i}
          className={`aspect-square rounded-[26%] nth-[12n+8]:col-start-8 ${reserved.has(i) ? "bg-[#ffcea2] shadow-[0_4px_0_#d48277]" : "bg-[#7965c9] shadow-[0_4px_0_#493787]"}`}
        />
      ))}
    </div>
  );
}

export default function Landing() {
  return (
    <main
      id="top"
      className="max-w-none bg-night p-0 text-cream [&_:focus-visible]:outline-offset-5 [&_:focus-visible]:outline-[#ffc594]"
    >
      <Hero>
        <Navigation />
        <Introduction />
        <a
          href="#how"
          className="absolute bottom-[3%] left-1/2 -translate-x-1/2 p-2.5 text-cream max-[551px]:bottom-[1%]"
          aria-label="See how it works"
        >
          <ChevronDown size={22} aria-hidden />
        </a>
      </Hero>
      <div className="mx-auto w-[86%] desk:w-[min(88%,1120px)]">
        <section id="how" className={feature}>
          <div>
            <h2 className={title}>From seat to show.</h2>
            <p className={copy}>
              Pick a spot on the venue map or choose general admission. We’ll
              hold your seats for 10 minutes while you check out.
            </p>
            <p className={copy}>
              Each ticket has its own QR code. Show it on your phone or bring a
              printed pass.
            </p>
            <Link href="/tickets" className={featureLink}>
              Open my tickets <ArrowUpRight size={18} aria-hidden />
            </Link>
          </div>
          <TicketIllustration />
        </section>
        <section id="organizers" className={feature}>
          <div>
            <h2 className={title}>Put on a show.</h2>
            <p className={copy}>
              Build your seating plan, set prices in NPR and publish your event.
              Track ticket sales and check in guests with a QR photo or ticket
              code.
            </p>
            <Link href="/onboarding/organizer" className={featureLink}>
              Become an organizer <ArrowUpRight size={18} aria-hidden />
            </Link>
          </div>
          <SeatingIllustration />
        </section>
        <section
          id="faq"
          className={`${section} items-start desk:grid-cols-[.85fr_1.15fr]`}
        >
          <h2 className={title}>Common questions</h2>
          <div>
            {questions.map(([question, answer]) => (
              <details
                key={question}
                className="group border-b border-[#ffffff2b] py-5.5"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3.75 text-[17px] font-[550] hover:text-peach [&::-webkit-details-marker]:hidden">
                  {question}
                  <Plus
                    className="group-open:rotate-45"
                    aria-hidden
                    size={20}
                  />
                </summary>
                <p className={copy}>{answer}</p>
              </details>
            ))}
          </div>
        </section>
        <footer className="flex flex-wrap items-center justify-between gap-5 border-t border-white/15 py-9">
          <Brand />
          <div className="flex flex-wrap gap-6 text-sm [&_a]:text-inherit [&_a:hover]:text-[#ffc79e]">
            <Link href="/discover">Discover</Link>
            <Link href="/tickets">My tickets</Link>
            <a href="#top">Back to top ↑</a>
          </div>
        </footer>
      </div>
    </main>
  );
}
