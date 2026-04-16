import { useState, useEffect } from 'react'
import './App.css'

const PROGRESS_MAP = { 1: 10, 2: 20, 3: 40, 4: 70, 5: 100 }

// Confetti component
function Confetti({ active }) {
  if (!active) return null
  const colors = ['#F5B731', '#ffffff', '#FF6B6B', '#4ECDC4', '#FFE66D', '#A8E6CF']
  const pieces = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 2,
    color: colors[Math.floor(Math.random() * colors.length)],
    duration: 2.5 + Math.random() * 1.5,
    size: 6 + Math.random() * 8,
    shape: Math.random() > 0.5 ? 'circle' : 'rect',
  }))

  return (
    <div className="confetti-wrapper" aria-hidden="true">
      {pieces.map(p => (
        <div
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            backgroundColor: p.color,
            width: p.size,
            height: p.shape === 'circle' ? p.size : p.size * 0.5,
            borderRadius: p.shape === 'circle' ? '50%' : '2px',
          }}
        />
      ))}
    </div>
  )
}

// Animated score counter
function AnimatedCounter({ target, duration = 1500 }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    let start = 0
    const step = target / (duration / 16)
    const timer = setInterval(() => {
      start += step
      if (start >= target) {
        setCount(target)
        clearInterval(timer)
      } else {
        setCount(Math.floor(start))
      }
    }, 16)
    return () => clearInterval(timer)
  }, [target, duration])
  return <span>+{count}</span>
}

// ProgressBar
function ProgressBar({ screen }) {
  const pct = PROGRESS_MAP[screen] || 10
  return (
    <div className="progress-bar-container">
      <div className="progress-bar-track">
        <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="progress-label">Шаг 1 из 10 · {pct}%</span>
    </div>
  )
}

// Screen 1 — Welcome
function ScreenWelcome({ onNext }) {
  return (
    <div className="screen fade-in">
      <div className="screen-content">
        <div className="title-block">
          <div className="step-emoji">💡</div>
          <h1 className="main-title">Найди свою идею</h1>
          <p className="subtitle">Хорошая идея — там, где твои интересы встречают деньги рынка</p>
        </div>
        <div className="sasha-quote">
          <div className="quote-avatar">С</div>
          <div className="quote-body">
            <blockquote>
              «Я открыл 11 компаний. Каждая начиналась с одного — с идеи, которая мне самому была интересна. Давай найдём твою.»
            </blockquote>
            <cite>— Саша Деребенец, предприниматель</cite>
          </div>
        </div>
        <div className="welcome-stats">
          <div className="stat-chip">📋 5 шагов</div>
          <div className="stat-chip">⚡ 3 минуты</div>
          <div className="stat-chip">🎯 1 идея</div>
        </div>
      </div>
      <div className="screen-footer">
        <button className="btn-primary" onClick={onNext}>
          Начать <span className="btn-arrow">→</span>
        </button>
      </div>
    </div>
  )
}

// Screen 2 — Input ideas
function ScreenIdeas({ onNext, ideas, setIdeas }) {
  const addIdea = () => {
    if (ideas.length < 5) setIdeas([...ideas, ''])
  }

  const updateIdea = (i, val) => {
    const next = [...ideas]
    next[i] = val
    setIdeas(next)
  }

  const filledCount = ideas.filter(i => i.trim().length > 0).length
  const canProceed = filledCount >= 3

  const placeholders = [
    'Например: онлайн-школа по фотографии...',
    'Например: доставка готовой еды в офисы...',
    'Например: консультации по налогам для ИП...',
    'Идея 4... (даже если кажется странной)',
    'Идея 5... смелее!',
  ]

  return (
    <div className="screen fade-in">
      <div className="screen-content">
        <div className="section-header">
          <h2 className="section-title">Накидай минимум 3 идеи</h2>
          <p className="hint-text">Не думай долго. Пиши первое что придёт — даже если кажется странным</p>
        </div>
        <div className="ideas-form">
          {ideas.map((idea, i) => (
            <div key={i} className="idea-input-wrapper">
              <span className="idea-number">{i + 1}</span>
              <input
                className="idea-input"
                type="text"
                value={idea}
                onChange={e => updateIdea(i, e.target.value)}
                placeholder={placeholders[i]}
                maxLength={120}
              />
            </div>
          ))}
          {ideas.length < 5 && (
            <button className="btn-add" onClick={addIdea}>
              + Добавить ещё идею
            </button>
          )}
        </div>
        <div className="filled-counter">
          <div className="filled-dots">
            {ideas.map((idea, i) => (
              <div key={i} className={`dot ${idea.trim() ? 'filled' : ''}`} />
            ))}
          </div>
          <span className="filled-text">{filledCount} из {ideas.length} заполнено</span>
        </div>
      </div>
      <div className="screen-footer">
        <button
          className={`btn-primary ${!canProceed ? 'btn-disabled' : ''}`}
          onClick={canProceed ? onNext : undefined}
          disabled={!canProceed}
        >
          Оценить идеи <span className="btn-arrow">→</span>
        </button>
        {!canProceed && (
          <p className="footer-hint">Нужно ещё {3 - filledCount} {3 - filledCount === 1 ? 'идея' : 'идеи'}</p>
        )}
      </div>
    </div>
  )
}

// Screen 3 — Rate ideas
function ScreenRate({ onNext, ideas, ratings, setRatings }) {
  const filledIdeas = ideas.filter(i => i.trim().length > 0)

  const updateRating = (idx, field, val) => {
    const next = [...ratings]
    if (!next[idx]) next[idx] = { interest: 5, money: 5 }
    next[idx] = { ...next[idx], [field]: Number(val) }
    setRatings(next)
  }

  const getScore = (idx) => {
    const r = ratings[idx] || { interest: 5, money: 5 }
    return (r.interest || 5) + (r.money || 5)
  }

  return (
    <div className="screen fade-in">
      <div className="screen-content">
        <div className="section-header">
          <h2 className="section-title">Оцени каждую идею</h2>
          <p className="hint-text">Двигай ползунки честно — никто не видит</p>
        </div>
        <div className="rating-cards">
          {filledIdeas.map((idea, idx) => {
            const r = ratings[idx] || { interest: 5, money: 5 }
            const score = getScore(idx)
            const scoreColor = score >= 15 ? '#4ECDC4' : score >= 10 ? '#F5B731' : '#FF6B6B'
            return (
              <div key={idx} className="rating-card">
                <div className="rating-card-header">
                  <span className="idea-chip">{idea.length > 40 ? idea.slice(0, 40) + '…' : idea}</span>
                  <span className="score-badge" style={{ color: scoreColor, borderColor: scoreColor }}>{score}/20</span>
                </div>
                <div className="slider-row">
                  <div className="slider-label">
                    <span className="slider-emoji">🔥</span>
                    <span>Насколько интересно?</span>
                    <span className="slider-val">{r.interest || 5}</span>
                  </div>
                  <input
                    type="range"
                    min="1" max="10"
                    value={r.interest || 5}
                    onChange={e => updateRating(idx, 'interest', e.target.value)}
                    className="custom-range"
                  />
                </div>
                <div className="slider-row">
                  <div className="slider-label">
                    <span className="slider-emoji">💰</span>
                    <span>Можно заработать?</span>
                    <span className="slider-val">{r.money || 5}</span>
                  </div>
                  <input
                    type="range"
                    min="1" max="10"
                    value={r.money || 5}
                    onChange={e => updateRating(idx, 'money', e.target.value)}
                    className="custom-range"
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <div className="screen-footer">
        <button className="btn-primary" onClick={onNext}>
          Найти победителя <span className="btn-arrow">→</span>
        </button>
      </div>
    </div>
  )
}

// Screen 4 — Result
function ScreenResult({ onNext, ideas, ratings }) {
  const [showConfetti, setShowConfetti] = useState(false)
  const [visible, setVisible] = useState(false)

  const filledIdeas = ideas.filter(i => i.trim().length > 0)
  const winner = filledIdeas.reduce((best, idea, idx) => {
    const r = ratings[idx] || { interest: 5, money: 5 }
    const score = (r.interest || 5) + (r.money || 5)
    if (!best || score > best.score) return { idea, score, idx }
    return best
  }, null)

  useEffect(() => {
    setShowConfetti(true)
    setTimeout(() => setVisible(true), 150)
    const t = setTimeout(() => setShowConfetti(false), 4000)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="screen result-screen fade-in">
      <Confetti active={showConfetti} />
      <div className="screen-content">
        <div className={`result-content ${visible ? 'result-visible' : ''}`}>
          <p className="result-label">✨ Твоя идея-победитель</p>
          <div className="winner-card">
            <div className="winner-trophy">🏆</div>
            <div className="winner-idea">{winner?.idea}</div>
            <div className="winner-score-row">
              <span className="winner-score-label">Итоговый балл</span>
              <span className="winner-score-val">{winner?.score}/20</span>
            </div>
          </div>
          <div className="result-badges">
            <div className="badge-star">⭐ Идея найдена</div>
            <div className="points-counter">
              <AnimatedCounter target={100} duration={1500} /> очков
            </div>
          </div>
          <div className="sasha-quote sasha-quote--small">
            <div className="quote-avatar">С</div>
            <div className="quote-body">
              <blockquote>
                «Отличный старт. На следующем шаге разберём — есть ли у этой идеи рынок.»
              </blockquote>
              <cite>— Саша</cite>
            </div>
          </div>
        </div>
      </div>
      <div className="screen-footer">
        <button className="btn-primary" onClick={onNext}>
          Что дальше? <span className="btn-arrow">→</span>
        </button>
      </div>
    </div>
  )
}

// Screen 5 — Next step teaser
function ScreenDone({ onRestart }) {
  return (
    <div className="screen fade-in">
      <div className="screen-content">
        <div className="done-header">
          <div className="done-check">✅</div>
          <h2 className="done-title">Шаг 1 завершён!</h2>
          <p className="done-sub">Ты нашёл свою идею. Это уже больше, чем делают 80% людей.</p>
        </div>

        <div className="next-step-card locked">
          <div className="next-step-lock">🔒</div>
          <div className="next-step-info">
            <div className="next-step-num">Шаг 2</div>
            <div className="next-step-title">Анализ ниши</div>
            <div className="next-step-desc">Узнаешь, есть ли реальный спрос на твою идею</div>
          </div>
        </div>

        <div className="cta-block">
          <p className="cta-text">Хочешь разобрать свою идею с наставником?</p>
          <a
            href="https://t.me/aleks_busy"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary btn-tg"
          >
            ✈ Записаться на разбор
          </a>
          <p className="cta-hint">Саша лично разберёт твою идею. Это бесплатно.</p>
        </div>
      </div>
      <div className="screen-footer">
        <button className="btn-ghost" onClick={onRestart}>
          ↩ Начать заново
        </button>
      </div>
    </div>
  )
}

// Main App
export default function App() {
  const [screen, setScreen] = useState(() => {
    const saved = localStorage.getItem('derebenets_screen')
    return saved ? Number(saved) : 1
  })
  const [ideas, setIdeas] = useState(() => {
    const saved = localStorage.getItem('derebenets_ideas')
    return saved ? JSON.parse(saved) : ['', '', '']
  })
  const [ratings, setRatings] = useState(() => {
    const saved = localStorage.getItem('derebenets_ratings')
    return saved ? JSON.parse(saved) : []
  })

  useEffect(() => {
    localStorage.setItem('derebenets_screen', screen)
  }, [screen])

  useEffect(() => {
    localStorage.setItem('derebenets_ideas', JSON.stringify(ideas))
  }, [ideas])

  useEffect(() => {
    localStorage.setItem('derebenets_ratings', JSON.stringify(ratings))
  }, [ratings])

  const goTo = (n) => setScreen(n)

  const restart = () => {
    localStorage.removeItem('derebenets_screen')
    localStorage.removeItem('derebenets_ideas')
    localStorage.removeItem('derebenets_ratings')
    setIdeas(['', '', ''])
    setRatings([])
    setScreen(1)
  }

  return (
    <div className="app-shell">
      <div className="mobile-frame">
        <ProgressBar screen={screen} />
        <div className="screens-container">
          {screen === 1 && <ScreenWelcome onNext={() => goTo(2)} />}
          {screen === 2 && (
            <ScreenIdeas
              onNext={() => goTo(3)}
              ideas={ideas}
              setIdeas={setIdeas}
            />
          )}
          {screen === 3 && (
            <ScreenRate
              onNext={() => goTo(4)}
              ideas={ideas}
              ratings={ratings}
              setRatings={setRatings}
            />
          )}
          {screen === 4 && (
            <ScreenResult
              onNext={() => goTo(5)}
              ideas={ideas}
              ratings={ratings}
            />
          )}
          {screen === 5 && <ScreenDone onRestart={restart} />}
        </div>
      </div>
    </div>
  )
}
