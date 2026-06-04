import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react";

/**
 * Static marketing/store page rendered behind the chat dock. Its only job is to
 * give the chat widget a believable home — a small e-commerce storefront in the
 * Framer-style dark-canvas aesthetic. Not interactive beyond hover states.
 */
const PRODUCTS = [
  { name: "Field Tote", price: "$68", seed: "marlowe-tote" },
  { name: "Cascade Bottle", price: "$34", seed: "marlowe-bottle" },
  { name: "Ledger Notebook", price: "$22", seed: "marlowe-ledger" },
];

export function StoreBackdrop() {
  return (
    <div className="min-h-[100dvh] bg-canvas">
      {/* Top nav */}
      <header className="sticky top-0 z-30 border-b border-hairline-soft bg-canvas/80 backdrop-blur-md">
        <nav className="mx-auto flex h-14 max-w-[1180px] items-center justify-between px-5">
          <span className="font-display text-[18px] font-semibold tracking-display text-ink">
            MARLOWE
          </span>
          <div className="hidden items-center gap-7 text-[14px] tracking-[-0.14px] text-ink-muted md:flex">
            <a href="#shop" className="transition-colors hover:text-ink">
              Shop
            </a>
            <a href="#journal" className="transition-colors hover:text-ink">
              Journal
            </a>
            <a href="#about" className="transition-colors hover:text-ink">
              About
            </a>
          </div>
          <div className="flex items-center gap-2">
            <button className="hidden rounded-pill bg-surface-1 px-4 py-2 text-[14px] font-medium tracking-[-0.14px] text-ink transition-colors hover:bg-surface-2 sm:block">
              Sign in
            </button>
            <button className="rounded-pill bg-ink px-4 py-2 text-[14px] font-medium tracking-[-0.14px] text-black transition-transform duration-150 hover:-translate-y-px active:scale-95">
              Get started
            </button>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-[1180px] px-5">
        {/* Hero */}
        <section className="grid grid-cols-1 items-end gap-10 pb-16 pt-16 md:grid-cols-[1.4fr_1fr] md:pt-24">
          <div>
            <span className="text-[13px] font-medium uppercase tracking-[0.08em] text-ink-muted">
              Marlowe Supply Co.
            </span>
            <h1 className="mt-4 font-display text-[clamp(2.75rem,9vw,6.5rem)] font-medium leading-[0.9] tracking-display-tight text-ink">
              Everyday goods,
              <br />
              quietly well-made.
            </h1>
            <p className="mt-6 max-w-[46ch] text-[18px] leading-[1.3] tracking-[-0.18px] text-ink-muted">
              Bags, bottles and desk things built to outlast trends — shipped
              free from Austin on orders over $50. Questions? Our agent Marlowe
              is one tap away.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button className="flex items-center gap-2 rounded-pill bg-ink px-5 py-3 text-[14px] font-medium tracking-[-0.14px] text-black transition-transform duration-150 hover:-translate-y-px active:scale-95">
                Shop the collection
                <ArrowRight size={16} weight="bold" />
              </button>
              <button className="rounded-pill bg-surface-1 px-5 py-3 text-[14px] font-medium tracking-[-0.14px] text-ink transition-colors hover:bg-surface-2">
                Our story
              </button>
            </div>
          </div>

          {/* Gradient spotlight card — the signature atmosphere tile. */}
          <div
            className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-xxl p-8"
            style={{
              background:
                "radial-gradient(120% 120% at 20% 10%, var(--color-grad-magenta), var(--color-grad-violet) 55%, #2a1a6b 100%)",
            }}
          >
            <span className="text-[13px] font-medium uppercase tracking-[0.08em] text-white/80">
              New season
            </span>
            <div>
              <p className="font-display text-[28px] font-medium leading-[1.0] tracking-display text-white">
                The Cascade
                <br />
                collection
              </p>
              <p className="mt-3 max-w-[28ch] text-[15px] leading-[1.35] tracking-[-0.15px] text-white/85">
                Insulated, leak-proof, and good-looking on any desk.
              </p>
            </div>
          </div>
        </section>

        {/* Product grid */}
        <section id="shop" className="border-t border-hairline-soft py-14">
          <div className="mb-7 flex items-end justify-between">
            <h2 className="font-display text-[32px] font-medium leading-[1.1] tracking-display text-ink">
              Best sellers
            </h2>
            <a
              href="#shop"
              className="flex items-center gap-1 text-[14px] tracking-[-0.14px] text-accent transition-opacity hover:opacity-80"
            >
              View all
              <ArrowUpRight size={15} weight="bold" />
            </a>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PRODUCTS.map((p) => (
              <article
                key={p.name}
                className="group overflow-hidden rounded-xl border border-hairline bg-surface-1 p-4 transition-colors hover:border-hairline/60"
              >
                <div className="overflow-hidden rounded-lg bg-surface-2">
                  <img
                    src={`https://picsum.photos/seed/${p.seed}/640/480`}
                    alt={p.name}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[14px] font-medium tracking-[-0.14px] text-ink">
                    {p.name}
                  </span>
                  <span className="text-[14px] tabular-nums tracking-[-0.14px] text-ink-muted">
                    {p.price}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-hairline-soft">
        <div className="mx-auto flex max-w-[1180px] flex-col items-center justify-between gap-3 px-5 py-10 text-[13px] tracking-[-0.13px] text-ink-muted sm:flex-row">
          <span className="font-display text-[15px] font-semibold tracking-display text-ink">
            MARLOWE
          </span>
          <span>Demo storefront for the Spur take-home — not a real shop.</span>
        </div>
      </footer>
    </div>
  );
}
