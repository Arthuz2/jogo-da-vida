let contexto: AudioContext | null = null;
let mudo = false;

export const silenciar = (valor: boolean): void => { mudo = valor; };

function nota(frequencia: number, inicio: number, duracao: number, forma: OscillatorType, volume = 0.08): void {
  if (!contexto) return;
  const t = contexto.currentTime + inicio;
  const osc = contexto.createOscillator();
  const ganho = contexto.createGain();
  osc.type = forma;
  osc.frequency.value = frequencia;
  ganho.gain.setValueAtTime(volume, t);
  ganho.gain.exponentialRampToValueAtTime(0.0001, t + duracao);
  osc.connect(ganho).connect(contexto.destination);
  osc.start(t);
  osc.stop(t + duracao);
}

const SONS = {
  passo: () => nota(520, 0, 0.07, "triangle"),
  clique: () => nota(760, 0, 0.05, "square", 0.04),
  virar: () => [300, 420, 560].forEach((f, i) => nota(f, i * 0.06, 0.1, "triangle")),
  boa: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.09, 0.25, "triangle", 0.12)),
  ruim: () => [220, 196, 147].forEach((f, i) => nota(f, i * 0.16, 0.3, "sawtooth", 0.07)),
};

export function tocar(som: keyof typeof SONS): void {
  if (mudo) return;
  try {
    contexto ??= new AudioContext();
    void contexto.resume();
    SONS[som]();
  } catch {
    return;
  }
}
