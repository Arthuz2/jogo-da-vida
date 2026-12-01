import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { Estado } from "../jogo/partida";
import { Pino } from "./Pino";

function useColunas(): number {
  const consulta = "(min-width: 760px)";
  const [largo, setLargo] = useState(() => matchMedia(consulta).matches);
  useEffect(() => {
    const m = matchMedia(consulta);
    const ouvir = () => setLargo(m.matches);
    m.addEventListener("change", ouvir);
    return () => m.removeEventListener("change", ouvir);
  }, []);
  return largo ? 9 : 6;
}

export function Tabuleiro({ estado }: { estado: Estado }) {
  const colunas = useColunas();
  return (
    <ol className="tabuleiro" style={{ gridTemplateColumns: `repeat(${colunas}, minmax(0, 1fr))` }}>
      {estado.casas.map((casa, i) => {
        const linha = Math.floor(i / colunas);
        const passo = i % colunas;
        const volta = linha % 2 === 1;
        const coluna = volta ? colunas - 1 - passo : passo;
        const direcao = i === estado.casas.length - 1 ? "" : passo === colunas - 1 ? "baixo" : volta ? "esquerda" : "direita";
        const aqui = estado.jogadores.filter((j) => j.posicao === i);
        const atual = estado.jogadores[estado.vez].posicao === i;
        const revelada = estado.casasReveladas[i];
        return (
          <li key={i} className={`casa ${revelada ? casa.tipo : "oculta"} ${direcao} ${atual ? "atual" : ""}`}
            style={{ gridColumn: coluna + 1, gridRow: linha + 1 }} title={revelada ? casa.texto : "Casa misteriosa"}>
            <div className="selo">
              <span className="numero">{i}</span>
              {revelada
                ? <><span className="emoji" aria-hidden="true">{casa.emoji}</span><span className="nome-casa">{casa.curto}</span></>
                : <span className="emoji interrogação" aria-label="Casa não revelada">?</span>}
            </div>
            <div className="pinos">
              {aqui.map((j) => (
                <motion.div key={j.id} layoutId={`pino-${j.id}`} title={j.nome}
                  transition={{ type: "spring", stiffness: 420, damping: 26 }}>
                  <Pino id={j.id} nome={j.nome} />
                </motion.div>
              ))}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
