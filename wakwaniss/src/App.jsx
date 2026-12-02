import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import AdminPanel from './admin.jsx'
import FacultyDirectory from './FacultyDirectory.jsx'
import GoogleDrivePhotoGallery from './GoogleDrivePhotoGallery.jsx'
import LaunchOverlay from './LaunchOverlay.jsx'
import { supabase } from './supabase.js'
import { address, email, facultiesTitle, facilities, mapQuery, media, name, navigation, noticeTopics, phone, principal, programs } from './schoolContent.js'
import './App.css'

const asset = (file) => `${import.meta.env.BASE_URL}assets/images/${file}`
const heroSlides = media.filter((item) => item.headline)
const galleryPhotos = media.map(({ file, title }) => ({ src: asset(file), title }))

function Icon({ children }) {
  return <span aria-hidden="true" className="icon">{children}</span>
}

function SectionTitle({ id, title, subtitle }) {
  return (
    <div className="section-title">
      <h2 id={id}>{title}</h2>
      {subtitle && <p>{subtitle}</p>}
    </div>
  )
}

function PortalHeader({ lang, setLang, facultiesPage }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState(() => window.location.hash.slice(1) || 'home')
  const t = (en, ne) => lang ? ne : en
  const homePrefix = facultiesPage ? '/' : ''

  useEffect(() => {
    function updateSection() {
      setActiveSection(window.location.hash.slice(1) || 'home')
    }
    window.addEventListener('hashchange', updateSection)
    return () => window.removeEventListener('hashchange', updateSection)
  }, [])

  const socialQuery = encodeURIComponent('Shree Wakwani Secondary School Jargaha')
  return (
    <header id="home">
      <a className="skip-link" href="#main">{t('Skip to content', 'मुख्य सामग्रीमा जानुहोस्')}</a>
      <div className="utility">
        <div className="wrap utility-content">
          <div className="utility-contact">
            <a href={`tel:${phone}`}><Icon>call</Icon>{phone}</a>
            <a href={`mailto:${email}`}><Icon>mail</Icon>{email}</a>
            <a className="utility-location" href="#contact" aria-label={address[lang]}>
              <Icon>location_on</Icon><span className="full-address">{address[lang]}</span>
              <span className="short-address">{t('Sunwal–11, Jargaha', 'सुनवल–११, जर्गाहा')}</span>
            </a>
          </div>
          <div className="utility-actions">
            <a aria-label={t('Find the school on Facebook', 'फेसबुकमा विद्यालय खोज्नुहोस्')} title={t('Search Facebook', 'फेसबुकमा खोज्नुहोस्')} href={`https://www.facebook.com/profile.php?id=61564634097164`} target="_blank" rel="noreferrer">Facebook</a>
            <a aria-label={t('Find school videos on YouTube', 'युट्युबमा विद्यालयका भिडियो खोज्नुहोस्')} title={t('Search YouTube', 'युट्युबमा खोज्नुहोस्')} href={`https://www.youtube.com/results?search_query=${socialQuery}`} target="_blank" rel="noreferrer">YouTube</a>
            <div className="languages" role="group" aria-label={t('Language', 'भाषा')}>
              <button type="button" lang="en" aria-pressed={lang === 0} onClick={() => setLang(0)}>English</button>
              <button type="button" lang="ne" aria-pressed={lang === 1} onClick={() => setLang(1)}>नेपाली</button>
            </div>
          </div>
        </div>
      </div>
      <div className="masthead wrap">
        <a href={`${homePrefix}#home`} className="school-logo-link" aria-label={t('School home', 'विद्यालयको गृहपृष्ठ')}>
          <img className="school-logo" src={asset('wakwaniSS_logo.jpg')} alt="" width="86" height="86" />
        </a>
        <div className="branding">
          <h1 lang={lang ? 'ne' : 'en'}>{name[lang]}</h1>
          <p className="alternate-name" lang={lang ? 'en' : 'ne'}>{name[1 - lang]}</p>
          <p className="affiliation">{t('Estd. 1972', 'स्था. २०२९ वि.सं.')} <span>·</span> {t('Affiliated with NEB', 'राष्ट्रिय परीक्षा बोर्डसँग आबद्ध')}</p>
        </div>
        <img className="nepal-flag" src={asset('nepal-flag.svg')} alt={t('Flag of Nepal', 'नेपालको राष्ट्रिय झण्डा')} width="51" height="63" />
      </div>
      <nav className="navigation" aria-label={t('Main navigation', 'मुख्य नेभिगेसन')}>
        <div className="wrap navigation-inner">
          <button type="button" className="menu-toggle" aria-controls="school-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            <Icon>{menuOpen ? 'close' : 'menu'}</Icon>{t('Menu', 'मेनु')}
          </button>
          <div id="school-navigation" className={menuOpen ? 'navigation-links open' : 'navigation-links'}>
            {navigation.map(([id, en, ne]) => id.startsWith('/') ? (
              <Link key={id} to={id} aria-current={facultiesPage ? 'page' : undefined} onClick={() => setMenuOpen(false)}>{t(en, ne)}</Link>
            ) : (
              <a key={id} href={`${homePrefix}#${id}`} aria-current={!facultiesPage && activeSection === id ? 'location' : undefined} onClick={() => setMenuOpen(false)}>
                {id === 'home' && <Icon>home</Icon>}{t(en, ne)}
              </a>
            ))}
          </div>
          <a className="nav-admission" href={`${homePrefix}#admission`}><Icon>school</Icon>{t('Admissions', 'भर्ना')}</a>
        </div>
      </nav>
    </header>
  )
}

function Hero({ lang }) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [interacting, setInteracting] = useState(false)
  const slide = heroSlides[index]
  const [ctaHref, ctaEn, ctaNe] = slide.link ?? ['#academics', 'Explore Programs', 'कार्यक्रमहरू हेर्नुहोस्']
  const t = (en, ne) => lang ? ne : en

  useEffect(() => {
    if (!playing || interacting) return
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % heroSlides.length)
    }, 8500)
    return () => window.clearInterval(timer)
  }, [playing, interacting])

  function move(offset) {
    setIndex((current) => (current + offset + heroSlides.length) % heroSlides.length)
  }

  return (
    <section className="hero" aria-roledescription={t('carousel', 'तस्बिर शृङ्खला')} aria-label={t('School highlights', 'विद्यालयका झलकहरू')}
      onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)}
      onFocus={() => setInteracting(true)} onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false)
      }}>
      <div className="hero-slide" key={slide.file}>
        <img src={asset(slide.file)} alt={slide.title[lang]} fetchPriority={index === 0 ? 'high' : 'auto'} />
        <div className="hero-shade" />
        <div className="hero-content">
          <p className="hero-location"><Icon>location_on</Icon>{t('Jargaha, Sunwal–11', 'जर्गाहा, सुनवल–११')}</p>
          <h2>{slide.headline[lang]}</h2>
          <p>{slide.intro[lang]}</p>
          <div className="hero-links">
            <a className="button copper" href={ctaHref}>{t(ctaEn, ctaNe)}</a>
            <a className="button outline" href="#about">{t('About Our School', 'विद्यालयको परिचय')}</a>
          </div>
        </div>
      </div>
      <div className="hero-tools">
        <div className="slide-dots" aria-label={t('Select a slide', 'तस्बिर छान्नुहोस्')}>
          {heroSlides.map((item, position) => (
            <button type="button" key={item.file} aria-current={position === index ? 'true' : undefined}
              aria-label={item.title[lang]} onClick={() => setIndex(position)} />
          ))}
        </div>
        <div className="slide-controls">
          <button type="button" onClick={() => move(-1)} aria-label={t('Previous slide', 'अघिल्लो तस्बिर')}><Icon>chevron_left</Icon></button>
          <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? t('Pause slides', 'तस्बिर रोक्नुहोस्') : t('Play slides', 'तस्बिर चलाउनुहोस्')}><Icon>{playing ? 'pause' : 'play_arrow'}</Icon></button>
          <button type="button" onClick={() => move(1)} aria-label={t('Next slide', 'अर्को तस्बिर')}><Icon>chevron_right</Icon></button>
        </div>
      </div>
    </section>
  )
}

function useNotices() {
  const [feed, setFeed] = useState({ state: 'loading', records: [] })

  useEffect(() => {
    const request = new AbortController()
    async function readNotices() {
      const { data, error } = await supabase.from('notices')
        .select('id,title,text,type,date,month')
        .order('created_at', { ascending: false })
        .abortSignal(request.signal)
      if (!request.signal.aborted) {
        setFeed({ state: error ? 'unavailable' : 'ready', records: data ?? [] })
      }
    }
    readNotices()
    return () => request.abort()
  }, [])

  return feed
}

function NoticeTicker({ lang, notices }) {
  const [paused, setPaused] = useState(false)
  const t = (en, ne) => lang ? ne : en
  const items = notices.length ? notices.slice(0, 6).map((notice) => notice.title) : noticeTopics.map((item) => item[lang + 1])

  return (
    <div className="ticker">
      <div className="wrap ticker-inner">
        <a className="ticker-label" href="#notices"><Icon>campaign</Icon>{notices.length ? t('Latest notices', 'ताजा सूचना') : t('Notice topics', 'सूचनाका विषय')}</a>
        <div className="ticker-window">
          <a className={paused ? 'ticker-track paused' : 'ticker-track'} href="#notices" aria-label={items.join(' · ')}>
            <span className="ticker-copy">{items.join('　 ◆　 ')}</span>
            <span className="ticker-copy duplicate" aria-hidden="true">{items.join('　 ◆　 ')}</span>
          </a>
        </div>
        <button type="button" className="ticker-pause" aria-label={paused ? t('Play ticker', 'सूचना चलाउनुहोस्') : t('Pause ticker', 'सूचना रोक्नुहोस्')} onClick={() => setPaused(!paused)}>
          <Icon>{paused ? 'play_arrow' : 'pause'}</Icon>
        </button>
      </div>
    </div>
  )
}

function NoticePanel({ lang, feed }) {
  const t = (en, ne) => lang ? ne : en
  return (
    <aside className="notice-panel" id="notices" aria-labelledby="notices-title">
      <div className="notice-panel-heading">
        <Icon>notifications</Icon>
        <h2 id="notices-title">{t('Notices & Circulars', 'सूचना तथा परिपत्र')}</h2>
      </div>
      {feed.records.length > 0 ? (
        <div className="notice-board">
          {feed.records.map((notice) => (
            <details className="notice-entry" key={notice.id}>
              <summary>
                <span className="notice-calendar"><strong>{notice.date}</strong>{notice.month}</span>
                <span className="notice-summary"><small>{notice.type}</small><strong>{notice.title}</strong></span>
                <Icon>expand_more</Icon>
              </summary>
              <p>{notice.text}</p>
            </details>
          ))}
        </div>
      ) : (
        <>
          <p className="notice-status" role="status">
            {feed.state === 'loading' && t('Checking for school notices…', 'विद्यालयका सूचना खोजिँदै…')}
            {feed.state === 'unavailable' && t('School notices are temporarily unavailable.', 'विद्यालयका सूचना अहिले उपलब्ध छैनन्।')}
            {feed.state === 'ready' && t('No school notices have been posted.', 'विद्यालयका सूचना प्रकाशित भएका छैनन्।')}
          </p>
          <div className="notice-board">
            {noticeTopics.map(([icon, en, ne, detailEn, detailNe, href]) => (
              <a className="notice-topic" href={href} key={en}>
                <span className="notice-topic-icon"><Icon>{icon}</Icon></span>
                <span><strong>{t(en, ne)}</strong><small>{t(detailEn, detailNe)}</small></span>
              </a>
            ))}
          </div>
        </>
      )}
      <a className="notice-footer" href={`mailto:${email}`}><Icon>mail</Icon>{t('Ask the school office', 'विद्यालय कार्यालयमा सोध्नुहोस्')}</a>
    </aside>
  )
}

function Footer({ lang, facultiesPage }) {
  const t = (en, ne) => lang ? ne : en
  const homePrefix = facultiesPage ? '/' : ''
  return (
    <footer id="contact" className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-contact">
          <h2>{t('Contact Us', 'सम्पर्क गर्नुहोस्')}</h2>
          <p><strong>{name[lang]}</strong></p>
          <p><Icon>location_on</Icon>{address[lang]}</p>
          <p><Icon>call</Icon><a href={`tel:${phone}`}>{phone}</a></p>
          <p><Icon>mail</Icon><a href={`mailto:${email}`}>{email}</a></p>
        </div>
        <div className="footer-links">
          <h2>{t('Quick Links', 'द्रुत लिङ्कहरू')}</h2>
          <a href={`${homePrefix}#academics`}>{t('+2 Programs', '+२ कार्यक्रम')}</a>
          <Link to="/faculties">{facultiesTitle[lang]}</Link>
          <a href={`${homePrefix}#notices`}>{t('Notice Board', 'सूचना पाटी')}</a>
          <a href={`${homePrefix}#admission`}>{t('Admissions', 'भर्ना')}</a>
          <a id="calendar" href="https://saralpatro.com">{t('Nepali Calendar', 'नेपाली पात्रो')}</a>
          <a href="https://www.civvy.tech/vtu-sgpa/vtu-sgpa-calculator" target="_blank" rel="noopener noreferrer">
            {t('SGPA Calculator', 'SGPA क्याल्कुलेटर')}
          </a>
          <a href="https://www.civvy.tech/vtu-sgpa/cgpa-to-percentage" target="_blank" rel="noopener noreferrer">
            {t('CGPA to Percentage', 'CGPA बाट प्रतिशत')}
          </a>
          <Link to="/admin">{t('Admin Login', 'प्रशासक प्रवेश')}</Link>
        </div>
        <div className="footer-map">
          <h2>{t('Find Our School', 'विद्यालयको स्थान')}</h2>
          <iframe title={t('Map of Shree Wakwani Secondary School, Jargaha', `जर्गाहास्थित ${name[1]}को नक्सा`)}
            src={`https://maps.google.com/maps?q=${mapQuery}&z=15&output=embed`} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
          <a href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noreferrer">{t('Open in Google Maps', 'गुगल नक्सामा खोल्नुहोस्')}</a>
        </div>
      </div>
      <p className="wrap footer-website">
        {t('Want a similar website for your school?', 'आफ्नो विद्यालयका लागि यस्तै वेबसाइट चाहनुहुन्छ?')}{' '}
        <a href="mailto:sapkotak986@gmail.com">{t('Contact us', 'सम्पर्क गर्नुहोस्')}</a>
      </p>
      <div className="footer-end">
        <div className="wrap footer-bottom">
          <p>© {new Intl.DateTimeFormat(lang ? 'ne-NP' : 'en', { year: 'numeric', timeZone: 'Asia/Kathmandu' }).format(new Date())} {name[lang]}</p>
          <div className="helplines">
            <strong>{t('Emergency', 'आपत्कालीन सेवा')}</strong>
            {[[100, 'Police', 'प्रहरी'], [101, 'Fire', 'दमकल'], [102, 'Ambulance', 'एम्बुलेन्स']].map(([number, en, ne]) => (
              <a key={number} href={`tel:${number}`}>{t(en, ne)} {number}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

function SchoolPortal({ facultiesPage = false }) {
  const [lang, setLang] = useState(() => Number(window.localStorage.getItem('wakwani-language') === 'ne'))

  useEffect(() => {
    document.documentElement.lang = lang ? 'ne' : 'en'
    document.title = facultiesPage ? `${facultiesTitle[lang]} | ${name[lang]}` : name[lang]
    window.localStorage.setItem('wakwani-language', lang ? 'ne' : 'en')
    return () => {
      document.documentElement.lang = 'en'
      document.title = name[0]
    }
  }, [facultiesPage, lang])

  useEffect(() => {
    if (!facultiesPage) return
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [facultiesPage])

  return (
    <div className="portal">
      <PortalHeader lang={lang} setLang={setLang} facultiesPage={facultiesPage} />
      <main id="main" tabIndex={-1}>
        {facultiesPage ? <Faculties lang={lang} /> : <SchoolHome lang={lang} />}
      </main>
      <Footer lang={lang} facultiesPage={facultiesPage} />
      {import.meta.env.VITE_LAUNCH_ENABLED === 'true' && <LaunchOverlay lang={lang} />}
    </div>
  )
}

function Faculties({ lang }) {
  const t = (en, ne) => lang ? ne : en
  return (
    <section className="section wrap faculty-page" aria-labelledby="faculty-title">
      <SectionTitle id="faculty-title" title={facultiesTitle[lang]} />
      <FacultyDirectory lang={lang} />
      <aside className="faculty-contact">
        <p>{t('For teacher contact details or subject enquiries, contact the school office.', 'शिक्षकहरूको सम्पर्क विवरण वा विषयसम्बन्धी जानकारीका लागि विद्यालय कार्यालयमा सम्पर्क गर्नुहोस्।')}</p>
        <a className="text-action" href="#contact"><Icon>mail</Icon>{t('Contact the school office', 'विद्यालय कार्यालयमा सम्पर्क गर्नुहोस्')}</a>
      </aside>
    </section>
  )
}

function SchoolHome({ lang }) {
  const feed = useNotices()
  const t = (en, ne) => lang ? ne : en
  return (
    <>
      <NoticeTicker lang={lang} notices={feed.records} />
      <div className="wrap lead-grid">
        <Hero lang={lang} />
        <NoticePanel lang={lang} feed={feed} />
      </div>
      <section id="about" className="section about-section wrap" aria-labelledby="about-title">
        <div className="about-copy">
          <SectionTitle id="about-title" title={t('Welcome to Wakwani', 'वाक्वाणीमा स्वागत छ')} />
          <p>{t('Established in 1972, Shree Wakwani Secondary School serves students and families in Jargaha, Sunwal–11, Nawalparasi.', `वि.सं. २०२९ मा स्थापित ${name[1]}ले नवलपरासीको सुनवल–११, जर्गाहाका विद्यार्थी र परिवारलाई सेवा दिँदै आएको छ।`)}</p>
          <p>{t('The school offers education through Grade 10 and continues into Grades 11 and 12 with Management and Education under the National Examinations Board.', 'विद्यालयमा कक्षा १० सम्मको पढाइका साथै राष्ट्रिय परीक्षा बोर्डअन्तर्गत कक्षा ११ र १२ मा व्यवस्थापन र शिक्षा विषयको पढाइ हुन्छ।')}</p>
          <a className="text-action" href="#facilities"><Icon>domain</Icon>{t('Explore school facilities', 'विद्यालयका सुविधाहरू हेर्नुहोस्')}</a>
        </div>
        <article className="principal">
          <h2>{t('Principal’s Message', 'प्रधानाध्यापकको सन्देश')}</h2>
          <p>{t('Our school welcomes students and families as partners in learning. We encourage students to ask questions, take part in school life, and build the skills they will need for further study and work.', 'हामी विद्यार्थी र परिवारलाई सिकाइका साझेदारका रूपमा स्वागत गर्छौँ। विद्यार्थीलाई प्रश्न गर्न, विद्यालयका गतिविधिमा सहभागी हुन र थप अध्ययन तथा कामका लागि आवश्यक सीप विकास गर्न प्रोत्साहित गर्छौँ।')}</p>
          <div className="principal-person">
            <span><strong>{principal.name[lang]}</strong><small>{principal.role[lang]} · {t('Draft message', 'सन्देशको मस्यौदा')}</small></span>
          </div>
          <Link className="text-action" to="/faculties">{facultiesTitle[lang]}</Link>
        </article>
      </section>
      <section id="academics" className="programs-section section" aria-labelledby="programs-title">
        <div className="wrap" id="curriculum">
          <SectionTitle id="programs-title" title={t('+2 Programs', '+२ शैक्षिक कार्यक्रम')} subtitle={t('Grades 11 and 12 · National Examinations Board (NEB)', 'कक्षा ११ र १२ · राष्ट्रिय परीक्षा बोर्ड')} />
          <div className="program-grid">
            {programs.map(([icon, en, ne, descEn, descNe]) => (
              <article className="program-card" key={en}>
                <span className="feature-icon"><Icon>{icon}</Icon></span>
                <div><h3>{t(en, ne)}</h3><p>{t(descEn, descNe)}</p></div>
              </article>
            ))}
          </div>
          <div className="admission-callout" id="admission">
            <div><h3>{t('Admissions Enquiries', 'भर्नासम्बन्धी जानकारी')}</h3><p>{t('Contact the school office for intake dates, eligibility, and documents.', 'भर्नाको मिति, योग्यता र कागजातबारे विद्यालय कार्यालयमा बुझ्नुहोस्।')}</p></div>
            <a className="button copper" href={`mailto:${email}?subject=${encodeURIComponent(t('Admission enquiry', 'भर्नासम्बन्धी जानकारी'))}`}>{t('Email the School', 'विद्यालयलाई इमेल गर्नुहोस्')}</a>
          </div>
        </div>
      </section>
      <section id="facilities" className="section wrap" aria-labelledby="facilities-title">
        <SectionTitle id="facilities-title" title={t('School Facilities', 'विद्यालयका सुविधाहरू')} />
        <div className="facility-grid">
          {facilities.map(([icon, en, ne, descEn, descNe]) => (
            <article className="facility-card" key={en}>
              <span className="feature-icon"><Icon>{icon}</Icon></span>
              <div><h3>{t(en, ne)}</h3><p>{t(descEn, descNe)}</p></div>
            </article>
          ))}
        </div>
      </section>
      <div className="gallery-section"><GoogleDrivePhotoGallery lang={lang} fallbackPhotos={galleryPhotos} /></div>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SchoolPortal />} />
        <Route path="/faculties" element={<SchoolPortal facultiesPage />} />
        <Route path="/admin" element={<><div className="admin-return"><Link to="/">School Home</Link></div><AdminPanel /></>} />
      </Routes>
    </BrowserRouter>
  )
}
