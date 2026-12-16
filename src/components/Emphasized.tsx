import type { Emphasis } from "@/content/ui";

/** Renders a dictionary heading as lead text followed by its italic phrase. */
export function Emphasized({ text }: { text: Emphasis }) {
  return (
    <>
      {text.lead}
      <em>{text.em}</em>
    </>
  );
}
