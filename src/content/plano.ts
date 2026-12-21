import type { ItemRotina, Rotina } from '../lib/types'
import { BLOCO, DIA_LIVRE, MOBILIDADE } from './projeto'

const cardio = (exId: string, minutos = 25): ItemRotina => ({
  exId, series: 1, repMin: 0, repMax: 0, descansoSeg: 0, minutos,
})

/** Rack com crossover e barra fixa (v1.7) */
export const CROSSOVER: ItemRotina = { exId: 'Cable_Crossover', series: 3, repMin: 10, repMax: 15, descansoSeg: 60, nota: 'de cima para baixo' }
export const BARRA_FIXA: ItemRotina = { exId: 'Pullups', series: 3, repMin: 5, repMax: 10, descansoSeg: 120, nota: '(com elástico ou só a descida, se precisar)' }

/** Core nos dias de superior: prancha (anti-extensão) e Pallof (anti-rotação) */
export const PRANCHA: ItemRotina = { exId: 'Plank', series: 3, repMin: 30, repMax: 45, descansoSeg: 45, unidade: 'seg' }
export const PALLOF: ItemRotina = { exId: 'Pallof_Press', series: 3, repMin: 10, repMax: 12, descansoSeg: 45, nota: 'cada lado' }

/** Circuito de core dos dias de cardio (~10 min, descanso curto) */
export const CIRCUITO_CORE: ItemRotina[] = [
  { exId: 'Cable_Crunch', series: 4, repMin: 10, repMax: 15, descansoSeg: 45, nota: 'com carga — suba o peso aos poucos' },
  { exId: 'Reverse_Crunch', series: 3, repMin: 12, repMax: 15, descansoSeg: 30 },
  { exId: 'Side_Bridge', series: 3, repMin: 30, repMax: 45, descansoSeg: 30, unidade: 'seg', nota: 'cada lado' },
]

/** Antebraço no dia de cardio (rápido, carga leve) */
export const PUNHO: ItemRotina[] = [
  { exId: 'Palms-Up_Dumbbell_Wrist_Curl_Over_A_Bench', series: 3, repMin: 15, repMax: 20, descansoSeg: 30, unilateral: true },
  { exId: 'Palms-Down_Dumbbell_Wrist_Curl_Over_A_Bench', series: 3, repMin: 15, repMax: 20, descansoSeg: 30, unilateral: true },
]

/**
 * Corrida progressiva (sábado). Começa alternando trote e caminhada e evolui até correr direto.
 * Sempre em ritmo de conversa — não é HIIT. Pensado para quem tem sensibilidade ao calor.
 */
export function faseCorrida(semana: number) {
  if (semana <= 2) return 'Fase 1: 8× (1 min trotando + 2 min caminhando) = 24 min'
  if (semana <= 4) return 'Fase 2: 8× (2 min trotando + 1 min caminhando) = 24 min'
  if (semana <= 6) return 'Fase 3: 5× (4 min trotando + 1 min caminhando) = 25 min'
  if (semana <= 8) return 'Fase 4: 2× (10 min trotando + 2 min caminhando) = 24 min'
  return 'Fase 5: 20-30 min de corrida contínua leve'
}
/** Caminhada inclinada na esteira ("incline walk"): gasta bem, sem impacto */
export const CAMINHADA_INCLINADA: ItemRotina = { ...cardio('Walking_Treadmill', 30), nota: 'inclinada: 8–12% de inclinação, 4,5–5,5 km/h, sem segurar no corrimão' }

export const CORRIDA: ItemRotina = { exId: 'Jogging_Treadmill', series: 1, repMin: 0, repMax: 0, descansoSeg: 0, minutos: 25, nota: 'fase-corrida' }

/** Meu plano — 4 dias de força + 2 de cardio leve, treino às 9h. */
export const PLANO: Rotina[] = [
  {
    id: 'plano-sup-a', nome: 'Superior A', subtitulo: BLOCO['plano-sup-a'].subtitulo, dias: [1], tipo: 'forca', progressaoPlano: false, ordem: 1,
    itens: BLOCO['plano-sup-a'].itens.map((x) => ({ ...x })),
  },
  {
    id: 'plano-inf-a', nome: 'Inferior A', subtitulo: BLOCO['plano-inf-a'].subtitulo, dias: [2], tipo: 'forca', progressaoPlano: false, ordem: 2,
    itens: BLOCO['plano-inf-a'].itens.map((x) => ({ ...x })),
  },
  {
    id: 'plano-cardio', nome: 'Cardio leve + core', subtitulo: '25-35 min moderado, zona 2 (bicicleta, elíptico ou caminhada inclinada) + abdômen e antebraço', dias: [3], tipo: 'cardio', ordem: 3,
    itens: [cardio('Bicycling_Stationary', 30), cardio('Elliptical_Trainer', 30), CAMINHADA_INCLINADA, ...CIRCUITO_CORE, ...PUNHO],
  },
  {
    id: 'plano-sup-b', nome: 'Superior B', subtitulo: BLOCO['plano-sup-b'].subtitulo, dias: [4], tipo: 'forca', progressaoPlano: false, ordem: 4,
    itens: BLOCO['plano-sup-b'].itens.map((x) => ({ ...x })),
  },
  {
    id: 'plano-inf-b', nome: 'Inferior B', subtitulo: BLOCO['plano-inf-b'].subtitulo, dias: [5], tipo: 'forca', progressaoPlano: false, ordem: 5,
    itens: BLOCO['plano-inf-b'].itens.map((x) => ({ ...x })),
  },
  {
    id: 'plano-corrida', nome: 'Corrida + core', subtitulo: 'Trote e caminhada progressivos, em ritmo de conversa + 10 min de abdômen', dias: [6], tipo: 'cardio', ordem: 6,
    itens: [CORRIDA, ...CIRCUITO_CORE],
  },
  {
    id: 'plano-livre', nome: 'Dia livre: peito de cima + bíceps', subtitulo: DIA_LIVRE.subtitulo, dias: [], tipo: 'forca', progressaoPlano: false, ordem: 7,
    itens: DIA_LIVRE.itens.map((x) => ({ ...x })),
  },
  {
    id: 'plano-mobilidade', nome: 'Mobilidade + respiração', subtitulo: MOBILIDADE.subtitulo, dias: [], tipo: 'forca', progressaoPlano: false, ordem: 8,
    itens: MOBILIDADE.itens.map((x) => ({ ...x })),
  },
]

/** 1ª versão dos dias de perna — usada para atualizar quem ainda não personalizou */
export const INF_A_V1 = ['Goblet_Squat', 'Stiff-Legged_Dumbbell_Deadlift', 'Dumbbell_Lunges', 'Butt_Lift_Bridge', 'Standing_Dumbbell_Calf_Raise', 'Crunches']
export const INF_B_V1 = ['Romanian_Deadlift', 'Split_Squat_with_Dumbbells', 'Dumbbell_Step_Ups', 'Dumbbell_Seated_One-Leg_Calf_Raise', 'Flat_Bench_Lying_Leg_Raise']

/** Exercícios da 1ª versão do Superior B — usados para atualizar quem ainda não personalizou */
export const SUP_B_V1 = ['Incline_Dumbbell_Press', 'Bent_Over_Two-Dumbbell_Row', 'Side_Lateral_Raise', 'Close-Grip_Front_Lat_Pulldown', 'Hammer_Curls', 'Triceps_Pushdown']

/**
 * Séries efetivas. Com "séries automáticas" ligadas: semanas 1-2 = 2 séries; da semana 3 = 3.
 * Na semana leve do projeto (deload), metade das séries.
 */
export function seriesDaSemana(item: ItemRotina, rotina: Rotina, semana: number, deload = false) {
  if (item.minutos) return 1
  const base = rotina.tipo === 'cardio' || !rotina.progressaoPlano ? item.series : semana <= 2 ? 2 : 3
  return deload ? Math.max(1, Math.ceil(base / 2)) : base
}

/** O que cada dia do Meu plano trabalha de diferente (mostrado em Treinos) */
export const FOCO_PLANO: Record<string, { foco: string; diferenca: string }> = {
  'plano-mobilidade': {
    foco: 'Ombros, coluna (gato-vaca e rotação), quadril e parte de trás da coxa, ponte de glúteo e dead bug para o quadril empinado (anteversão pélvica), terminando com 1,5–2 min de respiração 4-6 para baixar a ansiedade.',
    diferenca: 'Rotina de todo dia (aparece na tela Hoje): de manhã e como aquecimento antes do treino. Não cansa e não conta como treino na sequência. Estalinhos leves são normais; não force até doer.',
  },
  'plano-livre': {
    foco: 'Parte de cima do peito (supino e crucifixo a 30°, crossover de baixo para cima e flexão com os pés no banco), parte de baixo do bíceps, perto do cotovelo (rosca Scott e concentrada, com 1 série extra no esquerdo) e abdômen.',
    diferenca: 'Sem dia fixo: use num dia que sobrou (ex.: sábado, se já correu na sexta). Deixe 1–2 repetições sobrando para chegar inteiro no Superior A.',
  },
  'plano-sup-a': {
    foco: 'Peito (supino reto + crossover de cima para baixo), costas (puxada alta e remada), ombro lateral e posterior (elevação lateral + face pull) e braço com foco em antebraço: rosca alternada + francês com um braço, rosca martelo e farmer\'s walk.',
    diferenca: 'Braços trabalhados um de cada vez para corrigir o lado mais fraco (comece por ele; o outro faz as mesmas repetições). Bi-sets deixam o treino em ~65 min.',
  },
  'plano-sup-b': {
    foco: 'Peito alto (supino inclinado), costas (remada na polia e puxada supinada), ombro lateral (4 séries) e braço: rosca inclinada + tríceps na polia com um braço, rosca inversa (antebraço) e abdominal bicicleta.',
    diferenca: 'Mesmo estilo pesado do A, em outros ângulos. É o único dia com elevação lateral (ombro mais largo) e peito superior.',
  },
  'plano-inf-a': {
    foco: 'Quadríceps (agachamento goblet, afundo), posteriores (stiff) e panturrilha. Só 4 exercícios, ~30 min.',
    diferenca: 'Foco na frente da coxa. Curto de propósito para não pular. Fecha com elevação de joelhos no espaldar (abdômen inferior).',
  },
  'plano-inf-b': {
    foco: 'Posteriores e glúteos (terra romeno, ponte), uma perna de cada vez (búlgaro) e panturrilha sentada. Só 4 exercícios, ~30 min.',
    diferenca: 'Foco na parte de trás da coxa e glúteos. Fecha com abdominal crunch (com anilha quando ficar fácil).',
  },
  'plano-corrida': {
    foco: 'Corrida progressiva: começa alternando trote e caminhada e, a cada 2 semanas, o trote aumenta. Na semana 9 você corre 20-30 min direto. Depois, o mesmo circuito de core.',
    diferenca: 'Ritmo de conversa sempre. Calor: corra cedo, à noite ou na esteira com ventilador, e leve água. Se a fase pesar, repita a semana — não pule de fase.',
  },
  'plano-cardio': {
    foco: 'Coração e recuperação: 25-35 min em ritmo de conversa (bicicleta, elíptico OU caminhada inclinada na esteira — escolha um). Depois, circuito de core (abdominal na polia com carga, prancha lateral e abdominal reverso) e antebraço (flexão e extensão de punho).',
    diferenca: 'Cardio leve de propósito. O core aqui garante abdômen mesmo se você pular um dia de perna.',
  },
}
