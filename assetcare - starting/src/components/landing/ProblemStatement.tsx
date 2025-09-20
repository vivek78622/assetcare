'use client'

import { motion } from 'framer-motion'
import { AlertTriangle, Clock, Eye, TrendingUp } from 'lucide-react'

export function ProblemStatement() {
  const problems = [
    {
      icon: Clock,
      title: 'Operational Delays',
      description: 'Rigid calendar-based scheduling misses critical warning signs.',
      color: 'yellow',
      image: '/images/problem-delays.png'
    },
    {
      icon: Eye,
      title: 'Lack of Real-Time Visibility',
      description: 'Without real data, you\'re blind to the health of your assets, making decisions impossible.',
      color: 'blue',
      image: '/images/problem-visibility.png'
    }
  ]

  const getColorClasses = (color: string) => {
    const colors = {
      red: 'border-red-200 hover:border-red-400 hover:shadow-red-100',
      yellow: 'border-yellow-200 hover:border-yellow-400 hover:shadow-yellow-100',
      blue: 'border-blue-200 hover:border-blue-400 hover:shadow-blue-100',
      orange: 'border-orange-200 hover:border-orange-400 hover:shadow-orange-100'
    }
    return colors[color as keyof typeof colors] || colors.blue
  }

  return (
    <section className="py-20 bg-gradient-to-br from-gray-50 to-white relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, #1A73E8 1px, transparent 0)`,
          backgroundSize: '40px 40px'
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
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Manual maintenance leads to breakdowns, delays, and high costs
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Traditional maintenance workflows create bottlenecks, waste resources, and increase risk.
          </p>
        </motion.div>

        {/* Problem Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {problems.map((problem, index) => {
            const Icon = problem.icon
            return (
              <motion.div
                key={problem.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5, scale: 1.02 }}
                className={`
                  bg-white rounded-2xl p-8 border-2 transition-all duration-300
                  ${getColorClasses(problem.color)}
                  hover:shadow-2xl group cursor-pointer
                `}
              >
                <div className="flex items-start gap-6">
                  {/* Icon */}
                  <div className={`
                    w-16 h-16 rounded-xl flex items-center justify-center flex-shrink-0
                    ${problem.color === 'red' ? 'bg-red-100 text-red-600' : ''}
                    ${problem.color === 'yellow' ? 'bg-yellow-100 text-yellow-600' : ''}
                    ${problem.color === 'blue' ? 'bg-blue-100 text-blue-600' : ''}
                    ${problem.color === 'orange' ? 'bg-orange-100 text-orange-600' : ''}
                    group-hover:scale-110 transition-transform duration-300
                  `}>
                    <Icon className="h-8 w-8" />
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                      {problem.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {problem.description}
                    </p>
                  </div>
                </div>

                {/* Isometric Illustration Placeholder */}
                <div className="mt-6 h-48 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-cyan-50/50" />
                  <div className="text-6xl opacity-20">
                    <Icon />
                  </div>
                  <div className="absolute bottom-4 right-4 text-xs text-gray-400 font-mono">
                    3D Illustration
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}