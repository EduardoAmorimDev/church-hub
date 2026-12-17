import { fieldIcon } from './fieldIcon'
import { FAKE_CHANGES } from '~/test/requests'
import type { RequestChange, RequestField } from '~/types/requests'

const otherDay: RequestChange = {
  campo: 'diaHorario',
  atual: { diaSemana: 'quarta', hora: '20:00' },
  novo: { diaSemana: 'quinta', hora: '19:30' },
  alteradoNoPainelEm: null
}

describe('fieldIcon', () => {
  it.each<[RequestField, string]>([
    ['telefone', 'call'],
    ['email', 'mail'],
    ['profissao', 'work'],
    ['endereco', 'home'],
    ['dataNascimento', 'cake'],
    ['estadoCivil', 'favorite'],
    ['diaHorario', 'schedule']
  ])('CR92 %s is %s', (field, icon) => {
    expect(fieldIcon(FAKE_CHANGES[field])).toBe(icon)
  })

  it('CR92 a GC that also changes the day is a calendar', () => {
    expect(fieldIcon(otherDay)).toBe('event')
  })
})
