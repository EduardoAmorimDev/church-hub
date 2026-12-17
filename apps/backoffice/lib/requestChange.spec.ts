import { currentText, nextSegments, nextText } from './requestChange'
import { FAKE_CHANGES, fakeAddress } from '~/test/requests'
import type { RequestChange } from '~/types/requests'

const highlighted = (change: RequestChange) =>
  nextSegments(change)
    ?.filter(segment => segment.changed)
    .map(segment => segment.text)

const textChange = (
  campo: 'telefone' | 'email' | 'profissao' | 'dataNascimento',
  atual: string | null,
  novo: string | null
): RequestChange => ({ campo, atual, novo, alteradoNoPainelEm: null })

const addressChange = (
  novo: ReturnType<typeof fakeAddress>,
  atual = fakeAddress()
): RequestChange => ({
  campo: 'endereco',
  atual,
  novo,
  alteradoNoPainelEm: null
})

describe('nextSegments — criterion 16', () => {
  it.each<[string, RequestChange, string, string, string[]]>([
    [
      'telefone, whole number',
      textChange('telefone', '11900000001', '11988880002'),
      '(11) 90000-0001',
      '(11) 98888-0002',
      ['98888-0002']
    ],
    [
      'telefone, last block',
      textChange('telefone', '11900000001', '11900000002'),
      '(11) 90000-0001',
      '(11) 90000-0002',
      ['0002']
    ],
    [
      'e-mail',
      textChange('email', 'pessoa.01@example.test', 'exemplo.01@example.test'),
      'pessoa.01@example.test',
      'exemplo.01@example.test',
      ['exemplo.01']
    ],
    [
      'nascimento',
      textChange('dataNascimento', '1986-06-18', '1986-06-28'),
      '18/06/1986',
      '28/06/1986',
      ['28']
    ],
    ['GC', FAKE_CHANGES.diaHorario, 'Sábado, 17h', 'Sábado, 18h', ['18h']],
    [
      'endereço, number and complement',
      addressChange(fakeAddress({ numero: '1250', complemento: 'casa 2' })),
      'Rua Exemplo, 480 · Centro · Cidade',
      'Rua Exemplo, 1250, casa 2 · Centro · Cidade',
      ['1250, casa 2']
    ],
    [
      'endereço, street, number and district',
      addressChange(
        fakeAddress({ rua: 'Av. Modelo', numero: '1180', bairro: 'Norte' })
      ),
      'Rua Exemplo, 480 · Centro · Cidade',
      'Av. Modelo, 1180 · Norte · Cidade',
      ['Av. Modelo', '1180', 'Norte']
    ]
  ])('CR16 %s', (_case, change, current, next, parts) => {
    expect(currentText(change)).toBe(current)
    expect(nextText(change)).toBe(next)
    expect(highlighted(change)).toEqual(parts)
    expect(
      nextSegments(change)
        ?.map(segment => segment.text)
        .join('')
    ).toBe(next)
  })

  it('CR16 only the complement changes: the number keeps no highlight', () => {
    const change = addressChange(fakeAddress({ complemento: 'casa 2' }))

    expect(highlighted(change)).toEqual(['casa 2'])
  })

  it('CR16 with the same status only the spouse is highlighted', () => {
    const spouse = { idPessoa: 'pessoa-22', nome: 'Pessoa Exemplo 22' }
    const change: RequestChange = {
      campo: 'estadoCivil',
      atual: { estado: 'Casada', conjuge: null },
      novo: { estado: 'Casada', conjuge: spouse },
      alteradoNoPainelEm: null
    }

    expect(highlighted(change)).toEqual(['Pessoa Exemplo 22'])
  })

  it('CR16 a value equal to the current one has no highlight', () => {
    expect(
      highlighted(textChange('telefone', '11900000001', '11900000001'))
    ).toEqual([])
  })
})

describe('nextSegments — criterion 17', () => {
  it.each<[string, RequestChange, string]>([
    [
      'telefone',
      textChange('telefone', '11900000001', '21988880002'),
      '(21) 98888-0002'
    ],
    [
      'e-mail',
      textChange('email', 'a@example.test', 'b@exemplo.test'),
      'b@exemplo.test'
    ],
    ['profissão', FAKE_CHANGES.profissao, 'Arquiteta'],
    [
      'nascimento',
      textChange('dataNascimento', '1986-06-18', '1990-01-02'),
      '02/01/1990'
    ],
    [
      'estado civil',
      FAKE_CHANGES.estadoCivil,
      'Casada · com Pessoa Exemplo 22'
    ],
    [
      'GC',
      {
        campo: 'diaHorario',
        atual: { diaSemana: 'sabado', hora: '17:00' },
        novo: { diaSemana: 'terca', hora: '19:30' },
        alteradoNoPainelEm: null
      },
      'Terça, 19h30'
    ],
    [
      'endereço',
      addressChange(
        fakeAddress({
          rua: 'Av. Modelo',
          numero: '1180',
          bairro: 'Norte',
          cidade: 'Vila'
        })
      ),
      'Av. Modelo, 1180 · Norte · Vila'
    ],
    [
      'an empty current value',
      textChange('telefone', null, '11900000001'),
      '(11) 90000-0001'
    ],
    [
      'a value outside the format',
      textChange('telefone', '11900000001', '123'),
      '123'
    ]
  ])('CR17 %s is one highlighted stretch', (_case, change, next) => {
    expect(nextSegments(change)).toEqual([{ text: next, changed: true }])
  })
})

describe('nextSegments — an address part the text omits', () => {
  it.each<[string, ReturnType<typeof fakeAddress>, string, string, string]>([
    [
      'CEP',
      fakeAddress({ cep: '11111-111' }),
      'CEP 00000-000',
      'CEP 11111-111',
      'CEP 11111-111'
    ],
    ['state', fakeAddress({ estado: 'RJ' }), 'SP', 'RJ', 'RJ'],
    [
      'country',
      fakeAddress({ pais: 'Portugal' }),
      'Brasil',
      'Portugal',
      'Portugal'
    ]
  ])(
    'CR90 only the %s changes: it closes both sides and is all that is highlighted',
    (_part, address, before, after, part) => {
      const change = addressChange(address)

      expect(currentText(change)).toBe(
        `Rua Exemplo, 480 · Centro · Cidade · ${before}`
      )
      expect(nextText(change)).toBe(
        `Rua Exemplo, 480 · Centro · Cidade · ${after}`
      )
      expect(highlighted(change)).toEqual([part])
    }
  )

  it('CR90 without a change in them they stay out of both sides', () => {
    const change = addressChange(fakeAddress({ numero: '1250' }))

    expect(currentText(change)).toBe('Rua Exemplo, 480 · Centro · Cidade')
    expect(nextText(change)).toBe('Rua Exemplo, 1250 · Centro · Cidade')
  })

  it('CR90 filled for the first time, they are part of what is approved', () => {
    const change: RequestChange = {
      campo: 'endereco',
      atual: null,
      novo: fakeAddress(),
      alteradoNoPainelEm: null
    }

    expect(nextSegments(change)).toEqual([
      {
        text: 'Rua Exemplo, 480 · Centro · Cidade · CEP 00000-000 · SP · Brasil',
        changed: true
      }
    ])
  })
})

describe('empty and removed values', () => {
  it('reads an empty current value and a removal as null', () => {
    const change = textChange('profissao', null, null)

    expect(currentText(change)).toBeNull()
    expect(nextText(change)).toBeNull()
    expect(nextSegments(change)).toBeNull()
  })

  it('reads an address without any visible part as empty', () => {
    const blank = fakeAddress({ rua: '', numero: '', bairro: '', cidade: '' })

    expect(currentText(addressChange(fakeAddress(), blank))).toBeNull()
  })
})

describe('diaHorario — criterion 22', () => {
  it.each([
    ['sabado', '17:00', 'Sábado, 17h'],
    ['terca', '19:30', 'Terça, 19h30'],
    ['domingo', '09:00', 'Domingo, 9h']
  ] as const)('CR22 %s %s reads "%s"', (diaSemana, hora, expected) => {
    const change: RequestChange = {
      campo: 'diaHorario',
      atual: { diaSemana: 'sexta', hora: '20:00' },
      novo: { diaSemana, hora },
      alteradoNoPainelEm: null
    }

    expect(nextText(change)).toBe(expected)
  })

  it('CR22 the day and the hour are one change of one field', () => {
    const change: RequestChange = {
      campo: 'diaHorario',
      atual: { diaSemana: 'sabado', hora: '17:00' },
      novo: { diaSemana: 'terca', hora: '19:30' },
      alteradoNoPainelEm: null
    }

    expect(currentText(change)).toBe('Sábado, 17h')
    expect(nextSegments(change)).toHaveLength(1)
  })
})
