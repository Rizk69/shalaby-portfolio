import { notFound } from "next/navigation";

// Every path below a language that has no page of its own, e.g. /ar/xyz,
// renders that language's 404 (app/[lang]/not-found.tsx) inside its layout.
export default function UnknownPage() {
  notFound();
}
