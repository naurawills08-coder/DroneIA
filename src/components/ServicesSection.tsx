'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import Image from 'next/image'

const advantages = [
  {
    icon: (
      <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: 'Réduction des coûts',
    description: 'Optimisez vos investissements grâce à une utilisation précise des ressources et une meilleure planification des interventions agricoles.',
    detailedDescription: 'Notre technologie de pointe vous permet d\'optimiser chaque aspect de votre exploitation agricole. Grâce à l\'analyse en temps réel et aux prédictions intelligentes, vous réduisez considérablement les coûts d\'exploitation tout en maximisant vos rendements.',
    benefits: [
      'Réduction jusqu\'à 30% des coûts d\'intrants',
      'Optimisation de la main-d\'œuvre',
      'Prévention des pertes de récolte',
      'Meilleure planification budgétaire',
      'ROI mesurable et rapide'
    ],
    image: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=1200&q=80' // Champs agricoles verts avec blé
  },
  {
    icon: (
      <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
      </svg>
    ),
    title: 'Réduction de l\'utilisation d\'eau et de carburant',
    description: 'Diminuez significativement votre consommation d\'eau et de carburant grâce à des données précises et une gestion intelligente des ressources.',
    detailedDescription: 'Les capteurs intelligents et l\'analyse prédictive permettent une irrigation de précision et une optimisation complète de l\'utilisation des machines agricoles. Chaque goutte d\'eau et chaque litre de carburant compte.',
    benefits: [
      'Irrigation ciblée avec économie d\'eau jusqu\'à 40%',
      'Réduction de la consommation de carburant de 25%',
      'Planification optimale des trajets',
      'Détection précoce des fuites',
      'Système d\'alerte intelligent et fonctionnel'
    ],
    image: 'https://images.unsplash.com/photo-1464226184884-fa280b80c0d2?w=1200&q=80' // Champs de blé avec motifs
  },
  {
    icon: (
      <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: 'Gain de temps',
    description: 'Automatisez vos processus de surveillance et de prise de décision pour vous concentrer sur l\'essentiel de votre exploitation.',
    detailedDescription: 'L\'automatisation intelligente et la surveillance continue libèrent votre temps précieux. Plus besoin de contrôles manuels constants, notre système vous alerte uniquement quand c\'est nécessaire.',
    benefits: [
      'Surveillance automatisée 24/7',
      'Rapports générés automatiquement',
      'Alertes intelligentes en temps réel',
      'Réduction du temps de surveillance de 60%',
      'Plus de temps pour la stratégie'
    ],
    image: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=1200&q=80' // Champs verts avec rangées de cultures
  },
  {
    icon: (
      <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: 'Protection de l\'environnement',
    description: 'Adoptez une agriculture durable en réduisant l\'utilisation d\'intrants chimiques et en préservant les ressources naturelles.',
    detailedDescription: 'Contribuez activement à la préservation de l\'environnement tout en améliorant vos rendements. Une agriculture intelligente pour un avenir durable.',
    benefits: [
      'Réduction des pesticides jusqu\'à 50%',
      'Agriculture de précision écologique',
      'Préservation de la biodiversité',
      'Réduction de l\'empreinte carbone',
      'Certification agriculture durable facilitée'
    ],
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&q=80' // Vue aérienne de terres agricoles vertes
  },
]

export default function ServicesSection() {
  const [selectedAdvantage, setSelectedAdvantage] = useState<number | null>(null)
  return (
    <section
      id="avantages"
      className="section relative"
      style={{ backgroundImage: 'url(/images/drone-waves.png)', backgroundPosition: 'left center', backgroundRepeat: 'no-repeat' }}
    >
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <p className="text-main uppercase tracking-[0.3em] text-sm mb-4">
            Pourquoi Dronia
          </p>
          <h2 className="text-3xl lg:text-4xl font-nunito font-black text-white mb-6">
            Nos Avantages
          </h2>
          <p className="text-white/80 max-w-2xl mx-auto">
            Découvrez comment notre technologie transforme votre agriculture pour un avenir plus rentable et durable.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {advantages.map((advantage, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              className="bg-gray/60 backdrop-blur-sm p-8 rounded-xl hover:bg-gray/80 transition-all duration-300 group shadow-xl border border-white/10"
            >
              <div className="mb-6 flex justify-center">
                <div className="bg-main/20 p-4 rounded-full text-main group-hover:scale-110 group-hover:bg-main/30 transition-all duration-300">
                  {advantage.icon}
                </div>
              </div>
              <h6 className="font-nunito font-bold text-white text-xl mb-4 text-center">
                {advantage.title}
              </h6>
              <p className="text-white/80 text-base text-center leading-relaxed mb-6">
                {advantage.description}
              </p>
              <div className="flex justify-center">
                <button
                  onClick={() => setSelectedAdvantage(index)}
                  className="bg-transparent border-2 border-main hover:bg-main text-white font-semibold px-6 py-2.5 rounded-lg transition-all duration-300 hover:scale-105 flex items-center gap-2 hover:shadow-lg hover:shadow-main/50"
                >
                  <span>En savoir plus</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {selectedAdvantage !== null && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedAdvantage(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            />
            
            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 50 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="bg-dark-blue/95 backdrop-blur-md rounded-2xl shadow-2xl border border-main/30 max-w-5xl w-full max-h-[90vh] overflow-y-auto">
                {/* Close Button */}
                <button
                  onClick={() => setSelectedAdvantage(null)}
                  className="absolute top-4 right-4 z-10 bg-main/20 hover:bg-main/30 text-white rounded-full p-3 transition-all duration-300 hover:scale-110"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                <div className="p-6 md:p-8">
                  {/* Header */}
                  <div className="flex items-center gap-3 mb-5">
                    <div className="bg-main/20 p-3 rounded-full text-main [&>svg]:w-10 [&>svg]:h-10">
                      {advantages[selectedAdvantage].icon}
                    </div>
                    <h3 className="text-xl md:text-2xl font-nunito font-black text-white">
                      {advantages[selectedAdvantage].title}
                    </h3>
                  </div>

                  {/* Content Grid - Image Left, Content Right */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Image */}
                    <div className="relative w-full h-64 lg:h-auto lg:min-h-[450px] rounded-xl overflow-hidden shadow-2xl">
                      <Image
                        src={advantages[selectedAdvantage].image}
                        alt={advantages[selectedAdvantage].title}
                        fill
                        quality={100}
                        priority
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </div>

                    {/* Content */}
                    <div className="flex flex-col justify-between">
                      {/* Description */}
                      <div>
                        <p className="text-white/90 text-base mb-6 leading-relaxed">
                          {advantages[selectedAdvantage].detailedDescription}
                        </p>

                        {/* Benefits List */}
                        <div className="bg-gray/40 rounded-xl p-5">
                          <h4 className="text-lg font-nunito font-bold text-main mb-3">
                            Avantages clés :
                          </h4>
                          <ul className="space-y-2.5">
                            {advantages[selectedAdvantage].benefits.map((benefit, idx) => (
                              <motion.li
                                key={idx}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                className="flex items-start gap-2.5 text-white/80 text-sm"
                              >
                                <svg className="w-5 h-5 text-main flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span>{benefit}</span>
                              </motion.li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  )
}

