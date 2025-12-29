'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'
import { useState } from 'react'

export default function SubscribeSection() {
  const [email, setEmail] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Handle subscription logic here
    console.log('Subscribing:', email)
    setEmail('')
  }

  return (
    <section id="contact" className="section bg-main">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="hidden lg:block lg:col-span-1"
          >
            <Image
              src="/images/mail-send-white.png"
              alt="Mail icon"
              width={110}
              height={57}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5"
          >
            <h6 className="text-white text-lg font-nunito font-bold mb-2 uppercase tracking-[0.3em]">
              Rejoignez l&apos;aventure
            </h6>
            <h3 className="text-3xl font-nunito font-black text-black mb-4">
              Contactez-nous
            </h3>
            <p className="text-black/80">
              Une question ? Un projet ? Notre équipe d&apos;experts est là pour vous accompagner.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-6"
          >
            <div className="space-y-6">
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Votre email professionnel"
                  required
                  className="flex-1 px-4 py-3 rounded-lg bg-white text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black"
                />
                <button
                  type="submit"
                  className="px-8 py-3 bg-black text-white rounded-lg hover:bg-gray transition-colors font-nunito font-bold"
                >
                  Envoyer
                </button>
              </form>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-black">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-black/60">Email</p>
                  <p className="font-bold">company@galylio.com</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-black/60">Téléphone</p>
                  <p className="font-bold">+216 98 139 305</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-black/60">Bureau</p>
                  <p className="font-bold">Paris, France</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

