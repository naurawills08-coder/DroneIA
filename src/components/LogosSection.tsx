'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'

const logos = [
  '/images/logo-gray-1-1.png',
  '/images/logo-gray-2-1.png',
  '/images/logo-gray-3-1.png',
  '/images/logo-gray-4-1.png',
  '/images/logo-gray-5-1.png',
  '/images/logo-gray-1-1.png',
]

export default function LogosSection() {
  return (
    <section className="section border-t border-gray">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 items-center">
          {logos.map((logo, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="flex justify-center items-center grayscale hover:grayscale-0 transition-all opacity-60 hover:opacity-100"
            >
              <Image
                src={logo}
                alt={`Logo ${index + 1}`}
                width={120}
                height={90}
                className="object-contain"
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

