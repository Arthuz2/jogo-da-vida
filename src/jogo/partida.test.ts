import { describe, expect, it } from "vitest";
import { CARTAS } from "./cartas";
import { classificacao, criarPartida, jogadorDaVez, multiplicador, podeArriscar, reduzir, type Acao, type Estado } from "./partida";
import { patrimonio } from "./jogador";

const inscritos = [{ nome: "Ana", faculdade: false }, { nome: "Beto", faculdade: false }];
const noEnvelope = (cartas: string[], ajuste?: (e: Estado) => void): Estado => {
  const e = criarPartida(inscritos, 7);
  e.fase = "envelope";
  e.envelope = cartas;
  ajuste?.(e);
  return e;
};
const rodar = (e: Estado, ...acoes: Acao[]) => acoes.reduce(reduzir, e);

function jogarTudo(semente: number, faculdades: boolean[]): Estado {
  let e = criarPartida(faculdades.map((faculdade, i) => ({ nome: `J${i}`, faculdade })), semente);
  for (let i = 0; i < 5000 && e.fase !== "fim"; i++) {
    const acoes: Record<string, Acao> = {
      roleta: { tipo: "GIRAR" }, girando: { tipo: "ROLETA_PAROU" }, andando: { tipo: "PASSO" },
      casa: { tipo: "CONTINUAR" }, revelada: { tipo: "ACEITAR" },
      envelope: { tipo: "ENTREGAR", alvo: i % 2 ? e.vez : (e.jogadores.find((j) => !j.aposentado)?.id ?? 0) },
      desafio: { tipo: "FIM_DO_DESAFIO", desempenho: e.cofres.length && e.jogada?.cartaId === "cofres" ? e.cofres[0] : 0.5 },
      resultado: podeArriscar(e) && i % 3 === 0 ? { tipo: "ARRISCAR" } : { tipo: "CONTINUAR" },
    };
    e = reduzir(e, acoes[e.fase]);
  }
  return e;
}

describe("envelope", () => {
  it("carta boa para si mesmo dá outra jogada", () => {
    const e = rodar(noEnvelope(["pix"]), { tipo: "ENTREGAR", alvo: 0 }, { tipo: "ACEITAR" }, { tipo: "CONTINUAR" });
    expect(e.jogadores[0].dinheiro).toBe(18000);
    expect(e.fase).toBe("roleta");
    expect(e.vez).toBe(0);
  });
  it("carta boa entregue ao rival passa a vez", () => {
    const e = rodar(noEnvelope(["pix"]), { tipo: "ENTREGAR", alvo: 1 }, { tipo: "ACEITAR" }, { tipo: "CONTINUAR" });
    expect(e.jogadores[1].dinheiro).toBe(18000);
    expect(e.vez).toBe(1);
  });
  it("arriscar multiplica também o prejuízo e tira a jogada extra", () => {
    const e = rodar(noEnvelope(["pix", "golpe"]), { tipo: "ENTREGAR", alvo: 0 }, { tipo: "ACEITAR" },
      { tipo: "ARRISCAR" }, { tipo: "ENTREGAR", alvo: 0 }, { tipo: "ACEITAR" });
    expect(multiplicador(1)).toBe(1.5);
    expect(e.jogadores[0].dinheiro).toBe(10000 + 8000 - 12000);
    expect(rodar(e, { tipo: "CONTINUAR" }).vez).toBe(1);
  });
  it("espelho devolve a carta e seguro anula", () => {
    const base = noEnvelope(["golpe"], (e) => { e.jogadores[1].itens = ["espelho"]; e.jogadores[0].itens = ["seguro"]; });
    const devolvida = rodar(base, { tipo: "ENTREGAR", alvo: 1 }, { tipo: "USAR_ESPELHO" });
    expect(devolvida.jogada!.alvo).toBe(0);
    expect(rodar(devolvida, { tipo: "ACEITAR" }).jogadores[0].dinheiro).toBe(2000);
    expect(rodar(devolvida, { tipo: "USAR_SEGURO" }).jogadores[0].dinheiro).toBe(10000);
  });
  it("espelho não vale contra uma carta aberta para si mesmo", () => {
    const e = rodar(noEnvelope(["golpe"], (x) => { x.jogadores[0].itens = ["espelho"]; }), { tipo: "ENTREGAR", alvo: 0 });
    expect(reduzir(e, { tipo: "USAR_ESPELHO" })).toBe(e);
  });
  it("soneca faz o alvo perder a vez", () => {
    const e = rodar(noEnvelope(["soneca"]), { tipo: "ENTREGAR", alvo: 1 }, { tipo: "ACEITAR" }, { tipo: "CONTINUAR" });
    expect(e.vez).toBe(0);
    expect(e.jogadores[1].vezesParaPular).toBe(0);
  });
  it("lupa é gasta uma vez por carta", () => {
    const e = rodar(noEnvelope(["pix"], (x) => { x.jogadores[0].itens = ["lupa", "lupa"]; }), { tipo: "USAR_LUPA" }, { tipo: "USAR_LUPA" });
    expect(jogadorDaVez(e).itens).toEqual(["lupa"]);
  });
  it.each(CARTAS.map((c) => c.id))("carta %s pode ser aplicada", (id) => {
    let e = rodar(noEnvelope([id]), { tipo: "ENTREGAR", alvo: 1 }, { tipo: "ACEITAR" });
    if (e.fase === "desafio") e = reduzir(e, { tipo: "FIM_DO_DESAFIO", desempenho: id === "cofres" ? e.cofres[0] : 1 });
    expect(e.fase).toBe("resultado");
    expect(e.jogada!.resultado).not.toBe("");
    for (const j of e.jogadores) expect(Number.isInteger(j.dinheiro)).toBe(true);
  });
});

describe("partida", () => {
  it("embaralha casas por partida, esconde as não visitadas e sorteia o tamanho do envelope", () => {
    const partidaA = criarPartida(inscritos, 111);
    const partidaB = criarPartida(inscritos, 222);
    const destinos = partidaA.casas.filter((casa) => casa.tipo === "destino");

    expect(partidaA.casas).toHaveLength(36);
    expect(partidaA.casas[0].texto).toBe("Início da vida adulta");
    expect(partidaA.casas.at(-1)?.tipo).toBe("aposentadoria");
    expect(destinos.length).toBeGreaterThanOrEqual(6);
    expect(destinos.length).toBeLessThanOrEqual(10);
    expect(partidaA.casasReveladas.every((revelada) => !revelada)).toBe(true);
    expect(partidaA.envelope).toHaveLength(partidaA.tamanhoEnvelope);
    expect(partidaA.tamanhoEnvelope).toBeGreaterThanOrEqual(6);
    expect(partidaA.tamanhoEnvelope).toBeLessThanOrEqual(12);
    expect(partidaA.casas).not.toEqual(partidaB.casas);
  });

  it("paga salário ao passar pela casa", () => {
    const e = criarPartida(inscritos, 1);
    const posicaoPagamento = e.casas.findIndex((casa, i) => i > 0 && casa.tipo === "pagamento");
    e.fase = "andando"; e.passos = 3; e.jogadores[0].posicao = posicaoPagamento - 1;
    const depois = rodar(e, { tipo: "PASSO" });
    expect(depois.jogadores[0].dinheiro).toBe(10000 + e.jogadores[0].salario);
    expect(depois.fase).toBe("andando");
    expect(depois.casasReveladas[posicaoPagamento]).toBe(false);
  });
  it("revela somente a casa onde o jogador termina o movimento", () => {
    const e = criarPartida(inscritos, 14);
    e.fase = "andando";
    e.passos = 4;
    e.jogadores[0].posicao = 0;
    const depois = rodar(e, { tipo: "PASSO" }, { tipo: "PASSO" }, { tipo: "PASSO" }, { tipo: "PASSO" });

    expect(depois.casasReveladas[4]).toBe(true);
    expect(depois.casasReveladas.slice(0, 4).every((revelada) => !revelada)).toBe(true);
    expect(depois.casasReveladas.slice(5).every((revelada) => !revelada)).toBe(true);
  });
  it("ignora ações fora da fase e não altera o estado anterior", () => {
    const e = criarPartida(inscritos, 1);
    const copia = structuredClone(e);
    expect(reduzir(e, { tipo: "CONTINUAR" })).toBe(e);
    reduzir(e, { tipo: "GIRAR" });
    expect(e).toEqual(copia);
  });
  it("500 partidas simuladas terminam e são equilibradas", () => {
    let vitoriasDaFaculdade = 0; let cartas = 0;
    for (let s = 0; s < 500; s++) {
      const e = jogarTudo(s, s % 2 ? [true, false] : [false, true]);
      expect(e.fase).toBe("fim");
      expect(e.casasReveladas.every((revelada) => revelada)).toBe(true);
      const [primeiro, segundo] = classificacao(e);
      expect(patrimonio(primeiro)).toBeGreaterThanOrEqual(patrimonio(segundo));
      if (primeiro.fezFaculdade) vitoriasDaFaculdade++;
      cartas += e.jogadores.reduce((t, j) => t + j.cartasRecebidas, 0);
    }
    console.log(`faculdade vence ${vitoriasDaFaculdade / 5}% | ${(cartas / 500).toFixed(1)} cartas por partida de 2`);
    expect(vitoriasDaFaculdade).toBeGreaterThan(175);
    expect(vitoriasDaFaculdade).toBeLessThan(325);
  }, 20000);
});
