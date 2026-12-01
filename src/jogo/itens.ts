export type Item = "lupa" | "seguro" | "espelho";

export const ITENS: Record<Item, { nome: string; emoji: string; texto: string }> = {
  lupa: { nome: "Lupa", emoji: "🔍", texto: "espia a próxima carta do envelope" },
  seguro: { nome: "Seguro", emoji: "🛡️", texto: "anula uma carta ruim" },
  espelho: { nome: "Espelho", emoji: "🪞", texto: "devolve uma carta ruim a quem mandou" },
};

export const ITENS_DO_JOGO = Object.keys(ITENS) as Item[];
