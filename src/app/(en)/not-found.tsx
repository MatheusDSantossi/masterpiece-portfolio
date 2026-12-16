import Link from "next/link";
import { Emphasized } from "@/components/Emphasized";
import { ui } from "@/content/ui";

const t = ui.en.notFound;

export default function NotFound() {
  return (
    <div className="wrap phero nf" data-scene="4">
      <span className="label shadow">{t.label}</span>
      <h1 className="shadow" style={{ fontSize: "clamp(44px,7.4vw,104px)" }}>
        <Emphasized text={t.title} />
      </h1>
      <div className="btns">
        <Link className="btn pri" href="/">
          {t.home}
        </Link>
        <Link className="btn sec" href="/projects">
          {t.projects}
        </Link>
      </div>
    </div>
  );
}
