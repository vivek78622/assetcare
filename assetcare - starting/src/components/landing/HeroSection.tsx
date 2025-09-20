'use client'

import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Navigation } from './Navigation'
import { ProblemStatement } from './ProblemStatement'
import { SolutionIntro } from './SolutionIntro'
import { BentoFeatures } from './BentoFeatures'
import { TestimonialSection } from './TestimonialSection'
import { Footer } from './Footer'


export function HeroSection() {
  return (
    <>
      <div className="relative h-screen overflow-hidden pt-16" style={{backgroundColor: '#D2D2D2'}}>
        <Navigation />
        
        <div className="h-full flex items-center">
          <div className="max-w-7xl mx-auto px-6 w-full">
            <div className="grid lg:grid-cols-12 gap-8 items-center h-full">
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="lg:col-span-5 space-y-8 z-10"
              >
                <div className="space-y-6">
                  <h1 className="text-6xl lg:text-7xl font-bold leading-tight text-gray-900">
                    Smart<br />
                    <span className="text-blue-600">Asset Maintenance</span>
                  </h1>
                  <p className="text-xl text-gray-600 leading-relaxed">
                    Prevent breakdowns, reduce costs, and optimize maintenance with AI-powered preventive care.
                  </p>
                </div>

                <div className="flex gap-4">
                  <Link href="/login">
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium shadow-lg">
                      Get started
                    </Button>
                  </Link>
                  <Button variant="outline" className="border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium bg-white hover:bg-gray-50">
                    Our Platform
                  </Button>
                </div>

                <div className="pt-8">
                  <div className="flex items-center gap-6 opacity-60">
                    <span className="text-sm font-medium text-gray-500">assetcare.com</span>
                    <span className="text-sm font-medium text-gray-500">maintenance.ai</span>
                    <span className="text-sm font-medium text-gray-500">smartassets.io</span>
                    <span className="text-sm font-medium text-orange-500">pmplatform.com</span>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                className="lg:col-span-7 h-full flex items-center justify-center"
              >
                <div className="w-full h-full flex items-center justify-center">
                  <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    controls={false}
                    preload="auto"
                    className="w-full h-[90vh] object-contain scale-110"
                    onError={(e) => console.error('Video error:', e.type)}
                  >
                    <source src="/hero-video.mp4" type="video/mp4" />
                    <p>Your browser does not support the video tag.</p>
                  </video>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Problem Statement Section */}
      <ProblemStatement />
      
      {/* Solution Intro Section */}
      <SolutionIntro />
      
      {/* Bento Features Section */}
      <BentoFeatures />
      
      {/* Testimonial Section */}
      <TestimonialSection />
      
      {/* Footer */}
      <Footer />

    </>
  )
}