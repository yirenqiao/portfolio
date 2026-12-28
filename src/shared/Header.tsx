interface Props { here: "home" | "journey" | "leak" }
const LINKS = [{ id: "journey", text: "Where light goes" }, { id: "leak", text: "Spilled" }] as const;

export function Header({ here }: Props) {
  const up = here === "home" ? "./" : "../";
  return (
    <header className="top">
      {here !== "home" && <a className="name" href={up}>Qiao Yiren</a>}
      <nav aria-label="Works">{LINKS.map((l) => <a key={l.id} href={`${up}${l.id}/`} aria-current={here === l.id ? "page" : undefined}>{l.text}</a>)}</nav>
    </header>
  );
}

export function Footer({ next }: { next: { href: string; text: string } }) {
  return <footer><a href={next.href}>Next: {next.text}</a><a className="small" href="../">All works</a></footer>;
}
