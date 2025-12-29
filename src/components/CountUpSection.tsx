'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, useInView } from 'framer-motion'

const stats = [
  { number: 5, label: 'Continents visés', suffix: '', id: '-0' },
  { number: 20, label: 'Pays ciblés', suffix: '+', id: '-1' },
  { number: 300, label: 'Croissance', suffix: '%', id: '-2' },
]

function CountUp({ end, duration = 2000 }: { end: number; duration?: number }) {
  const [count, setCount] = useState(0)
  const countRef = useRef(0)

  useEffect(() => {
    const startTime = Date.now()
    const startValue = 0

    const updateCount = () => {
      const now = Date.now()
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      
      const current = Math.floor(startValue + (end - startValue) * progress)
      setCount(current)
      countRef.current = current

      if (progress < 1) {
        requestAnimationFrame(updateCount)
      } else {
        setCount(end)
      }
    }

    updateCount()
  }, [end, duration])

  return <span>{count}</span>
}

export default function CountUpSection() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section id="impact" className="section" ref={ref} style={{ position: 'relative', zIndex: 2 }}>
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-main uppercase tracking-[0.3em] text-sm mb-4">
              Notre impact
            </p>
            <h3 className="text-3xl font-nunito font-black text-white mb-4">
              Présence Nationale
            </h3>
            <p className="text-white/80 mb-6">
              DronIA accompagne les agriculteurs à travers toute la France. De la surveillance des grandes cultures
              aux vignobles de précision, notre technologie s&apos;adapte à tous les terroirs.
            </p>
            <div className="bg-gray/50 p-6 rounded-lg border border-white/10">
              <h4 className="text-white text-xl font-bold mb-2">Bientôt à l&apos;International</h4>
              <p className="text-white/80 mb-4">
                Notre vision ne s&apos;arrête pas aux frontières françaises. DronIA prépare son expansion internationale
                pour accompagner les agriculteurs du monde entier dans leur transformation digitale.
              </p>
              <span className="inline-flex items-center text-main font-semibold uppercase tracking-wide text-xs">
                Afrique · Transformer l&apos;agriculture africaine
              </span>
            </div>
          </motion.div>

          <div className="ltx-countup layout-default">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="bg-gray/50 p-6 rounded-lg text-center"
                >
                  <span className="block text-4xl font-black text-white mb-3">
                    <span className="countUp inline-flex items-baseline" id={stat.id}>
                      {isInView ? <CountUp end={stat.number} /> : stat.number}
                      {stat.suffix && (
                        <span className="text-main text-2xl ml-1">{stat.suffix}</span>
                      )}
                    </span>
                  </span>
                  <h6 className="text-white/80 text-sm uppercase tracking-widest">{stat.label}</h6>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
