export const CORES = ["#d63a2f", "#1769c9", "#13804f", "#8a3fb0"];

export function Pino({ id, nome }: { id: number; nome: string }) {
  return <span className="pino" style={{ background: CORES[id] }} aria-hidden="true">{nome.trim().charAt(0).toUpperCase()}</span>;
}
