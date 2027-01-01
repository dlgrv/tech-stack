import { Bookmark, ChevronLeft, CircleAlert, LoaderCircle, LogIn, LogOut, RotateCw, User } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { navigate } from 'wouter/use-browser-location'

import type { Me } from '../lib/api/generated/catalog'
import { isRecord } from '../lib/record'
import { ActionMenu, Button, IconButton, ThemeMenu } from '../ui'
import { type AuthMessage, type AuthState, retryAuth, signIn, signInErrorKey, signOut } from './auth'
import { Logo } from './labels'
import { LanguageMenu } from './language'

const providers = [
  { id: 'google', name: 'Google' },
  { id: 'github', name: 'GitHub' },
] as const

function openLogin() {
  navigate('/login', { state: { fromDirectory: true } })
}

function backToCatalog() {
  const state: unknown = history.state
  if (isRecord(state) && state.fromDirectory === true) history.back()
  else navigate('/', { replace: true })
}

function trustedAvatar(src?: string) {
  if (!src) return
  try {
    const url = new URL(src)
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return
    if (url.hostname === 'avatars.githubusercontent.com' || /^lh[1-6]\.googleusercontent\.com$/.test(url.hostname))
      return url.href
  } catch {
    return
  }
}

function AccountHeading({ user }: { user: Me }) {
  const [failed, setFailed] = useState<string>()
  const { t } = useTranslation('account')
  const name = user.name.trim() || user.email.trim() || t('account')
  const initials = name
    .split(/\s+/, 2)
    .map(part => [...part][0])
    .join('')
    .toUpperCase()
  const avatar = trustedAvatar(user.avatarUrl)
  return (
    <div className="account-heading">
      <span aria-hidden="true">
        {avatar && avatar !== failed ? (
          <img referrerPolicy="no-referrer" src={avatar} alt="" onError={() => setFailed(avatar)} />
        ) : (
          initials
        )}
      </span>
      <bdi>{name}</bdi>
    </div>
  )
}

export function AccountMenu({ auth, showSaved }: { auth: AuthState; showSaved: () => void }) {
  const { t } = useTranslation('account')
  const message = auth.message && t(auth.message)
  if (auth.status === 'loading')
    return (
      <IconButton label={t('restoring')} disabled aria-busy="true">
        <LoaderCircle />
      </IconButton>
    )
  if (auth.status === 'guest')
    return (
      <ActionMenu
        className="account-menu"
        label={t('signIn')}
        icon={message ? <CircleAlert /> : <User />}
        heading={message || t('hint')}
        actions={[{ id: 'signIn', label: t('signIn'), icon: <LogIn />, onSelect: openLogin }]}
      />
    )

  const logout = { id: 'logOut', label: t('logOut'), icon: <LogOut />, onSelect: signOut }
  if (auth.status === 'signed-in')
    return (
      <ActionMenu
        className="account-menu"
        label={t('account')}
        icon={<User />}
        heading={<AccountHeading user={auth.user} />}
        actions={[{ id: 'saved', label: t('saved'), icon: <Bookmark />, onSelect: showSaved }, logout]}
      />
    )
  return (
    <ActionMenu
      className="account-menu"
      label={t('account')}
      icon={<CircleAlert />}
      heading={message}
      actions={[{ id: 'retry', label: t('retry'), icon: <RotateCw />, onSelect: retryAuth }, logout]}
    />
  )
}

function ProviderButtons({ message }: { message?: AuthMessage }) {
  const { t } = useTranslation('account')
  const request = useRef<AbortController | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<AuthMessage>()
  const status = error ?? message
  useEffect(() => {
    const resume = (event: PageTransitionEvent) => {
      if (event.persisted) setPending(false)
    }
    window.addEventListener('pageshow', resume)
    return () => {
      window.removeEventListener('pageshow', resume)
      request.current?.abort()
    }
  }, [])
  async function start(provider: (typeof providers)[number]['id']) {
    setPending(true)
    setError(undefined)
    try {
      request.current = new AbortController()
      await signIn(provider, request.current.signal)
    } catch (err) {
      setError(signInErrorKey(err))
      setPending(false)
    }
  }
  return (
    <>
      <div className="login-actions">
        {providers.map(({ id, name }) => (
          <Button
            key={id}
            disabled={pending}
            variant={id === 'github' ? 'primary' : 'glass'}
            icon={<Logo name={name} />}
            onClick={() => void start(id)}
          >
            {t('provider', { name })}
          </Button>
        ))}
      </div>
      <p className="login-status" role="status">
        {pending ? t('starting') : status && t(status)}
      </p>
    </>
  )
}

export function LoginPage({ auth }: { auth: AuthState }) {
  const { t } = useTranslation('account')
  const guest = auth.status === 'guest'
  const title = guest ? t('signIn') : t('account')
  useEffect(() => {
    const previous = document.title
    document.title = `${title} · TechStack`
    return () => {
      document.title = previous
    }
  }, [title])
  return (
    <div className="login-page">
      <header>
        <Button icon={<ChevronLeft />} onClick={backToCatalog}>
          {t('back')}
        </Button>
        <div className="tools">
          <LanguageMenu />
          <ThemeMenu />
        </div>
      </header>
      <main className="login-panel">
        <Logo className="login-mark" name="TechStack" alt="TechStack" />
        <h1>{title}</h1>
        {guest ? (
          <>
            <p className="login-hint">{t('hint')}</p>
            <ProviderButtons message={auth.message} />
          </>
        ) : auth.status === 'error' ? (
          <>
            <p className="login-hint" role="alert">
              {t(auth.message)}
            </p>
            <div className="login-actions">
              <Button variant="primary" icon={<RotateCw />} onClick={retryAuth}>
                {t('retry')}
              </Button>
              <Button icon={<LogOut />} onClick={signOut}>
                {t('logOut')}
              </Button>
            </div>
          </>
        ) : (
          <p className="login-status" role="status">
            {auth.status === 'loading' ? `${t('restoring')}…` : t('signedIn')}
          </p>
        )}
      </main>
      {guest && (
        <Button className="login-guest" variant="ghost" onClick={backToCatalog}>
          {t('guest')}
        </Button>
      )}
    </div>
  )
}
