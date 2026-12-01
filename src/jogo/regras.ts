export const DINHEIRO_INICIAL = 10000;
export const CUSTO_DA_FACULDADE = 20000;
export const PREMIO_DA_APOSENTADORIA = 25000;
export const PRESENTE_DE_CASAMENTO = 5000;
export const CUSTO_POR_FILHO = 3000;

export const BONUS_POR_FILHO = 5000;
export const BONUS_DE_CASAMENTO = 10000;

export const MINIMO_DE_CARTAS_NO_ENVELOPE = 6;
export const MAXIMO_DE_CARTAS_NO_ENVELOPE = 12;
export const MAIOR_NUMERO_DA_ROLETA = 6;

export const MINIMO_DE_JOGADORES = 2;
export const MAXIMO_DE_JOGADORES = 4;

export const MULTIPLICADORES_DA_SEQUENCIA = [1, 1.5, 2];

const formatador = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});
export const reais = (valor: number): string => formatador.format(valor);
