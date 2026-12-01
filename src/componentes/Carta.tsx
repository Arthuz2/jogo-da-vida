import { motion } from "motion/react";
import { cartaPorId } from "../jogo/cartas";

export function VersoDaCarta() {
  return <div className="carta verso"><span>?</span></div>;
}

export function FrenteDaCarta({ id }: { id: string }) {
  const carta = cartaPorId(id);
  return (
    <div className={`carta frente ${carta.tipo}`}>
      <span className="carimbo">{carta.tipo === "boa" ? "Boa" : "Ruim"}</span>
      <span className="ilustracao" aria-hidden="true">{carta.emoji}</span>
      <strong>{carta.nome}</strong>
      <p>{carta.texto}</p>
      {carta.desafio && <span className="etiqueta">Desafio</span>}
    </div>
  );
}

export function CartaVirando({ id, aoVirar }: { id: string; aoVirar: () => void }) {
  return (
    <div className="palco-carta">
      <motion.div
        className="carta-3d"
        initial={{ rotateY: 0, y: 140, scale: 0.6 }}
        animate={{ rotateY: [0, 0, 0, 180], rotateZ: [0, -5, 5, 0], y: 0, scale: [0.6, 1, 1.12, 1] }}
        transition={{ duration: 1.5, times: [0, 0.35, 0.6, 1], ease: "easeInOut" }}
        onAnimationComplete={aoVirar}
      >
        <div className="face"><VersoDaCarta /></div>
        <div className="face face-frente"><FrenteDaCarta id={id} /></div>
      </motion.div>
    </div>
  );
}
