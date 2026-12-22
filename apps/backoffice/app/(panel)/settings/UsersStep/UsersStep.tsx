'use client'

import { Button } from '@church/ui/atoms/Button'
import { Icon } from '@church/ui/atoms/Icon'
import { EmptyState } from '@church/ui/molecules/EmptyState'
import { SearchField } from '@church/ui/molecules/SearchField'
import { Table } from '@church/ui/organisms/Table'
import { TableCardList } from '@church/ui/organisms/TableCardList'
import type { PanelAccess } from '~/types/settings'
import {
  ACCESS_COLUMNS,
  accessCards,
  accessRows,
  filterAccess,
  type AccessHandlers
} from '../accessRows'
import { useStep } from '../useStep'

export type AccessState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; access: PanelAccess }

type Props = AccessHandlers & {
  state: AccessState
  search: string
  onSearch: (search: string) => void
  onInvite: () => void
  onRetry: () => void
  onClose: () => void
}

const NOBODY: PanelAccess = { users: [], invites: [] }
const LIST_LABEL = 'Usuários e acessos'
const SKELETON_ROWS = 6
// why: Pessoa takes what the other columns leave and cuts a long e-mail with
// an ellipsis, and accumulated roles break into lines; without both
// the row menu ends up outside the modal.
const COLUMN_WIDTHS = [
  '[&_td:first-child]:w-full [&_td:first-child]:max-w-0 [&_th:first-child]:w-full',
  '[&_td:nth-child(2)]:min-w-28 [&_td:nth-child(2)_span]:whitespace-normal'
].join(' ')

export function UsersStep({
  state,
  search,
  onSearch,
  onInvite,
  onRetry,
  onClose,
  ...handlers
}: Props) {
  useStep({ primary: { label: 'Fechar', onClick: onClose } })

  const found =
    state.status === 'ready' ? filterAccess(state.access, search) : NOBODY
  const nothingFound =
    state.status === 'ready' && found.users.length + found.invites.length === 0

  return (
    <>
      <div className="flex items-center gap-3">
        <SearchField
          onChange={event => onSearch(event.target.value)}
          placeholder="Nome ou e-mail"
          size="small"
          slotProps={{ wrapper: { className: 'min-w-0 flex-1' } }}
          value={search}
        />
        <Button
          color="neutral"
          onClick={onInvite}
          size="small"
          startIcon={<Icon name="person_add" />}
          variant="ghost"
        >
          Convidar
        </Button>
      </div>
      {state.status === 'error' ? (
        <EmptyState
          actions={
            <Button color="neutral" onClick={onRetry} variant="filled">
              Tentar de novo
            </Button>
          }
          size="small"
          status="error"
          title="Não foi possível carregar os usuários."
        />
      ) : nothingFound ? (
        <EmptyState
          actions={
            <Button
              color="neutral"
              onClick={() => onSearch('')}
              variant="ghost"
            >
              Limpar busca
            </Button>
          }
          iconName="search_off"
          size="small"
          title={`Nenhum usuário encontrado para '${search.trim()}'.`}
        />
      ) : (
        <>
          <div className="mobile-only:hidden shrink-0">
            <Table
              caption={LIST_LABEL}
              captionHidden
              className={COLUMN_WIDTHS}
              columns={ACCESS_COLUMNS}
              rows={accessRows(found, handlers)}
              skeletonCount={SKELETON_ROWS}
              state={state.status === 'loading' ? 'loading' : 'default'}
            />
          </div>
          <div className="mobile-only:block hidden">
            <TableCardList
              aria-label={LIST_LABEL}
              items={
                state.status === 'loading'
                  ? Array.from({ length: SKELETON_ROWS }, (_, index) => ({
                      id: `skeleton-${index}`,
                      loading: true,
                      title: 'Carregando…'
                    }))
                  : accessCards(found, handlers)
              }
            />
          </div>
        </>
      )}
    </>
  )
}
