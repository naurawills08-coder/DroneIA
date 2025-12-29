'use client'

import { motion } from 'framer-motion'

const blogPosts = [
  {
    id: 1,
    title: 'Présence Nationale',
    excerpt: "DronIA accompagne les agriculteurs à travers toute la France. De la surveillance des grandes cultures aux vignobles de précision, notre technologie s'adapte à tous les terroirs.",
    tag: 'Impact',
    link: '#impact',
  },
  {
    id: 2,
    title: 'Expansion Mondiale',
    excerpt: "Notre vision ne s'arrête pas aux frontières françaises. DronIA prépare son expansion internationale pour accompagner les agriculteurs du monde entier dans leur transformation digitale.",
    tag: 'International',
    link: '#impact',
  },
  {
    id: 3,
    title: 'Afrique',
    excerpt: "Transformer l'agriculture africaine grâce à des capteurs, caméras et algorithmes capables d'offrir des alertes en temps réel.",
    tag: 'Afrique',
    link: '#impact',
  },
]

export default function BlogSection() {
  return (
    <section className="section">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h3 className="text-3xl lg:text-4xl font-nunito font-black text-white mb-4">
            <span className="text-main">Notre vision</span> Focus DronIA
          </h3>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogPosts.map((post, index) => (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-gray/50 p-6 rounded-lg hover:bg-gray transition-all"
            >
              <div className="text-sm text-main uppercase tracking-[0.3em] mb-4">
                {post.tag}
              </div>
              <h5 className="text-xl font-nunito font-black text-white mb-4 hover:text-main transition-colors">
                <a href={post.link}>{post.title}</a>
              </h5>
              <p className="text-white/80 mb-4">
                {post.excerpt}
              </p>
              <a href={post.link} className="text-main hover:text-second transition-colors font-semibold">
                Découvrir →
              </a>
            </motion.article>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center mt-12"
        >
          <a href="#" className="btn btn-default">
            Read more
          </a>
        </motion.div>
      </div>
    </section>
  )
}

