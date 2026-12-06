import { useAjustes } from './hooks'
import { semanaDoPlano, hojeISO, deISO } from './datas'
import { faseDaSemana, SEMANAS_PROJETO, type Fase } from '../content/projeto'
import type { Ajustes } from './types'

export interface EstadoProjeto { inicio: string; semana: number; fase: Fase; deload: boolean; terminou: boolean; fimISO: string }

export function estadoProjeto(aj: Ajustes, hoje = hojeISO()): EstadoProjeto | null {
  if (!aj.projeto) return null
  const semana = semanaDoPlano(aj.projeto.inicio, hoje)
  const fase = faseDaSemana(Math.min(semana, SEMANAS_PROJETO))
  const fim = deISO(aj.projeto.inicio)
  fim.setDate(fim.getDate() + SEMANAS_PROJETO * 7 - 1)
  return {
    inicio: aj.projeto.inicio,
    semana: Math.min(semana, SEMANAS_PROJETO),
    fase,
    deload: !!fase.deload && semana <= SEMANAS_PROJETO,
    terminou: semana > SEMANAS_PROJETO,
    fimISO: hojeISO(fim),
  }
}

export function useProjeto() {
  return estadoProjeto(useAjustes())
}

/** Semana usada pela corrida progressiva: a do projeto, se houver; senão a do plano */
export function semanaCorrida(aj: Ajustes) {
  return aj.projeto ? semanaDoPlano(aj.projeto.inicio) : semanaDoPlano(aj.inicioPlano)
}
