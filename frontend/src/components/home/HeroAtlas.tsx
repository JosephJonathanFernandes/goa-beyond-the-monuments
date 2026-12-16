"use client";

import Link from "next/link";
import { ArrowRight, Compass, MoveDown, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/Container";

function Skyscape() {
  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hero-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#04120d" />
          <stop offset="42%" stopColor="#0a241b" />
          <stop offset="70%" stopColor="#173a2a" />
          <stop offset="86%" stopColor="#5c512f" />
          <stop offset="100%" stopColor="#8d6c3b" />
        </linearGradient>
        <radialGradient id="hero-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f4d79a" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#d9b374" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#c39a54" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hero-haze" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e2c48a" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#e2c48a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hero-river" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3f5f45" />
          <stop offset="35%" stopColor="#254638" />
          <stop offset="100%" stopColor="#0a1d16" />
        </linearGradient>
        <linearGradient id="hero-hill-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#143227" />
          <stop offset="100%" stopColor="#0b2119" />
        </linearGradient>
        <linearGradient id="hero-hill-near" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#081a13" />
          <stop offset="100%" stopColor="#04100b" />
        </linearGradient>
        <linearGradient id="hero-water-shine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#d9b979" stopOpacity="0" />
          <stop offset="50%" stopColor="#e7c88b" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#d9b979" stopOpacity="0" />
        </linearGradient>
        <filter id="hero-soft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <filter id="hero-soft-sm" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      {/* Sky */}
      <rect width="1600" height="900" fill="url(#hero-sky)" />

      {/* Stars */}
      <g fill="#f3e6c2">
        {[
          [120, 90, 1.4, 0.7],
          [260, 150, 1, 0.5],
          [410, 70, 1.6, 0.8],
          [520, 190, 1.1, 0.45],
          [640, 110, 1.3, 0.65],
          [760, 60, 1, 0.4],
          [880, 150, 1.5, 0.75],
          [1010, 80, 1.1, 0.5],
          [1180, 120, 1.4, 0.6],
          [1310, 70, 1, 0.4],
          [1440, 160, 1.6, 0.7],
          [1520, 96, 1.2, 0.5],
          [330, 260, 0.9, 0.35],
          [700, 250, 1.1, 0.4],
          [1240, 230, 0.9, 0.35],
        ].map(([cx, cy, r, o], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} opacity={o} />
        ))}
      </g>

      {/* Sun glow + disc */}
      <circle cx="1110" cy="392" r="300" fill="url(#hero-sun)" className="animate-breathe" />
      <circle cx="1110" cy="392" r="84" fill="#e9cd93" opacity="0.9" />
      <circle cx="1110" cy="392" r="100" fill="none" stroke="#e9cd93" strokeOpacity="0.25" />

      {/* Thin clouds */}
      <g opacity="0.18" fill="#d9b979">
        <ellipse cx="360" cy="330" rx="200" ry="7" />
        <ellipse cx="760" cy="300" rx="150" ry="5" />
        <ellipse cx="1260" cy="330" rx="180" ry="6" />
      </g>

      {/* Far hills */}
      <path
        d="M0 560 L90 512 L170 540 L260 498 L340 534 L430 496 L520 536 L610 508 L720 546 L820 512 L930 548 L1030 516 L1140 550 L1250 518 L1360 548 L1470 520 L1600 552 V900 H0 Z"
        fill="url(#hero-hill-far)"
        opacity="0.8"
      />
      <path
        d="M0 610 C120 570 200 600 300 576 C400 552 470 596 560 584 C650 572 720 606 820 592 C920 578 1010 612 1110 596 C1210 580 1290 612 1390 598 C1470 586 1540 606 1600 596 V900 H0 Z"
        fill="url(#hero-hill-near)"
        opacity="0.9"
      />

      {/* River bend */}
      <path
        d="M610 596 C720 606 760 636 800 672 C850 716 960 724 1080 716 C1220 706 1320 728 1400 760 C1490 796 1550 820 1600 826 L1600 900 L420 900 C480 856 560 824 640 800 C700 782 720 756 700 730 C680 704 640 680 610 656 Z"
        fill="url(#hero-river)"
      />

      {/* Water reflections */}
      <g stroke="url(#hero-water-shine)" strokeWidth="2" strokeLinecap="round">
        <path d="M930 700 h120" opacity="0.7" />
        <path d="M1010 720 h70" opacity="0.5" />
        <path d="M890 744 h150" opacity="0.45" />
        <path d="M1100 762 h90" opacity="0.35" />
        <path d="M980 786 h180" opacity="0.3" />
        <path d="M1210 806 h110" opacity="0.25" />
      </g>

      {/* Land masses */}
      <path
        d="M0 640 C80 620 160 636 250 664 C330 688 390 700 470 704 C520 706 560 720 620 738 C560 780 470 806 380 824 C280 844 140 860 0 856 Z"
        fill="#04100b"
      />
      <path
        d="M1600 690 C1520 682 1460 700 1400 728 C1350 750 1300 760 1250 768 C1320 806 1440 832 1600 842 Z"
        fill="#04100b"
      />

      {/* Temple silhouette (left) */}
      <g fill="#03100a">
        <rect x="292" y="704" width="210" height="16" />
        <rect x="312" y="676" width="170" height="28" />
        <rect x="332" y="656" width="130" height="20" />
        <path d="M352 656 L372 620 H422 L442 656 Z" />
        <path d="M372 620 L392 584 H402 L422 620 Z" />
        <path d="M388 584 L397 560 L406 584 Z" />
        <rect x="380" y="664" width="34" height="34" />
        {/* mandapa pillars */}
        {[320, 350, 390, 430, 460].map((x) => (
          <rect key={x} x={x} y="668" width="6" height="36" />
        ))}
        <path d="M316 668 H470" stroke="#03100a" strokeWidth="4" />
        {/* finial */}
        <path d="M397 548 V560" stroke="#03100a" strokeWidth="4" />
        <circle cx="397" cy="544" r="5" />
      </g>

      {/* Basilica silhouette (centre-right) */}
      <g fill="#03100a">
        <rect x="1010" y="700" width="260" height="14" />
        <rect x="1036" y="618" width="208" height="84" />
        {/* towers */}
        <rect x="1018" y="560" width="46" height="142" />
        <rect x="1216" y="560" width="46" height="142" />
        <path d="M1018 560 L1041 518 L1064 560 Z" />
        <path d="M1216 560 L1239 518 L1262 560 Z" />
        <rect x="1038" y="505" width="6" height="16" />
        <rect x="1236" y="505" width="6" height="16" />
        {/* central pediment */}
        <path d="M1090 618 L1140 566 L1190 618 Z" />
        <rect x="1104" y="618" width="72" height="84" />
        {/* door + niche */}
        <rect x="1124" y="652" width="32" height="50" fill="#b89146" opacity="0.32" />
        <rect x="1132" y="626" width="16" height="16" fill="#b89146" opacity="0.34" />
        <circle cx="1039" cy="596" r="6" fill="#b89146" opacity="0.4" />
        <circle cx="1241" cy="596" r="6" fill="#b89146" opacity="0.4" />
        {/* cross */}
        <path d="M1140 540 V512 M1128 522 H1152" stroke="#03100a" strokeWidth="3" />
        {/* steps */}
        <path d="M990 714 H1290" stroke="#03100a" strokeWidth="7" />
      </g>

      {/* Fort silhouette (right) */}
      <g fill="#03100a">
        <path d="M1420 720 L1450 660 H1520 L1548 720 Z" />
        <rect x="1450" y="648" width="70" height="16" />
        <path d="M1462 648 V616 H1508 V648" />
        <path d="M1480 616 V574 H1490 V616" />
        <path d="M1485 574 V560" stroke="#03100a" strokeWidth="3" />
        <path d="M1380 738 C1420 722 1470 720 1510 730 C1550 740 1580 754 1600 768 L1600 900 L1360 900 Z" />
        {/* crenellations */}
        {[1440, 1465, 1490, 1515].map((x) => (
          <rect key={x} x={x} y="646" width="12" height="8" />
        ))}
      </g>

      {/* Palms */}
      <g stroke="#03100a" fill="none">
        <path d="M720 760 C714 700 726 650 748 608" strokeWidth="7" />
        <g strokeWidth="4" strokeLinecap="round">
          <path d="M748 608 C716 590 690 596 668 612" />
          <path d="M748 608 C728 576 706 566 680 568" />
          <path d="M748 608 C752 572 770 552 794 544" />
          <path d="M748 608 C776 584 802 580 826 590" />
          <path d="M748 608 C788 602 812 614 826 632" />
        </g>
        <path d="M846 742 C842 700 850 668 864 640" strokeWidth="6" />
        <g strokeWidth="3.5" strokeLinecap="round">
          <path d="M864 640 C842 628 822 632 806 644" />
          <path d="M864 640 C858 614 842 602 824 600" />
          <path d="M864 640 C878 612 896 602 916 604" />
          <path d="M864 640 C892 638 910 650 920 666" />
        </g>
      </g>

      {/* Boat */}
      <g fill="#03100a">
        <path d="M900 728 C920 744 980 746 1006 728 C992 746 916 750 900 728 Z" />
        <path d="M950 728 V690" stroke="#03100a" strokeWidth="2.5" />
        <path d="M950 690 L986 720 L950 720 Z" />
        <circle cx="1004" cy="724" r="3.5" fill="#d9b979" opacity="0.9" />
      </g>
      <ellipse cx="1004" cy="738" rx="12" ry="3" fill="#d9b979" opacity="0.18" filter="url(#hero-soft-sm)" />

      {/* Birds */}
      <g stroke="#d9b979" strokeWidth="1.4" fill="none" opacity="0.55">
        <path d="M560 300 q7 -8 14 0 q7 -8 14 0" />
        <path d="M610 330 q6 -7 12 0 q6 -7 12 0" />
        <path d="M520 356 q5 -6 10 0 q5 -6 10 0" />
      </g>

      {/* Low fog */}
      <ellipse
        cx="700"
        cy="636"
        rx="420"
        ry="42"
        fill="#d9b979"
        opacity="0.08"
        filter="url(#hero-soft)"
        className="animate-drift"
      />
      <ellipse cx="1240" cy="664" rx="360" ry="34" fill="#e9cd93" opacity="0.07" filter="url(#hero-soft)" />

      {/* Foreground reeds */}
      <g stroke="#020b07" strokeWidth="3" fill="none" strokeLinecap="round">
        {[40, 60, 84, 108, 132, 154].map((x, i) => (
          <path
            key={x}
            d={`M${x} 900 C${x - 8 + i * 2} 858 ${x + 12} 830 ${x + 4 + i * 3} 800`}
          />
        ))}
        {[1500, 1522, 1544, 1566, 1588].map((x, i) => (
          <path
            key={x}
            d={`M${x} 900 C${x - 10} 862 ${x + 6} 838 ${x - 6 - i * 2} 806`}
          />
        ))}
      </g>

      {/* Bottom vignette */}
      <rect width="1600" height="900" fill="url(#hero-sun)" opacity="0.02" />
    </svg>
  );
}

const HERO_STATS = [
  { value: "08", label: "Monument dossiers" },
  { value: "06", label: "Historical eras" },
  { value: "07", label: "Evidence classes" },
  { value: "04", label: "Building typologies" },
];

export function HeroAtlas() {
  return (
    <section className="relative isolate overflow-hidden bg-forest-void text-shell">
      <div className="absolute inset-0 -z-10">
        <Skyscape />
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-forest-void via-forest-void/70 to-transparent" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-void/95 via-transparent to-forest-void/40" />

      <Container className="relative flex min-h-[92svh] flex-col justify-between py-7 sm:py-9">
        {/* Top register */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-paper/15 pb-4">
          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.24em] text-shell/75 sm:text-[11px]">
            <span className="inline-flex h-2 w-2 rounded-full bg-gold" aria-hidden="true" />
            Digital Heritage Atlas
            <span className="hidden text-shell/40 sm:inline">/</span>
            <span className="hidden sm:inline">Vol. I — The Laterite Issue</span>
          </div>
          <div className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-shell/60 sm:text-[11px]">
            <span>15.49° N · 73.91° E</span>
            <span className="hidden text-shell/30 sm:inline">|</span>
            <span className="hidden sm:inline">Goa, India</span>
          </div>
        </div>

        {/* Title block */}
        <div className="grid flex-1 items-end gap-10 py-12 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-8">
            <p className="eyebrow animate-rise text-brass" style={{ animationDelay: "80ms" }}>
              A living archive of stone, water and memory
            </p>

            <h1 className="font-display mt-5 text-shell">
              <span
                className="animate-rise block text-[clamp(5rem,15vw,12.5rem)] leading-[0.78] text-paper"
                style={{ animationDelay: "140ms" }}
              >
                Goa
                <span className="text-gold">.</span>
              </span>
              <span
                className="animate-rise mt-3 block max-w-[22ch] text-[clamp(1.9rem,4.6vw,3.9rem)] font-light italic leading-[1.02] text-brass"
                style={{ animationDelay: "220ms" }}
              >
                Beyond the monuments
              </span>
            </h1>

            <p
              className="animate-rise mt-7 max-w-xl text-[15px] leading-relaxed text-shell/80 sm:text-base"
              style={{ animationDelay: "300ms" }}
            >
              Temples cut from basalt. Churches raised in laterite. Forts that guard a shifting
              river. This is an evidence-based digital museum where every claim carries its
              source — and every silence is marked, not filled.
            </p>

            <div
              className="animate-rise mt-8 flex flex-wrap items-center gap-3"
              style={{ animationDelay: "380ms" }}
            >
              <Link href="/explore" className="btn-primary">
                <Compass className="h-4 w-4" aria-hidden="true" />
                Enter the atlas
              </Link>
              <Link href="/assistant" className="btn-ghost">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Ask the archive
              </Link>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event("atlas:open"))}
                className="ml-1 inline-flex items-center gap-2 border-b border-shell/30 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-shell/70 transition-colors hover:border-gold hover:text-gold"
              >
                Search everything
                <kbd className="border border-shell/25 px-1.5 py-0.5 text-[9px]">⌘K</kbd>
              </button>
            </div>
          </div>

          <div className="hidden lg:col-span-4 lg:block">
            <div className="ml-auto max-w-[19rem] border border-shell/20 bg-forest-void/35 p-5 backdrop-blur-sm">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                Plate of the day
              </p>
              <p className="mt-3 font-serif text-2xl font-semibold leading-tight text-paper">
                The Mandovi at first light
              </p>
              <p className="mt-2 text-xs leading-relaxed text-shell/70">
                A river that carried Kadamba ports, Adil Shahi trade, and Portuguese fleets —
                all within a single horizon.
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-shell/15 pt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-shell/55">
                <span>Study 00</span>
                <span>Generative plate</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom register */}
        <div className="border-t border-paper/15 pt-5">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <dl className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4">
              {HERO_STATS.map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse">
                  <dt className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-shell/60 sm:text-[10px]">
                    {stat.label}
                  </dt>
                  <dd className="font-serif text-3xl font-semibold text-brass sm:text-4xl">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-shell/55">
              <MoveDown className="h-4 w-4 animate-bounce text-gold" aria-hidden="true" />
              Scroll to read the archive
              <ArrowRight className="hidden h-4 w-4 sm:block" aria-hidden="true" />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
