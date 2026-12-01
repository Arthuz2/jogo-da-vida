export interface Profissao {
  nome: string;
  salario: number;
}

export const COM_FACULDADE: Profissao[] = [
  { nome: "Engenharia", salario: 12000 },
  { nome: "Medicina", salario: 15000 },
  { nome: "Análise de Sistemas", salario: 10000 },
  { nome: "Advocacia", salario: 11000 },
];

export const SEM_FACULDADE: Profissao[] = [
  { nome: "Vendas", salario: 4000 },
  { nome: "Mecânica", salario: 5000 },
  { nome: "Atendimento", salario: 3500 },
  { nome: "Transporte", salario: 4500 },
];
