/**
 * Projeto Físico Atlético — bloco de 12 semanas (depois do 1º mês de adaptação).
 * Objetivo: perder gordura ganhando músculo, com foco em "formato em V"
 * (ombros largos, costas largas, peito cheio, cintura menor) sem deixar a perna para trás.
 */
import type { ItemRotina } from '../lib/types'

const i = (exId: string, series: number, repMin: number, repMax: number, descansoSeg: number, extra: Partial<ItemRotina> = {}): ItemRotina =>
  ({ exId, series, repMin, repMax, descansoSeg, ...extra })

/** Treinos de força do bloco (séries fixas: 4 nos grandes, 3 nos acessórios) */
export const BLOCO = {
  'plano-sup-a': {
    subtitulo: 'Peito, costas em largura, ombros, braço + antebraço e abdômen inferior/oblíquos (~70 min)',
    itens: [
      i('Dumbbell_Bench_Press', 4, 6, 10, 120),
      i('Wide-Grip_Lat_Pulldown', 4, 8, 12, 120),
      i('Cable_Crossover', 3, 12, 15, 60, { nota: 'de cima para baixo' }),
      i('One-Arm_Dumbbell_Row', 3, 8, 12, 90, { unilateral: true, nota: 'comece pelo lado esquerdo' }),
      i('Side_Lateral_Raise', 4, 12, 20, 45, { nota: '· bi-set com o face pull' }),
      i('Face_Pull', 3, 15, 20, 60, { nota: '· logo depois da elevação lateral' }),
      i('Dumbbell_Alternate_Bicep_Curl', 3, 8, 12, 45, { unilateral: true, extraLadoFraco: 1, nota: '· bi-set com o francês' }),
      i('Dumbbell_One-Arm_Triceps_Extension', 3, 10, 12, 60, { unilateral: true, extraLadoFraco: 1, nota: '· logo depois da rosca' }),
      i('Alternate_Hammer_Curl', 3, 10, 12, 60, { unilateral: true }),
      i('forja_segurar_halteres', 3, 30, 40, 60, { unidade: 'seg', nota: 'halteres pesados (farmer walk, se tiver espaço para andar)' }),
      i('Flat_Bench_Lying_Leg_Raise', 3, 12, 15, 30, { nota: 'abdômen inferior · bi-set com a prancha lateral' }),
      i('Side_Bridge', 3, 25, 40, 60, { unidade: 'seg', unilateral: true, nota: 'oblíquos · de cada lado' }),
    ],
  },
  'plano-sup-b': {
    subtitulo: 'Peito alto, costas, ombro lateral e braço (tríceps reforçado) + antebraço (~65 min)',
    itens: [
      i('Incline_Dumbbell_Press', 4, 6, 10, 120),
      i('Seated_Cable_Rows', 4, 8, 12, 90),
      i('Underhand_Cable_Pulldowns', 4, 8, 12, 90),
      i('Side_Lateral_Raise', 4, 12, 20, 45),
      i('EZ-Bar_Skullcrusher', 3, 10, 12, 90, { nota: 'barra W ou na corda (polia) · cotovelos fixos' }),
      i('Incline_Dumbbell_Curl', 3, 8, 12, 45, { unilateral: true, extraLadoFraco: 1, nota: '· bi-set com o tríceps na polia' }),
      i('Cable_One_Arm_Tricep_Extension', 3, 10, 12, 60, { unilateral: true, extraLadoFraco: 1, nota: '· logo depois da rosca' }),
      i('Reverse_Barbell_Curl', 3, 12, 15, 60, { nota: 'antebraço' }),
      i('Air_Bike', 3, 15, 20, 45, { nota: 'cada lado, devagar, lombar colada no chão' }),
    ],
  },
  'plano-inf-a': {
    subtitulo: 'Curto (~45-50 min): frente da coxa com extensora, posteriores, panturrilha e abdômen',
    itens: [
      i('Goblet_Squat', 4, 8, 12, 120),
      i('Leg_Extensions', 3, 10, 15, 60, { nota: 'segure 1 s em cima, desça em 2–3 s' }),
      i('Stiff-Legged_Dumbbell_Deadlift', 4, 8, 12, 120),
      i('Dumbbell_Lunges', 3, 10, 12, 90, { nota: 'cada perna' }),
      i('Standing_Dumbbell_Calf_Raise', 4, 12, 20, 45),
      i('Flat_Bench_Lying_Leg_Raise', 3, 12, 15, 45, { nota: 'abdômen inferior · 15 fácil? pernas esticadas → halter entre os pés' }),
    ],
  },
  'plano-inf-b': {
    subtitulo: 'Curto (~40 min): posteriores, coxa, uma perna de cada vez, postura do quadril e abdômen',
    itens: [
      i('Romanian_Deadlift', 4, 6, 10, 120),
      i('Split_Squat_with_Dumbbells', 3, 8, 12, 90, { nota: 'cada perna · passo curto, tronco reto' }),
      i('Butt_Lift_Bridge', 3, 12, 15, 45, { nota: 'sem carga: encaixe o quadril (umbigo para dentro) e aperte 2 s em cima' }),
      i('Dumbbell_Seated_One-Leg_Calf_Raise', 4, 12, 20, 45, { nota: 'cada perna' }),
      i('Crunches', 3, 12, 15, 45, { nota: 'com anilha no peito' }),
    ],
  },
} as const

/** Treino extra para o dia livre (pedido do usuário): peito de cima, parte de baixo do bíceps e abdômen */
export const DIA_LIVRE = {
  subtitulo: 'Peito de cima, parte de baixo do bíceps e abdômen (~45 min) · use num dia livre',
  itens: [
    i('Incline_Dumbbell_Press', 4, 8, 10, 120, { nota: 'banco a 30° (não 45°)' }),
    i('Low_Cable_Crossover', 3, 12, 15, 60, { nota: 'de baixo para cima, até a altura do queixo' }),
    i('Incline_Dumbbell_Flyes', 3, 10, 12, 60, { nota: 'banco a 30° · desça devagar até alongar' }),
    i('Decline_Push-Up', 2, 8, 15, 60, { nota: 'pés no banco · pare com 2 repetições sobrando' }),
    i('One_Arm_Dumbbell_Preacher_Curl', 3, 8, 12, 60, { unilateral: true, extraLadoFraco: 1, nota: 'braço apoiado no encosto do banco · desça até quase esticar' }),
    i('Concentration_Curls', 3, 10, 12, 45, { unilateral: true, extraLadoFraco: 1, nota: 'aperte 1 s em cima' }),
    i('Air_Bike', 3, 15, 15, 45, { nota: 'cada lado · bi-set com o reverso' }),
    i('Reverse_Crunch', 3, 12, 15, 45),
  ],
}

/** Mobilidade + respiração (~7 min): soltar o corpo depois da academia e baixar a ansiedade */
export const MOBILIDADE = {
  subtitulo: 'Soltar o corpo, corrigir o quadril empinado e acalmar a mente (~10 min) · todo dia: de manhã e antes do treino',
  itens: [
    i('Arm_Circles', 1, 30, 30, 0, { unidade: 'seg', nota: 'metade para a frente, metade para trás' }),
    i('Cat_Stretch', 1, 40, 45, 0, { unidade: 'seg', nota: 'devagar, junto com a respiração' }),
    i('Worlds_Greatest_Stretch', 2, 30, 30, 0, { unidade: 'seg', nota: 'uma série de cada lado' }),
    i('Kneeling_Hip_Flexor', 2, 30, 30, 0, { unidade: 'seg', nota: 'uma série de cada lado · aperte o glúteo' }),
    i('Butt_Lift_Bridge', 2, 10, 12, 0, { nota: 'encaixe o quadril (bumbum para dentro) e segure 2 s em cima' }),
    i('Dead_Bug', 2, 8, 10, 0, { nota: 'cada lado · lombar colada no chão o tempo todo' }),
    i('Spinal_Stretch', 1, 30, 40, 0, { unidade: 'seg', nota: 'alterne os lados' }),
    i('Runners_Stretch', 2, 30, 30, 0, { unidade: 'seg', nota: 'uma série de cada perna' }),
    i('Hug_Knees_To_Chest', 1, 30, 40, 0, { unidade: 'seg' }),
    i('forja_respiracao', 1, 90, 120, 0, { unidade: 'seg', nota: 'inspire 4, solte 6' }),
  ],
}

export type DuracaoProjeto = 8 | 12

/** Modo acelerado: 8 semanas, déficit maior, proteína mais alta e meta de passos */
export const ACELERADO = { semanas: 8 as const, kcal: 2000, proteina: 180, passos: '8–10 mil' }
export const PADRAO = { semanas: 12 as const, kcal: 2300, proteina: 165 }

export interface Fase {
  nome: string
  semanas: [number, number]
  resumo: string
  treino: string
  deload?: boolean
}

const FASES_12: Fase[] = [
  {
    nome: 'Base', semanas: [1, 5],
    resumo: 'Subir as cargas toda semana com técnica limpa.',
    treino: 'Termine cada série com 2 repetições sobrando. Bateu o topo das repetições em todas as séries? Suba a carga.',
  },
  {
    nome: 'Semana leve', semanas: [6, 6], deload: true,
    resumo: 'Recuperar para voltar mais forte. Não é preguiça: é parte do plano.',
    treino: 'Metade das séries, mesma carga. Saia do treino sentindo que dava para mais.',
  },
  {
    nome: 'Intensificação', semanas: [7, 11],
    resumo: 'Mais esforço por série: é aqui que o corpo mais muda.',
    treino: 'Na última série de cada exercício, vá até sobrar só 1 repetição (com técnica). Nas outras, 2 sobrando.',
  },
  {
    nome: 'Fechamento', semanas: [12, 12],
    resumo: 'Fotos, medidas e testes de carga para comparar com o começo.',
    treino: 'Séries normais. No fim da semana, tire as fotos e registre peso e cintura.',
  },
]

const FASES_8: Fase[] = [
  {
    nome: 'Base', semanas: [1, 4],
    resumo: 'Subir as cargas toda semana mesmo comendo menos: é o que segura o músculo.',
    treino: 'Termine cada série com 1–2 repetições sobrando. Bateu o topo das repetições em todas as séries? Suba a carga.',
  },
  {
    nome: 'Semana leve', semanas: [5, 5], deload: true,
    resumo: 'Com a dieta apertada, recuperar é obrigatório. Mantenha a dieta e os passos.',
    treino: 'Metade das séries, mesma carga. Saia do treino sentindo que dava para mais.',
  },
  {
    nome: 'Intensificação', semanas: [6, 7],
    resumo: 'Esforço máximo por série: é a reta final.',
    treino: 'Na última série de cada exercício, vá até sobrar só 1 repetição (com técnica). Nas outras, 2 sobrando.',
  },
  {
    nome: 'Fechamento', semanas: [8, 8],
    resumo: 'Fotos, medidas e testes de carga para comparar com o começo.',
    treino: 'Séries normais. No fim da semana, tire as fotos e registre peso e cintura.',
  },
]

export const fasesDo = (total: DuracaoProjeto) => (total === 8 ? FASES_8 : FASES_12)

export function faseDaSemana(semana: number, total: DuracaoProjeto = 12): Fase {
  const fases = fasesDo(total)
  return fases.find((f) => semana >= f.semanas[0] && semana <= f.semanas[1]) ?? fases[fases.length - 1]
}

/** Metas realistas para 12 semanas (com dieta em déficit e constância de ~80%) */
const METAS_12 = [
  { titulo: 'Cintura', meta: '−4 a −8 cm', como: 'Medida 1x por semana, na altura do umbigo' },
  { titulo: 'Peso', meta: '−4 a −7 kg (0,5–0,8% por semana)', como: 'Média semanal; a balança do dia oscila' },
  { titulo: 'Força', meta: '+20 a +30% nos exercícios grandes', como: 'Supino, remada, puxada, agachamento e terra romeno' },
  { titulo: 'Puxada alta', meta: '+20 a 30% de carga', como: 'Puxada aberta (Superior A) e supinada (Superior B), com técnica limpa' },
  { titulo: 'Corrida', meta: '20–30 min correndo direto', como: 'Fase 5 da corrida a partir da semana 9' },
  { titulo: 'Visual', meta: 'Ombros e costas mais largos, abdômen começando a aparecer', como: 'Fotos nas semanas 4, 8 e 12, mesma luz e horário' },
]

/** Metas realistas para 8 semanas no modo acelerado (~1% do peso por semana, no máximo) */
const METAS_8 = [
  { titulo: 'Cintura', meta: '−6 a −9 cm', como: 'Medida 1x por semana, na altura do umbigo' },
  { titulo: 'Peso', meta: '−5 a −7 kg (0,7–0,9 kg por semana)', como: 'Média semanal; a balança do dia oscila' },
  { titulo: 'Força', meta: 'Manter ou subir as cargas', como: 'Se a força cair 2 semanas seguidas, suba 150 kcal' },
  { titulo: 'Passos', meta: '8–10 mil por dia', como: 'Fora do treino: caminhar é o gasto extra mais fácil' },
  { titulo: 'Visual', meta: 'Parte de cima do abdômen aparecendo, cintura bem menor', como: 'Fotos nas semanas 2, 4, 6 e 8, mesma luz e horário' },
]

export const metasDo = (total: DuracaoProjeto) => (total === 8 ? METAS_8 : METAS_12)
export const checkpointsDo = (total: DuracaoProjeto) => (total === 8 ? [2, 4, 6, 8] : [4, 8, 12])
