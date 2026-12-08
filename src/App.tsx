import { useCallback, useRef, useState } from 'react'
import { useReducedMotion } from './hooks/useReducedMotion'
import { useLenis } from './hooks/useLenis'
import { useStudioFlow } from './hooks/useStudioFlow'
import PropagandeShaderBg from './components/PropagandeShaderBg'
import PreloaderCurtain from './components/PreloaderCurtain'
import Navbar from './components/Navbar'
import HeroSection from './components/HeroSection'
import ProjectsSection from './components/ProjectsSection'
import StatementBanner from './components/StatementBanner'
import CapabilitiesShowcase from './components/CapabilitiesShowcase'
import WhyCeylonForce from './components/WhyCeylonForce'
import ProcessSection from './components/ProcessSection'
import LeadershipSection from './components/LeadershipSection'
import InquirySection from './components/InquirySection'
import SiteFooter from './components/SiteFooter'
import './styles/studio.css'

export default function App() {
  const [showPackages, setShowPackages] = useState(false)
  const [selectedPackage, setSelectedPackage] = useState('')
  const [loaderDone, setLoaderDone] = useState(false)
  const shellRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useLenis(!reduced)
  useStudioFlow(shellRef, !reduced, loaderDone || reduced)

  const handleLoaderDone = useCallback(() => {
    setLoaderDone(true)
  }, [])

  const handleOpenPackages = useCallback(() => {
    setShowPackages(true)
    const target = document.getElementById('solutions')
    if (target) {
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
    }
  }, [reduced])

  const handleSelectPackage = useCallback((pkgTitle: string) => {
    setSelectedPackage(pkgTitle)
  }, [])

  return (
    <div ref={shellRef} className="cf-shell">
      <svg aria-hidden="true" style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}>
        <defs>
          <filter id="cf-ink-distort-sm" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.04 0.08" numOctaves={2} seed={2} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={1.35} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      <PropagandeShaderBg enabled={!reduced} />
      <PreloaderCurtain reducedMotion={reduced} onDone={handleLoaderDone} />
      <Navbar onOpenPackages={handleOpenPackages} />

      <main id="main-content">
        <HeroSection onOpenPackages={handleOpenPackages} />
        <ProjectsSection
          showPackages={showPackages}
          onTogglePackages={() => setShowPackages((v) => !v)}
          onSelectPackage={handleSelectPackage}
        />
        <StatementBanner />
        <CapabilitiesShowcase />
        <WhyCeylonForce />
        <ProcessSection />
        <LeadershipSection />
        <InquirySection
          selectedPackage={selectedPackage}
          onChangePackage={setSelectedPackage}
        />
      </main>

      <SiteFooter />
    </div>
  )
}
