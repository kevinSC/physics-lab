import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { g, launch } from './physics'
import './style.css'

const fmt = (n: number) => n.toFixed(2).replace('.', ',')
const ticks = [0, 1, 2, 3, 4]

// Keep scales stable across small parameter changes, even for very low arcs.
function axisLimit(peak: number) {
  const step = 10 ** Math.floor(Math.log10(peak))
  return [1.2, 2, 3, 4, 6, 8, 12].find(n => n * step >= peak * 1.06)! * step
}

const tickLabel = new Intl.NumberFormat('es', { maximumFractionDigits: 4 })

type PlotProps = {
  shot: ReturnType<typeof launch>
  time: number
  kind: 'trajectory' | 'height' | 'velocity'
}

function Plot({ shot, time, kind }: PlotProps) {
  const main = kind === 'trajectory'
  const velocity = kind === 'velocity'
  const { range, height, duration, vy, at } = shot
  const point = at(time)
  const title = main ? 'Trayectoria' : velocity ? 'Velocidad vertical' : 'Altura'
  const width = main ? 560 : 420
  const h = main ? 260 : 132
  // Round the axis limits up, leaving space around the apex and landing.
  const xmax = main ? axisLimit(range) : duration
  const ymax = axisLimit(velocity ? vy : height)
  const ymin = velocity ? -ymax : 0
  const x = (value: number) => width * value / xmax
  const y = (value: number) => h * (ymax - value) / (ymax - ymin)
  const end = x(main ? range : duration)
  const cx = x(main ? point.x : time)
  const cy = y(velocity ? point.vertical : point.y)
  const path = velocity ? `M0 ${y(vy)} L${end} ${y(-vy)}`
    : `M0 ${h} Q${end / 2} ${y(2 * height)} ${end} ${h}`
  const unit = velocity ? 'm/s' : 'm'
  const value = `${fmt(velocity ? point.vertical : point.y)} ${unit}`
  return <section className={main ? 'primary' : 'secondary'}>
    <div className="row"><h2>{title}</h2><span className="reading">{main ? `x: ${fmt(point.x)} m · y: ` : ''}{value}</span></div>
    <svg viewBox={`-76 -25 ${width + 104} ${h + 69}`} role="img" aria-label={`${title} en ${unit} según ${main ? 'distancia en metros' : 'tiempo en segundos'}`}>
      {ticks.map(i => <g key={i}>
        <path className="grid" d={`M${width*i/4} 0v${h} M0 ${h*i/4}h${width}`} />
        <text x={width*i/4} y={h+22} textAnchor="middle">{main ? tickLabel.format(xmax*i/4) : fmt(duration*i/4)}</text>
        <text x={-10} y={h*i/4+5} textAnchor="end">{tickLabel.format(ymax - (ymax-ymin)*i/4)}</text>
      </g>)}
      <text x={0} y={-11}>{velocity ? 'vᵧ' : 'y'} ({unit})</text>
      <text x={width/2} y={h+42} textAnchor="middle">{main ? 'Distancia (m)' : 'Tiempo (s)'}</text>
      <path className="axis" d={`M0 0v${h} M0 ${y(0)}h${width}`} />
      {main && <path className="guide" d={`M0 ${y(height)}H${end/2}V${h}`} />}
      <path className="curve" d={path} />
      <path className="cursor" d={`M${cx} 0v${h}`} />
      <circle cx={cx} cy={cy} r={main ? 9 : 6} />
    </svg>
    {!main && <p>{velocity ? 'vᵧ(t) = v₀ sen(θ) − gt' : 'y(t) = v₀ sen(θ)t − ½gt²'}</p>}
  </section>
}

export function App() {
  const [speed, setSpeed] = useState(25)
  const [angle, setAngle] = useState(45)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const shot = launch(speed, angle)
  const { duration } = shot
  const finished = time >= duration

  useEffect(() => {
    if (!playing || finished) return
    const start = performance.now() - time * 1000
    let frame: number
    function animate(now: number) {
      const next = Math.min(duration, Math.max(0, (now - start) / 1000))
      setTime(next)
      if (next < duration) frame = requestAnimationFrame(animate)
      else setPlaying(false)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
    // Capture the playhead only when starting or resuming playback.
  }, [playing, duration, finished])

  function seek(value: number) {
    setPlaying(false)
    setTime(value)
  }

  function control(label: string, value: number, unit: string, max: number, update: (v: number) => void) {
    return <label>
      <span className="row">{label}<strong>{value}{unit}</strong></span>
      <input type="range" min="5" max={max} value={value} aria-valuetext={`${value}${unit}`}
        onChange={e => { update(e.target.valueAsNumber); seek(0) }} />
      <span className="row limits"><span>5{unit}</span><span>{max}{unit}</span></span>
    </label>
  }

  return <>
    <header><span className="logo">∿</span> Physics Lab</header>
    <main>
      <div className="intro"><h1>Tiro parabólico</h1><p>Cambia la velocidad inicial y el ángulo para explorar el vuelo sin resistencia del aire.</p></div>
      <div className="experiment">
        <aside>
          <div className="row"><h2>Lanzamiento</h2><button className="reset" onClick={() => { setSpeed(25); setAngle(45); seek(0) }}>Restablecer</button></div>
          {control('Velocidad inicial', speed, ' m/s', 50, setSpeed)}
          {control('Ángulo', angle, '°', 85, setAngle)}
          <p>Tierra · g = {fmt(g)} m/s²</p>
          <dl aria-live="polite">
            <dt>Alcance</dt><dd>{fmt(shot.range)} m</dd>
            <dt>Altura máxima</dt><dd>{fmt(shot.height)} m</dd>
            <dt>Tiempo de vuelo</dt><dd>{fmt(duration)} s</dd>
          </dl>
        </aside>
        <div className="stage">
          <Plot kind="trajectory" shot={shot} time={time} />
          <div className="transport">
            <button onClick={() => { if (finished) setTime(0); setPlaying(!playing) }}>
              {playing ? 'Ⅱ Pausar' : finished ? '↻ Repetir' : time ? '▶ Seguir' : '▶ Lanzar'}
            </button>
            <input type="range" aria-label="Instante del vuelo" min="0" max="1000" value={Math.round(time / duration * 1000)}
              aria-valuetext={`${fmt(time)} s`} onChange={e => seek(duration * (e.target.valueAsNumber / 1000))} />
            <span>{fmt(time)} s</span>
          </div>
        </div>
      </div>
      <div className="plots">
        <Plot kind="height" shot={shot} time={time} />
        <Plot kind="velocity" shot={shot} time={time} />
      </div>
      <p>Prueba con 30° y 60° a la misma velocidad. Si el alcance es igual, ¿qué cambia? Compara las escalas de los ejes.</p>
    </main>
  </>
}

if (!import.meta.env.SSR) createRoot(document.getElementById('root')!).render(<App />)
