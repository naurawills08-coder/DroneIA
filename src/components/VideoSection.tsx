'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'
import { useState } from 'react'

export default function VideoSection() {
  const [isPlaying, setIsPlaying] = useState(false)

  return (
    <section id="demo" className="vc_section" style={{ position: 'relative', zIndex: 1 }}>
      <div className="vc_row wpb_row vc_row-fluid">
        <div className="wpb_column vc_column_container vc_col-sm-12">
          <div className="vc_column-inner">
            <div className="wpb_wrapper">
              {/* Responsive spacing */}
              <div className="es-resp">
                <div className="visible-xl" style={{ height: '32px' }}></div>
                <div className="hidden-xl hidden-md hidden-sm hidden-ms hidden-xs" style={{ height: '32px' }}></div>
                <div className="visible-md" style={{ height: '32px' }}></div>
                <div className="visible-sm" style={{ height: '32px' }}></div>
                <div className="visible-ms" style={{ height: '32px' }}></div>
                <div className="visible-xs" style={{ height: '32px' }}></div>
              </div>
              
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="heading header-subheader align-center color-white subcolor-main transform-default heading-tag-h3"
              >
                <h3 className="header">
                  <span>Démo</span> Nouvelle génération d&apos;IA agricole
                </h3>
                <p className="text-white/80 mt-4 max-w-2xl mx-auto">
                  Découvrez comment DronIA orchestre caméras intelligentes, capteurs sols et algorithmes avancés pour offrir une
                  agronomie de précision portable.
                </p>
              </motion.div>
              
              {/* Responsive spacing */}
              <div className="es-resp">
                <div className="visible-xl" style={{ height: '10px' }}></div>
                <div className="hidden-xl hidden-md hidden-sm hidden-ms hidden-xs" style={{ height: '10px' }}></div>
                <div className="visible-md" style={{ height: '10px' }}></div>
                <div className="visible-sm" style={{ height: '10px' }}></div>
                <div className="visible-ms" style={{ height: '10px' }}></div>
                <div className="visible-xs" style={{ height: '10px' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Full-width gradient background section - Video Only */}
      <div className="relative overflow-hidden bg-gradient-to-br from-dark-blue via-gray to-main py-16">
        {/* Decorative background elements with animations */}
        <div className="absolute inset-0 opacity-10">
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
        <div className="absolute inset-0 opacity-20">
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
        
        <div className="wpb_column vc_column_container vc_col-sm-12 relative z-10">
          <div className="vc_column-inner">
            <div className="wpb_wrapper max-w-4xl mx-auto px-4">
              <motion.div
                className="swipebox image-video block relative"
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <div className="relative shadow-2xl rounded-xl border-4 border-white/10 overflow-hidden">
                  {!isPlaying ? (
                    <div 
                      className="relative cursor-pointer group"
                      onClick={() => setIsPlaying(true)}
                    >
                      <Image
                        src="https://res.cloudinary.com/she-codes-africa/video/upload/so_25/demo.jpg"
                        alt="Video thumbnail"
                        width={1280}
                        height={720}
                        className="image w-full h-auto"
                        decoding="async"
                      />
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors"></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-24 h-24 bg-main rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-2xl group-hover:bg-green-400">
                          <svg className="w-12 h-12 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z"/>
                          </svg>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <video
                      className="w-full aspect-video"
                      controls
                      autoPlay
                      poster="https://res.cloudinary.com/she-codes-africa/video/upload/so_25/demo.jpg"
                      src="https://res.cloudinary.com/she-codes-africa/video/upload/demo.mp4"
                    >
                      Votre navigateur ne supporte pas la lecture de vidéos.
                    </video>
                  )}
                </div>
              </motion.div>
              
              {/* Responsive spacing */}
              <div className="es-resp">
                <div className="visible-xl" style={{ height: '10px' }}></div>
                <div className="hidden-xl hidden-md hidden-sm hidden-ms hidden-xs" style={{ height: '10px' }}></div>
                <div className="visible-md" style={{ height: '10px' }}></div>
                <div className="visible-sm" style={{ height: '10px' }}></div>
                <div className="visible-ms" style={{ height: '10px' }}></div>
                <div className="visible-xs" style={{ height: '10px' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
