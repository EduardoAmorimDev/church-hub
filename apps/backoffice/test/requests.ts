import type {
  ChangeRequest,
  ChangeRequestDetail,
  RequestAddress,
  RequestChange,
  RequestField,
  RequestsSummary
} from '~/types/requests'

// invariant: synthetic data only (constitution, Principle V).
export function fakeAddress(
  extra: Partial<RequestAddress> = {}
): RequestAddress {
  return {
    rua: 'Rua Exemplo',
    numero: '480',
    complemento: '',
    bairro: 'Centro',
    cidade: 'Cidade',
    estado: 'SP',
    pais: 'Brasil',
    cep: '00000-000',
    ...extra
  }
}

/** invariant: one change per field, as in the table of criterion 16. */
export const FAKE_CHANGES: Record<RequestField, RequestChange> = {
  telefone: {
    campo: 'telefone',
    atual: '11900000001',
    novo: '11988880002',
    alteradoNoPainelEm: null
  },
  email: {
    campo: 'email',
    atual: 'pessoa.01@example.test',
    novo: 'exemplo.01@example.test',
    alteradoNoPainelEm: null
  },
  profissao: {
    campo: 'profissao',
    atual: 'Professora',
    novo: 'Arquiteta',
    alteradoNoPainelEm: null
  },
  endereco: {
    campo: 'endereco',
    atual: fakeAddress(),
    novo: fakeAddress({ numero: '1250', complemento: 'casa 2' }),
    alteradoNoPainelEm: null
  },
  dataNascimento: {
    campo: 'dataNascimento',
    atual: '1986-06-18',
    novo: '1986-06-28',
    alteradoNoPainelEm: null
  },
  estadoCivil: {
    campo: 'estadoCivil',
    atual: { estado: 'Solteira', conjuge: null },
    novo: {
      estado: 'Casada',
      conjuge: { idPessoa: 'pessoa-22', nome: 'Pessoa Exemplo 22' }
    },
    alteradoNoPainelEm: null
  },
  diaHorario: {
    campo: 'diaHorario',
    atual: { diaSemana: 'sabado', hora: '17:00' },
    novo: { diaSemana: 'sabado', hora: '18:00' },
    alteradoNoPainelEm: null
  }
}

/** invariant: pending, of one profile field, `sol-fake-NN`. */
export function fakeRequest(
  n: number,
  extra: Partial<ChangeRequest> = {}
): ChangeRequest {
  const id = String(n).padStart(2, '0')
  return {
    idSolicitacao: `sol-fake-${id}`,
    tipo: 'perfil',
    titulo: `Pessoa Exemplo ${id}`,
    solicitante: { nome: `Pessoa Exemplo ${id}`, propriaPessoa: true },
    enviadaEm: '2026-12-13T12:00:00.000Z',
    alteracoes: [FAKE_CHANGES.telefone],
    decisao: null,
    ...extra
  }
}

export function fakeRequestDetail(
  n: number,
  extra: Partial<ChangeRequestDetail> = {}
): ChangeRequestDetail {
  return {
    ...fakeRequest(n),
    subtitulo: 'Membro · GC Exemplo 1',
    origem: 'app',
    ...extra
  }
}

/** invariant: the mock seed's summary, as an admin reads it. */
export function fakeSummary(
  extra: Partial<RequestsSummary> = {}
): RequestsSummary {
  return {
    total: 10,
    dePerfil: 8,
    deGc: 2,
    maisAntigaHaDias: 9,
    aprovaveisEmLote: 9,
    primeiras: [
      {
        idSolicitacao: 'sol-01',
        tipo: 'perfil',
        titulo: 'Pessoa Exemplo 01',
        campo: 'Telefone'
      },
      {
        idSolicitacao: 'sol-02',
        tipo: 'gc',
        titulo: 'GC Exemplo 1',
        campo: 'Horário'
      },
      {
        idSolicitacao: 'sol-03',
        tipo: 'perfil',
        titulo: 'Pessoa Exemplo 03',
        campo: 'Telefone'
      }
    ],
    ...extra
  }
}
