import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import { useAjustes, salvarAjustes } from '../lib/hooks'
import { useProjeto } from '../lib/projeto'
import { dataCurta, deISO, hojeISO, segundaDaSemana } from '../lib/datas'
import { fasesDo, metasDo, checkpointsDo, ACELERADO, PADRAO } from '../content/projeto'
import { Card, Barra, Botao, Aviso, Secao, cx } from './ui'
import { Icone } from './Icone'

/** Cartão do projeto na tela Hoje */
export function CardProjeto() {
  const p = useProjeto()
  if (!p) return null
  const checkpoint = checkpointsDo(p.total).find((c) => c === p.semana)
  return (
    <Link to="/progresso?aba=projeto" className="mt-4 block rounded-[20px] border border-amber/40 bg-gradient-to-br from-amber/15 to-s1 p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber">Projeto físico atlético{p.acelerado ? ' · acelerado' : ''}</p>
          <p className="font-display text-2xl font-bold leading-tight">
            {p.terminou ? 'Concluído!' : `Semana ${p.semana} de ${p.total}`} · {p.fase.nome}
          </p>
        </div>
        <Icone nome="trofeu" className="shrink-0 text-amber" />
      </div>
      <Barra valor={p.semana} max={p.total} className="mt-3" />
      <p className="mt-2 text-sm text-tx2">{p.fase.treino}</p>
      {p.acelerado && !p.terminou && <p className="mt-2 text-sm">🚶 Meta de hoje: <strong>{ACELERADO.passos} passos</strong> fora do treino.</p>}
      {checkpoint && <p className="mt-2 text-sm font-semibold text-amber">📸 Semana de checagem: fotos, peso e cintura no fim da semana.</p>}
    </Link>
  )
}

/** Checagem da dieta pela tendência de peso (médias semanais) */
function useChecagemDieta() {
  const medidas = useLiveQuery(() => db.medidas.orderBy('data').toArray(), []) ?? []
  const comPeso = medidas.filter((m) => m.peso)
  if (comPeso.length < 4) return { status: 'poucos' as const }
  const porSemana = new Map<string, number[]>()
  for (const m of comPeso) {
    const s = segundaDaSemana(m.data)
    porSemana.set(s, [...(porSemana.get(s) ?? []), m.peso!])
  }
  const semanas = [...porSemana.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([s, v]) => ({ s, media: v.reduce((x, y) => x + y, 0) / v.length }))
  if (semanas.length < 3) return { status: 'poucos' as const }
  const ult = semanas.slice(-3)
  const variacaoSemanal = (ult[2].media - ult[0].media) / 2
  const pct = (variacaoSemanal / ult[0].media) * 100
  return { status: pct > -0.25 ? ('lento' as const) : pct < -1 ? ('rapido' as const) : ('ok' as const), pct, media: ult[2].media }
}

export function AbaProjeto() {
  const aj = useAjustes()
  const p = useProjeto()
  const dieta = useChecagemDieta()
  const fotos = useLiveQuery(() => db.fotos.toArray(), []) ?? []
  const medidas = useLiveQuery(() => db.medidas.toArray(), []) ?? []

  if (!p) {
    return (
      <Card>
        <p className="font-display text-2xl font-bold">Projeto de 12 semanas</p>
        <p className="mt-1 text-sm text-tx2">Fases, semana leve, metas realistas e checagens nas semanas 4, 8 e 12.</p>
        <Botao className="mt-3 w-full" onClick={() => salvarAjustes({ projeto: { inicio: segundaDaSemana(hojeISO()), semanas: 12 } })}>Começar esta semana</Botao>
      </Card>
    )
  }

  const dataSemana = (n: number) => { const d = deISO(p.inicio); d.setDate(d.getDate() + (n - 1) * 7); return hojeISO(d) }
  const temRegistro = (n: number) => {
    const ini = dataSemana(n); const fimD = deISO(ini); fimD.setDate(fimD.getDate() + 6); const fim = hojeISO(fimD)
    return {
      foto: fotos.some((f) => f.data >= ini && f.data <= fim),
      medida: medidas.some((m) => m.data >= ini && m.data <= fim && (m.cintura || m.peso)),
    }
  }

  return (
    <div className="space-y-4">
      <CardProjeto />
      <p className="text-sm text-tx2">Início: {dataCurta(p.inicio)} · fim: {dataCurta(p.fimISO)}. Objetivo: perder gordura ganhando músculo, com ombros e costas mais largos e cintura menor.</p>

      <Secao titulo="Fases">
        <ol className="space-y-2">
          {fasesDo(p.total).map((f) => {
            const atual = f === p.fase && !p.terminou
            const passou = p.semana > f.semanas[1] || p.terminou
            return (
              <li key={f.nome} className={cx('rounded-2xl p-3', atual ? 'border border-amber/50 bg-amber/10' : 'bg-s1', passou && !atual && 'opacity-60')}>
                <p className="font-semibold">
                  {passou && !atual ? '✓ ' : ''}{f.nome} <span className="text-sm font-normal text-tx2">· semana{f.semanas[0] === f.semanas[1] ? ` ${f.semanas[0]}` : `s ${f.semanas[0]}–${f.semanas[1]}`}</span>
                </p>
                <p className="text-sm text-tx2">{f.resumo}</p>
                {atual && <p className="mt-1 text-sm">{f.treino}</p>}
              </li>
            )
          })}
        </ol>
      </Secao>

      <Secao titulo={`Metas realistas em ${p.total} semanas`}>
        <ul className="space-y-2">
          {metasDo(p.total).map((m) => (
            <li key={m.titulo} className="rounded-2xl bg-s1 p-3">
              <p><span className="font-semibold">{m.titulo}:</span> <span className="text-amber">{m.meta}</span></p>
              <p className="text-xs text-tx2">{m.como}</p>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-tx2">Com constância de ~80% dos treinos, dieta em déficit e proteína em dia. {p.acelerado ? 'Mais rápido que isso só perdendo músculo. Tanquinho completo e veias marcadas costumam pedir mais algumas semanas depois.' : 'O "corpo de herói" completo leva mais tempo — estas 12 semanas são o maior salto do caminho.'}</p>
      </Secao>

      <Secao titulo="Checagens">
        <ul className="space-y-2">
          {checkpointsDo(p.total).map((n) => {
            const r = temRegistro(n)
            const chegou = p.semana >= n || p.terminou
            return (
              <li key={n} className="flex items-center justify-between gap-3 rounded-2xl bg-s1 p-3">
                <div>
                  <p className="font-semibold">Semana {n} <span className="text-sm font-normal text-tx2">({dataCurta(dataSemana(n))})</span></p>
                  <p className="text-sm text-tx2">Fotos (frente, lado, costas) + peso + cintura</p>
                </div>
                <span className={cx('shrink-0 text-sm', r.foto && r.medida ? 'text-ok' : chegou ? 'text-amber' : 'text-tx2')}>
                  {r.foto && r.medida ? '✓ feito' : chegou ? 'fazer agora' : 'em breve'}
                </span>
              </li>
            )
          })}
        </ul>
        <p className="mt-2 text-xs text-tx2">Registre na aba Corpo (peso e cintura) e na aba Fotos.</p>
      </Secao>

      <Secao titulo="A dieta está funcionando?">
        {dieta.status === 'poucos' ? (
          <Aviso>Pese-se 3–4x por semana (de manhã, em jejum) na aba Corpo. Com 3 semanas de dados eu digo se as {aj.metaKcal} kcal estão funcionando.</Aviso>
        ) : dieta.status === 'ok' ? (
          <Aviso tipo="ok">Perdendo ~{Math.abs(dieta.pct!).toFixed(1).replace('.', ',')}% do peso por semana. Ritmo ideal — mantenha as {aj.metaKcal} kcal.</Aviso>
        ) : dieta.status === 'lento' ? (
          <div className="space-y-2">
            <Aviso tipo="alerta">O peso quase não caiu nas últimas 3 semanas ({dieta.pct! > 0 ? '+' : ''}{dieta.pct!.toFixed(2).replace('.', ',')}%/semana). Se a dieta foi seguida, vale baixar um pouco.</Aviso>
            <Botao className="w-full" onClick={() => salvarAjustes({ metaKcal: aj.metaKcal - 150 })}>Baixar meta para {aj.metaKcal - 150} kcal</Botao>
          </div>
        ) : (
          <div className="space-y-2">
            <Aviso tipo="alerta">Caindo rápido demais ({dieta.pct!.toFixed(1).replace('.', ',')}%/semana) — risco de perder músculo e ficar sem energia.</Aviso>
            <Botao className="w-full" onClick={() => salvarAjustes({ metaKcal: aj.metaKcal + 150 })}>Subir meta para {aj.metaKcal + 150} kcal</Botao>
          </div>
        )}
      </Secao>

      <Secao titulo="Modo acelerado (8 semanas)">
        {p.acelerado ? (
          <div className="space-y-2">
            <Aviso tipo="ok">Ligado: {aj.metaKcal} kcal · {aj.metaProteina} g de proteína · {ACELERADO.passos} passos por dia. Se aparecer tontura, fraqueza fora do normal ou a força cair 2 semanas seguidas, suba 150 kcal.</Aviso>
            <Botao variante="fantasma" className="w-full" onClick={() => confirm('Voltar ao projeto de 12 semanas (2.300 kcal · 165 g)?') && salvarAjustes({ projeto: { inicio: p.inicio, semanas: 12 }, metaKcal: PADRAO.kcal, metaProteina: PADRAO.proteina })}>Voltar ao ritmo de 12 semanas</Botao>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-sm text-tx2">Mesmo treino, em 8 semanas: {ACELERADO.kcal} kcal, {ACELERADO.proteina} g de proteína e {ACELERADO.passos} passos por dia. Mais cansativo — com calor e fadiga, observe os sinais.</p>
            <Botao className="w-full" onClick={() => salvarAjustes({ projeto: { inicio: p.inicio, semanas: 8 }, metaKcal: ACELERADO.kcal, metaProteina: ACELERADO.proteina })}>Ligar modo acelerado</Botao>
          </div>
        )}
      </Secao>

      <button onClick={() => confirm('Recomeçar o projeto a partir desta semana?') && salvarAjustes({ projeto: { inicio: segundaDaSemana(hojeISO()), semanas: p.total } })} className="min-h-10 text-sm text-tx2 underline underline-offset-2">
        Recomeçar o projeto nesta semana
      </button>
    </div>
  )
}
