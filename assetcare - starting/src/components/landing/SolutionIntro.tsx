'use client'

import { motion } from 'framer-motion'
import { Zap, Brain, BarChart3, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function SolutionIntro() {
  const benefits = [
    {
      icon: Zap,
      title: 'Automated Workflows',
      description: 'Smart scheduling and work order management that eliminates manual bottlenecks.'
    },
    {
      icon: Brain,
      title: 'Work Smarter, Not Harder',
      description: 'AI-powered insights help you make data-driven maintenance decisions.'
    },
    {
      icon: BarChart3,
      title: 'Real-Time Insights',
      description: 'Live dashboards and predictive analytics keep you ahead of failures.'
    }
  ]

  return (
    <section className="py-20 bg-gradient-to-br from-[#121212] via-[#1A1A1A] to-[#0F0F0F] relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, #00E0FF 1px, transparent 0)`,
          backgroundSize: '50px 50px'
        }} />
      </div>

      <div className="max-w-7xl mx-auto px-6 relative">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl font-bold text-white mb-6">
            AssetCare automates maintenance and delivers real-time insights
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            From predictive analytics to automated workflows, AssetCare ensures maximum uptime and lower costs.
          </p>
        </motion.div>

        {/* Hero Illustration */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="flex justify-center mb-20"
        >
          <div className="relative max-w-4xl w-full">
            {/* Main Isometric Factory Illustration */}
            <div className="relative bg-gradient-to-br from-gray-900/60 to-gray-800/40 backdrop-blur-sm rounded-3xl p-12 border border-gray-700/30 shadow-2xl">
              
              {/* Factory Solution Image */}
              <div className="relative h-96 flex items-center justify-center">
                <img 
                  src="/images/factory-solution.png" 
                  alt="Futuristic Factory with Connected Assets" 
                  className="w-full h-full object-contain mix-blend-multiply opacity-90"
                  style={{ filter: 'contrast(1.2) brightness(1.1)' }}
                />
              </div>
              
              {/* Glow Effects */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-3xl blur-xl -z-10" />
            </div>
          </div>
        </motion.div>

        {/* Key Benefits */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon
            return (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="text-center group"
              >
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <Icon className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">
                  {benefit.title}
                </h3>
                <p className="text-gray-300 leading-relaxed">
                  {benefit.description}
                </p>
              </motion.div>
            )
          })}
        </div>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <Button 
            size="lg"
            className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white px-8 py-4 text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 group"
          >
            Explore Our Solution
            <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </Button>
        </motion.div>
      </div>
    </section>
  )
}