import React, { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { RotateCcw, ShieldCheck, Truck } from "lucide-react";

// Product shots from /public/assets/imp, shown as a slow crossfade.
const SLIDES = [
  { src: "/assets/imp/s5.webp", alt: "Wanderlust varsity jacket" },
  { src: "/assets/imp/s4.webp", alt: "Oversized graphic sweatshirt" },
  { src: "/assets/imp/s6.webp", alt: "Reversible printed bomber jacket" },
  { src: "/assets/imp/s2.webp", alt: "Women's sneakers" },
];

const PERKS = [
  { icon: ShieldCheck, label: "Secure payments" },
  { icon: Truck, label: "Fast, tracked delivery" },
  { icon: RotateCcw, label: "Easy returns" },
];

export const BrandMark = ({ className = "" }) => (
  <span
    className={`font-rubikVinyl text-2xl leading-none tracking-wide ${className}`}
  >
    Urban <span className="text-yellow-400">Store</span>
  </span>
);

const Authlayout = () => {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduceMotion) return undefined;

    const id = setInterval(
      () => setActive((i) => (i + 1) % SLIDES.length),
      4500
    );
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex min-h-screen w-full bg-neutral-50">
      {/* Promo panel (desktop only) */}
      <aside className="relative hidden w-[55%] overflow-hidden bg-neutral-900 lg:block">
        {SLIDES.map((slide, i) => (
          <img
            key={slide.src}
            src={slide.src}
            alt={slide.alt}
            loading={i === 0 ? "eager" : "lazy"}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
              active === i ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 via-45% to-black/30" />

        <div className="relative z-10 flex h-full flex-col justify-between p-10 xl:p-14">
          <div className="inline-flex w-fit items-center rounded-full bg-neutral-900/80 px-5 py-2.5 backdrop-blur">
            <BrandMark className="text-white" />
          </div>

          <div className="max-w-lg text-white">
            <h2 className="text-4xl font-bold leading-tight xl:text-5xl">
              New season.
              <br />
              New styles.
            </h2>
            <p className="mt-4 text-lg text-white/80">
              Sign in to track orders, save your wishlist and check out faster.
            </p>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
              {PERKS.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex items-center gap-2 text-sm font-medium text-white/90"
                >
                  <Icon className="h-5 w-5 text-yellow-400" aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex gap-2" aria-hidden="true">
              {SLIDES.map((slide, i) => (
                <span
                  key={slide.src}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    active === i ? "w-8 bg-yellow-400" : "w-2 bg-white/40"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Form column */}
      <main className="flex min-h-screen flex-1 flex-col">
        {/* Slim brand strip on mobile / tablet */}
        <header className="flex items-center justify-between bg-neutral-900 px-6 py-4 lg:hidden">
          <BrandMark className="text-white" />
          <span className="text-xs font-medium text-white/70">
            Fashion for everyone
          </span>
        </header>

        <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
          <Outlet />
        </div>

        <footer className="flex items-center justify-center gap-2 px-4 pb-6 text-xs text-neutral-500">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span>Secure sign in · © {new Date().getFullYear()} Urban Store</span>
        </footer>
      </main>
    </div>
  );
};

export default Authlayout;
