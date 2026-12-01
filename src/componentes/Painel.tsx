import { ITENS } from "../jogo/itens";
import type { Estado } from "../jogo/partida";
import { reais } from "../jogo/regras";
import { Pino } from "./Pino";

export function Painel({ estado }: { estado: Estado }) {
  return (
    <ul className="painel">
      {estado.jogadores.map((j) => (
        <li key={j.id} className={j.id === estado.vez ? "ativo" : ""}>
          <Pino id={j.id} nome={j.nome} />
          <div className="dados">
            <b>{j.nome}</b>
            <small>{j.aposentado ? "Aposentou-se 🏖️" : `${j.profissao}, ${reais(j.salario)}`}</small>
          </div>
          <div className="saldo">
            <b key={j.dinheiro} className={j.dinheiro < 0 ? "negativo" : ""}>{reais(j.dinheiro)}</b>
            <small>
              {j.casado && <span title="Casamento">💍</span>}
              {j.filhos > 0 && <span title="Filhos">👶{j.filhos}</span>}
              {j.itens.map((item, i) => <span key={i} title={`${ITENS[item].nome}: ${ITENS[item].texto}`}>{ITENS[item].emoji}</span>)}
            </small>
          </div>
        </li>
      ))}
    </ul>
  );
}
