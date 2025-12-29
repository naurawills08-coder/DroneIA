'use client'

import { motion } from 'framer-motion'

const steps = [
  {
    number: '01',
    title: 'Commande',
    description: 'Commandez vos caméras agricoles pour surveiller vos champs.',
  },
  {
    number: '02',
    title: 'Installation',
    description: 'Installez les capteurs facilement grâce à nos guides optimisés.',
  },
  {
    number: '03',
    title: 'Activation',
    description: 'Connectez-vous à la plateforme et activez vos appareils.',
  },
  {
    number: '04',
    title: 'Surveillance',
    description: 'Recevez des données précises et des alertes en temps réel.',
  },
]

export default function TrainingSection() {
  return (
    <section 
      id="processus"
      className="section relative overflow-hidden"
      style={{ 
        backgroundImage: 'url(/images/parallax_10percent.jpg)', 
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      <div className="absolute inset-0 bg-black/60"></div>
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="hidden lg:block">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative"
              style={{ backgroundImage: 'url(/images/drone-man.png)', backgroundPosition: 'left bottom', backgroundSize: 'contain', backgroundRepeat: 'no-repeat', minHeight: '400px' }}
            >
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-white"
          >
            <p className="text-main uppercase tracking-[0.3em] text-sm mb-4">
              Comment ça marche
            </p>
            <h2 className="text-3xl lg:text-5xl font-nunito font-black text-white mb-6">
              Une mise en place simple et rapide
            </h2>
            <p className="text-white/80 mb-8 max-w-xl">
              Commencez à optimiser votre exploitation dès aujourd&apos;hui grâce à un parcours guidé de bout en bout.
            </p>
            <div className="space-y-6">
              {steps.map((step) => (
                <div key={step.number} className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-full bg-main text-black font-black flex items-center justify-center text-lg">
                    {step.number}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{step.title}</h3>
                    <p className="text-white/80">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

