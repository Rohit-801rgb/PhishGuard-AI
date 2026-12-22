
import { useState } from 'react'

function App() {
  const [page, setPage] = useState('Home')
  const [activeTab, setActiveTab] = useState('URL')
  const [input, setInput] = useState('')
  const [subject, setSubject] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [history, setHistory] = useState([])

  const tabs = ['URL', 'SMS', 'Email']

  const isDangerous = result?.prediction?.toLowerCase().includes('spam') ||
    result?.prediction?.toLowerCase().includes('fraud') ||
    result?.prediction?.toLowerCase().includes('phishing')

  const handleScan = async () => {
    if (activeTab === 'Email' && !subject.trim() && !input.trim()) {
      setError('Please enter an email subject or body.')
      return
    }

    if (activeTab !== 'Email' && !input.trim()) {
      setError('Please enter something to scan.')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    let endpoint = ''
    let requestBody = {}

    if (activeTab === 'URL') {
      endpoint = '/predict'
      requestBody = { url: input.trim() }
    } else if (activeTab === 'SMS') {
      endpoint = '/predict-sms'
      requestBody = { message: input.trim() }
    } else {
      endpoint = '/predict-email'
      requestBody = {
        subject: subject.trim(),
        body: input.trim()
      }
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Something went wrong.')
      }

      setResult(data)

      const dangerous =
        data.prediction?.toLowerCase().includes('spam') ||
        data.prediction?.toLowerCase().includes('fraud') ||
        data.prediction?.toLowerCase().includes('phishing')

      setHistory(prev => [{
        id: Date.now(),
        type: activeTab,
        value: activeTab === 'Email' ? subject.trim() || input.trim() : input.trim(),
        prediction: data.prediction,
        date: new Date().toLocaleString(),
        dangerous
      }, ...prev])

    } catch (err) {
      setError(err.message || 'Unable to connect to backend.')
    } finally {
      setLoading(false)
    }
  }

  const changeTab = (tab) => {
    setActiveTab(tab)
    setInput('')
    setSubject('')
    setResult(null)
    setError('')
  }

  const openScanner = () => {
    setPage('Scanner')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openPage = (name) => {
    setPage(name)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-[#080d18] text-white">

      {/* Landing Page Navbar */}
      {page === 'Home' && (
        <nav className="sticky top-0 z-30 border-b border-slate-800 bg-[#080d18]/95 px-5 py-4 backdrop-blur-xl md:px-10">
          <div className="mx-auto flex max-w-7xl items-center justify-between">

            <button onClick={() => openPage('Home')} className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400 text-xl font-black text-slate-950">
                P
              </div>
              <span className="text-xl font-bold">
                PhishGuard <span className="text-cyan-400">AI</span>
              </span>
            </button>

            <div className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
              <a href="#home" className="transition hover:text-cyan-400">Home</a>
              <a href="#features" className="transition hover:text-cyan-400">Features</a>
              <a href="#about" className="transition hover:text-cyan-400">About</a>
              <a href="#developer" className="transition hover:text-cyan-400">Developer</a>
            </div>

            <button
              onClick={openScanner}
              className="rounded-lg bg-cyan-400 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
            >
              Launch App →
            </button>

          </div>
        </nav>
      )}

      {/* Dashboard Navbar */}
      {page !== 'Home' && (
        <header className="flex items-center justify-between border-b border-slate-800 bg-[#0d1422] px-5 py-5 md:px-10">
          <div>
            <h2 className="font-semibold">{page}</h2>
            <p className="text-xs text-slate-500">PhishGuard AI / {page}</p>
          </div>

          <button
            onClick={() => openPage('Home')}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-cyan-400 hover:text-cyan-400"
          >
            ← Home
          </button>
        </header>
      )}

      {/* Landing Page */}
      {page === 'Home' && (
        <main>

          {/* Hero */}
          <section id="home" className="relative overflow-hidden px-5 py-24 md:px-10 md:py-36">
            <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]"></div>
            <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-blue-500/10 blur-[120px]"></div>

            <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">

              <div>
                <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-xs font-semibold tracking-widest text-cyan-400">
                  <span className="h-2 w-2 rounded-full bg-cyan-400"></span>
                  AI-POWERED CYBERSECURITY
                </div>

                <h1 className="text-4xl font-black leading-tight tracking-tight md:text-6xl">
                  Your Digital Safety,
                  <span className="block text-cyan-400">Our Intelligence.</span>
                </h1>

                <p className="mt-7 max-w-xl text-base leading-8 text-slate-400 md:text-lg">
                  Stay one step ahead of digital threats. PhishGuard AI analyzes
                  suspicious URLs, SMS messages and emails to help identify
                  phishing attempts, spam and potential online fraud.
                </p>

                <div className="mt-9 flex flex-wrap gap-4">
                  <button
                    onClick={openScanner}
                    className="rounded-xl bg-cyan-400 px-7 py-4 font-bold text-slate-950 shadow-lg shadow-cyan-500/10 transition hover:-translate-y-1 hover:bg-cyan-300"
                  >
                    Start Scanning →
                  </button>

                  <a
                    href="#features"
                    className="rounded-xl border border-slate-700 px-7 py-4 font-semibold text-slate-300 transition hover:border-cyan-400 hover:text-cyan-400"
                  >
                    Explore Features
                  </a>
                </div>

                <div className="mt-12 flex flex-wrap gap-7">
                  {[
                    ['01', 'URL Analysis'],
                    ['02', 'Message Security'],
                    ['03', 'Email Analysis']
                  ].map(([number, name]) => (
                    <div key={number}>
                      <p className="text-sm font-bold text-cyan-400">{number}</p>
                      <p className="mt-1 text-xs text-slate-500">{name}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hero Visual */}
              <div className="relative mx-auto w-full max-w-lg">
                <div className="absolute inset-0 rounded-full bg-cyan-400/10 blur-[100px]"></div>

                <div className="relative rounded-3xl border border-slate-700 bg-[#111c2e]/90 p-6 shadow-2xl md:p-8">
                  <div className="mb-8 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">Security Overview</p>
                      <p className="mt-1 text-xs text-slate-500">Threat detection platform</p>
                    </div>
                    <span className="rounded-full bg-green-500/10 px-3 py-1.5 text-xs text-green-400">
                      ● Online
                    </span>
                  </div>

                  <div className="flex flex-col items-center py-8">
                    <div className="flex h-36 w-36 items-center justify-center rounded-full border border-cyan-400/30 bg-cyan-400/5 shadow-[0_0_60px_rgba(34,211,238,0.12)]">
                      <svg viewBox="0 0 100 100" className="h-24 w-24" fill="none">
                        <path d="M50 7 L84 20 V47 C84 68 69 84 50 94 C31 84 16 68 16 47 V20 Z" stroke="#22D3EE" strokeWidth="4" />
                        <path d="M34 49 L45 60 L68 36" stroke="#22D3EE" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>

                    <h3 className="mt-7 text-xl font-bold">Intelligent Protection</h3>
                    <p className="mt-2 text-center text-sm text-slate-400">
                      Analyze. Detect. Stay Protected.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {[
                      ['URL Protection', 'globe'],
                      ['SMS Security', 'message'],
                      ['Email Protection', 'mail']
                    ].map(([name, icon]) => (
                      <div key={name} className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#080d18] p-4">
                        <div className="flex items-center gap-3">
                          <span className="text-lg text-cyan-400">
                            {icon === 'globe' ? '◎' : icon === 'message' ? '▤' : '✉'}
                          </span>
                          <span className="text-sm text-slate-300">{name}</span>
                        </div>
                        <span className="text-xs text-green-400">Active</span>
                      </div>
                    ))}
                  </div>

                </div>
              </div>

            </div>
          </section>

          {/* Features */}
          <section id="features" className="border-y border-slate-800 bg-[#0d1422] px-5 py-24 md:px-10">
            <div className="mx-auto max-w-7xl">

              <div className="mx-auto mb-16 max-w-2xl text-center">
                <p className="mb-4 text-sm font-bold tracking-widest text-cyan-400">
                  OUR CAPABILITIES
                </p>
                <h2 className="text-3xl font-bold md:text-4xl">
                  One Platform. Multiple Layers of Protection.
                </h2>
                <p className="mt-5 leading-7 text-slate-400">
                  Analyze common digital communication channels through
                  dedicated machine learning detection modules.
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-3">
                {[
                  {
                    number: '01',
                    icon: '◎',
                    title: 'URL Protection',
                    description: 'Analyze website addresses to identify suspicious URLs, potential phishing websites and domain impersonation.',
                    tags: ['URL Features', 'Random Forest', 'Domain Analysis']
                  },
                  {
                    number: '02',
                    icon: '▤',
                    title: 'SMS & Message Security',
                    description: 'Examine message content to identify common spam patterns, fraudulent offers and suspicious communication.',
                    tags: ['Text Analysis', 'TF-IDF', 'Machine Learning']
                  },
                  {
                    number: '03',
                    icon: '✉',
                    title: 'Email Protection',
                    description: 'Analyze email subjects and body content to identify suspicious patterns and potential spam.',
                    tags: ['Email Analysis', 'NLP', 'Logistic Regression']
                  }
                ].map(feature => (
                  <div key={feature.number} className="group rounded-2xl border border-slate-800 bg-[#111c2e] p-7 transition duration-300 hover:-translate-y-2 hover:border-cyan-400/50">

                    <div className="mb-7 flex items-center justify-between">
                      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-cyan-400/10 text-3xl text-cyan-400">
                        {feature.icon}
                      </div>
                      <span className="text-sm font-bold text-slate-600">{feature.number}</span>
                    </div>

                    <h3 className="text-xl font-bold">{feature.title}</h3>
                    <p className="mt-4 min-h-24 text-sm leading-7 text-slate-400">
                      {feature.description}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {feature.tags.map(tag => (
                        <span key={tag} className="rounded-md bg-slate-800 px-2.5 py-1.5 text-xs text-slate-400">
                          {tag}
                        </span>
                      ))}
                    </div>

                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* How It Works */}
          <section className="px-5 py-24 md:px-10">
            <div className="mx-auto max-w-7xl">

              <div className="mx-auto mb-16 max-w-2xl text-center">
                <p className="mb-4 text-sm font-bold tracking-widest text-cyan-400">
                  SIMPLE PROCESS
                </p>
                <h2 className="text-3xl font-bold md:text-4xl">
                  How PhishGuard AI Works
                </h2>
                <p className="mt-4 text-slate-400">
                  Three simple steps to analyze potentially suspicious content.
                </p>
              </div>

              <div className="grid gap-10 md:grid-cols-3">
                {[
                  ['01', 'Submit Content', 'Enter a website URL, SMS message or email that you want to analyze.'],
                  ['02', 'AI Analysis', 'The selected detection model analyzes the submitted content and looks for learned patterns.'],
                  ['03', 'View Results', 'Review the prediction, risk indicators and analysis results to make an informed decision.']
                ].map(([number, title, description]) => (
                  <div key={number} className="relative border-l-2 border-cyan-400/30 pl-7">
                    <span className="text-4xl font-black text-cyan-400/30">{number}</span>
                    <h3 className="mt-5 text-xl font-bold">{title}</h3>
                    <p className="mt-3 leading-7 text-slate-400">{description}</p>
                  </div>
                ))}
              </div>

            </div>
          </section>

          {/* About Project */}
          <section id="about" className="border-y border-slate-800 bg-[#0d1422] px-5 py-24 md:px-10">
            <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">

              <div>
                <p className="mb-4 text-sm font-bold tracking-widest text-cyan-400">
                  ABOUT THE PROJECT
                </p>
                <h2 className="text-3xl font-bold leading-tight md:text-4xl">
                  Building a Safer
                  <span className="text-cyan-400"> Digital Environment.</span>
                </h2>

                <p className="mt-6 leading-8 text-slate-400">
                  PhishGuard AI is an AI-powered cybersecurity project designed
                  to help users identify potentially malicious digital
                  communication. It brings together machine learning,
                  text analysis and URL-based feature extraction in one platform.
                </p>

                <p className="mt-5 leading-8 text-slate-400">
                  The goal is to make digital threat analysis accessible and
                  understandable, helping users recognize suspicious patterns
                  before interacting with potentially harmful content.
                </p>

                <button
                  onClick={openScanner}
                  className="mt-8 rounded-xl bg-cyan-400 px-6 py-3.5 font-bold text-slate-950 transition hover:bg-cyan-300"
                >
                  Try PhishGuard AI →
                </button>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#111c2e] p-7">
                <h3 className="mb-7 text-xl font-bold">Technology Stack</h3>

                {[
                  ['Python', 'Backend and machine learning'],
                  ['FastAPI', 'API development'],
                  ['Scikit-learn', 'Machine learning models'],
                  ['React', 'Frontend development'],
                  ['Tailwind CSS', 'Interface styling']
                ].map(([name, description]) => (
                  <div key={name} className="flex items-center justify-between gap-4 border-b border-slate-800 py-5 last:border-0">
                    <span className="font-semibold text-cyan-400">{name}</span>
                    <span className="text-right text-sm text-slate-400">{description}</span>
                  </div>
                ))}
              </div>

            </div>
          </section>

          {/* Developer */}
          <section id="developer" className="px-5 py-24 md:px-10">
            <div className="mx-auto max-w-5xl">

              <div className="mb-12 text-center">
                <p className="mb-4 text-sm font-bold tracking-widest text-cyan-400">
                  THE PERSON BEHIND THE PROJECT
                </p>
                <h2 className="text-3xl font-bold md:text-4xl">
                  About the Developer
                </h2>
              </div>

              <div className="overflow-hidden rounded-3xl border border-slate-800 bg-[#111c2e]">

                <div className="h-2 bg-gradient-to-r from-cyan-500 via-blue-500 to-cyan-400"></div>

                <div className="p-7 md:p-12">
                  <div className="flex flex-col items-center gap-7 md:flex-row md:items-start">

                    <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 text-4xl font-black text-cyan-400">
                      RA
                    </div>

                    <div className="flex-1">
                      <h3 className="text-3xl font-bold">Rohit Agrawal</h3>

                      <p className="mt-2 font-medium text-cyan-400">
                        B.Tech Computer Science and Engineering Undergraduate
                      </p>

                      <p className="mt-2 text-sm text-slate-500">
                        Motilal Nehru National Institute of Technology, Allahabad
                      </p>

                      <div className="my-7 h-px bg-slate-800"></div>

                      <p className="leading-8 text-slate-300">
                        I am a Computer Science undergraduate with a strong
                        passion for Competitive Programming, Data Structures
                        and Algorithms, and software development.
                      </p>

                      <p className="mt-5 leading-8 text-slate-400">
                        I enjoy solving challenging algorithmic problems,
                        participating in coding contests, and continuously
                        strengthening my problem-solving abilities. Driven by
                        curiosity, consistency, and a growth mindset, I am
                        always eager to explore new technologies, collaborate
                        with others, and turn ideas into practical solutions.
                      </p>

                      <p className="mt-5 leading-8 text-slate-400">
                        My goal is to continuously learn, innovate, and grow
                        into a skilled software engineer capable of building
                        impactful technology.
                      </p>

                      <div className="mt-8 flex flex-wrap gap-3">
                        {[
                          'Competitive Programming',
                          'Data Structures & Algorithms',
                          'Software Development',
                          'Machine Learning'
                        ].map(skill => (
                          <span key={skill} className="rounded-lg border border-cyan-500/20 bg-cyan-500/5 px-3 py-2 text-xs text-cyan-300">
                            {skill}
                          </span>
                        ))}
                      </div>

                    </div>
                  </div>
                </div>
              </div>

            </div>
          </section>

          {/* CTA */}
          <section className="px-5 pb-24 md:px-10">
            <div className="mx-auto max-w-7xl rounded-3xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 to-blue-500/5 px-7 py-16 text-center md:px-16">
              <h2 className="text-3xl font-bold md:text-4xl">
                Think Before You Click.
              </h2>
              <p className="mx-auto mt-5 max-w-xl leading-7 text-slate-400">
                Analyze suspicious links, messages and emails with PhishGuard AI.
                Make more informed decisions about your digital safety.
              </p>
              <button
                onClick={openScanner}
                className="mt-8 rounded-xl bg-cyan-400 px-8 py-4 font-bold text-slate-950 transition hover:bg-cyan-300"
              >
                Get Started Now →
              </button>
            </div>
          </section>

          {/* Landing Footer */}
          <footer className="border-t border-slate-800 bg-[#0d1422] px-5 py-9 md:px-10">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 md:flex-row">
              <div>
                <h3 className="text-lg font-bold">
                  PhishGuard <span className="text-cyan-400">AI</span>
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Intelligent Analysis. Safer Digital Experiences.
                </p>
              </div>

              <p className="text-xs text-slate-500">
                © 2026 PhishGuard AI. Built by Rohit Agrawal.
              </p>
            </div>
          </footer>

        </main>
      )}

      {/* Dashboard Pages */}
      {page !== 'Home' && (
        <>
          {/* Sidebar */}
          <aside className="fixed left-0 top-0 z-20 hidden h-screen w-64 border-r border-slate-800 bg-[#0d1422] p-6 lg:block">
            <button onClick={() => openPage('Home')} className="mb-12 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400 text-xl font-black text-slate-950">P</div>
              <span className="text-xl font-bold">PhishGuard <span className="text-cyan-400">AI</span></span>
            </button>

            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-slate-500">Workspace</p>

            <div className="space-y-2">
              {[
                ['Dashboard', '▦'],
                ['Scanner', '⌕'],
                ['History', '◷']
              ].map(([name, icon]) => (
                <button
                  key={name}
                  onClick={() => openPage(name)}
                  className={`flex w-full items-center gap-4 rounded-xl px-4 py-3 text-left transition ${
                    page === name ? 'bg-cyan-400/10 text-cyan-400' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span className="text-xl">{icon}</span>
                  <span className="font-medium">{name}</span>
                </button>
              ))}
            </div>

            <div className="absolute bottom-6 left-6 right-6 rounded-xl border border-slate-800 bg-[#111c2e] p-4">
              <div className="mb-2 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-green-400"></span>
                <span className="text-sm font-semibold text-green-400">System Online</span>
              </div>
              <p className="text-xs leading-5 text-slate-500">Detection services ready.</p>
            </div>
          </aside>

          <div className="lg:ml-64">
            <main className="mx-auto max-w-7xl p-5 md:p-10">

              {/* Mobile Navigation */}
              <div className="mb-8 flex gap-2 overflow-x-auto lg:hidden">
                {['Dashboard', 'Scanner', 'History'].map(name => (
                  <button key={name} onClick={() => openPage(name)} className={`rounded-lg px-4 py-2 text-sm ${page === name ? 'bg-cyan-400 text-slate-950' : 'bg-slate-800 text-slate-300'}`}>
                    {name}
                  </button>
                ))}
              </div>

              {/* Dashboard */}
              {page === 'Dashboard' && (
                <>
                  <div className="mb-10">
                    <p className="mb-3 text-sm font-semibold tracking-widest text-cyan-400">SECURITY OVERVIEW</p>
                    <h1 className="text-3xl font-bold md:text-4xl">Your Security Dashboard</h1>
                    <p className="mt-3 text-slate-400">Monitor your scans and review detected threats.</p>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    <div className="rounded-2xl border border-slate-800 bg-[#111c2e] p-6">
                      <p className="text-sm text-slate-400">Total Scans</p>
                      <h3 className="mt-4 text-4xl font-bold">{history.length}</h3>
                    </div>
                    <div className="rounded-2xl border border-slate-800 bg-[#111c2e] p-6">
                      <p className="text-sm text-slate-400">Potential Threats</p>
                      <h3 className="mt-4 text-4xl font-bold text-red-400">{history.filter(item => item.dangerous).length}</h3>
                    </div>
                    <div className="rounded-2xl border border-slate-800 bg-[#111c2e] p-6">
                      <p className="text-sm text-slate-400">Detection Modules</p>
                      <h3 className="mt-4 text-4xl font-bold text-cyan-400">03</h3>
                    </div>
                  </div>

                  <div className="mt-8 rounded-2xl border border-slate-800 bg-[#111c2e] p-6">
                    <h3 className="text-lg font-semibold">Start a Security Scan</h3>
                    <p className="mt-2 text-sm text-slate-400">Choose a scanner to analyze suspicious content.</p>
                    <button onClick={() => openPage('Scanner')} className="mt-5 rounded-lg bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950">Open Scanner →</button>
                  </div>
                </>
              )}

              {/* Scanner */}
              {page === 'Scanner' && (
                <>
                  <div className="mb-10">
                    <p className="mb-3 text-sm font-semibold tracking-widest text-cyan-400">AI THREAT DETECTION</p>
                    <h1 className="text-3xl font-bold md:text-5xl">Security Scanner</h1>
                    <p className="mt-4 max-w-2xl leading-7 text-slate-400">
                      Analyze suspicious URLs, SMS messages and emails using machine learning.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-800 bg-[#111c2e] p-5 md:p-8">
                    <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                      <h2 className="text-xl font-bold">Choose a Detection Module</h2>
                      <span className="rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-400">AI Powered</span>
                    </div>

                    <div className="mb-7 grid grid-cols-3 gap-2 rounded-xl bg-[#080d18] p-2">
                      {tabs.map(tab => (
                        <button key={tab} onClick={() => changeTab(tab)} className={`rounded-lg px-3 py-3 text-sm font-semibold transition ${activeTab === tab ? 'bg-cyan-400 text-slate-950' : 'text-slate-400 hover:bg-slate-800'}`}>
                          {tab}
                        </button>
                      ))}
                    </div>

                    {activeTab === 'Email' && (
                      <div className="mb-5">
                        <label className="mb-3 block text-sm text-slate-300">Email Subject</label>
                        <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Enter email subject..." className="w-full rounded-xl border border-slate-700 bg-[#080d18] p-4 text-white outline-none focus:border-cyan-400" />
                      </div>
                    )}

                    <label className="mb-3 block text-sm text-slate-300">
                      {activeTab === 'URL' ? 'Website URL' : activeTab === 'SMS' ? 'SMS / WhatsApp Message' : 'Email Body'}
                    </label>

                    <textarea rows={activeTab === 'URL' ? 3 : 6} value={input} onChange={e => setInput(e.target.value)} placeholder={activeTab === 'URL' ? 'https://example.com' : activeTab === 'SMS' ? 'Paste your message here...' : 'Paste your email content here...'} className="w-full resize-none rounded-xl border border-slate-700 bg-[#080d18] p-5 text-white outline-none placeholder:text-slate-600 focus:border-cyan-400" />

                    <p className="mt-3 text-xs text-slate-500">Avoid sharing passwords or sensitive personal information.</p>

                    {error && <div className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">{error}</div>}

                    <button onClick={handleScan} disabled={loading} className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-cyan-400 py-4 font-bold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-50">
                      {loading ? 'Analyzing...' : 'Scan for Threats →'}
                    </button>

                    {result && (
                      <div className="mt-8 rounded-2xl border border-slate-700 bg-[#080d18] p-5 md:p-7">
                        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                          <h3 className="text-xl font-bold">Scan Results</h3>
                          <span className={`rounded-full px-4 py-2 text-xs font-bold ${isDangerous ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>
                            {isDangerous ? 'POTENTIAL THREAT' : 'NO THREAT DETECTED'}
                          </span>
                        </div>

                        <div className={`rounded-xl border p-5 ${isDangerous ? 'border-red-500/30 bg-red-500/5' : 'border-green-500/30 bg-green-500/5'}`}>
                          <p className="text-sm text-slate-400">Prediction</p>
                          <h4 className={`mt-2 text-2xl font-bold ${isDangerous ? 'text-red-400' : 'text-green-400'}`}>{result.prediction}</h4>
                          {result.detection_method && <p className="mt-3 text-sm text-slate-400">Detection Method: {result.detection_method}</p>}
                        </div>

                        {activeTab === 'URL' ? (
                          <div className="mt-5 grid gap-4 md:grid-cols-2">
                            <div className="rounded-xl bg-red-500/10 p-5">
                              <p className="text-sm text-slate-400">Phishing Probability</p>
                              <p className="mt-2 text-3xl font-bold text-red-400">{result.phishing_probability}%</p>
                            </div>
                            <div className="rounded-xl bg-green-500/10 p-5">
                              <p className="text-sm text-slate-400">Legitimate Probability</p>
                              <p className="mt-2 text-3xl font-bold text-green-400">{result.legitimate_probability}%</p>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-5 grid gap-4 md:grid-cols-2">
                            <div className="rounded-xl bg-cyan-500/10 p-5">
                              <p className="text-sm text-slate-400">Risk Score</p>
                              <p className="mt-2 text-3xl font-bold text-cyan-400">{result.risk_score}%</p>
                            </div>
                            <div className="rounded-xl bg-slate-800 p-5">
                              <p className="text-sm text-slate-400">Risk Level</p>
                              <p className="mt-2 text-2xl font-bold">{result.risk_level}</p>
                            </div>
                          </div>
                        )}

                        <p className="mt-6 text-xs leading-5 text-slate-500">
                          Model scores are estimates, not guaranteed real-world probabilities.
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* History */}
              {page === 'History' && (
                <>
                  <div className="mb-8">
                    <p className="mb-3 text-sm font-semibold tracking-widest text-cyan-400">ACTIVITY LOG</p>
                    <h1 className="text-3xl font-bold">Scan History</h1>
                    <p className="mt-3 text-slate-400">Your completed scans during this session.</p>
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#111c2e]">
                    {history.length === 0 ? (
                      <div className="p-12 text-center">
                        <h3 className="font-semibold">No scans yet</h3>
                        <p className="mt-2 text-sm text-slate-500">Your completed scans will appear here.</p>
                        <button onClick={() => openPage('Scanner')} className="mt-6 rounded-lg bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950">Start Scanning</button>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[600px] text-left text-sm">
                          <thead className="border-b border-slate-800 bg-[#0b1321] text-slate-400">
                            <tr>
                              <th className="p-5 font-medium">Type</th>
                              <th className="p-5 font-medium">Scanned Item</th>
                              <th className="p-5 font-medium">Result</th>
                              <th className="p-5 font-medium">Date</th>
                            </tr>
                          </thead>
                          <tbody>
                            {history.map(item => (
                              <tr key={item.id} className="border-b border-slate-800/70 last:border-0">
                                <td className="p-5 text-cyan-400">{item.type}</td>
                                <td className="max-w-xs truncate p-5 text-slate-300">{item.value}</td>
                                <td className={`p-5 ${item.dangerous ? 'text-red-400' : 'text-green-400'}`}>{item.prediction}</td>
                                <td className="p-5 text-slate-500">{item.date}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {history.length > 0 && (
                    <button onClick={() => setHistory([])} className="mt-5 rounded-lg border border-red-500/30 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10">
                      Clear Session History
                    </button>
                  )}
                </>
              )}

              <footer className="mt-16 border-t border-slate-800 pt-6 text-center text-xs text-slate-600">
                © 2026 PhishGuard AI. Built by Rohit Agrawal.
              </footer>
            </main>
          </div>
        </>
      )}

    </div>
  )
}

export default App
