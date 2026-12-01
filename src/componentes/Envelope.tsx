import confetti from "canvas-confetti";
import { AnimatePresence, motion, useAnimationControls, type PanInfo } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cartaPorId } from "../jogo/cartas";
import {
  alvosPossiveis, contagem, jogadorDaVez, multiplicador, podeArriscar, reacoes,
  type Acao, type Estado,
} from "../jogo/partida";
import { tocar } from "../som";
import { CartaVirando, FrenteDaCarta, VersoDaCarta } from "./Carta";
import { Desafio } from "./Desafios";
import { Pino } from "./Pino";

interface Props { estado: Estado; agir: (acao: Acao) => void }

export function Envelope({ estado, agir }: Props) {
  const tela = useRef<HTMLDivElement>(null);
  const tremor = useAnimationControls();

  useEffect(() => { tela.current?.focus(); }, [estado.fase]);

  const celebrar = () => {
    if (cartaPorId(estado.jogada!.cartaId).tipo === "boa") {
      tocar("boa");
      void confetti({
        particleCount: 110, spread: 80, origin: { y: 0.55 }, disableForReducedMotion: true, zIndex: 60,
        colors: ["#13804f", "#f6bd2b", "#ffffff", "#1769c9"],
      });
    } else {
      tocar("ruim");
      void tremor.start({ x: [0, -14, 12, -9, 6, 0], transition: { duration: 0.45 } });
    }
  };

  return (
    <motion.div className="cortina" ref={tela} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Envelope do Destino"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onKeyDown={(ev) => {
        if (ev.key !== "Tab") return;
        const focaveis = ev.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled)");
        const primeiro = focaveis[0];
        const ultimo = focaveis[focaveis.length - 1];
        if (!primeiro) return ev.preventDefault();
        if (ev.shiftKey && (document.activeElement === primeiro || document.activeElement === tela.current)) {
          ev.preventDefault(); ultimo.focus();
        } else if (!ev.shiftKey && document.activeElement === ultimo) {
          ev.preventDefault(); primeiro.focus();
        }
      }}>
      <motion.div className="palco" animate={tremor}>
        {estado.sequencia > 0 && estado.fase !== "desafio" && (
          <motion.p className="sequencia" initial={{ scale: 2, rotate: -8 }} animate={{ scale: 1, rotate: -3 }}>
            🔥 Sequência: dinheiro ×{multiplicador(estado.sequencia).toLocaleString("pt-BR")}
          </motion.p>
        )}
        {estado.fase === "envelope" && <Escolha key={estado.envelope.length} estado={estado} agir={agir} />}
        {estado.fase === "revelada" && <Revelacao key={estado.jogada!.cartaId} estado={estado} agir={agir} aoVirar={celebrar} />}
        {estado.fase === "desafio" && (
          <Desafio key={estado.jogada!.cartaId} estado={estado}
            aoTerminar={(desempenho) => agir({ tipo: "FIM_DO_DESAFIO", desempenho })} />
        )}
        {estado.fase === "resultado" && <Resultado estado={estado} agir={agir} />}
      </motion.div>
    </motion.div>
  );
}

function Escolha({ estado, agir }: Props) {
  const alvos = alvosPossiveis(estado);
  const jogador = jogadorDaVez(estado);
  const refs = useRef(new Map<number, HTMLButtonElement>());
  const [sobre, setSobre] = useState<number | null>(null);
  const restantes = estado.envelope.length;

  const alvoEm = (info: PanInfo): number | null => {
    const x = info.point.x - window.scrollX;
    const y = info.point.y - window.scrollY;
    for (const [id, el] of refs.current) {
      const r = el.getBoundingClientRect();
      if (x >= r.left - 12 && x <= r.right + 12 && y >= r.top - 12 && y <= r.bottom + 12) return id;
    }
    return null;
  };
  const entregar = (alvo: number) => { tocar("virar"); agir({ tipo: "ENTREGAR", alvo }); };

  return (
    <>
      <h2>{jogador.nome}, para quem vai a próxima carta?</h2>
      <p className="contagem">
        No envelope: <b className="cor-boa">{contagem(estado, "boa")}</b> e{" "}
        <b className="cor-ruim">{contagem(estado, "ruim")}</b>
      </p>

      <div className="envelope">
        <div className="fundo-envelope" />
        <motion.div className="aba" initial={{ rotateX: 0 }} animate={{ rotateX: 180 }} transition={{ duration: 0.5, delay: 0.15 }} />
        {estado.envelope.slice(1).map((_, i) => (
          <motion.div key={i} className="no-envelope" initial={{ y: 90 }}
            animate={{ y: -22, rotate: (i % 2 ? 1 : -1) * (6 + i * 3), x: (i % 2 ? 1 : -1) * (14 + i * 10) }}
            transition={{ delay: 0.45 + i * 0.05, type: "spring" }}>
            <VersoDaCarta />
          </motion.div>
        ))}
        <motion.div className="no-envelope de-cima" drag dragSnapToOrigin whileDrag={{ scale: 0.8, rotate: -5, zIndex: 40 }}
          whileHover={{ scale: 1.04 }} initial={{ y: 90 }} animate={{ y: -34 }} transition={{ delay: 0.55, type: "spring" }}
          onDrag={(_, info) => setSobre(alvoEm(info))}
          onDragEnd={(_, info) => {
            const alvo = alvoEm(info);
            setSobre(null);
            if (alvo !== null) entregar(alvo);
          }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={String(estado.espiando)} initial={{ rotateY: 90 }} animate={{ rotateY: 0 }} exit={{ rotateY: -90 }} transition={{ duration: 0.2 }}>
              {estado.espiando ? <FrenteDaCarta id={estado.envelope[0]} /> : <VersoDaCarta />}
            </motion.div>
          </AnimatePresence>
        </motion.div>
        {!estado.espiando && <div className="bolso-envelope" />}
      </div>

      <p className="dica">Arraste a carta até alguém ou toque no nome.</p>
      <div className="alvos">
        {alvos.map((j) => (
          <button key={j.id} className={`alvo ${sobre === j.id ? "sobre" : ""}`} onClick={() => entregar(j.id)}
            ref={(el) => { if (el) refs.current.set(j.id, el); else refs.current.delete(j.id); }}>
            <Pino id={j.id} nome={j.nome} />
            <span><b>{j.id === estado.vez ? "Ficar com ela" : j.nome}</b>
              <small>{j.id === estado.vez ? "se for boa, joga de novo" : "mandar a carta"}</small></span>
          </button>
        ))}
      </div>
      {jogador.itens.includes("lupa") && !estado.espiando && (
        <button className="botao-simples claro" onClick={() => { tocar("virar"); agir({ tipo: "USAR_LUPA" }); }}>
          🔍 Usar a Lupa e espiar {restantes > 1 ? "a próxima" : "a última"} carta
        </button>
      )}
    </>
  );
}

function Revelacao({ estado, agir, aoVirar }: Props & { aoVirar: () => void }) {
  const [virada, setVirada] = useState(false);
  const jogada = estado.jogada!;
  const alvo = estado.jogadores[jogada.alvo];
  const carta = cartaPorId(jogada.cartaId);
  const { seguro, espelho } = reacoes(estado);
  return (
    <>
      <h2 aria-live="polite">{virada ? `${carta.nome} para ${alvo.nome}` : `Carta para ${alvo.nome}…`}</h2>
      <CartaVirando id={jogada.cartaId} aoVirar={() => { setVirada(true); aoVirar(); }} />
      <div className={`botoes ${virada ? "" : "invisivel"}`}>
        {espelho && <button className="botao alternativo" disabled={!virada} onClick={() => { tocar("virar"); agir({ tipo: "USAR_ESPELHO" }); }}>
          🪞 Devolver para {estado.jogadores[jogada.remetente].nome}</button>}
        {seguro && <button className="botao alternativo" disabled={!virada} onClick={() => agir({ tipo: "USAR_SEGURO" })}>🛡️ Usar o Seguro</button>}
        <button className="botao" disabled={!virada} onClick={() => agir({ tipo: "ACEITAR" })}>
          {carta.desafio ? "Encarar o desafio" : carta.tipo === "boa" ? "Receber" : "Aceitar o prejuízo"}
        </button>
      </div>
    </>
  );
}

function Resultado({ estado, agir }: Props) {
  const jogada = estado.jogada!;
  const proximo = multiplicador(estado.sequencia + 1).toLocaleString("pt-BR");
  const arriscar = podeArriscar(estado);
  return (
    <>
      <h2 aria-live="polite">{jogada.resultado}</h2>
      <motion.div initial={{ scale: 1 }} animate={{ scale: 0.92 }} className={jogada.anulada ? "anulada" : ""}>
        <FrenteDaCarta id={jogada.cartaId} />
      </motion.div>
      {arriscar && (
        <p className="contagem">
          Arriscar vale <b>×{proximo}</b>, para o bem e para o mal. Só uma carta boa para você mantém a jogada extra. No envelope:{" "}
          <b className="cor-boa">{contagem(estado, "boa")}</b> e <b className="cor-ruim">{contagem(estado, "ruim")}</b>.
        </p>
      )}
      <div className="botoes">
        {arriscar && <button className="botao alternativo" onClick={() => { tocar("clique"); agir({ tipo: "ARRISCAR" }); }}>🔥 Arriscar mais uma (×{proximo})</button>}
        <button className="botao" onClick={() => agir({ tipo: "CONTINUAR" })}>{estado.jogaDeNovo ? "Parar e jogar de novo" : "Continuar"}</button>
      </div>
    </>
  );
}
