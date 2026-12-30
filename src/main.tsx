import { lazy, Suspense } from 'react'
import { play } from './intro'
import { createRoot } from 'react-dom/client'
import { useState, useEffect } from 'react'
import { gsap } from 'gsap'
import '@fontsource-variable/manrope'
import '@fontsource-variable/inter'
import './style.css'

function Still() {
  return (
    <div className="scene">
      <img src="./still.png" alt="" />
    </div>
  )
}

const Liquid = lazy(async () => {
  const context = document.createElement('canvas').getContext('webgl2')
  if (!context) return { default: Still }
  context.getExtension('WEBGL_lose_context')?.loseContext()
  return import('./Liquid').catch(() => ({ default: Still }))
})

const links = {
  projects: 'Проекты',
  services: 'Услуги',
  about: 'Обо мне',
  process: 'Процесс',
}
const projects = [
  [
    'Дентис',
    'Стоматология',
    'dentis',
    'https://dentis-kazan-demo-429.netlify.app/',
  ],
  [
    'Blade & Co.',
    'Барбершоп',
    'blade',
    'https://ilakosarev361-ops.github.io/blade-co-barbershop/',
  ],
]
const services = [
  [
    'Сайты',
    'Собираю лендинги и многостраничные сайты. Адаптирую вёрстку под разные экраны.',
  ],
  [
    'Анимация',
    'Настраиваю переходы между разделами, движение текста и отклик элементов на действия посетителя.',
  ],
  [
    'Интерактивное 3D',
    'Создаю объекты для браузера. Программирую материалы, свет и реакцию на движение курсора.',
  ],
]
const process = [
  [
    'Обсуждение',
    'Выясняем, кто придёт на сайт и что ему нужно найти. Согласуем объём работы и сроки.',
  ],
  [
    'Прототип',
    'Собираю структуру страниц. Показываю, как будет работать навигация и где появится анимация.',
  ],
  [
    'Разработка',
    'Верстаю интерфейс, добавляю интерактивные элементы и отправляю ссылку на тестовую версию.',
  ],
  [
    'Запуск',
    'Проверяю сайт в разных браузерах, вношу правки и помогаю с публикацией.',
  ],
]

function Brand() {
  return (
    <a className="brand" href="#top">
      <img width="34" height="32" src="./mark.svg" alt="" />
      FORMA
    </a>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setOpen(false)
          e.currentTarget.querySelector('button')?.focus()
        }
      }}
      onClick={(e) => {
        if ((e.target as Element).closest('a')) setOpen(false)
      }}
    >
      <Brand />
      <button
        aria-controls="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? 'Закрыть' : 'Меню'}
      </button>
      <nav id="menu" className={open ? 'open' : ''}>
        {Object.entries(links).map(([id, title]) => (
          <a key={id} href={'#' + id}>
            {title}
          </a>
        ))}
      </nav>
    </header>
  )
}

function Rows({
  items,
  steps = false,
}: {
  items: string[][]
  steps?: boolean
}) {
  return (
    <ol>
      {items.map(([title, copy], i) => (
        <li key={title}>
          <h3>
            {steps && <small>0{i + 1}</small>}
            {title}
          </h3>
          <p>{copy}</p>
        </li>
      ))}
    </ol>
  )
}

function App() {
  useEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries)
            if (entry.isIntersecting) {
              observer.unobserve(entry.target)
              gsap.from(entry.target, {
                opacity: 0,
                y: 28,
                duration: 0.85,
                ease: 'power3.out',
                clearProps: 'all',
              })
            }
        },
        { rootMargin: '0px 0px -4%' },
      )
      document
        .querySelectorAll('main > section:not(.hero)')
        .forEach((s) => observer.observe(s))
      return () => observer.disconnect()
    })
    return () => media.revert()
  }, [])
  return (
    <>
      <main>
        <section id="top" className="hero">
          <Suspense fallback={play ? <div className="scene playing" /> : null}>
            <Liquid />
          </Suspense>
          <Header />
          <div className="copy">
            <h1>FORMA</h1>
            <p>
              Я Илья, фронтенд-разработчик.
              <br />
              Делаю сайты с анимацией и 3D
            </p>
          </div>
        </section>
        <section id="projects">
          <h2>Избранные проекты</h2>
          <div className="works">
            {projects.map(([title, type, id, url]) => (
              <a key={id} href={url} target="_blank" rel="noopener noreferrer">
                <div>
                  <img
                    src={'./' + id + '.jpg'}
                    width="1440"
                    height="960"
                    loading="lazy"
                    alt=""
                  />
                </div>
                <h3>
                  {title}
                  <span aria-hidden="true">↗</span>
                </h3>
                <p>{type} · Демо</p>
              </a>
            ))}
          </div>
        </section>
        <section id="services">
          <h2>Услуги</h2>
          <Rows items={services} />
        </section>
        <section id="about">
          <h2>Обо мне</h2>
          <p>
            Я Илья. Пишу интерфейсы на React и TypeScript. Больше всего люблю
            работать с движением — от смены кадра при прокрутке до игры света на
            поверхности 3D-объекта.
          </p>
        </section>
        <section id="process">
          <h2>Процесс разработки</h2>
          <Rows items={process} steps />
        </section>
        <section id="contacts">
          <h2>Контакты</h2>
          <a href="https://t.me/alkylthemaster">Telegram ↗</a>
          <a href="https://github.com/ilakosarev361-ops">GitHub ↗</a>
        </section>
      </main>
      <footer>
        <Brand />
        <a href="#top">Наверх ↑</a>
      </footer>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
