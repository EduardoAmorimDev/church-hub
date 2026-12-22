import {
  ageInDays,
  ageText,
  approvedText,
  bulkApprovedText,
  bulkFailedText,
  changesText,
  conflictText,
  dateTimeText,
  decisionText,
  fieldLabel,
  fieldName,
  fieldSummary,
  fieldTag,
  isOldAge,
  refuseTitle,
  requestedBy,
  reviewedText,
  requestsRole,
  summaryContext
} from './requestText'
import { FAKE_CHANGES, fakeRequest, fakeSummary } from '~/test/requests'
import { decisionOf } from '~/test/requestsApi'
import type { RequestChange, RequestField } from '~/types/requests'

const NOW = new Date('2026-12-15T15:00:00Z')
const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const ago = (ms: number) => new Date(NOW.getTime() - ms).toISOString()

const bothChange: RequestChange = {
  campo: 'diaHorario',
  atual: { diaSemana: 'sabado', hora: '17:00' },
  novo: { diaSemana: 'terca', hora: '19:30' },
  alteradoNoPainelEm: null
}

describe('conflictText — criterion 21', () => {
  it.each<[RequestField, string]>([
    ['telefone', 'O telefone foi alterado'],
    ['email', 'O e-mail foi alterado'],
    ['profissao', 'A profissão foi alterada'],
    ['endereco', 'O endereço foi alterado'],
    ['dataNascimento', 'A data de nascimento foi alterada'],
    ['estadoCivil', 'O estado civil foi alterado'],
    ['diaHorario', 'O horário da reunião foi alterado']
  ])('CR21 %s reads "%s"', (field, start) => {
    const change = {
      ...FAKE_CHANGES[field],
      alteradoNoPainelEm: '2026-12-09T13:00:00.000Z'
    }

    expect(conflictText(change)).toBe(
      `${start} no Painel em 09/12, depois do pedido. Aprovar substitui o valor atual.`
    )
  })

  it("CR21 the date is the church's day, not the UTC one", () => {
    const change = {
      ...FAKE_CHANGES.telefone,
      alteradoNoPainelEm: '2026-12-10T01:30:00.000Z'
    }

    expect(conflictText(change)).toContain('em 09/12,')
  })

  it('CR21 without alteradoNoPainelEm there is no text', () => {
    expect(conflictText(FAKE_CHANGES.telefone)).toBeNull()
  })
})

describe('age — criterion 13 and Unresolved 21', () => {
  it.each([
    [HOUR, 'há 1 h'],
    [23 * HOUR, 'há 23 h'],
    [24 * HOUR - MINUTE, 'há 23 h'],
    [24 * HOUR, 'há 1 dia'],
    [2 * DAY, 'há 2 dias'],
    [9 * DAY, 'há 9 dias']
  ])('CR13 %d ms ago reads "%s"', (ms, expected) => {
    expect(ageText(ago(ms), NOW)).toBe(expected)
  })

  it.each([
    [7 * DAY, false],
    [8 * DAY - MINUTE, false],
    [8 * DAY, true]
  ])('CR13 %d ms ago is old: %s', (ms, expected) => {
    expect(isOldAge(ageInDays(ago(ms), NOW))).toBe(expected)
  })

  it.each([0, 59 * MINUTE])('CR84 %d ms ago reads "há menos de 1 h"', ms => {
    expect(ageText(ago(ms), NOW)).toBe('há menos de 1 h')
  })
})

describe('approvedText — Unresolved 11', () => {
  it.each<[RequestField, string]>([
    ['telefone', 'Telefone de Pessoa Exemplo 01 aprovado'],
    ['email', 'E-mail de Pessoa Exemplo 01 aprovado'],
    ['profissao', 'Profissão de Pessoa Exemplo 01 aprovada'],
    ['endereco', 'Endereço de Pessoa Exemplo 01 aprovado'],
    ['dataNascimento', 'Data de nascimento de Pessoa Exemplo 01 aprovada'],
    ['estadoCivil', 'Estado civil de Pessoa Exemplo 01 aprovado'],
    ['diaHorario', 'Horário da reunião de Pessoa Exemplo 01 aprovado']
  ])('CR74 %s reads "%s"', (field, expected) => {
    expect(approvedText(FAKE_CHANGES[field], 'Pessoa Exemplo 01')).toBe(
      expected
    )
  })
})

describe('fieldTag — the short label of the list', () => {
  it.each<[RequestField, string]>([
    ['telefone', 'Telefone'],
    ['email', 'E-mail'],
    ['profissao', 'Profissão'],
    ['endereco', 'Endereço'],
    ['dataNascimento', 'Nascimento'],
    ['estadoCivil', 'Estado civil'],
    ['diaHorario', 'Horário da reunião']
  ])('%s reads "%s"', (field, expected) => {
    expect(fieldTag(FAKE_CHANGES[field])).toBe(expected)
  })

  it('a sentence keeps the full name of the birth date', () => {
    expect(fieldName(FAKE_CHANGES.dataNascimento)).toBe('data de nascimento')
  })
})

describe('the name of the GC field — Unresolved 15', () => {
  it('CR78 only the hour changes: "Horário da reunião"', () => {
    expect(fieldLabel(FAKE_CHANGES.diaHorario)).toBe('Horário da reunião')
    expect(fieldName(FAKE_CHANGES.diaHorario)).toBe('horário da reunião')
  })

  it.each<[string, RequestChange]>([
    ['day and hour', bothChange],
    [
      'only the day',
      {
        campo: 'diaHorario',
        atual: { diaSemana: 'sabado', hora: '17:00' },
        novo: { diaSemana: 'terca', hora: '17:00' },
        alteradoNoPainelEm: null
      }
    ]
  ])('CR78 %s: "Dia e horário"', (_case, change) => {
    expect(fieldLabel(change)).toBe('Dia e horário')
    expect(fieldName(change)).toBe('dia e horário')
  })
})

describe('summaryContext — criteria 1 and 2', () => {
  it('CR1 the admin reads the split, the age and the batch', () => {
    expect(summaryContext('admin', fakeSummary())).toBe(
      '8 de perfil · 2 de GC · a mais antiga há 9 dias · 9 podem ser aprovadas em lote'
    )
  })

  it.each(['secretaria', 'mentor'] as const)(
    'CR2 %s reads only the age and the batch',
    role => {
      expect(summaryContext(role, fakeSummary())).toBe(
        'A mais antiga há 9 dias · 9 podem ser aprovadas em lote'
      )
    }
  )

  it.each([
    [1, 1, 'A mais antiga há 1 dia · 1 pode ser aprovada em lote'],
    [0, 2, 'A mais antiga há menos de 1 dia · 2 podem ser aprovadas em lote']
  ])('with %i days and %i in batch', (days, batch, expected) => {
    const summary = fakeSummary({
      maisAntigaHaDias: days,
      aprovaveisEmLote: batch
    })

    expect(summaryContext('mentor', summary)).toBe(expected)
  })
})

describe('requestsRole — N34', () => {
  it.each([
    [['admin'], 'admin'],
    [['secretaria'], 'secretaria'],
    [['mentor'], 'mentor'],
    [['admin', 'mentor'], 'admin'],
    [['secretaria', 'mentor'], 'admin'],
    [['mentor', 'lider'], 'mentor'],
    [['lider'], null],
    [[], null]
  ] as const)('%j → %s', (roles, expected) => {
    expect(requestsRole(roles)).toBe(expected)
  })
})

describe('fieldSummary — criterion 32', () => {
  const { diaHorario, profissao, telefone } = FAKE_CHANGES

  it.each<[string, RequestChange[]]>([
    ['1 telefone · 1 profissão', [telefone, profissao]],
    ['2 telefones · 1 profissão', [telefone, profissao, telefone]],
    ['2 horários da reunião', [diaHorario, diaHorario]],
    ['2 dias e horários', [diaHorario, bothChange]]
  ])('CR32 reads "%s"', (expected, changes) => {
    expect(fieldSummary(changes)).toBe(expected)
  })
})

describe('the decision texts', () => {
  it('CR72 agrees with the number', () => {
    expect(bulkApprovedText(1)).toBe('1 alteração aprovada')
    expect(bulkApprovedText(9)).toBe('9 alterações aprovadas')
    expect(bulkFailedText(1)).toBe(
      'Não foi possível aprovar 1 alteração. Tente de novo.'
    )
    expect(bulkFailedText(3)).toBe(
      'Não foi possível aprovar 3 alterações. Tente de novo.'
    )
  })

  it.each([
    [2, 1, 'Pessoa Exemplo 03: 2 aprovados, 1 recusado'],
    [1, 2, 'Pessoa Exemplo 03: 1 aprovado, 2 recusados']
  ])('CR43 %i approved and %i refused', (approved, refused, expected) => {
    expect(reviewedText('Pessoa Exemplo 03', approved, refused)).toBe(expected)
  })

  it('CR73 the refusal names one field or counts them', () => {
    expect(refuseTitle([FAKE_CHANGES.estadoCivil])).toBe(
      'Recusar alteração de estado civil?'
    )
    expect(
      refuseTitle([
        FAKE_CHANGES.telefone,
        FAKE_CHANGES.email,
        FAKE_CHANGES.endereco
      ])
    ).toBe('Recusar 3 alterações?')
  })

  it.each([
    ['aprovada', 'Aprovada por Admin · 10h12'],
    ['recusada', 'Recusada por Admin · 10h12'],
    ['parcial', 'Aprovada em parte por Admin · 10h12']
  ] as const)('CR52 %s reads "%s"', (resultado, expected) => {
    expect(decisionText(decisionOf({ resultado }))).toBe(expected)
  })
})

describe('the history and detail lines', () => {
  it('CR52 an empty value and a removal are spelled out, field by field', () => {
    const base = { campo: 'profissao', alteradoNoPainelEm: null } as const

    expect(
      changesText([
        { ...base, atual: null, novo: 'Professora' },
        { ...base, atual: 'Professora', novo: null }
      ])
    ).toBe('Não informado → Professora; Professora → Remover profissão')
  })

  it("CR36 the sent date is in the church's time zone", () => {
    expect(dateTimeText('2026-12-15T00:14:00Z')).toBe('14/12/2026 às 21h14')
  })

  it('CR12 names who asked for a GC or for someone else', () => {
    const asker = { nome: 'Pessoa Exemplo 20', propriaPessoa: false }

    expect(requestedBy(fakeRequest(1))).toBeNull()
    expect(requestedBy(fakeRequest(1, { solicitante: asker }))).toBe(
      'pedido por Pessoa Exemplo 20'
    )
    expect(
      requestedBy(
        fakeRequest(1, {
          tipo: 'gc',
          solicitante: { ...asker, propriaPessoa: true }
        })
      )
    ).toBe('pedido por Pessoa Exemplo 20')
  })
})
