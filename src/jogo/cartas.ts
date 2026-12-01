import type { Jogador } from "./jogador";
import { PRESENTE_DE_CASAMENTO, reais } from "./regras";
import { ULTIMA_POSICAO } from "./tabuleiro";

export type TipoDeCarta = "boa" | "ruim";
export type Desafio = "chuva" | "cofres" | "boleto" | "leao";

export interface ContextoDaCarta {
  alvo: Jogador;
  outros: Jogador[];
  x: (valor: number) => number;
  desempenho: number;
}

export interface Carta {
  id: string;
  tipo: TipoDeCarta;
  nome: string;
  emoji: string;
  texto: string;
  desafio?: Desafio;
  aplicar: (c: ContextoDaCarta) => string;
}

export const PREMIOS_DOS_COFRES = [3000, 8000, 15000];

const ganhar = (j: Jogador, valor: number): string => {
  j.dinheiro += valor;
  return `${j.nome} ganhou ${reais(valor)}.`;
};
const perder = (j: Jogador, valor: number): string => {
  j.dinheiro -= valor;
  return `${j.nome} perdeu ${reais(valor)}.`;
};

export const CARTAS: Carta[] = [
  {
    id: "pix", tipo: "boa", nome: "Pix misterioso", emoji: "📲",
    texto: "Caiu R$ 8.000 na conta. Ninguém sabe de quem. Melhor não perguntar.",
    aplicar: ({ alvo, x }) => ganhar(alvo, x(8000)),
  },
  {
    id: "heranca", tipo: "boa", nome: "Herança da tia-avó", emoji: "👵",
    texto: "Ela só lembrava de você. Ganhe R$ 12.000 e um papagaio.",
    aplicar: ({ alvo, x }) => ganhar(alvo, x(12000)),
  },
  {
    id: "vaquinha", tipo: "boa", nome: "Vaquinha on-line", emoji: "🐄",
    texto: "Sua história emocionou a internet. Cada rival paga R$ 3.000 a você.",
    aplicar: ({ alvo, outros, x }) => {
      for (const o of outros) o.dinheiro -= x(3000);
      alvo.dinheiro += x(3000) * outros.length;
      return `${alvo.nome} arrecadou ${reais(x(3000) * outros.length)} dos rivais.`;
    },
  },
  {
    id: "aumento", tipo: "boa", nome: "Chefe de bom humor", emoji: "🤩",
    texto: "Seu salário aumenta R$ 2.000 até o fim do jogo.",
    aplicar: ({ alvo, x }) => {
      alvo.salario += x(2000);
      return `O salário de ${alvo.nome} subiu para ${reais(alvo.salario)}.`;
    },
  },
  {
    id: "atalho", tipo: "boa", nome: "Carona de moto", emoji: "🏍️",
    texto: "Avance 3 casas sem ativar o destino e ganhe R$ 4.000 pela economia.",
    aplicar: ({ alvo, x }) => {
      alvo.posicao = Math.min(alvo.posicao + 3, ULTIMA_POSICAO - 1);
      return `${alvo.nome} foi para a casa ${alvo.posicao}. ${ganhar(alvo, x(4000))}`;
    },
  },
  {
    id: "kit", tipo: "boa", nome: "Mochila do prevenido", emoji: "🎒",
    texto: "Ganhe uma Lupa, um Seguro e um Espelho de uma vez.",
    aplicar: ({ alvo }) => {
      alvo.itens.push("lupa", "seguro", "espelho");
      return `${alvo.nome} guardou três itens na mochila.`;
    },
  },
  {
    id: "cupido", tipo: "boa", nome: "Match perfeito", emoji: "💘",
    texto: "Case agora e ganhe os presentes. Se já casou, ganhe R$ 8.000 de bodas.",
    aplicar: ({ alvo, x }) => {
      if (alvo.casado) return ganhar(alvo, x(8000));
      alvo.casado = true;
      return `${alvo.nome} se casou! ${ganhar(alvo, x(PRESENTE_DE_CASAMENTO))}`;
    },
  },
  {
    id: "danca", tipo: "boa", nome: "Dança das cadeiras", emoji: "🪑",
    texto: "Troque de emprego com o maior salário da mesa. Se já for o seu, ganhe R$ 6.000.",
    aplicar: ({ alvo, outros, x }) => {
      const topo = [...outros].sort((a, b) => b.salario - a.salario)[0];
      if (!topo || topo.salario <= alvo.salario) return ganhar(alvo, x(6000));
      [alvo.salario, topo.salario] = [topo.salario, alvo.salario];
      [alvo.profissao, topo.profissao] = [topo.profissao, alvo.profissao];
      return `${alvo.nome} e ${topo.nome} trocaram de emprego!`;
    },
  },
  {
    id: "chuva", tipo: "boa", nome: "Chuva de dinheiro", emoji: "💸", desafio: "chuva",
    texto: "Um malote abriu no céu! Pegue as notas antes que caiam: R$ 1.000 cada.",
    aplicar: ({ alvo, x, desempenho }) => ganhar(alvo, x(Math.round(desempenho * 12) * 1000)),
  },
  {
    id: "cofres", tipo: "boa", nome: "Os três cofres", emoji: "🗝️", desafio: "cofres",
    texto: "Escolha um cofre. Um tem R$ 15.000, outro R$ 8.000 e outro só R$ 3.000.",
    aplicar: ({ alvo, x, desempenho }) => ganhar(alvo, x(desempenho)),
  },
  {
    id: "freela", tipo: "boa", nome: "Trabalho por fora", emoji: "🧑‍💻",
    texto: "Um bico virou renda fixa: seu salário aumenta R$ 1.000.",
    aplicar: ({ alvo, x }) => {
      alvo.salario += x(1000);
      return `O salário de ${alvo.nome} subiu para ${reais(alvo.salario)}.`;
    },
  },
  {
    id: "cashback", tipo: "boa", nome: "Cashback inesperado", emoji: "💳",
    texto: "O banco devolveu R$ 4.000 em compras antigas.",
    aplicar: ({ alvo, x }) => ganhar(alvo, x(4000)),
  },
  {
    id: "bonus-familiar", tipo: "boa", nome: "Bônus da família", emoji: "👨‍👩‍👧‍👦",
    texto: "Receba R$ 2.000 por filho. Sem filhos? Ainda ganha R$ 2.000 de carinho.",
    aplicar: ({ alvo, x }) => ganhar(alvo, x(Math.max(1, alvo.filhos) * 2000)),
  },
  {
    id: "bazar", tipo: "boa", nome: "Bazar beneficente", emoji: "🛍️",
    texto: "Venda um item repetido por R$ 5.000. Sem item, um vizinho compra sua coleção de canecas por R$ 2.000.",
    aplicar: ({ alvo, x }) => {
      if (alvo.itens.length) {
        alvo.itens.pop();
        return ganhar(alvo, x(5000));
      }
      return ganhar(alvo, x(2000));
    },
  },
  {
    id: "premio-raspadinha", tipo: "boa", nome: "Raspadinha premiada", emoji: "🎟️",
    texto: "Você achou uma raspadinha premiada e ganhou R$ 7.000.",
    aplicar: ({ alvo, x }) => ganhar(alvo, x(7000)),
  },
  {
    id: "conta-de-luz", tipo: "ruim", nome: "Conta de luz assustadora", emoji: "💡",
    texto: "O ar-condicionado ficou ligado o mês inteiro. Pague R$ 4.000.",
    aplicar: ({ alvo, x }) => perder(alvo, x(4000)),
  },
  {
    id: "pneu-furado", tipo: "ruim", nome: "Pneu furado", emoji: "🛞",
    texto: "O estepe também estava murcho. O conserto custou R$ 3.000.",
    aplicar: ({ alvo, x }) => perder(alvo, x(3000)),
  },
  {
    id: "taxa-bancaria", tipo: "ruim", nome: "Taxa escondida", emoji: "🏦",
    texto: "O banco encontrou uma tarifa antiga. Pague R$ 2.000.",
    aplicar: ({ alvo, x }) => perder(alvo, x(2000)),
  },
  {
    id: "conserto-geladeira", tipo: "ruim", nome: "Geladeira pifou", emoji: "🧊",
    texto: "A assistência cobrou R$ 5.000 pelo conserto.",
    aplicar: ({ alvo, x }) => perder(alvo, x(5000)),
  },
  {
    id: "vazamento", tipo: "ruim", nome: "Vazamento no banheiro", emoji: "🚿",
    texto: "A água invadiu a casa. Pague R$ 6.000 ao encanador.",
    aplicar: ({ alvo, x }) => perder(alvo, x(6000)),
  },
  {
    id: "golpe", tipo: "ruim", nome: "Golpe do falso prêmio", emoji: "🎣",
    texto: "“Clique para resgatar.” Você clicou. Perca R$ 8.000.",
    aplicar: ({ alvo, x }) => perder(alvo, x(8000)),
  },
  {
    id: "celular", tipo: "ruim", nome: "Celular na privada", emoji: "🚽",
    texto: "E o arroz não resolveu. Perca R$ 5.000.",
    aplicar: ({ alvo, x }) => perder(alvo, x(5000)),
  },
  {
    id: "churrasco", tipo: "ruim", nome: "Churrasco por sua conta", emoji: "🍖",
    texto: "Você falou “deixa comigo” sem pensar. Pague R$ 3.000 a cada rival.",
    aplicar: ({ alvo, outros, x }) => {
      for (const o of outros) o.dinheiro += x(3000);
      alvo.dinheiro -= x(3000) * outros.length;
      return `${alvo.nome} bancou ${reais(x(3000) * outros.length)} de picanha.`;
    },
  },
  {
    id: "engarrafamento", tipo: "ruim", nome: "Engarrafamento", emoji: "🚧",
    texto: "Volte 3 casas sem ativar o destino e gaste R$ 3.000 de gasolina.",
    aplicar: ({ alvo, x }) => {
      alvo.posicao = Math.max(alvo.posicao - 3, 0);
      return `${alvo.nome} voltou para a casa ${alvo.posicao}. ${perder(alvo, x(3000))}`;
    },
  },
  {
    id: "soneca", tipo: "ruim", nome: "Só mais cinco minutos", emoji: "😴",
    texto: "Você dormiu demais. Perca a próxima vez e R$ 2.000.",
    aplicar: ({ alvo, x }) => {
      alvo.vezesParaPular += 1;
      return `${alvo.nome} não joga na próxima vez. ${perder(alvo, x(2000))}`;
    },
  },
  {
    id: "corte", tipo: "ruim", nome: "Corte de gastos", emoji: "✂️",
    texto: "A empresa cortou o cafezinho e R$ 1.500 do seu salário.",
    aplicar: ({ alvo, x }) => {
      alvo.salario = Math.max(1000, alvo.salario - x(1500));
      return `O salário de ${alvo.nome} caiu para ${reais(alvo.salario)}.`;
    },
  },
  {
    id: "mudanca", tipo: "ruim", nome: "Mudança desastrosa", emoji: "📦",
    texto: "A transportadora sumiu com tudo: perca seus itens. Sem itens, perca R$ 6.000.",
    aplicar: ({ alvo, x }) => {
      if (!alvo.itens.length) return perder(alvo, x(6000));
      alvo.itens = [];
      return `${alvo.nome} ficou sem nenhum item.`;
    },
  },
  {
    id: "visita", tipo: "ruim", nome: "Visita sem data de volta", emoji: "🛋️",
    texto: "O primo veio passar o fim de semana em março. Pague R$ 3.000, mais R$ 2.000 por filho.",
    aplicar: ({ alvo, x }) => perder(alvo, x(3000 + 2000 * alvo.filhos)),
  },
  {
    id: "leao", tipo: "ruim", nome: "O leão do imposto", emoji: "🦁", desafio: "leao",
    texto: "Pare o ponteiro no verde para escapar. Errou feio? São R$ 10.000.",
    aplicar: ({ alvo, x, desempenho }) =>
      desempenho >= 1 ? `${alvo.nome} escapou do leão!` : perder(alvo, x(Math.round((1 - desempenho) * 10) * 1000)),
  },
  {
    id: "boleto", tipo: "ruim", nome: "Boleto relâmpago", emoji: "🧾", desafio: "boleto",
    texto: "Vence em 5 segundos! Carimbe 20 vezes para pagar só a taxa, e não R$ 10.000.",
    aplicar: ({ alvo, x, desempenho }) => perder(alvo, x(10000 - Math.round(desempenho * 8) * 1000)),
  },
];

const PORID = new Map(CARTAS.map((c) => [c.id, c]));
export const cartaPorId = (id: string): Carta => {
  const carta = PORID.get(id);
  if (!carta) throw new Error(`Carta desconhecida: ${id}`);
  return carta;
};
