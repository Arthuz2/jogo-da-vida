import { useEffect, useReducer, useState } from "react";
import { Inscricao } from "./componentes/Inscricao";
import { Mesa } from "./componentes/Mesa";
import { Placar } from "./componentes/Placar";
import { criarPartida, reduzir, type Acao, type Estado } from "./jogo/partida";

const CHAVE = "envelope-do-destino:v2";

type AcaoDoApp = Acao | { tipo: "COMECAR"; partida: Estado } | { tipo: "SAIR" };

function redutor(estado: Estado | null, acao: AcaoDoApp): Estado | null {
  if (acao.tipo === "COMECAR") return acao.partida;
  if (acao.tipo === "SAIR") return null;
  return estado && reduzir(estado, acao);
}

function carregar(): Estado | null {
  try {
    return JSON.parse(localStorage.getItem(CHAVE) ?? "null") as Estado | null;
  } catch {
    return null;
  }
}

export function App() {
  const [estado, despachar] = useReducer(redutor, null, carregar);
  const [partida, setPartida] = useState(0);

  useEffect(() => {
    try {
      if (estado) localStorage.setItem(CHAVE, JSON.stringify(estado));
      else localStorage.removeItem(CHAVE);
    } catch {
      return;
    }
  }, [estado]);

  if (!estado) {
    return (
      <Inscricao
        aoComecar={(inscricoes) => {
          setPartida((n) => n + 1);
          despachar({ tipo: "COMECAR", partida: criarPartida(inscricoes) });
        }}
      />
    );
  }
  const sair = () => despachar({ tipo: "SAIR" });
  if (estado.fase === "fim") return <Placar estado={estado} aoSair={sair} />;
  return <Mesa key={partida} estado={estado} agir={despachar} aoSair={sair} />;
}
