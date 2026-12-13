import { RouteError } from "@/components/RouteError";
import { NotFoundText } from "@/components/NotFoundText";

export const metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main className="min-h-screen w-full flex items-center px-6 md:px-12">
      <div className="max-w-2xl animate-fade-up">
        <RouteError />
        <NotFoundText />
      </div>
    </main>
  );
}
