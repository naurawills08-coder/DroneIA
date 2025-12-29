'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion'

// Images liées à l'agriculture, blé et herbe verte - Thème cohérent
const slides = [
  'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=1920&q=80', // Vue aérienne de champs agricoles verts (BLÉ/HERBE - À GARDER)
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1920&q=80', // Vue aérienne de terres agricoles vertes
  'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=1920&q=80', // Champs verts avec rangées de cultures
  'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=1920&q=80', // Parcelles agricoles avec blé et herbe verte
]

export default function HeroSlider() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [imageErrors, setImageErrors] = useState<Set<number>>(new Set())
  const droneRef = useRef<HTMLDivElement>(null)
  const sectionRef = useRef<HTMLDivElement>(null)

  // Mouse tracking for parallax effect
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const springConfig = { damping: 25, stiffness: 200 }
  const x = useSpring(useTransform(mouseX, [-0.5, 0.5], [-30, 30]), springConfig)
  const y = useSpring(useTransform(mouseY, [-0.5, 0.5], [-30, 30]), springConfig)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!sectionRef.current || !droneRef.current) return

      const rect = sectionRef.current.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2

      const mouseXValue = (e.clientX - centerX) / (rect.width / 2)
      const mouseYValue = (e.clientY - centerY) / (rect.height / 2)

      mouseX.set(mouseXValue)
      mouseY.set(mouseYValue)
    }

    const section = sectionRef.current
    if (section) {
      section.addEventListener('mousemove', handleMouseMove)
      return () => section.removeEventListener('mousemove', handleMouseMove)
    }
  }, [mouseX, mouseY])

  return (
    <section ref={sectionRef} className="relative h-screen w-full overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 1 }}
          className="absolute inset-0"
        >
          <Image
            src={slides[currentSlide]}
            alt={`Slide ${currentSlide + 1}`}
            fill
            className="object-cover"
            priority
            unoptimized
            onError={() => {
              console.error(`Erreur de chargement de l'image du slide ${currentSlide + 1}:`, slides[currentSlide])
              setImageErrors(prev => new Set(prev).add(currentSlide))
            }}
          />
          <div className="absolute inset-0 bg-black/40"></div>
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 h-full flex items-center">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-white"
            >
              <p className="text-main uppercase tracking-[0.3em] text-sm mb-4">
                Nouvelle génération d&apos;IA agricole
              </p>
              <h1 className="text-4xl lg:text-6xl font-nunito font-black text-white mb-6 leading-tight">
                L&apos;agronomie de précision portable.
              </h1>
              <p className="text-lg mb-10 text-white/90 max-w-xl">
                Optimisez vos rendements avec nos caméras intelligentes et nos algorithmes d&apos;IA avancés.
                Des données sols dynamiques en temps réel pour une agriculture plus performante.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/register" className="btn btn-lg">
                  Commencer maintenant
                </Link>
                <a href="#contact" className="btn btn-default">
                  Nous contacter
                </a>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="hidden lg:block"
            >
              <motion.div
                ref={droneRef}
                className="relative"
                style={{
                  x,
                  y,
                }}
                animate={{
                  y: [0, -15, 0],
                  rotate: [0, 1.5, -1.5, 0],
                }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                whileHover={{
                  scale: 1.05,
                  transition: {
                    duration: 0.3,
                  }
                }}
              >
                <Image
                  src="/images/drone.png"
                  alt="Drone"
                  width={737}
                  height={329}
                  className="w-full h-auto"
                />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Slide indicators */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 flex space-x-2">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-3 h-3 rounded-full transition-all ${currentSlide === index ? 'bg-main w-8' : 'bg-white/50'
              }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  )
}

