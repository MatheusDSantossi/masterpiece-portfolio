import { notFound } from "next/navigation";

/**
 * With one root layout per language there is no app-level layout for a top-level not-found.tsx,
 * so unmatched URLs land here and render (en)/not-found.tsx with a 404 status.
 */
export default function MissingPage() {
  notFound();
}
