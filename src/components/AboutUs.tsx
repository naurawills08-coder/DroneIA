'use client'

import { motion } from 'framer-motion'

export default function AboutUs() {
  return (
    <section id="about" className="section bg-dark-blue py-16">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto text-center"
        >
          <p className="text-main uppercase tracking-[0.3em] text-sm mb-4">
            À propos de nous
          </p>
          <h2 className="text-3xl lg:text-4xl font-nunito font-black text-white mb-6">
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-main inline-block"
            >
              Dronia
            </motion.span>
            {' - '}
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="bg-gradient-to-r from-main via-white to-green-400 bg-clip-text text-transparent inline-block"
            >
              L'innovation au service de l'agriculture
            </motion.span>
          </h2>
          <p className="text-white/80 text-lg leading-relaxed">
            Dronia est une entreprise pionnière dans le domaine de l'agriculture de précision. 
            Nous combinons technologie de pointe, intelligence artificielle et expertise agronomique pour transformer 
            la manière dont les agriculteurs gèrent leurs exploitations. Grâce à nos solutions basées sur les drones 
            et les capteurs intelligents, nous aidons les agriculteurs à optimiser leurs rendements tout en réduisant 
            leur impact environnemental et leurs coûts d'exploitation.
          </p>
        </motion.div>
      </div>
    </section>
  )
}

