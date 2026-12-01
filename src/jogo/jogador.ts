import type { Item } from "./itens";
import { BONUS_DE_CASAMENTO, BONUS_POR_FILHO, DINHEIRO_INICIAL } from "./regras";

export interface Jogador {
  id: number;
  nome: string;
  posicao: number;
  dinheiro: number;
  profissao: string;
  salario: number;
  casado: boolean;
  filhos: number;
  fezFaculdade: boolean;
  aposentado: boolean;
  itens: Item[];
  vezesParaPular: number;
  cartasRecebidas: number;
}

export const criarJogador = (id: number, nome: string): Jogador => ({
  id,
  nome: nome.trim() || `Jogador ${id + 1}`,
  posicao: 0,
  dinheiro: DINHEIRO_INICIAL,
  profissao: "Sem emprego",
  salario: 0,
  casado: false,
  filhos: 0,
  fezFaculdade: false,
  aposentado: false,
  itens: [],
  vezesParaPular: 0,
  cartasRecebidas: 0,
});

export const gastarItem = (j: Jogador, item: Item): void => {
  const i = j.itens.indexOf(item);
  if (i >= 0) j.itens.splice(i, 1);
};

export const patrimonio = (j: Jogador): number =>
  j.dinheiro + j.filhos * BONUS_POR_FILHO + (j.casado ? BONUS_DE_CASAMENTO : 0);
