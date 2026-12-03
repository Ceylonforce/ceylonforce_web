import { useState } from 'react'
import { useReducedMotion } from './hooks/useReducedMotion'
import { useLenis } from './hooks/useLenis'
import Loader from './components/Loader'
import Navigation from './components/Navigation'
import MaskScrollScene from './components/MaskScrollScene'
import ForceSection from './components/ForceSection'
import ArchiveSection from './components/ArchiveSection'
import Industries from './components/Industries'
import Capabilities from './components/Capabilities'
import Leadership from './components/Leadership'
import Contact from './components/Contact'
import Footer from './components/Footer'
import './App.css'

export default function App() {
  const [loaded, setLoaded] = useState(false)
  const reduced = useReducedMotion()

  useLenis(!reduced && loaded)

  return (
    <>
      {!loaded && (
        <Loader onComplete={() => setLoaded(true)} reducedMotion={reduced} />
      )}

      <div className="cf-page-bg" aria-hidden="true" />
      <div className="cf-grain" aria-hidden="true" />

      <Navigation />

      <main id="main-content">
        <MaskScrollScene introReady={loaded} />
        <ForceSection />
        <ArchiveSection />
        <Industries />
        <Capabilities />
        <Leadership />
        <Contact />
      </main>

      <Footer />
    </>
  )
}
