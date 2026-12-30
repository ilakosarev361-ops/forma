import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import { MathUtils, Mesh, ShaderMaterial } from 'three'
import { gsap } from 'gsap'
import vertexShader from './surface.vert?raw'
import fragmentShader from './surface.frag?raw'

import { play, reduced, remember } from './intro'
const narrow = matchMedia('(max-width:640px),(max-aspect-ratio:9/10)')
const weak = navigator.hardwareConcurrency <= 4
const pose = { size: 1, morph: 1, move: 1 }
const initialUniforms = { time: { value: 0 }, morph: { value: 1 } }
const pointer = { x: 0, y: 0 }

function Metal({
  start,
  low,
  limit,
}: {
  start: () => void
  low: boolean
  limit: () => void
}) {
  const mesh = useRef<Mesh>(null!)
  const started = useRef(false)
  const samples = useRef({ frames: 0, seconds: 0 })
  const angle = useRef({ x: 0, y: 0 })
  useFrame(({ size, viewport }, delta) => {
    if (!started.current) {
      started.current = true
      start()
    }
    const sample = samples.current
    if (!low && delta < 0.15) {
      sample.frames++
      sample.seconds += delta
      if (sample.frames >= 45) {
        if (sample.seconds > 1.3) limit()
        sample.frames = sample.seconds = 0
      }
    }
    const m = mesh.current
    const uniforms = (m.material as ShaderMaterial).uniforms
    const dt = Math.min(0.06, delta)
    if (!reduced.matches) uniforms.time.value += dt * 0.32
    const t = uniforms.time.value
    uniforms.morph.value = pose.morph
    const { width: w, height: h } = size
    const mobile = narrow.matches
    const unit = viewport.width / w
    const space = mobile ? h - 80 - w * 0.45 - innerHeight * 0.08 : h
    const radius = mobile
      ? Math.min(w * 0.395, space * 0.43)
      : Math.min(w * 0.211, h * 0.355)
    const targetY = mobile ? h * 0.5 - 80 - space * 0.5 : -h * 0.025
    m.position.set(
      mobile ? 0 : w * 0.246 * unit * pose.move,
      targetY * unit * pose.move,
      0,
    )
    m.scale.setScalar((Math.max(0.001, pose.size) * radius * unit) / 1.53)
    const a = angle.current
    a.x = MathUtils.damp(a.x, reduced.matches ? 0 : pointer.y, 4, dt)
    a.y = MathUtils.damp(a.y, reduced.matches ? 0 : pointer.x, 4, dt)
    m.rotation.set(
      0.28 + 0.16 * Math.sin(t) + a.x * 0.24,
      -0.36 + 0.2 * Math.sin(0.73 * t) + a.y * 0.32,
      -0.48 + 0.13 * Math.cos(t * 0.8) + 0.45 * (1 - pose.move),
    )
  })
  return (
    <mesh ref={mesh} frustumCulled={false}>
      <planeGeometry args={[1, 1, low ? 104 : 224, low ? 52 : 112]} />
      <shaderMaterial
        {...{ vertexShader, fragmentShader, uniforms: initialUniforms }}
      />
    </mesh>
  )
}

export default function Liquid() {
  const [intro, setIntro] = useState(play)
  const [active, setActive] = useState(true)
  const [motion, setMotion] = useState(!reduced.matches)
  const [small, setSmall] = useState(narrow.matches)
  const [slow, setSlow] = useState(weak)
  const [hardwareLimited, setHardwareLimited] = useState(false)
  const [failed, setFailed] = useState(false)
  const host = useRef<HTMLDivElement>(null)
  const timeline = useRef<gsap.core.Timeline | null>(null)
  function finish() {
    timeline.current?.kill()
    Object.assign(pose, { size: 1, morph: 1, move: 1 })
    gsap.set('header,.copy', { clearProps: 'opacity,visibility,transform' })
    remember()
    setIntro(false)
  }
  function start() {
    if (!intro) return
    remember()
    timeline.current = gsap
      .timeline({ onComplete: finish, defaults: { ease: 'power2.inOut' } })
      .fromTo(
        pose,
        { size: 0, morph: 0, move: 0 },
        { size: 0.34, duration: 0.64, ease: 'power2.out' },
      )
      .to(pose, { size: 1.04, duration: 1.48 }, 0.43)
      .to(pose, { morph: 1, duration: 1.6 }, 0.56)
      .to(pose, { move: 1, size: 1, duration: 1.26 }, 1.95)
      .fromTo(
        '.copy,header',
        { autoAlpha: 0, y: 24 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.13,
          ease: 'power3.out',
        },
        2.69,
      )
  }
  useEffect(() => {
    const hero = host.current!.parentElement!
    let visible = true
    const update = () => setActive(visible && !document.hidden)
    const obs = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.01
        update()
      },
      { threshold: 0.01 },
    )
    obs.observe(hero)
    const move = (e: PointerEvent) => {
      pointer.x = (e.clientX / innerWidth) * 2 - 1
      pointer.y = (e.clientY / innerHeight) * 2 - 1
    }
    const change = () => {
      setMotion(!reduced.matches)
      setSmall(narrow.matches)
      if (reduced.matches) finish()
    }
    const skip = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && intro) finish()
    }
    hero.addEventListener('pointermove', move)
    document.addEventListener('visibilitychange', update)
    window.addEventListener('keydown', skip)
    narrow.addEventListener('change', change)
    reduced.addEventListener('change', change)
    return () => {
      obs.disconnect()
      hero.removeEventListener('pointermove', move)
      document.removeEventListener('visibilitychange', update)
      window.removeEventListener('keydown', skip)
      narrow.removeEventListener('change', change)
      reduced.removeEventListener('change', change)
    }
  }, [intro])
  useEffect(() => {
    if (!intro) return
    const timeout = setTimeout(finish, 5500)
    return () => clearTimeout(timeout)
  }, [intro])
  const low = slow || small || hardwareLimited
  return (
    <>
      <div
        ref={host}
        aria-hidden="true"
        className={'scene' + (intro ? ' playing' : '')}
      >
        {failed ? (
          <img src="./still.png" alt="" />
        ) : (
          <Canvas
            camera={{ position: [0, 0, 22], fov: 10 }}
            dpr={
              !motion
                ? Math.min(devicePixelRatio, 2)
                : Math.min(
                    devicePixelRatio,
                    slow || hardwareLimited
                      ? small
                        ? 1
                        : 0.78
                      : small
                        ? 1.35
                        : 1.6,
                  )
            }
            gl={{ antialias: !low, alpha: true }}
            frameloop={active && motion ? 'always' : 'demand'}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener(
                'webglcontextlost',
                () => {
                  setFailed(true)
                  finish()
                },
                { once: true },
              )
              const ctx = gl.getContext()
              const ext = ctx.getExtension('WEBGL_debug_renderer_info')
              if (
                ext &&
                /swiftshader|llvmpipe/i.test(
                  ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL),
                )
              )
                setSlow(true)
            }}
          >
            <Metal
              start={start}
              low={low}
              limit={() => setHardwareLimited(true)}
            />
          </Canvas>
        )}
      </div>
      {intro && (
        <button className="skip" onClick={finish}>
          Пропустить
        </button>
      )}
    </>
  )
}
