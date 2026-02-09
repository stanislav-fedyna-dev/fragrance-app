import Link from "next/link";

/**
 * Home page — public landing.
 * Placeholder until catalog and featured products are implemented.
 */
export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 text-center">
      <h1 className="font-display text-4xl font-bold text-sage sm:text-5xl">
        fragrance
      </h1>
      <p className="mt-4 text-lg text-dark-sage">
        Маркетплейс парфумерії — купуйте та продавайте парфуми в Україні
      </p>
      <div className="mt-8 flex justify-center gap-4">
        <Link
          href="/login"
          className="inline-flex h-10 items-center rounded-btn bg-sage px-6 text-sm font-medium text-cream transition hover:bg-sage/90"
        >
          Увійти
        </Link>
        <Link
          href="/register"
          className="inline-flex h-10 items-center rounded-btn border border-[#E8E5DE] bg-warm-sand px-6 text-sm font-medium text-deep-forest transition hover:bg-[#E8E5DE]"
        >
          Реєстрація
        </Link>
      </div>
    </div>
  );
}
