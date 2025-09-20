'use client'

import { motion } from 'framer-motion'
import { BarChart3, Shield, Zap, Users, Calendar, Settings } from 'lucide-react'

const features = [
  {
    icon: BarChart3,
    title: 'Real-Time Analytics',
    description: 'Monitor equipment health and performance with live dashboards',
    color: 'from-blue-500 to-cyan-500'
  },
  {
    icon: Shield,
    title: 'Predictive Maintenance',
    description: 'AI-powered insights prevent failures before they happen',
    color: 'from-emerald-500 to-teal-500'
  },
  {
    icon: Zap,
    title: 'Smart Automation',
    description: 'Automated workflows reduce manual tasks by 80%',
    color: 'from-orange-500 to-red-500'
  },
  {
    icon: Users,
    title: 'Team Collaboration',
    description: 'Seamless coordination between managers and workers',
    color: 'from-purple-500 to-pink-500'
  },
  {
    icon: Calendar,
    title: 'Intelligent Scheduling',
    description: 'Dynamic task scheduling based on priority and availability',
    color: 'from-indigo-500 to-blue-500'
  },
  {
    icon: Settings,
    title: 'Easy Integration',
    description: 'Connect with existing systems and tools effortlessly',
    color: 'from-gray-500 to-slate-500'
  }
]

export function BentoSection() {
  return (
    <section className="py-20 bg-gradient-to-b from-gray-100 to-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Everything you need for modern maintenance
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Comprehensive tools designed to streamline your maintenance operations
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5, scale: 1.02 }}
                className={`
                  relative bg-white rounded-2xl p-8 border border-gray-200 shadow-lg
                  hover:shadow-2xl transition-all duration-300 group cursor-pointer
                  ${index === 0 ? 'md:col-span-2 lg:col-span-1' : ''}
                  ${index === 2 ? 'lg:col-span-2' : ''}
                `}
              >
                <div className="relative z-10">
                  <div className={`
                    w-16 h-16 rounded-xl bg-gradient-to-br ${feature.color} 
                    flex items-center justify-center mb-6 shadow-lg
                    group-hover:scale-110 transition-transform duration-300
                  `}>
                    <Icon className="h-8 w-8 text-white" />
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                    {feature.title}
                  </h3>
                  
                  <p className="text-gray-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                <div className={`
                  absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 
                  group-hover:opacity-5 rounded-2xl transition-opacity duration-300
                `} />
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}