'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const testimonials = [
  {
    id: 1,
    text: "DronIA accompagne les agriculteurs à travers toute la France. De la surveillance des grandes cultures aux vignobles de précision, notre technologie s'adapte à tous les terroirs.",
    name: 'KARIM TAJER',
    role: 'Présence nationale',
    rating: 5,
  },
  {
    id: 2,
    text: "Notre vision ne s'arrête pas aux frontières françaises. DronIA prépare son expansion internationale pour accompagner les agriculteurs du monde entier dans leur transformation digitale.",
    name: 'KARIM TAJER',
    role: 'Expansion mondiale',
    rating: 5,
  },
  {
    id: 3,
    text: "Optimisez vos rendements avec nos caméras intelligentes et nos algorithmes d'IA avancés. Des données sols dynamiques en temps réel pour une agriculture plus performante.",
    name: 'KARIM TAJER',
    role: 'Nouvelle génération',
    rating: 5,
  },
]

export default function TestimonialsSection() {
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const goToSlide = (index: number) => {
    setCurrentIndex(index)
  }

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length)
  }

  return (
    <section className="section relative" style={{ backgroundImage: 'url(/images/map_dots-2.png)', backgroundPosition: 'center' }}>
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h3 className="text-3xl lg:text-4xl font-nunito font-white text-white mb-4">
            <span className="text-main">Notre impact</span> Témoignages
          </h3>
        </motion.div>

        <div className="max-w-4xl mx-auto relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.5 }}
              className="bg-white/10 backdrop-blur-sm p-8 rounded-lg"
            >
              <div className="text-center">
                <p className="text-white/90 text-lg mb-6 italic">
                  "{testimonials[currentIndex].text}"
                </p>
                <div className="mb-4">
                  <div className="font-nunito font-black text-white text-xl mb-1">
                    {testimonials[currentIndex].name}
                  </div>
                  <div className="text-main text-sm">
                    {testimonials[currentIndex].role}
                  </div>
                </div>
                <div className="flex justify-center space-x-1">
                  {[...Array(testimonials[currentIndex].rating)].map((_, i) => (
                    <span key={i} className="text-main">★</span>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex justify-center items-center mt-8 space-x-4">
            <button
              onClick={goToPrevious}
              className="w-10 h-10 rounded-full bg-main hover:bg-second transition-colors flex items-center justify-center text-white"
              aria-label="Previous testimonial"
            >
              ←
            </button>
            <div className="flex space-x-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`w-3 h-3 rounded-full transition-all ${
                    currentIndex === index ? 'bg-main w-8' : 'bg-white/50'
                  }`}
                  aria-label={`Go to testimonial ${index + 1}`}
                />
              ))}
            </div>
            <button
              onClick={goToNext}
              className="w-10 h-10 rounded-full bg-main hover:bg-second transition-colors flex items-center justify-center text-white"
              aria-label="Next testimonial"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

