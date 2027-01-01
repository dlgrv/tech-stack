import { useCallback, useLayoutEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, toast, uiMetrics } from '../ui'
import { isCurrentAccount, type Account, type AuthState } from './auth'
import type { BookmarkTarget, useBookmarks } from './bookmarks'

type NoticeKey = 'linkCopied' | 'bookmarkAdded' | 'bookmarkRemoved' | 'bookmarkTemporary' | 'updateError'

function Notice({ message, company }: { message: NoticeKey, company?: string }) {
  const { t } = useTranslation('catalog')
  return t(message, { company })
}

function notify(message: NoticeKey, company?: string) {
  toast.success(<Notice message={message} company={company} />, {
    id: 'catalog-action', duration: uiMetrics.noticeDuration, data: message === 'linkCopied' ? 'link' : 'bookmark',
  })
}

export function notifyLinkCopied() {
  notify('linkCopied')
}

export type BookmarkAction = {
  saved: boolean, disabled: boolean, toggle: (company: BookmarkTarget, added: boolean) => void
}

export function useBookmarkAction(account: Account | null | undefined, status: AuthState['status'], setSaved: ReturnType<typeof useBookmarks>['setSaved']) {
  useLayoutEffect(() => () => {
    if (toast.toasts().some(item => item.data === 'bookmark')) toast.dismiss('catalog-action')
  }, [account, status])
  return useCallback(async (company: BookmarkTarget, added: boolean) => {
    try {
      const { persisted } = await setSaved(company, added)
      if (isCurrentAccount(account)) notify(!persisted ? 'bookmarkTemporary' : added ? 'bookmarkAdded' : 'bookmarkRemoved', company.name)
    } catch (error) {
      if (!isCurrentAccount(account) || (error instanceof DOMException && error.name === 'AbortError')) return
      toast.error(<Notice message="updateError" />, { id: 'catalog-action', data: 'bookmark' })
    }
  }, [setSaved, account])
}

export function RequestState({ message, retry }: { message: string, retry?: () => void }) {
  const { t: text } = useTranslation('catalog')
  return <div className="empty">
    <p role={retry ? 'alert' : 'status'}>{message}</p>
    {retry && <Button onClick={retry}>{text('retry')}</Button>}
  </div>
}
