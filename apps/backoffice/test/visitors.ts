import type { VisitorDetail, VisitorDuplicate } from '~/types/visitors'

// invariant: synthetic data only (constitution, Principle V).
export const pad = (n: number) => String(n).padStart(2, '0')

/** A visitor detail (contract §3) for `vis-NN`, with three visits. */
export function fakeVisitorDetail(
  n: number,
  extra: Partial<VisitorDetail> = {}
): VisitorDetail {
  return {
    idPessoa: `vis-${pad(n)}`,
    nome: `Visitante Exemplo ${pad(n)}`,
    telefone: `119800000${pad(n)}`,
    email: `visitante${pad(n)}@example.test`,
    bairro: 'Bairro Exemplo',
    cidade: 'Cidade Exemplo',
    primeiraVisita: '2026-12-13',
    totalVisitas: 3,
    origem: 'app',
    novo: true,
    whatsappUrl: `https://wa.me/55119800000${pad(n)}`,
    grupoCrescimento: {
      id: 'gc-1',
      nome: 'GC Exemplo 1',
      rede: 'Rede Exemplo'
    },
    possivelDuplicataDe: null,
    historico: [
      {
        data: '2026-12-13',
        local: 'gc',
        nomeGrupoCrescimento: 'GC Exemplo 1',
        registradoPor: 'Líder Exemplo'
      },
      {
        data: '2026-12-06',
        local: 'culto',
        nomeGrupoCrescimento: null,
        registradoPor: 'Secretaria Exemplo'
      },
      {
        data: '2026-11-29',
        local: 'app',
        nomeGrupoCrescimento: null,
        registradoPor: null
      }
    ],
    ...extra
  }
}

/** The contract §4 match for `vis-03`, by phone. */
export function fakeDuplicate(
  extra: Partial<VisitorDuplicate> = {}
): VisitorDuplicate {
  return {
    idPessoa: 'vis-03',
    nome: 'Visitante Exemplo 03',
    tipo: 'visitante',
    campo: 'telefone',
    nomeGrupoCrescimento: 'GC Exemplo 1',
    primeiraVisita: '2026-12-13',
    ...extra
  }
}

export const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' }
  })
