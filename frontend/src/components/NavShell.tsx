'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  GitCommit,
  FileCode,
  Network,
  Search,
  GitMerge,
  Globe,
  Bot,
} from 'lucide-react';

// ─── Design tokens — Red & White Minimalist ──────────────────────────────────
const C = {
  bg:            '#FFFFFF',
  bgSecondary:   '#F8F8F8',
  bgTertiary:    '#F2F2F2',
  border:        '#E8E8E8',
  borderStrong:  '#D0D0D0',
  accent:        '#C41230',
  accentDim:     '#C4123010',
  accentLight:   '#FDEAEC',
  textPrimary:   '#0A0A0A',
  textSecondary: '#555555',
  textMuted:     '#999999',
} as const;

// ─── Nav items ────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { href: '/dashboard',    icon: GitCommit, label: 'Dashboard'        },
  { href: '/editor',       icon: FileCode,  label: 'Script Editor'    },
  { href: '/graph',        icon: Network,   label: 'Knowledge Graph'  },
  { href: '/search',       icon: Search,    label: 'Story Memory'     },
  { href: '/merge',        icon: GitMerge,  label: 'Scene Preview'    },
  { href: '/localization', icon: Globe,     label: 'Localize'         },
  { href: '/agent',        icon: Bot,       label: 'Production Agent' },
] as const;

// ─── Page breadcrumb labels ───────────────────────────────────────────────────
const PAGE_LABELS: Record<string, string> = {
  '/dashboard':    'Dashboard',
  '/editor':       'Script Editor',
  '/graph':        'Knowledge Graph',
  '/search':       'Story Memory',
  '/merge':        'Scene Preview',
  '/localization': 'Localize',
  '/agent':        'Production Agent',
};

// ─── Route-specific film slate text ──────────────────────────────────────────
const SLATE_LINES: Record<string, string> = {
  '/dashboard':    'SCRIPT REPOSITORY  ·  3 BRANCHES  ·  15 COMMITS',
  '/editor':       'SCENE 47  ·  INT. BOAT AT SEA  ·  DAY  ·  ⚠ TEMPORAL PARADOX',
  '/graph':        'CHARACTER NETWORK  ·  10 PRINCIPALS  ·  24 RELATIONSHIPS',
  '/search':       'STORY MEMORY  ·  89 SCENES  ·  SEMANTIC SEARCH',
  '/merge':        'SCENE PREVIEW  ·  SCRIPT MERGE  ·  VIDEO GENERATION',
  '/localization': 'LOCALIZATION  ·  4 LANGUAGES  ·  SCENE 47',
  '/agent':        'PRODUCTION AGENT  ·  SCENES 47–53  ·  GPT-4O-MINI',
};

// ─── Route matcher ────────────────────────────────────────────────────────────
function matchRoute(pathname: string): string {
  if (PAGE_LABELS[pathname]) return pathname;
  const prefix = Object.keys(PAGE_LABELS).find((k) =>
    pathname.startsWith(k + '/')
  );
  return prefix ?? '/dashboard';
}

// ─── Sidebar (220px) ─────────────────────────────────────────────────────────
function Sidebar({ pathname }: { pathname: string }) {
  return (
    <aside
      style={{
        position:       'fixed',
        top:            0,
        left:           0,
        width:          220,
        height:         '100vh',
        display:        'flex',
        flexDirection:  'column',
        background:     C.bg,
        borderRight:    `1px solid ${C.border}`,
        zIndex:         50,
      }}
    >
      {/* ── Logo ── */}
      <div
        style={{
          padding:      '20px 20px 16px',
          borderBottom: `1px solid ${C.border}`,
          display:      'flex',
          alignItems:   'center',
          gap:          10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 7 }}>
          <span
            style={{
              fontFamily:    'var(--font-display), Georgia, serif',
              fontSize:      18,
              fontWeight:    700,
              color:         C.textPrimary,
              letterSpacing: '-0.02em',
            }}
          >
            GitScript
          </span>
          <span
            style={{
              fontSize:      10,
              fontWeight:    700,
              color:         C.accent,
              border:        `1px solid ${C.accent}`,
              padding:       '1px 5px',
              letterSpacing: '0.1em',
              fontFamily:    'var(--font-inter), sans-serif',
              lineHeight:    1.6,
            }}
          >
            AI
          </span>
        </div>
      </div>

      {/* ── Active story block ── */}
      <div
        style={{
          margin:  '16px 16px 8px',
          padding: '10px 14px',
          background: C.bgSecondary,
          border:  `1px solid ${C.border}`,
        }}
      >
        <div
          style={{
            fontSize:      9,
            fontWeight:    600,
            letterSpacing: '0.18em',
            color:         C.textMuted,
            fontFamily:    'var(--font-inter), sans-serif',
            textTransform: 'uppercase',
            marginBottom:  5,
          }}
        >
          Active Project
        </div>
        <div
          style={{
            fontSize:      16,
            fontWeight:    700,
            color:         C.textPrimary,
            letterSpacing: '0.04em',
            fontFamily:    'var(--font-display), Georgia, serif',
          }}
        >
          TENET
        </div>
        <div
          style={{
            fontSize:   11,
            color:      C.textMuted,
            fontFamily: 'var(--font-inter), sans-serif',
            marginTop:  3,
          }}
        >
          Christopher Nolan · 2020
        </div>
      </div>

      {/* ── Nav ── */}
      <nav
        style={{
          flex:      1,
          padding:   '8px 8px',
          overflowY: 'auto',
          overflowX: 'hidden',
        }}
      >
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const isActive =
            pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              style={{
                display:        'flex',
                alignItems:     'center',
                gap:            10,
                padding:        '9px 12px',
                marginBottom:   1,
                color:          isActive ? C.accent : C.textSecondary,
                background:     isActive ? C.accentDim : 'transparent',
                borderLeft:     isActive
                  ? `2px solid ${C.accent}`
                  : '2px solid transparent',
                textDecoration: 'none',
                fontSize:       13,
                fontWeight:     isActive ? 600 : 400,
                fontFamily:     'var(--font-inter), sans-serif',
                letterSpacing:  '0.01em',
                transition:     'background 100ms, color 100ms',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  const el = e.currentTarget as HTMLAnchorElement;
                  el.style.background = C.bgTertiary;
                  el.style.color      = C.textPrimary;
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  const el = e.currentTarget as HTMLAnchorElement;
                  el.style.background = 'transparent';
                  el.style.color      = C.textSecondary;
                }
              }}
            >
              <Icon
                size={14}
                strokeWidth={isActive ? 2.5 : 1.75}
                style={{ color: isActive ? C.accent : 'inherit', flexShrink: 0 }}
              />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* ── Footer stats ── */}
      <div
        style={{
          padding:       '12px 20px 16px',
          borderTop:     `1px solid ${C.border}`,
          fontFamily:    'var(--font-mono), monospace',
          fontSize:      11,
          color:         C.textMuted,
          letterSpacing: '0.04em',
          lineHeight:    1.7,
        }}
      >
        89 scenes · 10 characters
      </div>
    </aside>
  );
}

// ─── TopBar + Slate bar ───────────────────────────────────────────────────────
function TopBar({ pathname }: { pathname: string }) {
  const routeKey  = matchRoute(pathname);
  const pageLabel = PAGE_LABELS[routeKey] ?? 'Overview';
  const slateLine = SLATE_LINES[routeKey] ?? SLATE_LINES['/dashboard'];

  return (
    <div style={{ position: 'sticky', top: 0, zIndex: 40 }}>

      {/* ── Main topbar — 48px ── */}
      <header
        style={{
          height:         48,
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'space-between',
          padding:        '0 24px',
          background:     C.bg,
          borderBottom:   `1px solid ${C.border}`,
        }}
      >
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
          <span
            style={{
              fontSize:      11,
              fontWeight:    500,
              letterSpacing: '0.08em',
              textTransform: 'uppercase' as const,
              color:         C.textMuted,
              fontFamily:    'var(--font-inter), sans-serif',
              fontVariant:   'small-caps',
            }}
          >
            {pageLabel}
          </span>
        </div>

        {/* Right: DEMO badge + project label */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span
            style={{
              fontSize:      9,
              fontWeight:    700,
              letterSpacing: '0.2em',
              textTransform: 'uppercase' as const,
              color:         C.accent,
              border:        `1px solid ${C.accent}`,
              padding:       '2px 7px',
              fontFamily:    'var(--font-inter), sans-serif',
              lineHeight:    1.6,
            }}
          >
            DEMO
          </span>
          <span
            style={{
              fontSize:   12,
              color:      C.textMuted,
              fontFamily: 'var(--font-inter), sans-serif',
            }}
          >
            Tenet (2020)
          </span>
        </div>
      </header>

      {/* ── Slate bar — 32px ── */}
      <div
        style={{
          height:       32,
          display:      'flex',
          alignItems:   'center',
          padding:      '0 24px',
          background:   C.bgSecondary,
          borderBottom: `1px solid ${C.border}`,
        }}
      >
        <span
          style={{
            fontSize:      10,
            fontWeight:    600,
            letterSpacing: '0.2em',
            textTransform: 'uppercase' as const,
            color:         C.accent,
            fontFamily:    'var(--font-inter), sans-serif',
          }}
        >
          {slateLine}
        </span>
      </div>
    </div>
  );
}

// ─── NavShell (exported — consumed by layout.tsx) ─────────────────────────────
export function NavShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div
      style={{
        display:   'flex',
        minHeight: '100vh',
        background: C.bg,
      }}
    >
      <Sidebar pathname={pathname} />

      {/* Main column — offset by sidebar width */}
      <div
        style={{
          flex:          1,
          display:       'flex',
          flexDirection: 'column',
          marginLeft:    220,
          minWidth:      0,
        }}
      >
        <TopBar pathname={pathname} />

        <main
          style={{
            flex:       1,
            overflowY:  'auto',
            background: C.bg,
            minHeight:  0,
          }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
