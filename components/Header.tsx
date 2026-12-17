import { countByStatus, worstStatus, type Status } from "@/lib/status";

type HeaderProps = {
  statuses: Status[];
};

const overallText: Record<Status, string> = {
  ok: "Alle Systeme OK",
  warn: "Achtung: Warnungen vorhanden",
  crit: "Kritischer Zustand",
};

const overallStyle: Record<Status, string> = {
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  crit: "bg-crit-soft text-crit",
};

export default function Header({ statuses }: HeaderProps) {
  const counts = countByStatus(statuses);
  const worst = worstStatus(statuses);

  return (
    <header className="mb-8">
      <h1 className="text-3xl font-bold text-fg">SysDash</h1>
      <p className="text-muted">Systemzustand auf einen Blick, live auf Vercel</p>

      <div className={`mt-4 rounded-xl px-4 py-3 ${overallStyle[worst]}`}>
        <p className="font-semibold">{overallText[worst]}</p>
        <p className="text-sm">
          {counts.crit} kritisch · {counts.warn} Warnung(en) · {counts.ok} OK
        </p>
      </div>
    </header>
  );
}