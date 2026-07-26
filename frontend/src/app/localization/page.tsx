'use client'

import { useState, useRef } from 'react'

// ─── Types ────────────────────────────────────────────────────────────────────

type LangCode = 'en' | 'fr' | 'de' | 'es' | 'ru'

interface LangConfig {
  code: LangCode
  displayName: string
  englishName: string
  flag: string
}

interface DialogueLine {
  speaker: string
  english: string
  translations: Record<Exclude<LangCode, 'en'>, string>
  audioUrls: Record<Exclude<LangCode, 'en'>, string>
}

// ─── Language Registry ────────────────────────────────────────────────────────

const LANG_TABS: LangConfig[] = [
  { code: 'en', displayName: 'English',  englishName: 'English', flag: '🇬🇧' },
  { code: 'fr', displayName: 'Français', englishName: 'French',  flag: '🇫🇷' },
  { code: 'de', displayName: 'Deutsch',  englishName: 'German',  flag: '🇩🇪' },
  { code: 'es', displayName: 'Español',  englishName: 'Spanish', flag: '🇪🇸' },
  { code: 'ru', displayName: 'Русский',  englishName: 'Russian', flag: '🇷🇺' },
]

// ─── Scene Data ───────────────────────────────────────────────────────────────

const SCENE_LINES: DialogueLine[] = [
  {
    speaker: 'THE PROTAGONIST',
    english: "We live in a twilight world. And there are no friends at dusk.",
    translations: {
      fr: "Nous vivons dans un monde crépusculaire. Et il n'y a pas d'amis au crépuscule.",
      de: "Wir leben in einer Zwielichtwelt. Und es gibt keine Freunde in der Dämmerung.",
      es: "Vivimos en un mundo crepuscular. Y no hay amigos al anochecer.",
      ru: "Мы живём в сумеречном мире. И на закате друзей не бывает.",
    },
    audioUrls: {
      fr: '/assets/audio/multilingual/tts_scene47_fr_1.mp3',
      de: '/assets/audio/multilingual/tts_scene47_de_1.mp3',
      es: '/assets/audio/multilingual/tts_scene47_es_1.mp3',
      ru: '/assets/audio/multilingual/tts_scene47_ru_1.mp3',
    },
  },
  {
    speaker: 'FAY',
    english: "Your duty transcends national interests. This is about survival. Everyone's.",
    translations: {
      fr: "Votre devoir transcende les intérêts nationaux. Il s'agit de survie. Celle de tous.",
      de: "Ihre Pflicht übersteigt nationale Interessen. Es geht ums Überleben. Aller.",
      es: "Tu deber trasciende los intereses nacionales. Se trata de supervivencia. La de todos.",
      ru: "Ваш долг выходит за рамки национальных интересов. Речь идёт о выживании. Всех.",
    },
    audioUrls: {
      fr: '/assets/audio/multilingual/tts_scene47_fr_2.mp3',
      de: '/assets/audio/multilingual/tts_scene47_de_2.mp3',
      es: '/assets/audio/multilingual/tts_scene47_es_2.mp3',
      ru: '/assets/audio/multilingual/tts_scene47_ru_2.mp3',
    },
  },
  {
    speaker: 'NEIL',
    english: "What's happened, happened. It's not a philosophy.",
    translations: {
      fr: "Ce qui s'est passé, s'est passé. Ce n'est pas une philosophie.",
      de: "Was geschehen ist, ist geschehen. Das ist keine Philosophie.",
      es: "Lo que ha pasado, ha pasado. No es una filosofía.",
      ru: "Что случилось — то случилось. Это не философия.",
    },
    audioUrls: {
      fr: '/assets/audio/multilingual/tts_scene47_fr_3.mp3',
      de: '/assets/audio/multilingual/tts_scene47_de_3.mp3',
      es: '/assets/audio/multilingual/tts_scene47_es_3.mp3',
      ru: '/assets/audio/multilingual/tts_scene47_ru_3.mp3',
    },
  },
]

// ─── Equalizer Bars ───────────────────────────────────────────────────────────

function EqualizerBars() {
  return (
    <span
      aria-hidden="true"
      style={{ display: 'inline-flex', alignItems: 'flex-end', gap: '2px', height: '12px' }}
    >
      {(['eqA', 'eqB', 'eqC'] as const).map((anim) => (
        <span
          key={anim}
          style={{
            display: 'block',
            width: '3px',
            borderRadius: '1px',
            background: '#C41230',
            animation: `${anim} 0.5s ease-in-out infinite alternate`,
            animationDelay: anim === 'eqB' ? '0.15s' : anim === 'eqC' ? '0.08s' : '0s',
          }}
        />
      ))}
    </span>
  )
}

// ─── Play Button ──────────────────────────────────────────────────────────────

function PlayButton({ audioUrl, label }: { audioUrl: string; label: string }) {
  const [playing, setPlaying] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  function handleToggle() {
    if (playing && audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      setPlaying(false)
      return
    }

    const audio = new Audio(audioUrl)
    audioRef.current = audio
    audio.play()
      .then(() => setPlaying(true))
      .catch((err) => {
        console.error('Audio play failed:', audioUrl, err)
        setPlaying(false)
      })

    audio.addEventListener('ended', () => setPlaying(false))
  }

  return (
    <button
      onClick={handleToggle}
      title={playing ? `Stop: ${label}` : `Play: ${label}`}
      className="play-btn"
      data-playing={playing ? 'true' : 'false'}
      style={{
        flexShrink: 0,
        width: '28px',
        height: '28px',
        borderRadius: '50%',
        border: `1px solid ${playing ? '#C41230' : '#E8E8E8'}`,
        background: playing ? 'rgba(196,18,48,0.06)' : '#FFFFFF',
        color: playing ? '#C41230' : '#999999',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        transition: 'border-color 150ms ease, background 150ms ease, color 150ms ease',
        outline: 'none',
        padding: 0,
      }}
    >
      {playing ? (
        <EqualizerBars />
      ) : (
        <span style={{ fontSize: '9px', lineHeight: 1, marginLeft: '1px' }}>▶</span>
      )}
    </button>
  )
}

// ─── Dialogue Row ─────────────────────────────────────────────────────────────

interface DialogueRowProps {
  line: DialogueLine
  lineIndex: number
  text: string
  showPlay: boolean
  audioUrl?: string
  langLabel?: string
}

function DialogueRow({ line, lineIndex, text, showPlay, audioUrl, langLabel }: DialogueRowProps) {
  return (
    <div
      className="dialogue-row"
      style={{
        padding: '20px 24px',
        borderBottom: '1px solid #E8E8E8',
      }}
    >
      {/* Speaker name */}
      <p
        style={{
          margin: '0 0 8px',
          fontFamily: "'Courier Prime', 'Courier New', Courier, monospace",
          fontSize: '12px',
          fontWeight: 700,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: '#C41230',
          lineHeight: 1,
        }}
      >
        {line.speaker}
      </p>

      {/* Dialogue text + optional play button */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
        <p
          style={{
            flex: 1,
            fontFamily: "'Courier Prime', 'Courier New', Courier, monospace",
            fontSize: '15px',
            lineHeight: 1.8,
            color: '#0A0A0A',
            margin: 0,
          }}
        >
          {text}
        </p>
        {showPlay && audioUrl && (
          <div style={{ paddingTop: '3px' }}>
            <PlayButton
              audioUrl={audioUrl}
              label={`${langLabel ?? ''} line ${lineIndex + 1}`}
            />
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Export Helpers ───────────────────────────────────────────────────────────

type TranslatableLang = Exclude<LangCode, 'en'>

function buildExportText(lang: LangConfig): string {
  const divider = '─'.repeat(54)
  const lines: string[] = [
    'GITSCRIPT AI — LOCALIZATION EXPORT',
    'TENET (2020)  ·  SCENE 47  ·  INT. BOAT AT SEA  ·  DAY',
    `Language: ${lang.displayName} (${lang.englishName})`,
    divider,
    '',
  ]
  if (lang.code === 'en') {
    SCENE_LINES.forEach((scene, i) => {
      lines.push(`[${i + 1}]  ${scene.speaker}`)
      lines.push(`     ${scene.english}`)
      lines.push('')
    })
  } else {
    SCENE_LINES.forEach((scene, i) => {
      lines.push(`[${i + 1}]  ${scene.speaker}`)
      lines.push(`     ${scene.translations[lang.code as TranslatableLang]}`)
      lines.push('')
    })
  }
  lines.push(divider)
  lines.push('Translated by GPT-4o  ·  Audio by OpenAI TTS-1-HD')
  return lines.join('\n')
}

function downloadTxt(lang: LangConfig) {
  const content = buildExportText(lang)
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `tenet_scene47_${lang.code}.txt`
  a.click()
  URL.revokeObjectURL(url)
}

function exportPdf(lang: LangConfig) {
  const win = window.open('', '_blank')
  if (!win) return

  const getText = (scene: DialogueLine) =>
    lang.code === 'en'
      ? scene.english
      : scene.translations[lang.code as TranslatableLang]

  const dialogueHtml = SCENE_LINES.map(
    (scene, i) => `
      <div style="margin-bottom:28px;padding-bottom:28px;border-bottom:1px solid #e5e5e5">
        <p style="font-size:10px;letter-spacing:.14em;color:#C41230;text-transform:uppercase;margin:0 0 8px;font-family:Arial,sans-serif">
          ${scene.speaker}
        </p>
        <p style="font-family:'Courier New',monospace;font-size:14px;line-height:1.75;color:#0A0A0A;margin:0">
          ${getText(scene)}
        </p>
      </div>
    `
  ).join('')

  win.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>TENET Scene 47 — ${lang.displayName}</title>
  <style>
    body { font-family: 'Courier New', monospace; max-width: 640px; margin: 56px auto; background: #fff; color: #0A0A0A; }
    h1 { font-family: Georgia, serif; font-size: 30px; margin: 0 0 4px; font-weight: 700; }
    .slate { font-size: 10px; letter-spacing: .2em; text-transform: uppercase; color: #999; margin: 0 0 36px; font-family: Arial, sans-serif; }
    .attribution { font-size: 11px; color: #999; margin-top: 40px; padding-top: 16px; border-top: 1px solid #E8E8E8; font-family: Arial, sans-serif; }
    @media print { body { margin: 32px } }
  </style>
</head>
<body>
  <h1>TENET (2020)</h1>
  <p class="slate">Scene 47  ·  Int. Boat at Sea  ·  Day  ·  ${lang.displayName}</p>
  ${dialogueHtml}
  <p class="attribution">Translated by GPT-4o  ·  Audio by OpenAI TTS-1-HD  ·  GitScript AI</p>
</body>
</html>`)
  win.document.close()
  win.print()
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LocalizationPage() {
  const [activeLang, setActiveLang] = useState<LangConfig>(LANG_TABS[0])

  // The right pane always shows translated; for English tab we show English on both sides
  const rightLang = activeLang.code === 'en' ? null : activeLang

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: '#FFFFFF',
        color: '#0A0A0A',
        fontFamily: "'Inter', system-ui, sans-serif",
      }}
    >
      <style>{`
        @keyframes eqA { 0% { height: 3px }  100% { height: 12px } }
        @keyframes eqB { 0% { height: 10px } 100% { height: 4px  } }
        @keyframes eqC { 0% { height: 6px }  100% { height: 11px } }
        .play-btn:hover {
          border-color: #C41230 !important;
          color: #C41230 !important;
        }
        .lang-tab:hover:not([data-active="true"]) {
          background: #F8F8F8 !important;
        }
        .dialogue-row:hover {
          background: #F8F8F8 !important;
        }
      `}</style>

      {/* ── Page Header ────────────────────────────────────────────────────── */}
      <header
        style={{
          flexShrink: 0,
          background: '#FFFFFF',
          padding: '40px 32px 0',
        }}
      >
        <h1
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: 'clamp(28px, 4vw, 40px)',
            fontWeight: 700,
            fontStyle: 'normal',
            lineHeight: 1.1,
            color: '#0A0A0A',
            letterSpacing: '-0.015em',
            margin: '0',
          }}
        >
          One Script.
        </h1>
        <h1
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: 'clamp(28px, 4vw, 40px)',
            fontWeight: 700,
            fontStyle: 'italic',
            lineHeight: 1.15,
            color: '#C41230',
            letterSpacing: '-0.015em',
            margin: '2px 0 20px',
          }}
        >
          Four Languages.
        </h1>

        {/* 1px separator */}
        <div
          style={{
            height: '1px',
            background: '#E8E8E8',
            marginBottom: '0',
          }}
        />
      </header>

      {/* ── Language Tabs ──────────────────────────────────────────────────── */}
      <nav
        style={{
          flexShrink: 0,
          background: '#FFFFFF',
          borderBottom: '1px solid #E8E8E8',
          display: 'flex',
          alignItems: 'stretch',
          overflowX: 'auto',
          paddingLeft: '32px',
          marginTop: '24px',
        }}
      >
        {LANG_TABS.map((lang) => {
          const isActive = activeLang.code === lang.code
          return (
            <button
              key={lang.code}
              onClick={() => setActiveLang(lang)}
              data-active={isActive ? 'true' : 'false'}
              className="lang-tab"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                padding: '12px 20px',
                background: 'transparent',
                border: 'none',
                borderBottom: `2px solid ${isActive ? '#C41230' : 'transparent'}`,
                marginBottom: '-1px',
                cursor: 'pointer',
                transition: 'background 150ms ease',
                flexShrink: 0,
                outline: 'none',
              }}
            >
              <span style={{ fontSize: '15px' }}>{lang.flag}</span>
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: isActive ? '#C41230' : '#555555',
                  whiteSpace: 'nowrap',
                  fontFamily: "'Inter', system-ui, sans-serif",
                  transition: 'color 150ms ease',
                }}
              >
                {lang.displayName}
              </span>
            </button>
          )
        })}
      </nav>

      {/* ── Split Pane ─────────────────────────────────────────────────────── */}
      <main
        style={{
          flex: 1,
          display: 'flex',
          overflow: 'hidden',
          minHeight: 0,
        }}
      >
        {/* Left pane — English source */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            borderRight: '1px solid #E8E8E8',
            overflow: 'hidden',
            minWidth: 0,
          }}
        >
          {/* Pane label */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 24px',
              borderBottom: '1px solid #E8E8E8',
              background: '#F8F8F8',
              flexShrink: 0,
            }}
          >
            <span style={{ fontSize: '13px' }}>🇬🇧</span>
            <span
              style={{
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: '11px',
                fontVariant: 'small-caps',
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: '#999999',
                fontWeight: 600,
              }}
            >
              English — Source
            </span>
          </div>

          {/* Dialogue lines */}
          <div style={{ flex: 1, overflowY: 'auto', background: '#FFFFFF' }}>
            {SCENE_LINES.map((line, i) => (
              <DialogueRow
                key={i}
                line={line}
                lineIndex={i}
                text={line.english}
                showPlay={false}
              />
            ))}
          </div>
        </div>

        {/* Right pane — selected translation (or English if tab = EN) */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            minWidth: 0,
          }}
        >
          {/* Pane label */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 24px',
              borderBottom: '1px solid #E8E8E8',
              background: '#F8F8F8',
              flexShrink: 0,
            }}
          >
            <span style={{ fontSize: '13px' }}>{activeLang.flag}</span>
            <span
              style={{
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: '11px',
                fontVariant: 'small-caps',
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: '#999999',
                fontWeight: 600,
              }}
            >
              {activeLang.flag} {activeLang.englishName}
              {activeLang.code !== 'en' && ' — Translation'}
            </span>
          </div>

          {/* Dialogue lines */}
          <div style={{ flex: 1, overflowY: 'auto', background: '#FFFFFF' }}>
            {SCENE_LINES.map((line, i) => {
              const text = rightLang
                ? line.translations[rightLang.code as TranslatableLang]
                : line.english
              const audioUrl = rightLang
                ? line.audioUrls[rightLang.code as TranslatableLang]
                : undefined
              return (
                <DialogueRow
                  key={`${activeLang.code}-${i}`}
                  line={line}
                  lineIndex={i}
                  text={text}
                  showPlay={!!rightLang}
                  audioUrl={audioUrl}
                  langLabel={activeLang.englishName}
                />
              )
            })}
          </div>
        </div>
      </main>

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      <footer
        style={{
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap',
          padding: '13px 24px',
          borderTop: '1px solid #E8E8E8',
          background: '#F8F8F8',
        }}
      >
        {/* Export as PDF */}
        <button
          onClick={() => exportPdf(activeLang)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            padding: '7px 16px',
            background: '#C41230',
            color: '#FFFFFF',
            border: '1px solid #C41230',
            fontSize: '12px',
            fontWeight: 600,
            letterSpacing: '0.04em',
            cursor: 'pointer',
            outline: 'none',
            fontFamily: "'Inter', system-ui, sans-serif",
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{ fontSize: '11px' }}>↗</span>
          Export as PDF
        </button>

        {/* Export .txt */}
        <button
          onClick={() => downloadTxt(activeLang)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            padding: '7px 16px',
            background: 'transparent',
            color: '#555555',
            border: '1px solid #D0D0D0',
            fontSize: '12px',
            fontWeight: 500,
            letterSpacing: '0.04em',
            cursor: 'pointer',
            outline: 'none',
            fontFamily: "'Inter', system-ui, sans-serif",
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{ fontSize: '11px' }}>↓</span>
          Export .txt
        </button>

        <div style={{ flex: 1 }} />

        <p
          style={{
            margin: 0,
            fontSize: '11px',
            color: '#999999',
            fontFamily: "'Inter', system-ui, sans-serif",
            letterSpacing: '0.02em',
          }}
        >
          Translated by{' '}
          <span style={{ color: '#555555' }}>GPT-4o</span>
          {' '}&middot;{' '}
          Audio by{' '}
          <span style={{ color: '#555555' }}>OpenAI TTS-1-HD</span>
        </p>
      </footer>
    </div>
  )
}
