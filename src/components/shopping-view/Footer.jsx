import React from "react";
import { Link } from "react-router-dom";
import { RotateCcw, ShieldCheck, Truck } from "lucide-react";

const COLUMNS = [
  {
    title: "Need help",
    links: ["Contact us", "Track order", "Returns & refunds", "FAQs"],
  },
  {
    title: "Company",
    links: ["About us", "Careers", "Gift vouchers", "Blogs"],
  },
  {
    title: "More info",
    links: ["Terms & conditions", "Privacy policy", "Sitemap"],
  },
];

const PERKS = [
  { icon: ShieldCheck, label: "Secure payments" },
  { icon: Truck, label: "Fast, tracked delivery" },
  { icon: RotateCcw, label: "Easy returns" },
];

const SOCIAL = [
  { src: "/assets/social/fb.svg", alt: "Facebook" },
  { src: "/assets/social/in.svg", alt: "Instagram" },
  { src: "/assets/social/yt.svg", alt: "YouTube" },
  { src: "/assets/social/x.svg", alt: "X" },
];

const Footer = () => {
  return (
    <footer className="mt-10 bg-neutral-900 sm:mt-16 text-neutral-300">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <ul className="grid grid-cols-3 gap-2 border-b border-white/10 pb-6 sm:gap-4 sm:pb-10">
          {PERKS.map(({ icon: Icon, label }) => (
            <li key={label} className="flex flex-col items-center gap-1.5 text-center text-[11px] font-medium leading-tight text-white sm:flex-row sm:gap-3 sm:text-left sm:text-sm">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 sm:h-10 sm:w-10">
                <Icon className="h-4 w-4 text-yellow-400 sm:h-5 sm:w-5" aria-hidden="true" />
              </span>
              {label}
            </li>
          ))}
        </ul>

        <div className="grid grid-cols-2 gap-x-4 gap-y-6 pt-6 sm:gap-y-10 sm:pt-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="col-span-2 md:col-span-1">
            <Link to="/shop/home" className="font-rubikVinyl text-xl text-white sm:text-2xl">
              Urban <span className="text-yellow-400">Store</span>
            </Link>
            <p className="mt-2 max-w-xs text-xs text-neutral-400 sm:mt-3 sm:text-sm">
              Your favourite fashion partner for men, women and kids.
            </p>
            <div className="mt-3 flex gap-2 sm:mt-5 sm:gap-3">
              {SOCIAL.map((s) => (
                <a
                  key={s.alt}
                  href="#"
                  aria-label={s.alt}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition sm:h-9 sm:w-9 hover:bg-white/20"
                >
                  <img src={s.src} alt="" className="h-4 w-4" loading="lazy" />
                </a>
              ))}
            </div>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white sm:text-sm">
                {column.title}
              </h3>
              <ul className="mt-3 space-y-2 text-xs sm:mt-4 sm:space-y-2.5 sm:text-sm">
                {column.links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-neutral-400 transition hover:text-yellow-400">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-1.5 border-t border-white/10 pt-5 text-[11px] sm:mt-10 sm:gap-2 sm:pt-6 sm:text-xs text-neutral-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Urban Store. All rights reserved.</p>
          <p>COD available · 30 days easy returns</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
