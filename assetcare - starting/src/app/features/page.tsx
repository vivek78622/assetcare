'use client'

import { motion } from 'framer-motion'
import { 
  Wrench, Calendar, FileText, BarChart3, RotateCcw, Building2,
  ArrowRight, Zap, Brain, Play, ChevronRight
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import Link from 'next/link'
import { Navigation } from '@/components/landing/Navigation'
import { Footer } from '@/components/landing/Footer'

const coreFeatures = [
  {
    title: "Asset Management",
    description: "Register, track, and maintain complete audit logs for all your equipment and assets.",
    icon: Wrench,
    gradient: "from-blue-500 to-cyan-400"
  },
  {
    title: "PM Scheduling",
    description: "Custom frequency scheduling with automated reminders and intelligent optimization.",
    icon: Calendar,
    gradient: "from-emerald-500 to-teal-400"
  },
  {
    title: "Work Orders",
    description: "Corrective maintenance seamlessly linked to preventive maintenance workflows.",
    icon: FileText,
    gradient: "from-purple-500 to-indigo-400"
  },
  {
    title: "Reports & Analytics",
    description: "Real-time dashboards with exportable insights and performance metrics.",
    icon: BarChart3,
    gradient: "from-orange-500 to-red-400"
  },
  {
    title: "Reschedule Workflow",
    description: "Approval-based rescheduling with complete audit trail and notifications.",
    icon: RotateCcw,
    gradient: "from-pink-500 to-rose-400"
  },
  {
    title: "Multi-Site Support",
    description: "Manage multiple plants, warehouses, and facilities from a single platform.",
    icon: Building2,
    gradient: "from-violet-500 to-purple-400"
  }
]

const workflowSteps = [
  { title: "Register Assets", icon: "📋", description: "Add equipment" },
  { title: "Schedule PM", icon: "📅", description: "Set maintenance" },
  { title: "Assign Teams", icon: "👥", description: "Allocate workers" },
  { title: "Complete Tasks", icon: "✅", description: "Execute work" },
  { title: "View Reports", icon: "📊", description: "Analyze data" }
]

const integrations = [
  { name: "Slack", logo: "💬" },
  { name: "Teams", logo: "🔗" },
  { name: "SAP", logo: "🏢" },
  { name: "Oracle", logo: "🔶" },
  { name: "IoT Sensors", logo: "📡" }
]

export default function FeaturesPage() {
  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gradient-to-br from-white via-blue-50/30 to-cyan-50/20 pt-16">
      {/* Hero Section */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-cyan-400/5" />
        <div className="max-w-6xl mx-auto px-6 text-center relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <h1 className="text-7xl font-bold text-gray-900 leading-tight">
              All-in-One Preventive
              <span className="block bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
                Maintenance Platform
              </span>
            </h1>
            <p className="text-2xl text-gray-600 max-w-4xl mx-auto leading-relaxed font-light">
              Everything you need to manage, schedule, and optimize your assets in one place.
            </p>
            <div className="pt-8">
              <div className="w-full max-w-4xl mx-auto h-96 rounded-3xl overflow-hidden shadow-2xl">
                <img 
                  src="/hero-image.png" 
                  alt="AssetCare Dashboard" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Core Features Grid */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-5xl font-bold text-gray-900 mb-6">
              Core Features
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Comprehensive tools designed for modern maintenance teams
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {coreFeatures.map((feature, index) => {
              const Icon = feature.icon
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className="group cursor-pointer"
                >
                  <Card className="p-8 h-full border-0 shadow-lg hover:shadow-2xl transition-all duration-500 bg-white hover:bg-gradient-to-br hover:from-white hover:to-blue-50/30 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{
                      background: `linear-gradient(135deg, ${feature.gradient.includes('blue') ? '#0066FF' : feature.gradient.includes('emerald') ? '#2ECC71' : feature.gradient.includes('purple') ? '#8B5CF6' : feature.gradient.includes('orange') ? '#F97316' : feature.gradient.includes('pink') ? '#EC4899' : '#7C3AED'}10, transparent)`
                    }} />
                    <div className="relative z-10">
                      <div className={`w-16 h-16 bg-gradient-to-br ${feature.gradient} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-blue-700 transition-colors">
                        {feature.title}
                      </h3>
                      <p className="text-gray-600 leading-relaxed group-hover:text-gray-700">
                        {feature.description}
                      </p>
                    </div>
                    <div className="absolute -bottom-2 -right-2 w-24 h-24 bg-gradient-to-br from-blue-400/10 to-cyan-400/10 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Highlighted Feature */}
      <section className="py-24 bg-gradient-to-br from-gray-900 via-blue-900 to-indigo-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,102,255,0.1),transparent_70%)]" />
        <div className="max-w-6xl mx-auto px-6 text-center relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <div className="w-20 h-20 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl">
              <Brain className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-6xl font-bold text-white leading-tight">
              Predict failures before
              <span className="block bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                they happen
              </span>
            </h2>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto leading-relaxed">
              AssetCare's AI engine predicts issues early, reducing downtime and costs through intelligent maintenance scheduling.
            </p>
            <div className="pt-8">
              <Button className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 px-8 py-4 text-lg font-semibold shadow-xl group">
                <Play className="mr-2 w-5 h-5 group-hover:scale-110 transition-transform" />
                See How It Works
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Feature Workflow */}
      <section className="py-24 bg-gradient-to-br from-blue-50/50 to-cyan-50/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-5xl font-bold text-gray-900 mb-6">
              How It All Fits Together
            </h2>
            <p className="text-xl text-gray-600">
              A seamless workflow from asset registration to insights
            </p>
          </div>

          <div className="relative">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
              {workflowSteps.map((step, index) => (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.2 }}
                  className="flex flex-col items-center text-center group relative"
                >
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-2xl flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <span className="text-3xl">{step.icon}</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-gray-600">{step.description}</p>
                  {index < workflowSteps.length - 1 && (
                    <ChevronRight className="hidden lg:block absolute -right-12 top-8 w-8 h-8 text-blue-400" />
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Integrations Strip */}
      <section className="py-16 bg-white border-y border-gray-100">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-lg text-gray-600 mb-8 font-medium">
            Seamlessly integrates with your existing tools
          </p>
          <div className="flex flex-wrap justify-center items-center gap-12">
            {integrations.map((integration, index) => (
              <motion.div
                key={integration.name}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center gap-3 px-6 py-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
              >
                <span className="text-2xl">{integration.logo}</span>
                <span className="font-semibold text-gray-700">{integration.name}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-24 bg-gradient-to-r from-blue-600 to-cyan-500 relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-6 text-center relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <h2 className="text-6xl font-bold text-white leading-tight">
              Start optimizing your
              <span className="block">assets today</span>
            </h2>
            <p className="text-xl text-blue-100 leading-relaxed max-w-2xl mx-auto">
              Join industry leaders who trust AssetCare to reduce downtime and maximize efficiency.
            </p>
            <div className="pt-4">
              <Button className="bg-white text-blue-600 hover:bg-blue-50 px-10 py-4 text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 group">
                Get Started
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
      </div>
      
      <Footer />
    </>
  )
}