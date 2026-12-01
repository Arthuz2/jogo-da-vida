import confetti from "canvas-confetti";
import { motion } from "motion/react";
import { useEffect } from "react";
import { patrimonio } from "../jogo/jogador";
import { classificacao, type Estado } from "../jogo/partida";
import { reais } from "../jogo/regras";
import { Pino } from "./Pino";
import { Tabuleiro } from "./Tabuleiro";

export function Placar({ estado, aoSair }: { estado: Estado; aoSair: () => void }) {
  const lista = classificacao(estado);
  const melhor = patrimonio(lista[0]);
  const vencedores = lista.filter((j) => patrimonio(j) === melhor);

  useEffect(() => {
    void confetti({ particleCount: 180, spread: 110, origin: { y: 0.3 }, disableForReducedMotion: true });
  }, []);

  return (
    <main className="placar">
      <h1>{vencedores.length > 1 ? `Empate: ${vencedores.map((j) => j.nome).join(" e ")}!` : `${lista[0].nome} venceu!`}</h1>
      <ol>
        {lista.map((j, i) => (
          <motion.li key={j.id} initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 * (lista.length - i) }}>
            <span className="lugar">{lista.findIndex((o) => patrimonio(o) === patrimonio(j)) + 1}º</span>
            <Pino id={j.id} nome={j.nome} />
            <div className="dados">
              <b>{j.nome}</b>
              <small>{j.profissao}, {reais(j.dinheiro)} em dinheiro, filhos: {j.filhos}, cartas: {j.cartasRecebidas}</small>
            </div>
            <b className="total">{reais(patrimonio(j))}</b>
          </motion.li>
        ))}
      </ol>
      <p>O patrimônio soma o dinheiro, R$ 10.000 por casamento e R$ 5.000 por filho.</p>
      <section className="mapa-final" aria-label="Mapa completo da partida">
        <Tabuleiro estado={estado} />
      </section>
      <button className="botao" onClick={aoSair}>Jogar de novo</button>
    </main>
  );
}
