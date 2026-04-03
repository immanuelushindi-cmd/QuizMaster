import React, { useState, useEffect, useCallback } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Trophy, Zap, Timer, Check, X, LogOut, Crown, ChevronRight, Home, Play, BarChart2, Star, RotateCcw } from 'lucide-react'
import './styles/globals.css'

/* ── Auth ─────────────────────────────────────────── */
let _u: any = JSON.parse(localStorage.getItem('qm3_u') || 'null')
let _t = localStorage.getItem('qm3_t') || ''
const _ls: (() => void)[] = []
const auth = {
  get user() { return _u }, get isAuth() { return !!_t },
  login(name: string) { _u = { name, xp: 0, streak: 3 }; _t = 'demo'; localStorage.setItem('qm3_u', JSON.stringify(_u)); localStorage.setItem('qm3_t', 'demo'); _ls.forEach(l => l()) },
  logout() { _u = null; _t = ''; localStorage.removeItem('qm3_u'); localStorage.removeItem('qm3_t'); _ls.forEach(l => l()) },
  sub(f: () => void) { _ls.push(f); return () => { const i = _ls.indexOf(f); if (i > -1) _ls.splice(i, 1) } }
}
function useAuth() { const [, s] = useState(0); useEffect(() => auth.sub(() => s(t => t + 1)), []); return { user: auth.user, isAuth: auth.isAuth, logout: auth.logout } }

/* ── Question Bank ────────────────────────────────── */
interface Question { id: number; text: string; options: string[]; answer: number; points: number; difficulty: 'Easy' | 'Medium' | 'Hard' }
interface Category { id: string; name: string; emoji: string; color: string; questions: Question[] }

const CATEGORIES: Category[] = [
  {
    id: 'science', name: 'Science', emoji: '🔬', color: '#00D2FF',
    questions: [
      { id: 1, text: 'What is the powerhouse of the cell?', options: ['Nucleus', 'Ribosome', 'Mitochondria', 'Golgi Body'], answer: 2, points: 100, difficulty: 'Easy' },
      { id: 2, text: 'What gas do plants absorb during photosynthesis?', options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen'], answer: 2, points: 100, difficulty: 'Easy' },
      { id: 3, text: 'How many bones are in the adult human body?', options: ['206', '196', '216', '186'], answer: 0, points: 150, difficulty: 'Medium' },
      { id: 4, text: 'What is the speed of light (approximate)?', options: ['3×10⁸ m/s', '3×10⁶ m/s', '3×10⁹ m/s', '3×10⁷ m/s'], answer: 0, points: 150, difficulty: 'Medium' },
      { id: 5, text: 'Which element has the atomic number 79?', options: ['Silver', 'Platinum', 'Gold', 'Copper'], answer: 2, points: 200, difficulty: 'Hard' },
    ]
  },
  {
    id: 'maths', name: 'Mathematics', emoji: '📐', color: '#FF2D92',
    questions: [
      { id: 6, text: 'What is 15% of 200?', options: ['25', '30', '35', '40'], answer: 1, points: 100, difficulty: 'Easy' },
      { id: 7, text: 'What is the square root of 144?', options: ['11', '12', '13', '14'], answer: 1, points: 100, difficulty: 'Easy' },
      { id: 8, text: 'If x² = 64, what is x?', options: ['6', '7', '8', '9'], answer: 2, points: 150, difficulty: 'Medium' },
      { id: 9, text: 'What is the value of π (pi) to 2 decimal places?', options: ['3.12', '3.14', '3.16', '3.18'], answer: 1, points: 150, difficulty: 'Medium' },
      { id: 10, text: 'What is the derivative of sin(x)?', options: ['-cos(x)', 'cos(x)', '-sin(x)', 'tan(x)'], answer: 1, points: 200, difficulty: 'Hard' },
    ]
  },
  {
    id: 'history', name: 'History', emoji: '📜', color: '#00FF88',
    questions: [
      { id: 11, text: 'In which year did Kenya gain independence?', options: ['1960', '1961', '1962', '1963'], answer: 3, points: 100, difficulty: 'Easy' },
      { id: 12, text: 'Who was the first President of Kenya?', options: ['Daniel Moi', 'Jomo Kenyatta', 'Oginga Odinga', 'Tom Mboya'], answer: 1, points: 100, difficulty: 'Easy' },
      { id: 13, text: 'In which year did World War II end?', options: ['1943', '1944', '1945', '1946'], answer: 2, points: 150, difficulty: 'Medium' },
      { id: 14, text: 'Who was the first woman to win a Nobel Prize?', options: ['Dorothy Hodgkin', 'Marie Curie', 'Barbara McClintock', 'Irène Joliot-Curie'], answer: 1, points: 150, difficulty: 'Medium' },
      { id: 15, text: 'The Berlin Wall fell in which year?', options: ['1987', '1988', '1989', '1990'], answer: 2, points: 200, difficulty: 'Hard' },
    ]
  },
  {
    id: 'tech', name: 'Technology', emoji: '💻', color: '#FFE600',
    questions: [
      { id: 16, text: 'What does HTML stand for?', options: ['Hyper Text Markup Language', 'High Tech Modern Language', 'Hyper Transfer Markup Links', 'Home Tool Markup Language'], answer: 0, points: 100, difficulty: 'Easy' },
      { id: 17, text: 'Who founded Microsoft?', options: ['Steve Jobs', 'Mark Zuckerberg', 'Bill Gates', 'Elon Musk'], answer: 2, points: 100, difficulty: 'Easy' },
      { id: 18, text: 'What does CSS stand for?', options: ['Creative Style Sheets', 'Computer Style Sheets', 'Cascading Style Sheets', 'Colorful Style Sheets'], answer: 2, points: 100, difficulty: 'Easy' },
      { id: 19, text: 'Which programming language is known as the "language of the web"?', options: ['Python', 'Java', 'JavaScript', 'Ruby'], answer: 2, points: 150, difficulty: 'Medium' },
      { id: 20, text: 'What does SQL stand for?', options: ['Structured Query Language', 'Simple Query Language', 'Structured Question Logic', 'Sequential Query Language'], answer: 0, points: 150, difficulty: 'Medium' },
    ]
  },
  {
    id: 'geography', name: 'Geography', emoji: '🌍', color: '#FF6B35',
    questions: [
      { id: 21, text: 'What is the capital city of Kenya?', options: ['Mombasa', 'Kisumu', 'Nairobi', 'Nakuru'], answer: 2, points: 100, difficulty: 'Easy' },
      { id: 22, text: 'Which is the longest river in Africa?', options: ['Congo', 'Zambezi', 'Niger', 'Nile'], answer: 3, points: 100, difficulty: 'Easy' },
      { id: 23, text: 'What is the highest mountain in Africa?', options: ['Mount Kenya', 'Kilimanjaro', 'Rwenzori', 'Elgon'], answer: 1, points: 150, difficulty: 'Medium' },
      { id: 24, text: 'How many countries are in Africa?', options: ['52', '54', '56', '58'], answer: 1, points: 150, difficulty: 'Medium' },
      { id: 25, text: 'Which African country has the largest economy?', options: ['Kenya', 'South Africa', 'Egypt', 'Nigeria'], answer: 3, points: 200, difficulty: 'Hard' },
    ]
  },
  {
    id: 'literature', name: 'Literature', emoji: '📖', color: '#C77DFF',
    questions: [
      { id: 26, text: 'Who wrote "Things Fall Apart"?', options: ['Wole Soyinka', 'Chinua Achebe', 'Ngugi wa Thiongo', 'Ben Okri'], answer: 1, points: 100, difficulty: 'Easy' },
      { id: 27, text: 'Who wrote "Romeo and Juliet"?', options: ['Charles Dickens', 'Jane Austen', 'William Shakespeare', 'Leo Tolstoy'], answer: 2, points: 100, difficulty: 'Easy' },
      { id: 28, text: 'Ngugi wa Thiongo is a famous writer from which country?', options: ['Tanzania', 'Uganda', 'Kenya', 'Ethiopia'], answer: 2, points: 150, difficulty: 'Medium' },
      { id: 29, text: 'What is the name of Hamlet\'s father\'s ghost in Shakespeare?', options: ['King Lear', 'King Claudius', 'King Hamlet', 'King Duncan'], answer: 2, points: 150, difficulty: 'Medium' },
      { id: 30, text: 'Which novel begins with "It was the best of times, it was the worst of times"?', options: ['Oliver Twist', 'A Tale of Two Cities', 'Great Expectations', 'Bleak House'], answer: 1, points: 200, difficulty: 'Hard' },
    ]
  }
]

interface ScoreEntry { name: string; score: number; cat: string; date: string; accuracy: number }
const SEED_SCORES: ScoreEntry[] = [
  { name: 'Sarah M.', score: 850, cat: 'Science', date: '2026-03-18', accuracy: 92 },
  { name: 'Kevin O.', score: 750, cat: 'Mathematics', date: '2026-03-18', accuracy: 80 },
  { name: 'Amara J.', score: 700, cat: 'Technology', date: '2026-03-17', accuracy: 78 },
  { name: 'David N.', score: 650, cat: 'History', date: '2026-03-17', accuracy: 72 },
  { name: 'Fatima A.', score: 600, cat: 'Geography', date: '2026-03-16', accuracy: 68 },
]

/* ── Auth Page ────────────────────────────────────── */
function AuthPage() {
  const [name, setName] = useState('')
  const navigate = useNavigate()
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    auth.login(name.trim() || 'Player')
    navigate('/home')
  }
  return (
    <div className="qm-auth">
      <div className="qm-stars">
        {Array.from({ length: 30 }).map((_, i) => (
          <div key={i} className="qm-star" style={{
            left: `${Math.sin(i * 2.5) * 50 + 50}%`,
            top: `${Math.cos(i * 1.8) * 50 + 50}%`,
            animationDelay: `${(i * 0.3) % 3}s`
          }} />
        ))}
      </div>
      <motion.div className="qm-auth-box" initial={{ opacity: 0, y: 24, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }}>
        <div className="qm-brand">
          <div className="qm-brand-icon"><Trophy size={28} style={{ color: '#FFE600' }} /></div>
          <h1 className="qm-title">QuizMaster</h1>
          <p className="qm-tagline">Test your knowledge. Climb the leaderboard.</p>
        </div>
        <form onSubmit={submit} className="qm-form">
          <label className="qm-label">Enter Your Name</label>
          <input className="qm-input" value={name} onChange={e => setName(e.target.value)} placeholder="Your name…" autoFocus />
          <motion.button type="submit" className="qm-btn-primary" whileHover={{ scale: 1.02 }} whileTap={{ scale: .97 }}>
            <Play size={16} /> Start Playing
          </motion.button>
        </form>
        <div className="qm-stats-row">
          {[['6', 'Categories'], ['30', 'Questions'], ['3', 'Day Streak']].map(([v, l]) => (
            <div key={l} className="qm-stat"><span className="qm-stat-val">{v}</span><span className="qm-stat-lbl">{l}</span></div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

/* ── Navbar ───────────────────────────────────────── */
function Navbar() {
  const { user, logout } = useAuth(); const location = useLocation(); const navigate = useNavigate()
  const links = [{ to: '/home', icon: <Home size={14} />, l: 'Home' }, { to: '/leaderboard', icon: <Trophy size={14} />, l: 'Leaderboard' }, { to: '/stats', icon: <BarChart2 size={14} />, l: 'Stats' }]
  return (
    <nav className="qm-nav">
      <div className="qm-nav-inner">
        <div className="qm-nav-logo"><Trophy size={16} style={{ color: '#FFE600' }} /><span>QuizMaster</span></div>
        <div className="qm-nav-links">
          {links.map(l => <Link key={l.to} to={l.to} className={`qm-nav-link ${location.pathname === l.to ? 'active' : ''}`}>{l.icon}{l.l}</Link>)}
        </div>
        <div className="qm-nav-right">
          <span className="qm-nav-user">⚡ {user?.name}</span>
          <button className="qm-nav-logout" onClick={() => { logout(); navigate('/') }}><LogOut size={13} /></button>
        </div>
      </div>
    </nav>
  )
}

/* ── Home Page ────────────────────────────────────── */
function HomePage() {
  const { user } = useAuth(); const navigate = useNavigate()
  return (
    <div className="qm-page">
      <div className="home-hero">
        <h1>Ready to play, <span className="text-yellow">{user?.name}</span>?</h1>
        <p>Choose a category below and start your quiz. 5 questions per round — answer fast for bonus points!</p>
      </div>
      <div className="cat-grid">
        {CATEGORIES.map((cat, i) => (
          <motion.div key={cat.id} className="cat-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .07 }}
            onClick={() => navigate(`/play/${cat.id}`)} style={{ borderColor: `${cat.color}30` }}>
            <div className="cat-glow" style={{ background: `radial-gradient(circle at top left, ${cat.color}15, transparent 60%)` }} />
            <div className="cat-emoji">{cat.emoji}</div>
            <h3 className="cat-name" style={{ color: cat.color }}>{cat.name}</h3>
            <p className="cat-count">{cat.questions.length} questions</p>
            <div className="cat-difficulties">
              {(['Easy', 'Medium', 'Hard'] as const).map(d => {
                const n = cat.questions.filter(q => q.difficulty === d).length
                return n > 0 ? <span key={d} className={`diff-badge diff-${d.toLowerCase()}`}>{n} {d}</span> : null
              })}
            </div>
            <button className="cat-play-btn" style={{ background: cat.color, color: '#08001F' }}>
              Play Now <ChevronRight size={13} />
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

/* ── Play Page ────────────────────────────────────── */
function PlayPage({ addScore }: { addScore: (s: ScoreEntry) => void }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const catId = location.pathname.split('/play/')[1]
  const cat = CATEGORIES.find(c => c.id === catId) || CATEGORIES[0]

  const [idx, setIdx] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [timeLeft, setTimeLeft] = useState(20)
  const [done, setDone] = useState(false)
  const [answers, setAnswers] = useState<boolean[]>([])

  const q = cat.questions[idx]

  const next = useCallback((ans: number | null) => {
    const isCorrect = ans === q.answer
    const newScore = score + (isCorrect ? q.points : 0)
    const newCorrect = correct + (isCorrect ? 1 : 0)
    setAnswers(a => [...a, isCorrect])
    if (idx + 1 >= cat.questions.length) {
      setScore(newScore); setCorrect(newCorrect); setDone(true)
      addScore({ name: user?.name || 'Player', score: newScore, cat: cat.name, date: new Date().toISOString().split('T')[0], accuracy: Math.round((newCorrect / cat.questions.length) * 100) })
    } else {
      setScore(newScore); setCorrect(newCorrect); setIdx(i => i + 1); setSelected(null); setTimeLeft(20)
    }
  }, [q, score, correct, idx, cat, user, addScore])

  useEffect(() => {
    if (done || selected !== null) return
    const id = setInterval(() => setTimeLeft(t => { if (t <= 1) { next(null); return 20 } return t - 1 }), 1000)
    return () => clearInterval(id)
  }, [done, selected, next])

  const choose = (i: number) => {
    if (selected !== null) return
    setSelected(i); setTimeout(() => next(i), 700)
  }

  if (done) return (
    <div className="qm-page">
      <motion.div className="result-card" initial={{ opacity: 0, scale: .95 }} animate={{ opacity: 1, scale: 1 }}>
        <div className="result-trophy">{score >= 600 ? '🏆' : score >= 400 ? '🥈' : '🥉'}</div>
        <h2 className="result-title">{cat.name} Complete!</h2>
        <div className="result-score">{score}<span>pts</span></div>
        <div className="result-stats">
          <div className="result-stat"><span>{correct}/{cat.questions.length}</span><span>Correct</span></div>
          <div className="result-stat"><span>{Math.round((correct / cat.questions.length) * 100)}%</span><span>Accuracy</span></div>
          <div className="result-stat"><span>{score >= 600 ? 'S' : score >= 400 ? 'A' : 'B'}</span><span>Grade</span></div>
        </div>
        <div className="result-answers">
          {answers.map((a, i) => <div key={i} className={`ans-dot ${a ? 'correct' : 'wrong'}`}>{a ? <Check size={10} /> : <X size={10} />}</div>)}
        </div>
        <div className="result-actions">
          <button className="qm-btn-secondary" onClick={() => { setIdx(0); setScore(0); setCorrect(0); setDone(false); setAnswers([]); setSelected(null); setTimeLeft(20) }}>
            <RotateCcw size={14} /> Play Again
          </button>
          <button className="qm-btn-primary" onClick={() => navigate('/home')}><Home size={14} /> Home</button>
        </div>
      </motion.div>
    </div>
  )

  return (
    <div className="qm-page">
      <div className="play-header">
        <div className="play-meta"><span className="cat-tag" style={{ color: cat.color }}>{cat.emoji} {cat.name}</span><span className="play-progress">{idx + 1} / {cat.questions.length}</span></div>
        <div className="play-score-row"><span className="play-score-val">{score} pts</span></div>
      </div>
      <div className="play-timer-bar"><motion.div className="play-timer-fill" style={{ background: cat.color }} animate={{ width: `${(timeLeft / 20) * 100}%` }} transition={{ duration: .9 }} /></div>
      <div className="timer-countdown" style={{ color: timeLeft <= 5 ? '#FF2D92' : cat.color }}>{timeLeft}s</div>
      <AnimatePresence mode="wait">
        <motion.div key={idx} className="question-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
          <div className="diff-tag diff-small" style={{ color: cat.color, borderColor: `${cat.color}40` }}>{q.difficulty} · {q.points} pts</div>
          <p className="question-text">{q.text}</p>
          <div className="options-grid">
            {q.options.map((opt, i) => {
              let cls = 'option-btn'
              if (selected !== null) {
                if (i === q.answer) cls += ' correct'
                else if (i === selected && i !== q.answer) cls += ' wrong'
                else cls += ' dimmed'
              }
              return (
                <motion.button key={i} className={cls} onClick={() => choose(i)} whileHover={selected === null ? { scale: 1.02 } : {}} whileTap={selected === null ? { scale: .97 } : {}}>
                  <span className="opt-letter">{String.fromCharCode(65 + i)}</span>
                  <span>{opt}</span>
                  {selected !== null && i === q.answer && <Check size={14} className="opt-icon" />}
                  {selected === i && i !== q.answer && <X size={14} className="opt-icon" />}
                </motion.button>
              )
            })}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/* ── Leaderboard ──────────────────────────────────── */
function LeaderboardPage({ scores }: { scores: ScoreEntry[] }) {
  const sorted = [...scores].sort((a, b) => b.score - a.score).slice(0, 10)
  return (
    <div className="qm-page">
      <h1 className="qm-page-title">🏆 Leaderboard</h1>
      <div className="leaderboard">
        {sorted.map((s, i) => (
          <motion.div key={i} className={`lb-row ${i < 3 ? 'top-three' : ''}`} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * .05 }}>
            <div className="lb-rank">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}</div>
            <div className="lb-name">{s.name}</div>
            <div className="lb-cat">{s.cat}</div>
            <div className="lb-accuracy">{s.accuracy}% acc</div>
            <div className="lb-score">{s.score.toLocaleString()} pts</div>
          </motion.div>
        ))}
        {sorted.length === 0 && <div className="lb-empty">No scores yet. Play a quiz to appear here!</div>}
      </div>
    </div>
  )
}

/* ── Stats ────────────────────────────────────────── */
function StatsPage({ scores }: { scores: ScoreEntry[] }) {
  const { user } = useAuth()
  const myScores = scores.filter(s => s.name === user?.name)
  const best = myScores.length ? Math.max(...myScores.map(s => s.score)) : 0
  const avgAcc = myScores.length ? Math.round(myScores.reduce((a, s) => a + s.accuracy, 0) / myScores.length) : 0
  return (
    <div className="qm-page">
      <h1 className="qm-page-title">📊 Your Stats</h1>
      <div className="stats-kpi">
        {[['🎯', 'Best Score', `${best} pts`], ['📈', 'Avg Accuracy', `${avgAcc}%`], ['🎮', 'Games Played', myScores.length.toString()], ['🔥', 'Day Streak', '3']].map(([icon, label, val]) => (
          <div key={label} className="kpi-box"><span className="kpi-icon-lg">{icon}</span><div className="kpi-val">{val}</div><div className="kpi-label-sm">{label}</div></div>
        ))}
      </div>
      {myScores.length > 0 ? (
        <div className="recent-games">
          <h3 className="section-title">Recent Games</h3>
          {myScores.slice(-5).reverse().map((s, i) => (
            <div key={i} className="game-row">
              <div className="game-cat">{CATEGORIES.find(c => c.name === s.cat)?.emoji || '🎮'} {s.cat}</div>
              <div className="game-acc">{s.accuracy}% accuracy</div>
              <div className="game-score">{s.score} pts</div>
              <div className="game-date">{s.date}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <p>You have not played any games yet.</p>
          <Link to="/home" className="qm-btn-primary" style={{ display: 'inline-flex', marginTop: 16, textDecoration: 'none' }}><Play size={14} /> Play Now</Link>
        </div>
      )}
    </div>
  )
}

function Protected({ children }: { children: React.ReactNode }) {
  const { isAuth } = useAuth(); return isAuth ? <>{children}</> : <Navigate to="/" replace />
}
function Shell({ children }: { children: React.ReactNode }) {
  return <div className="qm-shell"><Navbar />{children}</div>
}

function App() {
  const { isAuth } = useAuth()
  const [scores, setScores] = useState<ScoreEntry[]>(SEED_SCORES)
  const addScore = (s: ScoreEntry) => setScores(ss => [...ss, s])
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={isAuth ? <Navigate to="/home" /> : <AuthPage />} />
        <Route path="/home"        element={<Protected><Shell><HomePage /></Shell></Protected>} />
        <Route path="/play/:catId" element={<Protected><Shell><PlayPage addScore={addScore} /></Shell></Protected>} />
        <Route path="/leaderboard" element={<Protected><Shell><LeaderboardPage scores={scores} /></Shell></Protected>} />
        <Route path="/stats"       element={<Protected><Shell><StatsPage scores={scores} /></Shell></Protected>} />
        <Route path="*"            element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>)
