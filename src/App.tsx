import { useCallback, useRef, useState } from 'react'
import { useReducedMotion } from './hooks/useReducedMotion'
import { useLenis } from './hooks/useLenis'
import { useStudioFlow } from './hooks/useStudioFlow'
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
  const shellRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useLenis(!reduced)
  useStudioFlow(shellRef, !reduced)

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
      <div className="cf-scroll-progress" aria-hidden="true" />
      <Navbar onOpenPackages={handleOpenPackages} />

      <main id="main-content">
        <HeroSection onOpenPackages={handleOpenPackages} />
        <ProjectsSection
          showPackages={showPackages}
          onTogglePackages={() => setShowPackages((v) => !v)}
          onSelectPackage={handleSelectPackage}
        />
        <StatementBanner onOpenPackages={handleOpenPackages} />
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
