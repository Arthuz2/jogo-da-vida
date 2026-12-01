import { useState } from "react";
import { CUSTO_DA_FACULDADE, MAXIMO_DE_JOGADORES, MINIMO_DE_JOGADORES, reais } from "../jogo/regras";
import type { Inscricao as Dados } from "../jogo/partida";
import { VersoDaCarta } from "./Carta";
import { Pino } from "./Pino";

export function Inscricao({ aoComecar }: { aoComecar: (inscricoes: Dados[]) => void }) {
  const [lista, setLista] = useState<Dados[]>([
    { nome: "", faculdade: true },
    { nome: "", faculdade: false },
  ]);
  const mudar = (i: number, parte: Partial<Dados>) =>
    setLista(lista.map((d, k) => (k === i ? { ...d, ...parte } : d)));

  return (
    <main className="inscricao">
      <section className="apresentacao">
        <div className="leque" aria-hidden="true">
          <VersoDaCarta /><VersoDaCarta /><VersoDaCarta />
        </div>
        <h1>Envelope<br />do Destino</h1>
        <p>
          Gire, ande e viva a sua vida. Quando o envelope abrir, decida: ficar com a carta
          ou mandar para alguém? Vence quem se aposentar com o maior patrimônio.
        </p>
      </section>

      <form className="ficha" onSubmit={(ev) => { ev.preventDefault(); aoComecar(lista); }}>
        <h2>Quem vai jogar?</h2>
        {lista.map((d, i) => (
          <fieldset key={i}>
            <legend className="so-leitor">Jogador {i + 1}</legend>
            <div className="linha-nome">
              <Pino id={i} nome={d.nome || String(i + 1)} />
              <input
                value={d.nome} maxLength={12} placeholder={`Jogador ${i + 1}`}
                aria-label={`Nome do jogador ${i + 1}`}
                onChange={(ev) => mudar(i, { nome: ev.target.value })}
              />
              {lista.length > MINIMO_DE_JOGADORES && (
                <button type="button" className="botao-simples" aria-label={`Remover jogador ${i + 1}`}
                  onClick={() => setLista(lista.filter((_, k) => k !== i))}>✕</button>
              )}
            </div>
            <div className="caminhos">
              <button type="button" aria-pressed={d.faculdade} onClick={() => mudar(i, { faculdade: true })}>
                🎓 Faculdade<small>custa {reais(CUSTO_DA_FACULDADE)}, salário maior</small>
              </button>
              <button type="button" aria-pressed={!d.faculdade} onClick={() => mudar(i, { faculdade: false })}>
                🧰 Trabalhar já<small>sem custo, salário menor</small>
              </button>
            </div>
          </fieldset>
        ))}
        <div className="rodape-ficha">
          {lista.length < MAXIMO_DE_JOGADORES && (
            <button type="button" className="botao-simples"
              onClick={() => setLista([...lista, { nome: "", faculdade: false }])}>+ Adicionar jogador</button>
          )}
          <button className="botao">Começar partida</button>
        </div>
      </form>
    </main>
  );
}
