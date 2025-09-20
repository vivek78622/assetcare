'use client'

import { motion } from 'framer-motion'
import { BarChart3, Shield, Users, Settings, Calendar } from 'lucide-react'

export function BentoFeatures() {
  return (
    <section className="relative bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h2 className="text-base font-semibold tracking-wide text-[#0066FF] uppercase">
            AssetCare at a Glance
          </h2>
          <p className="mt-2 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            Smart. Secure. Scalable.
          </p>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600">
            A unified platform designed to monitor, optimize, and protect your assets with next-gen technology.
          </p>
        </motion.div>

        <div className="mt-16 grid gap-6 sm:mt-20 lg:grid-cols-3 lg:grid-rows-2 h-[600px]">
          {/* Real-Time Monitoring - Large Card (Left) */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="relative lg:row-span-2 group"
          >
            <div className="absolute inset-0 rounded-3xl bg-gray-100 shadow-lg transition-all group-hover:shadow-2xl group-hover:scale-[1.02] group-hover:bg-[#0066FF]/5" />
            <div className="relative flex h-full flex-col rounded-3xl p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-semibold text-gray-900">Real-time Monitoring</h3>
              </div>
              <p className="mt-3 text-gray-600 text-lg">
                Track asset health and performance instantly with interactive dashboards and alerts.
              </p>
              <div className="mt-8 flex-1 flex items-center justify-center">
                <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 border">
                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <span className="text-[#0066FF] text-lg font-semibold">Equipment Status</span>
                      <span className="text-green-500 text-sm font-bold bg-green-50 px-3 py-1 rounded-full">99.9% Uptime</span>
                    </div>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700 font-medium">HVAC-001</span>
                        <div className="w-24 h-3 bg-gray-200 rounded-full overflow-hidden">
                          <div className="w-4/5 h-full bg-green-500 rounded-full"></div>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700 font-medium">PUMP-002</span>
                        <div className="w-24 h-3 bg-gray-200 rounded-full overflow-hidden">
                          <div className="w-3/5 h-full bg-yellow-500 rounded-full"></div>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700 font-medium">GEN-003</span>
                        <div className="w-24 h-3 bg-gray-200 rounded-full overflow-hidden">
                          <div className="w-full h-full bg-green-500 rounded-full"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Team Collaboration - Top Right */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="relative group"
          >
            <div className="absolute inset-0 rounded-3xl bg-gray-100 shadow-lg transition-all group-hover:shadow-2xl group-hover:scale-[1.02] group-hover:bg-[#8B5CF6]/5" />
            <div className="relative flex flex-col p-6 rounded-3xl h-full">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Team Collaboration</h3>
              </div>
              <p className="text-gray-600 text-sm flex-1">
                Seamless coordination between managers and workers with real-time updates.
              </p>
              <div className="mt-4 flex items-center justify-center">
                <div className="flex -space-x-2">
                  <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-medium border-2 border-white">J</div>
                  <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white text-xs font-medium border-2 border-white">S</div>
                  <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-white text-xs font-medium border-2 border-white">M</div>
                  <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-white text-xs border-2 border-white">+5</div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Enterprise Security - Bottom Right */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="relative group"
          >
            <div className="absolute inset-0 rounded-3xl bg-gray-100 shadow-lg transition-all group-hover:shadow-2xl group-hover:scale-[1.02] group-hover:bg-[#2ECC71]/5" />
            <div className="relative flex flex-col p-6 rounded-3xl h-full">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Enterprise Security</h3>
              </div>
              <p className="text-gray-600 text-sm flex-1">
                End-to-end encryption, compliance support, and 24/7 threat monitoring.
              </p>
              <div className="mt-4 flex items-center justify-center">
                <div className="flex items-center gap-2 bg-green-50 px-4 py-2 rounded-full">
                  <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-sm text-green-700 font-medium">Secure & Compliant</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Seamless Integrations - Large Card (Right) */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="relative lg:row-span-2 group"
          >
            <div className="absolute inset-0 rounded-3xl bg-gray-100 shadow-lg transition-all group-hover:shadow-2xl group-hover:scale-[1.02] group-hover:bg-[#0066FF]/5" />
            <div className="relative flex h-full flex-col p-8 rounded-3xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-500 flex items-center justify-center">
                  <Settings className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-semibold text-gray-900">Seamless Integrations</h3>
              </div>
              <p className="mt-3 text-gray-600 text-lg">
                Connect with existing ERP, IoT, and cloud platforms effortlessly with robust APIs.
              </p>
              <div className="mt-8 flex-1 flex flex-col justify-center">
                <div className="grid grid-cols-3 gap-4 mb-8">
                  <div className="bg-white rounded-2xl p-6 shadow-md border text-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                      <div className="w-6 h-6 bg-blue-500 rounded"></div>
                    </div>
                    <div className="text-sm font-semibold text-gray-700">ERP</div>
                  </div>
                  <div className="bg-white rounded-2xl p-6 shadow-md border text-center">
                    <div className="w-12 h-12 bg-green-100 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                      <div className="w-6 h-6 bg-green-500 rounded-full"></div>
                    </div>
                    <div className="text-sm font-semibold text-gray-700">IoT</div>
                  </div>
                  <div className="bg-white rounded-2xl p-6 shadow-md border text-center">
                    <div className="w-12 h-12 bg-purple-100 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                      <div className="w-6 h-6 bg-purple-500 rounded"></div>
                    </div>
                    <div className="text-sm font-semibold text-gray-700">Cloud</div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="flex justify-center items-center gap-3 mb-3">
                    <div className="flex -space-x-1">
                      <div className="w-4 h-4 bg-[#0066FF] rounded-full border-2 border-white"></div>
                      <div className="w-4 h-4 bg-[#1DB9C3] rounded-full border-2 border-white"></div>
                      <div className="w-4 h-4 bg-[#2ECC71] rounded-full border-2 border-white"></div>
                    </div>
                  </div>
                  <span className="text-lg font-semibold text-gray-700">All Systems Connected</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}