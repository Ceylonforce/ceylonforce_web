import { useCallback, useEffect, useState } from 'react'
import { useReducedMotion } from './hooks/useReducedMotion'
import { scrollToPosition, useLenis } from './hooks/useLenis'
import { useSoundActions } from './hooks/useSoundActions'
import { PRICING_CATEGORIES } from './data/industries'
import type { SelectedPackageRef } from './utils/inquiryBrief'
import EditorialIntroCurtain from './components/EditorialIntroCurtain'
import EditorialHeader from './components/EditorialHeader'
import EditorialHero from './components/EditorialHero'
import ForceSection from './components/ForceSection'
import Industries from './components/Industries'
import Capabilities from './components/Capabilities'
import Leadership from './components/Leadership'
import Contact from './components/Contact'
import Footer from './components/Footer'
import './styles/editorial.css'

const TRACKED_SECTIONS = ['top', 'industries', 'capabilities', 'about', 'leadership', 'contact']

export default function App() {
  const reduced = useReducedMotion()
  // True during SSR so static/crawler HTML renders in settled state; client starts false and reveals via EditorialIntroCurtain / next frame
  const [heroRevealed, setHeroRevealed] = useState(() => typeof window === 'undefined')
  const heroReady = reduced || heroRevealed
  const [activeSection, setActiveSection] = useState<string>('')
  const [activeCategoryId, setActiveCategoryId] = useState<string>(PRICING_CATEGORIES[0].id)
  const [selectedScopes, setSelectedScopes] = useState<string[]>([])
  const [selectedPackage, setSelectedPackage] = useState<SelectedPackageRef | null>(null)

  const { soundEnabled, toggleSound } = useSoundActions()

  useLenis(!reduced)

  const handleRevealStart = useCallback(() => {
    setHeroRevealed(true)
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        }
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0 },
    )

    for (const id of TRACKED_SECTIONS) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }

    return () => observer.disconnect()
  }, [])

  const handleNavigateHref = useCallback(
    (href: string) => {
      if (href === '#top') {
        scrollToPosition(0, reduced)
        return
      }
      const id = href.replace(/^#/, '')
      const el = document.getElementById(id)
      if (!el) return
      const headerOffset = 76
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset)
      scrollToPosition(top, reduced)
    },
    [reduced],
  )

  const handleToggleScope = useCallback((scope: string) => {
    setSelectedScopes((prev) =>
      prev.includes(scope) ? prev.filter((item) => item !== scope) : [...prev, scope],
    )
  }, [])

  const handleSelectPackage = useCallback(
    (pkg: SelectedPackageRef, scopeTag: string) => {
      setSelectedPackage(pkg)
      setSelectedScopes((prev) => (prev.includes(scopeTag) ? prev : [...prev, scopeTag]))
      handleNavigateHref('#contact')
    },
    [handleNavigateHref],
  )

  const handleSelectScopeAndScroll = useCallback(
    (scopeTag: string) => {
      setSelectedScopes((prev) => (prev.includes(scopeTag) ? prev : [...prev, scopeTag]))
      handleNavigateHref('#contact')
    },
    [handleNavigateHref],
  )

  return (
    <div className="ed-shell">
      <EditorialIntroCurtain
        reducedMotion={reduced}
        onRevealStart={handleRevealStart}
      />

      <EditorialHeader
        activeSection={activeSection}
        onNavigateHref={handleNavigateHref}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
      />

      <div className="ed-frame">
        <main id="main-content">
          <EditorialHero
            heroReady={heroReady}
            onNavigateHref={handleNavigateHref}
            onSelectCategory={setActiveCategoryId}
          />
          <ForceSection onNavigateHref={handleNavigateHref} />
          <Industries
            activeCategoryId={activeCategoryId}
            onCategoryChange={setActiveCategoryId}
            onSelectPackage={handleSelectPackage}
          />
          <Capabilities onSelectScope={handleSelectScopeAndScroll} />
          <Leadership />
          <Contact
            selectedScopes={selectedScopes}
            selectedPackage={selectedPackage}
            onToggleScope={handleToggleScope}
            onClearPackage={() => setSelectedPackage(null)}
          />
        </main>
      </div>

      <Footer onNavigateHref={handleNavigateHref} />
    </div>
  )
}
