import { useEffect, useRef, useState } from "react";
import { cartaPorId, type Desafio as Tipo } from "../jogo/cartas";
import type { Estado } from "../jogo/partida";
import { reais } from "../jogo/regras";
import { tocar } from "../som";

type Terminar = (desempenho: number) => void;

const INSTRUCOES: Record<Tipo, string> = {
  chuva: "Toque nas notas antes que elas caiam. São 12, por 7 segundos.",
  cofres: "Escolha um cofre. Só dá para abrir um.",
  boleto: "Carimbe o boleto 20 vezes em 5 segundos.",
  leao: "Pare o ponteiro o mais perto possível do centro verde.",
};

export function Desafio({ estado, aoTerminar }: { estado: Estado; aoTerminar: Terminar }) {
  const [comecou, setComecou] = useState(false);
  const carta = cartaPorId(estado.jogada!.cartaId);
  const tipo = carta.desafio!;
  const alvo = estado.jogadores[estado.jogada!.alvo];
  return (
    <div className="desafio">
      <h2>{carta.emoji} {carta.nome}</h2>
      {!comecou ? (
        <>
          <p>{INSTRUCOES[tipo]}</p>
          <p><b>{alvo.nome}</b>, o controle é seu. Tudo pronto?</p>
          <button className="botao" onClick={() => setComecou(true)}>Começar</button>
        </>
      ) : tipo === "chuva" ? <Chuva aoTerminar={aoTerminar} />
        : tipo === "cofres" ? <Cofres premios={estado.cofres} aoTerminar={aoTerminar} />
        : tipo === "boleto" ? <Boleto aoTerminar={aoTerminar} />
        : <Leao aoTerminar={aoTerminar} />}
    </div>
  );
}

const NOTAS = 12;

function Chuva({ aoTerminar }: { aoTerminar: Terminar }) {
  const [notas] = useState(() => Array.from({ length: NOTAS }, (_, i) => ({
    x: 4 + Math.random() * 80, atraso: (i / NOTAS) * 4.6, duracao: 1.7 + Math.random() * 0.7,
  })));
  const [pegas, setPegas] = useState<number[]>([]);
  const total = useRef(0);
  total.current = pegas.length;
  const terminar = useRef(aoTerminar);
  terminar.current = aoTerminar;

  useEffect(() => {
    const t = setTimeout(() => terminar.current(total.current / NOTAS), 7200);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <p className="contador">{reais(pegas.length * 1000)}</p>
      <div className="ceu">
        {notas.map((n, i) => !pegas.includes(i) && (
          <button key={i} className="nota" aria-label="Pegar nota"
            style={{ left: `${n.x}%`, animationDelay: `${n.atraso}s`, animationDuration: `${n.duracao}s` }}
            onPointerDown={() => { tocar("clique"); setPegas((p) => (p.includes(i) ? p : [...p, i])); }}
            onClick={() => setPegas((p) => (p.includes(i) ? p : [...p, i]))}>💵</button>
        ))}
      </div>
    </>
  );
}

function Cofres({ premios, aoTerminar }: { premios: number[]; aoTerminar: Terminar }) {
  const [aberto, setAberto] = useState<number | null>(null);
  return (
    <>
      <div className="cofres">
        {premios.map((p, i) => (
          <button key={i} disabled={aberto !== null} className={aberto === i ? "escolhido" : ""}
            onClick={() => { tocar("virar"); setAberto(i); }}>
            <span aria-hidden="true">{aberto === null ? "🔒" : "🔓"}</span>
            <b>{aberto === null ? `Cofre ${i + 1}` : reais(p)}</b>
          </button>
        ))}
      </div>
      {aberto !== null && <button className="botao" autoFocus onClick={() => aoTerminar(premios[aberto])}>Pegar o dinheiro</button>}
    </>
  );
}

const CARIMBOS = 20;

function Boleto({ aoTerminar }: { aoTerminar: Terminar }) {
  const [toques, setToques] = useState(0);
  const [tempo, setTempo] = useState(5);
  const total = useRef(0);
  const acabou = useRef(false);
  const terminar = useRef(aoTerminar);
  terminar.current = aoTerminar;
  const fechar = () => {
    if (acabou.current) return;
    acabou.current = true;
    terminar.current(Math.min(1, total.current / CARIMBOS));
  };

  useEffect(() => {
    const fim = performance.now() + 5000;
    const t = setInterval(() => {
      const falta = Math.max(0, fim - performance.now());
      setTempo(falta / 1000);
      if (falta === 0) { clearInterval(t); fechar(); }
    }, 50);
    return () => clearInterval(t);
  }, []);

  return (
    <>
      <p className="contador">{tempo.toFixed(1).replace(".", ",")} s</p>
      <button className="boleto" onClick={() => {
        tocar("clique");
        total.current += 1;
        setToques(total.current);
        if (total.current >= CARIMBOS) fechar();
      }}>
        <span key={toques} className="batida">{toques}/{CARIMBOS}</span>
        Carimbar
      </button>
      <div className="barra"><i style={{ width: `${(toques / CARIMBOS) * 100}%` }} /></div>
    </>
  );
}

function Leao({ aoTerminar }: { aoTerminar: Terminar }) {
  const ponteiro = useRef<HTMLElement>(null);
  const posicao = useRef(0);
  const [nota, setNota] = useState<number | null>(null);

  useEffect(() => {
    if (nota !== null) return;
    const inicio = performance.now();
    let quadro = 0;
    const andar = (agora: number) => {
      const ciclo = ((agora - inicio) / 800) % 2;
      posicao.current = ciclo < 1 ? ciclo : 2 - ciclo;
      if (ponteiro.current) ponteiro.current.style.left = `${posicao.current * 100}%`;
      quadro = requestAnimationFrame(andar);
    };
    quadro = requestAnimationFrame(andar);
    return () => cancelAnimationFrame(quadro);
  }, [nota]);

  const parar = () => {
    const distancia = Math.abs(posicao.current - 0.5);
    tocar("clique");
    setNota(distancia <= 0.07 ? 1 : distancia <= 0.22 ? 0.5 : 0);
  };

  return (
    <>
      <div className="medidor"><i ref={ponteiro} /><span aria-hidden="true">🦁</span></div>
      {nota === null
        ? <button className="botao" onClick={parar}>Parar!</button>
        : <>
            <p aria-live="polite"><b>{nota === 1 ? "Escapou!" : nota === 0.5 ? "Por pouco: ele mordeu metade." : "O leão pegou você."}</b></p>
            <button className="botao" autoFocus onClick={() => aoTerminar(nota)}>Ver o resultado</button>
          </>}
    </>
  );
}
