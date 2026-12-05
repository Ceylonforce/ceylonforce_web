import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from './hooks/useReducedMotion'
import { scrollToPosition, useLenis } from './hooks/useLenis'
import { soundEngine } from './audio/soundEngine'
import PreloaderPortal from './components/PreloaderPortal'
import CustomCursor from './components/CustomCursor'
import HatomHUD from './components/HatomHUD'
import HatomMenu from './components/HatomMenu'
import HatomExperience from './components/HatomExperience'
import ForceSection from './components/ForceSection'
import Industries from './components/Industries'
import Capabilities from './components/Capabilities'
import Leadership from './components/Leadership'
import Contact from './components/Contact'
import Footer from './components/Footer'
import './App.css'
import './styles/hatomExperience.css'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

const STORY_SECTIONS = ['about', 'industries', 'capabilities', 'leadership', 'contact']

export default function App() {
  const [entered, setEntered] = useState(false)
  const [loadProgress, setLoadProgress] = useState(0)
  const [assetsReady, setAssetsReady] = useState(false)
  const [activePhase, setActivePhase] = useState(0)
  const [activeSection, setActiveSection] = useState<string>('about')
  const [inHeroStage, setInHeroStage] = useState(true)
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const heroTrackRef = useRef<HTMLElement | null>(null)
  const reduced = useReducedMotion()

  useLenis(!reduced && entered)

  useEffect(() => {
    if (entered) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [entered])

  // Track active story chapter (Phases 06..10) continuously across the site
  useEffect(() => {
    const triggers: ScrollTrigger[] = []
    for (const id of STORY_SECTIONS) {
      const el = document.getElementById(id)
      if (!el) continue
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: 'top 45%',
          end: 'bottom 45%',
          onEnter: () => setActiveSection(id),
          onEnterBack: () => setActiveSection(id),
        }),
      )
    }
    return () => {
      for (const st of triggers) st.kill()
    }
  }, [entered])

  useEffect(() => {
    return () => soundEngine.dispose()
  }, [])

  const handleEnter = useCallback((withSound: boolean) => {
    if (withSound) {
      const ok = soundEngine.enable()
      setSoundEnabled(ok)
      soundEngine.playPhaseTransition(0)
    }
    setEntered(true)
  }, [])

  const handleToggleSound = useCallback(() => {
    const next = soundEngine.toggle()
    setSoundEnabled(next)
    if (next) soundEngine.playClick()
  }, [])

  const handleSelectPhase = useCallback(
    (phaseIndex: number) => {
      const track = heroTrackRef.current
      if (!track) return
      const clamped = Math.max(0, Math.min(4, phaseIndex))
      const scrollable = Math.max(0, track.offsetHeight - window.innerHeight)
      const targetY = track.offsetTop + (clamped / 4) * scrollable
      scrollToPosition(targetY, reduced)
    },
    [reduced],
  )

  const handleNavigateHref = useCallback(
    (href: string) => {
      if (href === '#top') {
        scrollToPosition(0, reduced)
        return
      }
      const id = href.replace(/^#/, '')
      const el = document.getElementById(id)
      if (!el) return
      const top = el.getBoundingClientRect().top + window.scrollY
      scrollToPosition(top, reduced)
    },
    [reduced],
  )

  // Unified 0..9 active story chapter index for the persistent 10-dot Hatom HUD stepper
  const sectionOffset = Math.max(0, STORY_SECTIONS.indexOf(activeSection))
  const activeStoryIndex = inHeroStage ? activePhase : 5 + sectionOffset

  return (
    <>
      {!entered && (
        <PreloaderPortal
          loadProgress={loadProgress}
          assetsReady={assetsReady}
          reducedMotion={reduced}
          onEnter={handleEnter}
        />
      )}

      <CustomCursor />
      <div className="cf-page-bg" aria-hidden="true" />
      <div className="cf-grain" aria-hidden="true" />

      <HatomHUD
        activeStoryIndex={activeStoryIndex}
        soundEnabled={soundEnabled}
        menuOpen={menuOpen}
        onToggleSound={handleToggleSound}
        onToggleMenu={() => setMenuOpen((v) => !v)}
        onSelectPhase={handleSelectPhase}
        onNavigateHref={handleNavigateHref}
      />

      <HatomMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigateHref={handleNavigateHref}
      />

      <main id="main-content">
        <HatomExperience
          entered={entered}
          activePhase={activePhase}
          onPhaseChange={setActivePhase}
          onLoadProgress={setLoadProgress}
          onLoadComplete={() => setAssetsReady(true)}
          onStageVisibilityChange={setInHeroStage}
          onNavigateHref={handleNavigateHref}
          scrollTrackRef={heroTrackRef}
        />
        <ForceSection />
        <Industries />
        <Capabilities />
        <Leadership />
        <Contact />
      </main>

      <Footer />
    </>
  )
}
