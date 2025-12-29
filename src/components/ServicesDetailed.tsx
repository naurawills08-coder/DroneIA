'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'

const sdgGoals = [
  {
    id: 1,
    number: 'ODD 2',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
        <circle cx="32" cy="32" r="30" fill="#DDA63A" />
        <path d="M32 12C32 12 28 16 28 20C28 22.2091 29.7909 24 32 24C34.2091 24 36 22.2091 36 20C36 16 32 12 32 12Z" fill="white"/>
        <path d="M26 26H38V30H26V26Z" fill="white"/>
        <path d="M24 32H40V52H24V32Z" fill="white"/>
        <rect x="28" y="36" width="8" height="3" fill="#DDA63A"/>
        <rect x="28" y="42" width="8" height="3" fill="#DDA63A"/>
      </svg>
    ),
    color: 'bg-yellow-600',
    title: 'Faim « Zéro »',
    description: 'Dronia aide à maximiser les rendements agricoles grâce à l\'agriculture de précision, contribuant ainsi à la sécurité alimentaire mondiale.',
    contribution: 'Augmentation des rendements de 25% en moyenne',
  },
  {
    id: 2,
    number: 'ODD 12',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
        <circle cx="32" cy="32" r="30" fill="#BF8B2E" />
        <path d="M32 16L28 24H36L32 16Z" fill="white"/>
        <path d="M24 28L20 36H28L24 28Z" fill="white"/>
        <path d="M40 28L36 36H44L40 28Z" fill="white"/>
        <path d="M32 38C32 38 28 42 28 46C28 48.2091 29.7909 50 32 50C34.2091 50 36 48.2091 36 46C36 42 32 38 32 38Z" fill="white"/>
        <circle cx="32" cy="32" r="6" stroke="white" strokeWidth="2" fill="none"/>
      </svg>
    ),
    color: 'bg-orange-500',
    title: 'Consommation et production responsables',
    description: 'Nos technologies optimisent l\'utilisation des ressources, réduisant le gaspillage d\'eau, d\'engrais et de pesticides.',
    contribution: 'Réduction de 40% des intrants chimiques',
  },
  {
    id: 3,
    number: 'ODD 13',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
        <circle cx="32" cy="32" r="30" fill="#3F7E44" />
        <circle cx="32" cy="32" r="14" stroke="white" strokeWidth="2" fill="none"/>
        <path d="M32 18V46M18 32H46" stroke="white" strokeWidth="2"/>
        <circle cx="32" cy="32" r="4" fill="white"/>
        <path d="M38 20L42 16M26 20L22 16M38 44L42 48M26 44L22 48" stroke="white" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
    color: 'bg-green-700',
    title: 'Mesures relatives à la lutte contre les changements climatiques',
    description: 'En réduisant l\'empreinte carbone de l\'agriculture et en optimisant les pratiques, Dronia participe activement à la lutte contre le changement climatique.',
    contribution: 'Réduction de 30% des émissions de CO2',
  },
  {
    id: 4,
    number: 'ODD 15',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
        <circle cx="32" cy="32" r="30" fill="#56C02B" />
        <path d="M32 16C32 16 28 20 28 24C28 26.2091 29.7909 28 32 28C34.2091 28 36 26.2091 36 24C36 20 32 16 32 16Z" fill="white"/>
        <rect x="30" y="28" width="4" height="16" fill="white"/>
        <path d="M24 32C24 32 20 36 20 40C20 42.2091 21.7909 44 24 44C26.2091 44 28 42.2091 28 40C28 36 24 32 24 32Z" fill="white"/>
        <path d="M40 32C40 32 36 36 36 40C36 42.2091 37.7909 44 40 44C42.2091 44 44 42.2091 44 40C44 36 40 32 40 32Z" fill="white"/>
        <rect x="16" y="44" width="32" height="4" fill="white"/>
      </svg>
    ),
    color: 'bg-green-600',
    title: 'Vie terrestre',
    description: 'Nos solutions préservent la biodiversité des sols et favorisent des pratiques agricoles durables qui protègent les écosystèmes terrestres.',
    contribution: 'Protection de la biodiversité des sols',
  },
]

export default function ServicesDetailed() {
  return (
    <section className="vc_section relative overflow-hidden bg-gradient-to-br from-dark-blue via-gray to-main">
      {/* Animated background elements */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <motion.div 
          className="absolute top-10 left-10 w-64 h-64 bg-main rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 30, 0],
            y: [0, -20, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        ></motion.div>
        <motion.div 
          className="absolute bottom-10 right-10 w-96 h-96 bg-green-400 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.15, 1],
            x: [0, -40, 0],
            y: [0, 30, 0],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        ></motion.div>
        <motion.div 
          className="absolute top-1/2 left-1/2 w-72 h-72 bg-blue-400 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.3, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "linear"
          }}
        ></motion.div>
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-3 h-3 bg-white rounded-full"
            style={{
              left: `${15 + i * 15}%`,
              top: `${20 + (i % 3) * 25}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.6, 0.2],
            }}
            transition={{
              duration: 3 + i,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.5,
            }}
          />
        ))}
      </div>

      <div className="vc_row wpb_row vc_row-fluid relative z-10">
        <div className="wpb_column vc_column_container vc_col-sm-12">
          <div className="vc_column-inner">
            <div className="wpb_wrapper">
              {/* Responsive spacing */}
              <div className="es-resp">
                <div className="visible-xl" style={{ height: '64px' }}></div>
                <div className="hidden-xl hidden-md hidden-sm hidden-ms hidden-xs" style={{ height: '64px' }}></div>
                <div className="visible-md" style={{ height: '64px' }}></div>
                <div className="visible-sm" style={{ height: '64px' }}></div>
                <div className="visible-ms" style={{ height: '64px' }}></div>
                <div className="visible-xs" style={{ height: '64px' }}></div>
              </div>

              <div className="container mx-auto px-4 max-w-7xl">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  className="text-center mb-8"
                >
                  <p className="text-main uppercase tracking-[0.3em] text-sm mb-4">
                    Engagement durable
                  </p>
                  <h3 className="text-3xl lg:text-4xl font-nunito font-black text-white mb-4">
                    Dronia et les <span className="text-main">Objectifs de Développement Durable</span>
                  </h3>
                  <p className="text-white/70 max-w-3xl mx-auto">
                    Notre mission s'aligne sur les ODD des Nations Unies pour construire un avenir agricole durable et responsable.
                  </p>
                </motion.div>

                {/* Responsive spacing */}
                <div className="es-resp">
                  <div className="visible-xl" style={{ height: '40px' }}></div>
                  <div className="hidden-xl hidden-md hidden-sm hidden-ms hidden-xs" style={{ height: '40px' }}></div>
                  <div className="visible-md" style={{ height: '40px' }}></div>
                  <div className="visible-sm" style={{ height: '40px' }}></div>
                  <div className="visible-ms" style={{ height: '40px' }}></div>
                  <div className="visible-xs" style={{ height: '40px' }}></div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  {sdgGoals.map((goal, index) => (
                    <motion.article
                      key={goal.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.15 }}
                      className="group relative"
                    >
                      <div className="bg-gray/60 backdrop-blur-sm rounded-2xl p-8 hover:bg-gray/80 transition-all duration-300 border border-white/10 hover:border-main/50 hover:shadow-2xl hover:shadow-main/20 h-full">
                        {/* SDG Icon and Badge */}
                        <motion.div
                          initial={{ opacity: 0, x: -20 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.5, delay: index * 0.15 + 0.2 }}
                          className="flex items-center gap-5 mb-6"
                        >
                          <div className="w-20 h-20 flex-shrink-0 group-hover:scale-110 transition-transform duration-300 drop-shadow-xl">
                            {goal.icon}
                          </div>
                          <div className={`${goal.color} px-5 py-2.5 rounded-xl text-white font-bold text-base shadow-lg`}>
                            {goal.number}
                          </div>
                        </motion.div>

                        {/* Title */}
                        <motion.h4
                          initial={{ opacity: 0, y: 10 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.5, delay: index * 0.15 + 0.3 }}
                          className="text-2xl font-nunito font-bold text-white mb-4 leading-tight"
                        >
                          {goal.title}
                        </motion.h4>

                        {/* Description */}
                        <motion.p
                          initial={{ opacity: 0 }}
                          whileInView={{ opacity: 1 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.5, delay: index * 0.15 + 0.4 }}
                          className="text-white/80 text-base leading-relaxed mb-5"
                        >
                          {goal.description}
                        </motion.p>

                        {/* Contribution Badge */}
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.5, delay: index * 0.15 + 0.5 }}
                          className="flex items-center gap-3 bg-main/20 border border-main/30 rounded-xl px-5 py-3 mt-auto"
                        >
                          <svg className="w-6 h-6 text-main flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          <span className="text-main font-semibold text-sm">
                            {goal.contribution}
                          </span>
                        </motion.div>
                      </div>
                    </motion.article>
                  ))}
                </div>
              </div>

              {/* Responsive spacing */}
              <div className="es-resp">
                <div className="visible-xl" style={{ height: '100px' }}></div>
                <div className="hidden-xl hidden-md hidden-sm hidden-ms hidden-xs" style={{ height: '100px' }}></div>
                <div className="visible-md" style={{ height: '100px' }}></div>
                <div className="visible-sm" style={{ height: '100px' }}></div>
                <div className="visible-ms" style={{ height: '100px' }}></div>
                <div className="visible-xs" style={{ height: '100px' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
