import { companyPath } from '../../src/app/metadata.ts'
import { escapeHTML } from './html.mjs'

function page(content) {
  return `<div class="directory">
    <header class="wrap top"><a class="wordmark" href="/" aria-label="TechStack — All companies"><img src="/stack.svg" width="30" height="30" alt="">TechStack</a></header>
    <main class="wrap">${content}</main>
  </div>`
}

function card({ slug, name, domain, industry, tech, sources }) {
  const preview = tech.slice(0, 5).map(escapeHTML).join(' · ')
  return `<li><a class="ui-card" href="${escapeHTML(companyPath(slug))}">
    <h3>${escapeHTML(name)}</h3>
    <p class="domain">${escapeHTML(domain)} · ${escapeHTML(industry)}</p>
    <p class="sample">${preview}${tech.length > 5 ? ` · +${tech.length - 5}` : ''}</p>
    <p class="cardfoot">${sources.length} ${sources.length === 1 ? 'source' : 'sources'} <span aria-hidden="true">↗</span></p>
  </a></li>`
}

export function homeContent(companies) {
  return page(`<div class="hero"><div class="intro">
    <h1>Company tech stacks</h1>
    <p>Explore technologies by company and see the original sources.</p>
  </div></div>
  <div class="toolbar"><h2>All companies <small>${companies.length}</small></h2></div>
  <ul class="cards grid">${companies.map(card).join('')}</ul>`)
}

function usage({ product, component, platform, purpose, tech }) {
  const scope = [product, component, platform].filter(Boolean).join(' / ')
  return `<p class="usage"><strong>${escapeHTML(scope)}</strong> · ${escapeHTML(tech.join(', '))}<br>${escapeHTML(purpose)}</p>`
}

function source({ url, title, note, date, tech, uses = [] }) {
  const { protocol, hostname } = new URL(url)
  if (protocol !== 'https:') throw new Error(`Expected an HTTPS source: ${url}`)
  const published = date ? ` · Published or updated <time datetime="${escapeHTML(date)}">${escapeHTML(date)}</time>` : ''
  return `<li>
    <h3><a href="${escapeHTML(url)}">${escapeHTML(title)}</a></h3>
    <p class="origin">${escapeHTML(hostname)}${published}</p>
    <p>${escapeHTML(note)}</p>
    <p class="evidence">Technologies: ${escapeHTML(tech.join(', '))}</p>
    ${uses.map(usage).join('')}
  </li>`
}

export function companyContent({ name, domain, industry, tech, sources }) {
  return page(`<article>
  <h1>${escapeHTML(name)} tech stack</h1>
  <p>${escapeHTML(industry)} · <a href="https://${escapeHTML(domain)}">${escapeHTML(domain)}</a></p>
  <div class="research">
    <section>
      <h2>Which technologies has ${escapeHTML(name)} used?</h2>
      <p>${escapeHTML(tech.join(', '))}.</p>
      <p>These examples cover specific projects and may not reflect the full stack in use today.</p>
    </section>
    <section>
      <h2>Sources and use cases</h2>
      <ul>${sources.map(source).join('')}</ul>
    </section>
  </div>
  </article>`)
}
