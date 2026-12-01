import { motion } from "motion/react";
import { MAIOR_NUMERO_DA_ROLETA } from "../jogo/regras";

const FATIA = 360 / MAIOR_NUMERO_DA_ROLETA;
const ponto = (graus: number, raio: number) => {
  const r = ((graus - 90) * Math.PI) / 180;
  return [50 + raio * Math.cos(r), 50 + raio * Math.sin(r)];
};

export function Roleta({ numero, giros }: { numero: number; giros: number }) {
  const angulo = giros * 360 * 4 - (numero - 1) * FATIA;
  return (
    <div className="roleta" role="img" aria-label={giros ? `Roleta: ${numero}` : "Roleta"}>
      <motion.svg viewBox="0 0 100 100" initial={{ rotate: angulo }} animate={{ rotate: angulo }}
        transition={{ duration: 1.5, ease: [0.15, 0.7, 0.2, 1] }}>
        {Array.from({ length: MAIOR_NUMERO_DA_ROLETA }, (_, i) => {
          const [x1, y1] = ponto((i - 0.5) * FATIA, 48);
          const [x2, y2] = ponto((i + 0.5) * FATIA, 48);
          const [tx, ty] = ponto(i * FATIA, 33);
          return (
            <g key={i}>
              <path d={`M50 50L${x1} ${y1}A48 48 0 0 1 ${x2} ${y2}Z`} fill={i % 2 ? "#fff" : "#16325c"} stroke="#16325c" strokeWidth="1.5" />
              <text x={tx} y={ty} transform={`rotate(${i * FATIA} ${tx} ${ty})`} textAnchor="middle" dominantBaseline="central"
                fill={i % 2 ? "#16325c" : "#fff"} fontSize="15" fontFamily="Alfa Slab One">{i + 1}</text>
            </g>
          );
        })}
        <circle cx="50" cy="50" r="9" fill="#f6bd2b" stroke="#16325c" strokeWidth="1.5" />
      </motion.svg>
    </div>
  );
}
