import Header from '@/components/Header'
import HeroSlider from '@/components/HeroSlider'
import AboutUs from '@/components/AboutUs'
import ServicesSection from '@/components/ServicesSection'
import CountUpSection from '@/components/CountUpSection'
import VideoSection from '@/components/VideoSection'
import TrainingSection from '@/components/TrainingSection'
import ServicesDetailed from '@/components/ServicesDetailed'
import TestimonialsSection from '@/components/TestimonialsSection'
import LogosSection from '@/components/LogosSection'
import BlogSection from '@/components/BlogSection'
import SubscribeSection from '@/components/SubscribeSection'
import Footer from '@/components/Footer'

export default function Home() {
  return (
    <main className="min-h-screen">
      <Header />
      <HeroSlider />
      <AboutUs />
      <ServicesSection />
      <CountUpSection />
      <VideoSection />
      <ServicesDetailed />
      <TrainingSection />
      <TestimonialsSection />
      <LogosSection />
      <BlogSection />
      <SubscribeSection />
      <Footer />
    </main>
  )
}

