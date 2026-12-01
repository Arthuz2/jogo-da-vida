export type TipoDeCasa =
  | "nada" | "ganho" | "gasto" | "pagamento" | "emprego"
  | "casamento" | "filho" | "destino" | "item" | "aposentadoria";

export interface Casa {
  texto: string;
  curto: string;
  emoji: string;
  tipo: TipoDeCasa;
  valor: number;
}

const casa = (texto: string, curto: string, emoji: string, tipo: TipoDeCasa, valor = 0): Casa =>
  ({ texto, curto, emoji, tipo, valor });
const pagamento = () => casa("Dia de pagamento", "Salário", "💵", "pagamento");
const destino = () => casa("Envelope do Destino", "Destino", "💌", "destino");
const item = () => casa("Você achou um item útil", "Item", "🎁", "item");

export const CASAS: Casa[] = [
  casa("Início da vida adulta", "Início", "🚪", "nada"),
  casa("Você recebeu uma proposta e mudou de emprego", "Emprego", "💼", "emprego"),
  destino(),
  casa("Comprou um carro usado", "Carro", "🚗", "gasto", 8000),
  destino(),
  item(),
  pagamento(),
  casa("Multa de trânsito", "Multa", "🚦", "gasto", 1500),
  casa("Dia do casamento", "Casamento", "💍", "casamento"),
  casa("Viagem de lua de mel", "Lua de mel", "🏝️", "gasto", 6000),
  destino(),
  casa("Promoção no trabalho", "Promoção", "📈", "ganho", 5000),
  casa("Nasceu um bebê na família", "Bebê", "👶", "filho", 1),
  destino(),
  pagamento(),
  casa("Curso técnico concluído", "Curso", "🎓", "ganho", 2000),
  casa("Comprou a casa própria", "Casa", "🏠", "gasto", 20000),
  casa("Nasceram gêmeos", "Gêmeos", "👯", "filho", 2),
  destino(),
  item(),
  casa("Consulta médica particular", "Consulta", "🩺", "gasto", 3000),
  destino(),
  casa("Ganhou na loteria", "Loteria", "🎰", "ganho", 15000),
  pagamento(),
  casa("Nasceu mais um bebê", "Bebê", "🍼", "filho", 1),
  destino(),
  casa("Reforma da casa", "Reforma", "🧱", "gasto", 9000),
  casa("O carro quebrou na estrada", "Conserto", "🔧", "gasto", 5000),
  destino(),
  item(),
  casa("Vendeu um imóvel", "Venda", "🔑", "ganho", 12000),
  pagamento(),
  destino(),
  casa("Viagem em família", "Viagem", "🧳", "gasto", 7000),
  destino(),
  casa("Aposentadoria", "Aposentar", "🏖️", "aposentadoria"),
];

export const ULTIMA_POSICAO = CASAS.length - 1;
