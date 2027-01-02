import { useCallback, useLayoutEffect } from 'react'
import { useTranslation } from 'react-i18next'

import { Button, toast } from '../ui'
import { keepFocus } from '../ui/core'
import { type Account, type AuthState, isCurrentAccount } from './auth'
import type { BookmarkTarget, useBookmarks } from './bookmarks'

type NoticeKey = 'linkCopied' | 'bookmarkAdded' | 'bookmarkRemoved' | 'bookmarkTemporary' | 'updateError'

function Notice({ message, company }: { message: NoticeKey; company?: string }) {
  const { t } = useTranslation('catalog')
  return t(message, { company })
}

const noticeId = 'catalog-action'
const bookmarkNotice = { id: noticeId, scope: 'bookmark' }

function notify(message: NoticeKey, company?: string) {
  toast.success(
    <Notice message={message} company={company} />,
    message === 'linkCopied' ? { id: noticeId, scope: 'link' } : bookmarkNotice,
  )
}

export function notifyLinkCopied() {
  notify('linkCopied')
}

export type BookmarkAction = {
  saved: boolean
  disabled: boolean
  pending: boolean
  toggle: (company: BookmarkTarget, added: boolean) => void
}

export function useBookmarkAction(
  account: Account | null | undefined,
  status: AuthState['status'],
  setSaved: ReturnType<typeof useBookmarks>['setSaved'],
) {
  useLayoutEffect(
    () => () => {
      toast.dismiss(bookmarkNotice)
    },
    [account, status],
  )
  const save = useCallback(
    async (company: BookmarkTarget, added: boolean) => {
      try {
        const { persisted } = await setSaved(company, added)
        if (isCurrentAccount(account))
          notify(!persisted ? 'bookmarkTemporary' : added ? 'bookmarkAdded' : 'bookmarkRemoved', company.name)
      } catch (error) {
        if (!isCurrentAccount(account) || (error instanceof DOMException && error.name === 'AbortError')) return
        toast.error(<Notice message="updateError" />, bookmarkNotice)
      }
    },
    [setSaved, account],
  )
  return useCallback((company: BookmarkTarget, added: boolean) => void save(company, added), [save])
}

function recoverRetry(button: HTMLButtonElement | null) {
  if (!button) return
  return () => {
    if (!button.matches(':focus')) return
    const scope = button.closest('[role=dialog], .catalog')
    keepFocus(() => scope?.querySelector<HTMLElement>('.close, .controls button:not(:disabled)') ?? undefined)
  }
}

export function RequestState({ message, retry }: { message: string; retry?: () => void }) {
  const { t: text } = useTranslation('catalog')
  return (
    <div className="empty">
      <p role={retry ? 'alert' : 'status'}>{message}</p>
      {retry && (
        <Button ref={recoverRetry} onClick={retry}>
          {text('retry')}
        </Button>
      )}
    </div>
  )
}
