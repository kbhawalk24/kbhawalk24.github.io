'use client'

import { event } from '@/lib/analytics'
import { useEffect, useId, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { EASE_OUT } from '@/components/motion-primitives'

/** Floating pill nav, on every page from load: Design work / Management /
 *  Resume / LinkedIn (17 Nov 2026: the nav follows the homepage's tabs; Contact and Timeline were dropped at her request, and the Timeline page is still at /timeline). Section navigation lives on the page
 *  itself (components/section-nav.tsx), not here.
 *
 *  `hideOver` names an element (the catalog hero, which carries its own tab
 *  row) that the nav stays out of: it is hidden while any of that element is
 *  on screen and appears once it has scrolled out of view. Other pages pass
 *  nothing and show the nav from load. */
export function SiteHeader({ onHome = true, hideOver }: { onHome?: boolean; hideOver?: string }) {
  const home = onHome ? '' : '/'
  const [shown, setShown] = useState(!hideOver)

  useEffect(() => {
    if (!hideOver) return
    const el = document.getElementById(hideOver)
    if (!el) {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(([entry]) => setShown(!entry.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [hideOver])

  const links: NavItem[] = [
    { label: 'Design work', href: `${home}#work` },
    { label: 'Management', href: `${home}#management` },
    { label: 'Resume', href: '/kanchi-bhawalkar-resume.pdf', external: true },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/kanchib', external: true },
  ]

  return (
    <header inert={!shown} className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4 md:top-6">
      {/* Content scrolling under the pill fades out before it reaches it. The data catalog case study eases this fade
          to its pale ground while a screen is in view (.site-fade in app/globals.css). */}
      <div
        aria-hidden="true"
        className={cn('site-fade absolute inset-x-0 -top-4 h-24 transition-opacity duration-200 ease-out md:-top-6 md:h-28', !shown && 'opacity-0')}
        style={{ background: 'linear-gradient(to bottom, var(--background) 0%, color-mix(in oklab, var(--background) 85%, transparent) 45%, transparent 100%)' }}
      />
      <motion.nav
        aria-label="Site"
        initial={{ y: -12, opacity: 0 }}
        animate={shown ? { y: 0, opacity: 1 } : { y: -12, opacity: 0 }}
        transition={hideOver ? { duration: shown ? 0.25 : 0.18, ease: EASE_OUT } : { duration: 0.4, delay: 0.3, ease: EASE_OUT }}
        className="pointer-events-auto flex w-max max-w-full items-center gap-1 rounded-full bg-card/80 py-1.5 pl-4 pr-1.5 shadow-float ring-1 ring-foreground/[7%] backdrop-blur-xl sm:gap-2 sm:pl-5"
      >
        <Link
          href="/"
          translate="no"
          className="-my-2 mr-1 rounded-full py-2 font-sans text-sm font-semibold tracking-tight transition-colors hover:text-accent-brand"
        >
          Kanchi Bhawalkar
        </Link>

        <div className="hidden items-center sm:flex">
          {links.map((l) => (
            <NavLink key={l.label} href={l.href} external={l.external} label={l.label}>
              {l.label}
            </NavLink>
          ))}
        </div>

        {/* Phone: everything folds into one menu. */}
        <div className="sm:hidden">
          <NavMenu items={links} />
        </div>
      </motion.nav>
    </header>
  )
}

type NavItem = { label: string; href: string; external?: boolean }

const externalProps = (external?: boolean) =>
  external ? { target: '_blank', rel: 'noopener noreferrer' } : {}

function NavLink({
  href,
  external,
  label,
  children,
}: {
  href: string
  external?: boolean
  /** The nav item's name, recorded with the click. */
  label: string
  children: React.ReactNode
}) {
  const track = event('nav', { item: label })
  const className =
    'inline-flex min-h-9 items-center rounded-full px-3 font-sans text-sm text-muted-foreground transition-colors hover:text-foreground'
  // A file or an outside site gets a plain anchor; <Link> would try to
  // prefetch it as a route.
  if (external) {
    return (
      <a href={href} {...externalProps(true)} {...track} className={className}>
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    )
  }
  return (
    <Link href={href} {...track} className={className}>
      {children}
    </Link>
  )
}

function NavMenu({
  items,
  label = 'Menu',
  groupLabel,
  group = [],
}: {
  items: NavItem[]
  label?: string
  groupLabel?: string
  group?: { label: string; href: string }[]
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('mousedown', onClick)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('mousedown', onClick)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'inline-flex min-h-9 items-center gap-1 rounded-full px-3 font-sans text-sm transition-colors hover:text-foreground',
          open ? 'text-foreground' : 'text-muted-foreground',
        )}
      >
        {label}
        <ChevronDown
          aria-hidden="true"
          strokeWidth={1.5}
          className={cn('size-3.5 transition-transform duration-200', open && 'rotate-180')}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            id={id}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
            style={{ transformOrigin: 'top center' }}
            className="absolute left-1/2 top-[calc(100%+10px)] max-h-[70vh] w-60 -translate-x-1/2 overflow-y-auto rounded-[14px] bg-card p-1.5 shadow-float ring-1 ring-foreground/[7%]"
          >
            {items.map((l) => (
              <li key={l.href}>
                <MenuItem
                  href={l.href}
                  external={l.external}
                  label={l.label}
                  onClick={() => setOpen(false)}
                >
                  {l.label}
                </MenuItem>
              </li>
            ))}
            {groupLabel && group.length > 0 && (
              <li aria-hidden="true" className="mx-2 my-1 border-t border-border" />
            )}
            {groupLabel && group.length > 0 && (
              <li className="px-3 pb-1 pt-1.5">
                <span className="label-micro text-muted-foreground">{groupLabel}</span>
              </li>
            )}
            {group.map((l) => (
              <li key={l.href}>
                <MenuItem href={l.href} label={l.label} onClick={() => setOpen(false)}>
                  {l.label}
                </MenuItem>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

function MenuItem({
  href,
  external,
  label,
  onClick,
  children,
}: {
  href: string
  external?: boolean
  /** The menu item's name, recorded with the click. */
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  const className =
    'block rounded-[10px] px-3 py-2 font-sans text-sm text-foreground transition-colors hover:bg-card-soft'
  if (external) {
    return (
      <a href={href} {...externalProps(true)} onClick={onClick} {...event('nav', { item: label })} className={className}>
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    )
  }
  return (
    <Link href={href} onClick={onClick} {...event('nav', { item: label })} className={className}>
      {children}
    </Link>
  )
}
