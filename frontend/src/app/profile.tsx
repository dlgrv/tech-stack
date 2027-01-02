import { Bookmark, ExternalLink, Link2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { type Company, useGetCompany } from '../lib/api/generated/catalog'
import { Button, Link, Modal, ReadOnlyField, StableLabel } from '../ui'
import { announce } from '../ui/core'
import type { BookmarkTarget } from './bookmarks'
import { type BookmarkAction, notifyLinkCopied, RequestState } from './catalog-feedback'
import { Logo } from './labels'
import { LanguageMenu } from './language'
import { companyPath } from './metadata'
import { usePageHead } from './page-head'
import { closeProfile } from './profile-route'
import { ProfileStack } from './profile-stack'
import { profileQuery } from './queries'
import { StaticContent } from './static-content'

const retryCooldownMs = 1000

export function Profile({
  slug,
  isSaved,
  disabled,
  pending,
  toggle,
  select,
}: {
  slug: string
  select: (name: string) => void
  isSaved: (company: BookmarkTarget) => boolean
  disabled: boolean
  pending: boolean
  toggle: BookmarkAction['toggle']
}) {
  const { t: text } = useTranslation('catalog')
  const [finalFocus] = useState(() => (document.activeElement === document.body ? '.wordmark' : undefined))
  const query = profileQuery(slug)
  const { data, error, isPaused, refetch } = useGetCompany(slug, {
    query: {
      ...query,
      retryOnMount: ({ state }) => Date.now() - state.errorUpdatedAt >= retryCooldownMs,
    },
  })
  const missing = !query.enabled || error?.status === 404 || error?.status === 400
  usePageHead(missing ? 'notFound' : data, companyPath(slug))
  return (
    <Modal
      label={data && !missing ? text('profileTitle', { company: data.name }) : text('profile')}
      finalFocus={finalFocus}
      close={closeProfile}
    >
      <div className="company-profile">
        {(missing || !data) && <LanguageMenu />}
        {missing ? (
          <RequestState message={text('notFound')} />
        ) : data ? (
          <ProfileDetails
            company={data}
            saved={isSaved(data)}
            disabled={disabled}
            pending={pending}
            toggle={toggle}
            select={select}
          />
        ) : error ? (
          <RequestState message={text('profileError')} retry={() => void refetch()} />
        ) : (
          <RequestState message={isPaused ? text('offline') : text('profileLoading')} />
        )}
        {!missing && !data && <StaticContent slug={slug} />}
      </div>
    </Modal>
  )
}

function ProfileDetails({
  company,
  toggle,
  saved,
  disabled,
  pending,
  select,
}: BookmarkAction & {
  company: Company
  select: (name: string) => void
}) {
  const { t: text } = useTranslation('catalog')
  const [manualLink, setManualLink] = useState('')
  const copy = async () => {
    const url = new URL(companyPath(company.slug), location.origin).href
    try {
      await navigator.clipboard.writeText(url)
      setManualLink('')
      notifyLinkCopied()
    } catch {
      setManualLink(url)
      announce(text('copyUnavailable'))
    }
  }
  return (
    <>
      <div className="profile-heading">
        <div className="identity">
          <div className="brandmark">
            <Logo name={company.name} />
          </div>
          <div>
            <h1>{text('profileTitle', { company: company.name })}</h1>
            <Link className="domain" href={`https://${company.domain}`} external>
              {company.domain} <ExternalLink size="var(--icon-xs)" />
            </Link>
          </div>
        </div>
        <div className="actions">
          <LanguageMenu />
          <Button
            size="sm"
            icon={<Bookmark fill={saved ? 'currentColor' : 'none'} />}
            aria-label={saved ? `${text('saveState')} — ${text('removeBookmark')}` : undefined}
            disabled={disabled || pending}
            focusableWhenDisabled={pending}
            onClick={() => toggle(company, !saved)}
          >
            <StableLabel reserve={[text('save'), text('saveState')]}>
              {saved ? text('saveState') : text('save')}
            </StableLabel>
          </Button>
          <Button
            size="sm"
            icon={<Link2 />}
            aria-label={text('copyLink')}
            title={text('copyLink')}
            onClick={() => void copy()}
          >
            <span className="copy-label">{text('copyLink')}</span>
          </Button>
        </div>
      </div>
      {manualLink && <ReadOnlyField className="manual-link" label={text('copyManually')} value={manualLink} />}
      <ProfileStack company={company} select={select} />
    </>
  )
}
