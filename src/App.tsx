import { useState } from 'react'
import { useReducedMotion } from './hooks/useReducedMotion'
import { useLenis } from './hooks/useLenis'
import Loader from './components/Loader'
import Navigation from './components/Navigation'
import ParticleHero from './components/ParticleHero'
import MaskScrollScene from './components/MaskScrollScene'
import ForceSection from './components/ForceSection'
import Industries from './components/Industries'
import Capabilities from './components/Capabilities'
import Leadership from './components/Leadership'
import Contact from './components/Contact'
import Footer from './components/Footer'
import ShaderBackdrop from './components/ShaderBackdrop'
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

      <ShaderBackdrop />
      <div className="cf-grain" aria-hidden="true" />

      <Navigation />

      <main id="main-content">
        <ParticleHero />
        <MaskScrollScene />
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
