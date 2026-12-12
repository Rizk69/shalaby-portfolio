import Link from "next/link";
import { RouteError } from "@/components/RouteError";

export const metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main className="min-h-screen w-full flex items-center px-6 md:px-12">
      <div className="max-w-2xl animate-fade-up">
        <RouteError />
        <h1 className="text-4xl md:text-6xl font-medium tracking-[-0.04em] mb-4">
          This page doesn&apos;t exist.
        </h1>
        <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
          The link may be old or mistyped. The portfolio is one page away.
        </p>
        <Link
          href="/"
          className="inline-flex px-6 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
        >
          Go to the portfolio
        </Link>
      </div>
    </main>
  );
}
