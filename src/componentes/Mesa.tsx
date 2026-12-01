import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { contagem, jogadorDaVez, type Acao, type Estado } from "../jogo/partida";
import { silenciar, tocar } from "../som";
import { Envelope } from "./Envelope";
import { Painel } from "./Painel";
import { Roleta } from "./Roleta";
import { Tabuleiro } from "./Tabuleiro";

interface Props { estado: Estado; agir: (acao: Acao) => void; aoSair: () => void }

export function Mesa({ estado, agir, aoSair }: Props) {
  const { fase, passos } = estado;
  const [mudo, setMudo] = useState(false);
  const [saindo, setSaindo] = useState(false);
  const jogador = jogadorDaVez(estado);
  const casa = estado.casas[jogador.posicao];
  const noEnvelope = ["envelope", "revelada", "desafio", "resultado"].includes(fase);

  useEffect(() => {
    if (fase === "girando") {
      const t = setTimeout(() => agir({ tipo: "ROLETA_PAROU" }), 1700);
      return () => clearTimeout(t);
    }
    if (fase === "andando") {
      const t = setTimeout(() => { tocar("passo"); agir({ tipo: "PASSO" }); }, 320);
      return () => clearTimeout(t);
    }
  }, [fase, passos, agir]);

  return (
    <div className="mesa">
      <header>
        <h1>Envelope do Destino</h1>
        <div className="resumo-envelope">
          💌 {estado.envelope.length
            ? <><b className="cor-boa">{contagem(estado, "boa")}</b> <b className="cor-ruim">{contagem(estado, "ruim")}</b></>
            : "envelope vazio"}
        </div>
        <button className="botao-simples" aria-pressed={mudo} aria-label={mudo ? "Ligar som" : "Desligar som"}
          onClick={() => { silenciar(!mudo); setMudo(!mudo); }}>{mudo ? "🔇" : "🔊"}</button>
        {saindo
          ? <><button className="botao-simples perigo" onClick={aoSair}>Encerrar mesmo</button>
              <button className="botao-simples" onClick={() => setSaindo(false)}>Voltar</button></>
          : <button className="botao-simples" onClick={() => setSaindo(true)}>Nova partida</button>}
      </header>

      <div className="area">
        <Tabuleiro estado={estado} />
        <aside>
          <Painel estado={estado} />
          <section className="controle" aria-live="polite">
            <Roleta numero={estado.numero} giros={estado.giros} />
            <div className="acao">
              <h2>Vez de {jogador.nome}</h2>
              {estado.aviso && <p>{estado.aviso}</p>}
              {fase === "andando" && <p>Andando… faltam {passos}.</p>}
              <button className="botao" disabled={fase !== "roleta"}
                onClick={() => { tocar("clique"); agir({ tipo: "GIRAR" }); }}>
                {fase === "girando" ? "Girando…" : "Girar a roleta"}
              </button>
            </div>
          </section>
        </aside>
      </div>

      <AnimatePresence>
        {fase === "casa" && (
          <motion.div className="cortina popup-casa-cortina" role="dialog" aria-modal="true"
            aria-labelledby="titulo-popup-casa" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.section className="ficha popup-casa" initial={{ scale: 0.9, y: 16 }} animate={{ scale: 1, y: 0 }}>
              <h2 id="titulo-popup-casa">{jogador.nome}</h2>
              <p className="nome-da-casa">{casa.emoji} {casa.texto}</p>
              {estado.mensagens.length
                ? estado.mensagens.map((mensagem, i) => <p key={i}>{mensagem}</p>)
                : <p>Nada aconteceu por aqui.</p>}
              <button className="botao" autoFocus onClick={() => agir({ tipo: "CONTINUAR" })}>Continuar</button>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {noEnvelope && <Envelope key="envelope" estado={estado} agir={agir} />}
      </AnimatePresence>
    </div>
  );
}
