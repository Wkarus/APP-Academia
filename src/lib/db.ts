import Dexie, { type EntityTable } from 'dexie'
import type { Agua, Ajustes, Escolha, Foto, Medida, Refeicao, Rotina, Sessao } from './types'
import { segundaDaSemana, hojeISO } from './datas'
import { BLOCO } from '../content/projeto'
import { SUP_B_V1, INF_A_V1, INF_B_V1, PRANCHA, PALLOF, CIRCUITO_CORE, CROSSOVER, BARRA_FIXA, PUNHO } from '../content/plano'

class ForjaDB extends Dexie {
  ajustes!: EntityTable<Ajustes, 'id'>
  rotinas!: EntityTable<Rotina, 'id'>
  sessoes!: EntityTable<Sessao, 'id'>
  medidas!: EntityTable<Medida, 'id'>
  fotos!: EntityTable<Foto, 'id'>
  refeicoes!: EntityTable<Refeicao, 'id'>
  agua!: EntityTable<Agua, 'data'>
  escolhas!: EntityTable<Escolha, 'chave'>

  constructor() {
    super('forja')
    this.version(1).stores({
      ajustes: 'id',
      rotinas: 'id, ordem, programaId',
      sessoes: 'id, inicio, rotinaId',
      medidas: '++id, data',
      fotos: '++id, data',
      refeicoes: '++id, data',
      agua: 'data',
    })
    this.version(2).stores({ escolhas: 'chave, data' })
  }
}

export const db = new ForjaDB()

export const AJUSTES_PADRAO: Ajustes = {
  id: 'app',
  nome: '',
  fonteGrande: false,
  menosMovimento: false,
  modoCuidado: false,
  semPeixe: true,
  onboarding: false,
  inicioPlano: segundaDaSemana(hojeISO()),
  metaKcal: 2300,
  metaProteina: 165,
  metaAguaMl: 3000,
  horarioTreino: '09:00',
  vibrar: true,
  telaLigada: true,
  naoCurto: [],
}

export async function garantirDadosIniciais(rotinasPlano: Rotina[]) {
  await db.transaction('rw', db.ajustes, db.rotinas, async () => {
    const a = await db.ajustes.get('app')
    if (!a) await db.ajustes.put(AJUSTES_PADRAO)
    const n = await db.rotinas.count()
    if (n === 0) await db.rotinas.bulkPut(rotinasPlano)
    // Atualiza o Superior B para a versão nova se ainda estiver igual ao original
    const b = await db.rotinas.get('plano-sup-b')
    const novoB = rotinasPlano.find((r) => r.id === 'plano-sup-b')
    if (b && novoB && b.itens.map((i) => i.exId).join('|') === SUP_B_V1.join('|')) {
      await db.rotinas.put({ ...b, itens: novoB.itens, subtitulo: novoB.subtitulo })
    }
    // Core nos dias de superior (uma vez só; se a pessoa remover depois, não volta)
    const aj = await db.ajustes.get('app')
    if (aj && !(aj.migracoes ?? []).includes('core-v1')) {
      for (const [id, item] of [['plano-sup-a', PRANCHA], ['plano-sup-b', PALLOF]] as const) {
        const r = await db.rotinas.get(id)
        if (r && !r.itens.some((i) => i.exId === item.exId)) await db.rotinas.put({ ...r, itens: [...r.itens, item] })
      }
      await db.ajustes.update('app', { migracoes: [...(aj.migracoes ?? []), 'core-v1'] })
    }
    // Circuito de core nos dias de cardio (uma vez só)
    const aj2 = await db.ajustes.get('app')
    if (aj2 && !(aj2.migracoes ?? []).includes('core-cardio-v1')) {
      const c = await db.rotinas.get('plano-cardio')
      const novoC = rotinasPlano.find((r) => r.id === 'plano-cardio')
      if (c && novoC) {
        const faltam = CIRCUITO_CORE.filter((x) => !c.itens.some((i) => i.exId === x.exId))
        await db.rotinas.put({ ...c, nome: novoC.nome, subtitulo: novoC.subtitulo, itens: [...c.itens, ...faltam] })
      }
      await db.ajustes.update('app', { migracoes: [...(aj2.migracoes ?? []), 'core-cardio-v1'] })
    }
    // Rack: barra fixa no lugar da puxada aberta e crossover depois do supino reto (Superior A, uma vez só)
    const aj4 = await db.ajustes.get('app')
    if (aj4 && !(aj4.migracoes ?? []).includes('rack-v1')) {
      const a = await db.rotinas.get('plano-sup-a')
      if (a) {
        let itens = a.itens.map((i) => (i.exId === 'Wide-Grip_Lat_Pulldown' ? { ...BARRA_FIXA, series: i.series } : i))
        if (!itens.some((i) => i.exId === BARRA_FIXA.exId)) itens.push(BARRA_FIXA)
        if (!itens.some((i) => i.exId === CROSSOVER.exId)) {
          const pos = itens.findIndex((i) => i.exId === 'Dumbbell_Bench_Press')
          itens.splice(pos >= 0 ? pos + 1 : 0, 0, CROSSOVER)
        }
        await db.rotinas.put({ ...a, itens })
      }
      await db.ajustes.update('app', { migracoes: [...(aj4.migracoes ?? []), 'rack-v1'] })
    }
    // Corrida no sábado: o cardio leve fica só na quarta (uma vez só)
    const aj3 = await db.ajustes.get('app')
    if (aj3 && !(aj3.migracoes ?? []).includes('corrida-v1')) {
      const corrida = rotinasPlano.find((r) => r.id === 'plano-corrida')
      if (corrida && !(await db.rotinas.get('plano-corrida'))) {
        const c = await db.rotinas.get('plano-cardio')
        if (c && c.dias.includes(6)) await db.rotinas.put({ ...c, dias: c.dias.filter((d) => d !== 6) })
        await db.rotinas.put(corrida)
      }
      await db.ajustes.update('app', { migracoes: [...(aj3.migracoes ?? []), 'corrida-v1'] })
    }
    // Dias de perna mais curtos (só se ainda estiverem como no plano original)
    for (const [id, v1] of [['plano-inf-a', INF_A_V1], ['plano-inf-b', INF_B_V1]] as const) {
      const r = await db.rotinas.get(id)
      const novo = rotinasPlano.find((x) => x.id === id)
      if (r && novo && r.itens.map((i) => i.exId).join('|') === v1.join('|')) {
        await db.rotinas.put({ ...r, itens: novo.itens, subtitulo: novo.subtitulo })
      }
    }
    // Projeto de 12 semanas: treinos de força revisados (séries fixas) e início do projeto (uma vez só)
    const aj5 = await db.ajustes.get('app')
    if (aj5 && !(aj5.migracoes ?? []).includes('bloco12-v1')) {
      for (const id of ['plano-sup-a', 'plano-sup-b', 'plano-inf-a', 'plano-inf-b'] as const) {
        const r = await db.rotinas.get(id)
        if (r) await db.rotinas.put({ ...r, subtitulo: BLOCO[id].subtitulo, progressaoPlano: false, itens: BLOCO[id].itens.map((x) => ({ ...x })) })
      }
      await db.ajustes.update('app', {
        migracoes: [...(aj5.migracoes ?? []), 'bloco12-v1'],
        projeto: aj5.projeto ?? { inicio: segundaDaSemana(hojeISO()) },
      })
    }
    // Foco braço + abdômen e correção do lado mais fraco (uma vez só)
    const aj6 = await db.ajustes.get('app')
    if (aj6 && !(aj6.migracoes ?? []).includes('braco-v1')) {
      for (const id of ['plano-sup-a', 'plano-sup-b'] as const) {
        const r = await db.rotinas.get(id)
        if (r) await db.rotinas.put({ ...r, subtitulo: BLOCO[id].subtitulo, progressaoPlano: false, itens: BLOCO[id].itens.map((x) => ({ ...x })) })
      }
      for (const id of ['plano-cardio', 'plano-corrida']) {
        const r = await db.rotinas.get(id)
        if (!r) continue
        let itens = r.itens.filter((i) => i.exId !== 'Dead_Bug')
        const novoCore = CIRCUITO_CORE.filter((c) => !itens.some((i) => i.exId === c.exId))
        const ultimoCardio = itens.map((i) => !!i.minutos).lastIndexOf(true)
        itens.splice(ultimoCardio + 1, 0, ...novoCore)
        if (id === 'plano-cardio') itens = [...itens, ...PUNHO.filter((p) => !itens.some((i) => i.exId === p.exId))]
        await db.rotinas.put({ ...r, itens })
      }
      await db.ajustes.update('app', { migracoes: [...(aj6.migracoes ?? []), 'braco-v1'], ladoFraco: aj6.ladoFraco === undefined ? 'esquerdo' : aj6.ladoFraco })
    }
    // Academia sem barra fixa: volta a puxada alta no Superior A (uma vez só, mantém as séries)
    const aj7 = await db.ajustes.get('app')
    if (aj7 && !(aj7.migracoes ?? []).includes('sem-barra-v1')) {
      const a = await db.rotinas.get('plano-sup-a')
      if (a) {
        await db.rotinas.put({ ...a, itens: a.itens.map((i) => (i.exId === 'Pullups' ? { exId: 'Wide-Grip_Lat_Pulldown', series: i.series, repMin: 8, repMax: 12, descansoSeg: 120 } : i)) })
      }
      await db.ajustes.update('app', { migracoes: [...(aj7.migracoes ?? []), 'sem-barra-v1'] })
    }
    // Pegada: segurar halteres parado no lugar do farmer's walk + pendurar com pés apoiados (opcional)
    const aj8 = await db.ajustes.get('app')
    if (aj8 && !(aj8.migracoes ?? []).includes('pegada-v1')) {
      const a = await db.rotinas.get('plano-sup-a')
      if (a) {
        let itens = a.itens.map((i) => (i.exId === 'Farmers_Walk' ? { ...i, exId: 'forja_segurar_halteres', nota: 'halteres pesados' } : i))
        if (!itens.some((i) => i.exId === 'forja_pendurar')) itens = [...itens, { exId: 'forja_pendurar', series: 3, repMin: 10, repMax: 20, descansoSeg: 60, unidade: 'seg' as const, nota: '(opcional) · pés apoiados no banco' }]
        await db.rotinas.put({ ...a, itens })
      }
      await db.ajustes.update('app', { migracoes: [...(aj8.migracoes ?? []), 'pegada-v1'] })
    }
    // Abdômen de volta nos dias de perna (uma vez só; se remover depois, não volta)
    const aj9 = await db.ajustes.get('app')
    if (aj9 && !(aj9.migracoes ?? []).includes('abs-pernas-v1')) {
      for (const id of ['plano-inf-a', 'plano-inf-b'] as const) {
        const r = await db.rotinas.get(id)
        const abs = BLOCO[id].itens[BLOCO[id].itens.length - 1]
        if (r && !r.itens.some((x) => x.exId === abs.exId)) await db.rotinas.put({ ...r, subtitulo: BLOCO[id].subtitulo, itens: [...r.itens, { ...abs }] })
      }
      await db.ajustes.update('app', { migracoes: [...(aj9.migracoes ?? []), 'abs-pernas-v1'] })
    }

    // Abdômen inferior + oblíquos no Superior A (uma vez só; antes do "pendurar" opcional)
    const aj10 = await db.ajustes.get('app')
    if (aj10 && !(aj10.migracoes ?? []).includes('abs-sup-a-v1')) {
      const r = await db.rotinas.get('plano-sup-a')
      if (r) {
        const novos = BLOCO['plano-sup-a'].itens.filter((x) => ['Flat_Bench_Lying_Leg_Raise', 'Side_Bridge'].includes(x.exId) && !r.itens.some((y) => y.exId === x.exId))
        if (novos.length) {
          const idx = r.itens.findIndex((x) => x.exId === 'forja_pendurar')
          const itens = idx >= 0 ? [...r.itens.slice(0, idx), ...novos.map((x) => ({ ...x })), ...r.itens.slice(idx)] : [...r.itens, ...novos.map((x) => ({ ...x }))]
          await db.rotinas.put({ ...r, subtitulo: BLOCO['plano-sup-a'].subtitulo, itens })
        }
      }
      await db.ajustes.update('app', { migracoes: [...(aj10.migracoes ?? []), 'abs-sup-a-v1'] })
    }

    // Inferior A: elevação de pernas no banco no lugar da elevação no espaldar (pegada ainda fraca)
    const aj11 = await db.ajustes.get('app')
    if (aj11 && !(aj11.migracoes ?? []).includes('banco-inf-a-v1')) {
      const r = await db.rotinas.get('plano-inf-a')
      const novo = BLOCO['plano-inf-a'].itens.find((x) => x.exId === 'Flat_Bench_Lying_Leg_Raise')
      if (r && novo && r.itens.some((x) => x.exId === 'forja_espaldar_elevacao_joelhos')) {
        const itens = r.itens.map((x) => (x.exId === 'forja_espaldar_elevacao_joelhos' ? { ...novo, series: x.series } : x))
        await db.rotinas.put({ ...r, itens })
      }
      await db.ajustes.update('app', { migracoes: [...(aj11.migracoes ?? []), 'banco-inf-a-v1'] })
    }

    // Modo acelerado de 8 semanas (pedido do usuário): mantém o início, troca a duração e as metas
    const aj12 = await db.ajustes.get('app')
    if (aj12 && !(aj12.migracoes ?? []).includes('acelerado-v1')) {
      await db.ajustes.update('app', {
        projeto: { inicio: aj12.projeto?.inicio ?? segundaDaSemana(hojeISO()), semanas: 8 },
        metaKcal: 2000,
        metaProteina: 180,
        migracoes: [...(aj12.migracoes ?? []), 'acelerado-v1'],
      })
    }

    // Revisão do plano: tríceps testa no Superior B e sem "pendurar" no Superior A
    const aj13 = await db.ajustes.get('app')
    if (aj13 && !(aj13.migracoes ?? []).includes('triceps-v1')) {
      const a = await db.rotinas.get('plano-sup-a')
      if (a && a.itens.some((x) => x.exId === 'forja_pendurar')) {
        await db.rotinas.put({ ...a, itens: a.itens.filter((x) => x.exId !== 'forja_pendurar') })
      }
      const b = await db.rotinas.get('plano-sup-b')
      const testa = BLOCO['plano-sup-b'].itens.find((x) => x.exId === 'EZ-Bar_Skullcrusher')
      if (b && testa && !b.itens.some((x) => x.exId === 'EZ-Bar_Skullcrusher')) {
        const idx = b.itens.findIndex((x) => x.exId === 'Incline_Dumbbell_Curl')
        const itens = idx >= 0 ? [...b.itens.slice(0, idx), { ...testa }, ...b.itens.slice(idx)] : [...b.itens, { ...testa }]
        await db.rotinas.put({ ...b, subtitulo: BLOCO['plano-sup-b'].subtitulo, itens })
      }
      await db.ajustes.update('app', { migracoes: [...(aj13.migracoes ?? []), 'triceps-v1'] })
    }

    // Pedido do usuário: trocar o Pallof press do Superior B pelo abdominal bicicleta
    const aj14 = await db.ajustes.get('app')
    if (aj14 && !(aj14.migracoes ?? []).includes('sem-pallof-v1')) {
      const b = await db.rotinas.get('plano-sup-b')
      const bici = BLOCO['plano-sup-b'].itens.find((x) => x.exId === 'Air_Bike')
      if (b && bici) {
        const tinha = b.itens.find((x) => x.exId === 'Pallof_Press')
        let itens = b.itens.filter((x) => x.exId !== 'Pallof_Press')
        if (!itens.some((x) => x.exId === 'Air_Bike')) itens = [...itens, { ...bici, series: tinha?.series ?? bici.series }]
        await db.rotinas.put({ ...b, itens })
      }
      await db.ajustes.update('app', { migracoes: [...(aj14.migracoes ?? []), 'sem-pallof-v1'] })
    }

    // Rotina ajustada pelo personal do usuário: substitui os 4 treinos de força e o core/punho do cardio e da corrida
    const aj15 = await db.ajustes.get('app')
    if (aj15 && !(aj15.migracoes ?? []).includes('personal-v1')) {
      for (const id of ['plano-sup-a', 'plano-sup-b', 'plano-inf-a', 'plano-inf-b'] as const) {
        const r = await db.rotinas.get(id)
        if (r) await db.rotinas.put({ ...r, subtitulo: BLOCO[id].subtitulo, progressaoPlano: false, itens: BLOCO[id].itens.map((x) => ({ ...x })) })
      }
      const extras = new Set([...CIRCUITO_CORE, ...PUNHO].map((x) => x.exId).concat(['Dead_Bug']))
      for (const id of ['plano-cardio', 'plano-corrida']) {
        const r = await db.rotinas.get(id)
        const base = rotinasPlano.find((x) => x.id === id)
        if (!r || !base) continue
        const aerobico = r.itens.filter((x) => !extras.has(x.exId)).map((x) => (id === 'plano-cardio' && x.minutos ? { ...x, minutos: 30 } : x))
        const novos = base.itens.filter((x) => extras.has(x.exId)).map((x) => ({ ...x }))
        await db.rotinas.put({ ...r, subtitulo: base.subtitulo, itens: [...aerobico, ...novos] })
      }
      await db.ajustes.update('app', { migracoes: [...(aj15.migracoes ?? []), 'personal-v1'] })
    }

    // Treino do dia livre (peito de cima + parte de baixo do bíceps + abdômen)
    const aj16 = await db.ajustes.get('app')
    if (aj16 && !(aj16.migracoes ?? []).includes('dia-livre-v1')) {
      const livre = rotinasPlano.find((r) => r.id === 'plano-livre')
      if (livre && !(await db.rotinas.get('plano-livre'))) await db.rotinas.put({ ...livre, itens: livre.itens.map((x) => ({ ...x })) })
      await db.ajustes.update('app', { migracoes: [...(aj16.migracoes ?? []), 'dia-livre-v1'] })
    }

    // Rotina de mobilidade + respiração (sem dia fixo)
    const aj17 = await db.ajustes.get('app')
    if (aj17 && !(aj17.migracoes ?? []).includes('mobilidade-v1')) {
      const mob = rotinasPlano.find((r) => r.id === 'plano-mobilidade')
      if (mob && !(await db.rotinas.get('plano-mobilidade'))) await db.rotinas.put({ ...mob, itens: mob.itens.map((x) => ({ ...x })) })
      await db.ajustes.update('app', { migracoes: [...(aj17.migracoes ?? []), 'mobilidade-v1'] })
    }

    // Caminhada inclinada como 3ª opção do cardio de quarta
    const aj18 = await db.ajustes.get('app')
    if (aj18 && !(aj18.migracoes ?? []).includes('incline-walk-v1')) {
      const r = await db.rotinas.get('plano-cardio')
      const base = rotinasPlano.find((x) => x.id === 'plano-cardio')
      const cam = base?.itens.find((x) => x.exId === 'Walking_Treadmill')
      if (r && base && cam && !r.itens.some((x) => x.exId === 'Walking_Treadmill')) {
        const ultimoAerobico = r.itens.reduce((k, x, idx) => (x.minutos ? idx : k), -1)
        const itens = [...r.itens]
        itens.splice(ultimoAerobico + 1, 0, { ...cam })
        await db.rotinas.put({ ...r, subtitulo: base.subtitulo, itens })
      }
      await db.ajustes.update('app', { migracoes: [...(aj18.migracoes ?? []), 'incline-walk-v1'] })
    }

    // Cadeira extensora no Inferior A (a academia tem a máquina)
    const aj19 = await db.ajustes.get('app')
    if (aj19 && !(aj19.migracoes ?? []).includes('extensora-v1')) {
      const r = await db.rotinas.get('plano-inf-a')
      const ext = BLOCO['plano-inf-a'].itens.find((x) => x.exId === 'Leg_Extensions')
      if (r && ext && !r.itens.some((x) => x.exId === 'Leg_Extensions')) {
        const itens = [...r.itens]
        const pos = itens.findIndex((x) => x.exId === 'Goblet_Squat')
        itens.splice(pos >= 0 ? pos + 1 : 0, 0, { ...ext })
        await db.rotinas.put({ ...r, subtitulo: BLOCO['plano-inf-a'].subtitulo, itens })
      }
      await db.ajustes.update('app', { migracoes: [...(aj19.migracoes ?? []), 'extensora-v1'] })
    }

    // Ponte de glúteo sem carga (postura, não tamanho) e búlgaro com passo curto no Inferior B
    const aj20 = await db.ajustes.get('app')
    if (aj20 && !(aj20.migracoes ?? []).includes('ponte-leve-v1')) {
      const r = await db.rotinas.get('plano-inf-b')
      if (r) {
        const novo = new Map(BLOCO['plano-inf-b'].itens.map((x) => [x.exId, x]))
        const itens = r.itens.map((x) => {
          const n = novo.get(x.exId)
          if (!n) return x
          if (x.exId === 'Butt_Lift_Bridge') return { ...x, series: n.series, repMin: n.repMin, repMax: n.repMax, descansoSeg: n.descansoSeg, nota: n.nota }
          if (x.exId === 'Split_Squat_with_Dumbbells') return { ...x, nota: n.nota }
          return x
        })
        await db.rotinas.put({ ...r, subtitulo: BLOCO['plano-inf-b'].subtitulo, itens })
      }
      await db.ajustes.update('app', { migracoes: [...(aj20.migracoes ?? []), 'ponte-leve-v1'] })
    }
  })
}

export async function exportarTudo() {
  const [ajustes, rotinas, sessoes, medidas, refeicoes, agua, fotos, escolhas] = await Promise.all([
    db.ajustes.toArray(), db.rotinas.toArray(), db.sessoes.toArray(), db.medidas.toArray(),
    db.refeicoes.toArray(), db.agua.toArray(), db.fotos.toArray(), db.escolhas.toArray(),
  ])
  const fotosB64 = await Promise.all(
    fotos.map(async (f) => ({ ...f, blob: await blobParaDataUrl(f.blob) })),
  )
  return { app: 'forja', versao: 1, exportadoEm: new Date().toISOString(), ajustes, rotinas, sessoes, medidas, refeicoes, agua, escolhas, fotos: fotosB64 }
}

export async function importarTudo(json: unknown) {
  const d = json as Record<string, unknown[]> & { app?: string }
  if (!d || d.app !== 'forja') throw new Error('Arquivo não é um backup do FORJA.')
  const fotos = await Promise.all(
    ((d.fotos ?? []) as (Foto & { blob: string })[]).map(async (f) => ({ ...f, blob: await (await fetch(f.blob)).blob() })),
  )
  await db.transaction('rw', [db.ajustes, db.rotinas, db.sessoes, db.medidas, db.refeicoes, db.agua, db.fotos, db.escolhas], async () => {
    await Promise.all([db.ajustes.clear(), db.rotinas.clear(), db.sessoes.clear(), db.medidas.clear(), db.refeicoes.clear(), db.agua.clear(), db.fotos.clear(), db.escolhas.clear()])
    await db.ajustes.bulkPut((d.ajustes ?? []) as Ajustes[])
    await db.rotinas.bulkPut((d.rotinas ?? []) as Rotina[])
    await db.sessoes.bulkPut((d.sessoes ?? []) as Sessao[])
    await db.medidas.bulkPut((d.medidas ?? []) as Medida[])
    await db.refeicoes.bulkPut((d.refeicoes ?? []) as Refeicao[])
    await db.agua.bulkPut((d.agua ?? []) as Agua[])
    await db.fotos.bulkPut(fotos as Foto[])
    await db.escolhas.bulkPut((d.escolhas ?? []) as Escolha[])
  })
}

function blobParaDataUrl(b: Blob): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result as string)
    r.onerror = rej
    r.readAsDataURL(b)
  })
}
