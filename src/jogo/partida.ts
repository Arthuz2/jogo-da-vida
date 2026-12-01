import { CARTAS, PREMIOS_DOS_COFRES, cartaPorId, type Carta, type TipoDeCarta } from "./cartas";
import { ITENS, ITENS_DO_JOGO } from "./itens";
import { criarJogador, gastarItem, patrimonio, type Jogador } from "./jogador";
import { COM_FACULDADE, SEM_FACULDADE } from "./profissoes";
import {
  CUSTO_DA_FACULDADE, CUSTO_POR_FILHO, MAIOR_NUMERO_DA_ROLETA,
  MAXIMO_DE_CARTAS_NO_ENVELOPE, MINIMO_DE_CARTAS_NO_ENVELOPE,
  MULTIPLICADORES_DA_SEQUENCIA, PREMIO_DA_APOSENTADORIA, PRESENTE_DE_CASAMENTO, reais,
} from "./regras";
import { CASAS, type Casa, ULTIMA_POSICAO } from "./tabuleiro";

export type Fase =
  | "roleta" | "girando" | "andando" | "casa"
  | "envelope" | "revelada" | "desafio" | "resultado" | "fim";

export interface Jogada {
  cartaId: string;
  remetente: number;
  alvo: number;
  resultado: string;
  anulada: boolean;
}

export interface Estado {
  semente: number;
  fase: Fase;
  jogadores: Jogador[];
  casas: Casa[];
  casasReveladas: boolean[];
  tamanhoEnvelope: number;
  vez: number;
  numero: number;
  giros: number;
  passos: number;
  mensagens: string[];
  aviso: string;
  envelope: string[];
  espiando: boolean;
  jogada: Jogada | null;
  sequencia: number;
  jogaDeNovo: boolean;
  cofres: number[];
}

export type Acao =
  | { tipo: "GIRAR" }
  | { tipo: "ROLETA_PAROU" }
  | { tipo: "PASSO" }
  | { tipo: "CONTINUAR" }
  | { tipo: "USAR_LUPA" }
  | { tipo: "ENTREGAR"; alvo: number }
  | { tipo: "ACEITAR" }
  | { tipo: "USAR_SEGURO" }
  | { tipo: "USAR_ESPELHO" }
  | { tipo: "FIM_DO_DESAFIO"; desempenho: number }
  | { tipo: "ARRISCAR" };

function aleatorio(e: Estado): number {
  e.semente = (e.semente + 0x6d2b79f5) | 0;
  let t = Math.imul(e.semente ^ (e.semente >>> 15), 1 | e.semente);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const inteiro = (e: Estado, min: number, max: number) => min + Math.floor(aleatorio(e) * (max - min + 1));
function embaralhar<T>(e: Estado, lista: T[]): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = inteiro(e, 0, i);
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export const jogadorDaVez = (e: Estado): Jogador => e.jogadores[e.vez];
export const alvosPossiveis = (e: Estado): Jogador[] =>
  [jogadorDaVez(e), ...e.jogadores.filter((j) => j.id !== e.vez && !j.aposentado)];
export const cartasNoEnvelope = (e: Estado, tipo: TipoDeCarta): number =>
  e.envelope.filter((id) => cartaPorId(id).tipo === tipo).length;
export const contagem = (e: Estado, tipo: TipoDeCarta): string => {
  const n = cartasNoEnvelope(e, tipo);
  const plural = tipo === "boa" ? "boas" : "ruins";
  return `${n} ${n === 1 ? tipo : plural}`;
};
export const multiplicador = (sequencia: number): number =>
  MULTIPLICADORES_DA_SEQUENCIA[Math.min(sequencia, MULTIPLICADORES_DA_SEQUENCIA.length - 1)];
export const podeArriscar = (e: Estado): boolean =>
  e.fase === "resultado" && e.jogaDeNovo && e.envelope.length > 0;
export const reacoes = (e: Estado): { seguro: boolean; espelho: boolean } => {
  const j = e.jogada;
  if (!j || cartaPorId(j.cartaId).tipo !== "ruim") return { seguro: false, espelho: false };
  const itens = e.jogadores[j.alvo].itens;
  return { seguro: itens.includes("seguro"), espelho: itens.includes("espelho") && j.alvo !== j.remetente };
};
export const classificacao = (e: Estado): Jogador[] =>
  [...e.jogadores].sort((a, b) => patrimonio(b) - patrimonio(a));

export interface Inscricao { nome: string; faculdade: boolean }

export function criarPartida(inscricoes: Inscricao[], semente = Date.now() | 0): Estado {
  const e: Estado = {
    semente, fase: "roleta", jogadores: inscricoes.map((i, id) => criarJogador(id, i.nome)),
    casas: [], casasReveladas: [], tamanhoEnvelope: 0,
    vez: 0, numero: 1, giros: 0, passos: 0, mensagens: [], aviso: "", envelope: [], espiando: false,
    jogada: null, sequencia: 0, jogaDeNovo: false, cofres: [],
  };
  e.casas = criarTabuleiro(e);
  e.casasReveladas = e.casas.map(() => false);
  e.tamanhoEnvelope = inteiro(e, MINIMO_DE_CARTAS_NO_ENVELOPE, MAXIMO_DE_CARTAS_NO_ENVELOPE);
  inscricoes.forEach((i, id) => {
    const j = e.jogadores[id];
    if (i.faculdade) {
      j.fezFaculdade = true;
      j.dinheiro -= CUSTO_DA_FACULDADE;
    }
    contratar(e, j);
  });
  recarregar(e);
  return e;
}

function contratar(e: Estado, j: Jogador): string {
  const vagas = j.fezFaculdade ? COM_FACULDADE : SEM_FACULDADE;
  const vaga = vagas[inteiro(e, 0, vagas.length - 1)];
  j.profissao = vaga.nome;
  j.salario = vaga.salario;
  return `Novo emprego: ${vaga.nome}, com salário de ${reais(vaga.salario)}.`;
}

function recarregar(e: Estado): void {
  const boas = Math.ceil(e.tamanhoEnvelope / 2);
  const ruins = e.tamanhoEnvelope - boas;
  const sortear = (tipo: TipoDeCarta, quantidade: number) =>
    embaralhar(e, CARTAS.filter((c) => c.tipo === tipo)).slice(0, quantidade);
  e.envelope = embaralhar(e, [...sortear("boa", boas), ...sortear("ruim", ruins)]).map((c: Carta) => c.id);
}

function criarTabuleiro(e: Estado): Casa[] {
  const inicio = CASAS[0];
  const fim = CASAS[CASAS.length - 1];
  const interiores = CASAS.slice(1, -1);
  const destinos = interiores.filter((casa) => casa.tipo === "destino");
  const outras = interiores.filter((casa) => casa.tipo !== "destino");
  const quantidadeDestinos = inteiro(e, 6, destinos.length);
  const destino = destinos[0];
  const extras = Array.from({ length: destinos.length - quantidadeDestinos }, () =>
    outras[inteiro(e, 0, outras.length - 1)],
  );
  const casas = embaralhar(e, [
    ...outras,
    ...extras,
    ...Array.from({ length: quantidadeDestinos }, () => destino),
  ]);
  return [inicio, ...casas, fim];
}

function aplicarCasa(e: Estado): void {
  const j = jogadorDaVez(e);
  const casa = e.casas[j.posicao];
  const diga = (texto: string) => e.mensagens.push(texto);
  e.fase = "casa";

  switch (casa.tipo) {
    case "ganho":
      j.dinheiro += casa.valor;
      diga(`Você recebeu ${reais(casa.valor)}.`);
      break;
    case "gasto":
      j.dinheiro -= casa.valor;
      diga(`Você pagou ${reais(casa.valor)}.`);
      break;
    case "emprego":
      diga(contratar(e, j));
      break;
    case "casamento":
      if (j.casado) diga("Você já se casou, então só comemorou a data.");
      else {
        j.casado = true;
        j.dinheiro += PRESENTE_DE_CASAMENTO;
        diga(`Você se casou e ganhou ${reais(PRESENTE_DE_CASAMENTO)} em presentes.`);
      }
      break;
    case "filho":
      j.filhos += casa.valor;
      j.dinheiro -= CUSTO_POR_FILHO * casa.valor;
      diga(`A família cresceu! O enxoval custou ${reais(CUSTO_POR_FILHO * casa.valor)}.`);
      break;
    case "item": {
      const item = ITENS_DO_JOGO[inteiro(e, 0, ITENS_DO_JOGO.length - 1)];
      j.itens.push(item);
      diga(`Você ganhou: ${ITENS[item].emoji} ${ITENS[item].nome} (${ITENS[item].texto}).`);
      break;
    }
    case "aposentadoria":
      j.aposentado = true;
      j.dinheiro += PREMIO_DA_APOSENTADORIA;
      diga(`Você se aposentou e recebeu ${reais(PREMIO_DA_APOSENTADORIA)}!`);
      break;
    case "destino":
      e.sequencia = 0;
      abrirEnvelope(e);
      break;
    case "nada":
    case "pagamento":
      break;
  }
}

function abrirEnvelope(e: Estado): void {
  if (!e.envelope.length) recarregar(e);
  e.fase = "envelope";
  e.espiando = false;
  e.jogada = null;
  e.jogaDeNovo = false;
}

function concluirCarta(e: Estado, desempenho: number): void {
  const jogada = e.jogada!;
  const carta = cartaPorId(jogada.cartaId);
  const alvo = e.jogadores[jogada.alvo];
  const fator = multiplicador(e.sequencia);
  jogada.resultado = carta.aplicar({
    alvo,
    outros: e.jogadores.filter((j) => j.id !== alvo.id),
    x: (valor) => Math.round(valor * fator),
    desempenho,
  });
  e.jogaDeNovo = carta.tipo === "boa" && alvo.id === e.vez;
  e.fase = "resultado";
}

function passarAVez(e: Estado): void {
  e.mensagens = [];
  e.jogada = null;
  if (e.jogadores.every((j) => j.aposentado)) {
    e.fase = "fim";
    e.casasReveladas = e.casas.map(() => true);
    return;
  }
  e.fase = "roleta";
  e.aviso = "";
  if (e.jogaDeNovo && !jogadorDaVez(e).aposentado) {
    e.jogaDeNovo = false;
    e.aviso = "Arriscou e deu certo: jogue mais uma vez!";
    return;
  }
  e.jogaDeNovo = false;
  for (;;) {
    e.vez = (e.vez + 1) % e.jogadores.length;
    const j = jogadorDaVez(e);
    if (j.aposentado) continue;
    if (j.vezesParaPular === 0) return;
    j.vezesParaPular -= 1;
    e.aviso = `${j.nome} dormiu demais e perdeu a vez.`;
  }
}

export function reduzir(anterior: Estado, acao: Acao): Estado {
  const e = structuredClone(anterior);

  switch (acao.tipo) {
    case "GIRAR":
      if (e.fase !== "roleta") return anterior;
      e.numero = inteiro(e, 1, MAIOR_NUMERO_DA_ROLETA);
      e.giros += 1;
      e.aviso = "";
      e.fase = "girando";
      return e;

    case "ROLETA_PAROU":
      if (e.fase !== "girando") return anterior;
      e.passos = e.numero;
      e.fase = "andando";
      return e;

    case "PASSO": {
      if (e.fase !== "andando") return anterior;
      const j = jogadorDaVez(e);
      j.posicao = Math.min(j.posicao + 1, ULTIMA_POSICAO);
      e.passos = j.posicao === ULTIMA_POSICAO ? 0 : e.passos - 1;
      if (e.casas[j.posicao].tipo === "pagamento") {
        j.dinheiro += j.salario;
        e.mensagens.push(`Dia de pagamento: ${reais(j.salario)} na conta.`);
      }
      if (e.passos === 0) {
        e.casasReveladas[j.posicao] = true;
        aplicarCasa(e);
      }
      return e;
    }

    case "USAR_LUPA": {
      const j = jogadorDaVez(e);
      if (e.fase !== "envelope" || e.espiando || !j.itens.includes("lupa")) return anterior;
      gastarItem(j, "lupa");
      e.espiando = true;
      return e;
    }

    case "ENTREGAR":
      if (e.fase !== "envelope" || !alvosPossiveis(e).some((j) => j.id === acao.alvo)) return anterior;
      e.jogada = {
        cartaId: e.envelope.shift()!, remetente: e.vez, alvo: acao.alvo, resultado: "", anulada: false,
      };
      e.jogadores[acao.alvo].cartasRecebidas += 1;
      e.fase = "revelada";
      return e;

    case "USAR_ESPELHO": {
      if (e.fase !== "revelada" || !reacoes(e).espelho) return anterior;
      const jogada = e.jogada!;
      gastarItem(e.jogadores[jogada.alvo], "espelho");
      [jogada.alvo, jogada.remetente] = [jogada.remetente, jogada.alvo];
      e.jogadores[jogada.alvo].cartasRecebidas += 1;
      return e;
    }

    case "USAR_SEGURO": {
      if (e.fase !== "revelada" || !reacoes(e).seguro) return anterior;
      const alvo = e.jogadores[e.jogada!.alvo];
      gastarItem(alvo, "seguro");
      e.jogada!.anulada = true;
      e.jogada!.resultado = `O Seguro de ${alvo.nome} anulou a carta.`;
      e.jogaDeNovo = false;
      e.fase = "resultado";
      return e;
    }

    case "ACEITAR": {
      if (e.fase !== "revelada") return anterior;
      const { desafio } = cartaPorId(e.jogada!.cartaId);
      if (!desafio) concluirCarta(e, 0);
      else {
        if (desafio === "cofres") e.cofres = embaralhar(e, PREMIOS_DOS_COFRES);
        e.fase = "desafio";
      }
      return e;
    }

    case "FIM_DO_DESAFIO":
      if (e.fase !== "desafio") return anterior;
      concluirCarta(e, acao.desempenho);
      return e;

    case "ARRISCAR":
      if (!podeArriscar(anterior)) return anterior;
      e.sequencia += 1;
      abrirEnvelope(e);
      return e;

    case "CONTINUAR":
      if (e.fase !== "casa" && e.fase !== "resultado") return anterior;
      passarAVez(e);
      return e;
  }
}
