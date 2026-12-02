import { useState } from 'react'
import './NavBar.css'
import NepaliTranslator from './Translate.jsx';
const links = [
  { label: 'About', href: '#about' },
  { label: 'Academics', href: '#academics' },
  { label: 'Curriculum', href: '#curriculum' },
  { label: 'Notice board', href: '#notices' },
  { label: 'Calendar', href: '#calendar' },
  { label: 'Media', href: '#media' },
]

function NavBar() {
  const [isOpen, setIsOpen] = useState(false)

  return (<>
    <header className="navbar">
      <a className="navbar-brand" href="#home" aria-label="Wakwani Secondary School home"><span className="brand-icon">W</span><span>Wakwani <small>Secondary School</small></span></a>
      <nav className={isOpen ? 'navbar-links open' : 'navbar-links'} aria-label="Main navigation">
        {links.map((link) => <a key={link.href} href={link.href} onClick={() => setIsOpen(false)}>{link.label}</a>)}
      <NepaliTranslator />
      </nav>
      <a className="nav-cta" href="#admission">Apply now <span>↗</span></a>
      <button className="nav-toggle" aria-label="Toggle navigation" onClick={() => setIsOpen(!isOpen)}>{isOpen ? '×' : '☰'}</button>
    </header>
      

  </>)
}

export default NavBar
