'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Quote, ChevronLeft, ChevronRight } from 'lucide-react'

// Testimonials will be loaded from API or CMS
const testimonials = []

export function TestimonialSection() {
  const [currentIndex, setCurrentIndex] = useState(0)

  const nextTestimonial = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length)
  }

  const prevTestimonial = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  if (testimonials.length === 0) {
    return (
      <section className="py-24 bg-white">
        <div className="mx-auto max-w-4xl px-6">
          <div className="text-center">
            <div className="mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-xl">
                <span className="text-xl font-bold text-gray-600">AC</span>
              </div>
            </div>
            <div className="bg-white rounded-3xl p-12 shadow-lg">
              <p className="text-gray-500">Testimonials will be loaded from API</p>
            </div>
          </div>
        </div>
      </section>
    )
  }

  const currentTestimonial = testimonials[currentIndex]

  return (
    <section className="py-24 bg-white">
      <div className="mx-auto max-w-4xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          {/* Company Logo */}
          <div className="mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-xl">
              <span className="text-xl font-bold text-gray-600">AC</span>
            </div>
          </div>

          {/* Testimonial Card */}
          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentTestimonial.id}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
                whileHover={{ y: -5 }}
                className="relative bg-white rounded-3xl p-12 shadow-lg hover:shadow-2xl transition-all duration-300"
              >
                {/* Quote Icon */}
                <div className="absolute top-8 left-8 opacity-10">
                  <Quote className="w-16 h-16 text-[#0066FF]" />
                </div>

                {/* Testimonial Text */}
                <blockquote className="relative z-10 text-2xl md:text-3xl font-bold text-gray-900 leading-relaxed mb-8">
                  "{currentTestimonial.quote}"
                </blockquote>

                {/* Client Info */}
                <div className="flex items-center justify-center gap-4">
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    className="w-16 h-16 rounded-full overflow-hidden shadow-lg"
                  >
                    <div className={`w-full h-full bg-gradient-to-br ${currentTestimonial.color} flex items-center justify-center`}>
                      <span className="text-white font-bold text-lg">{currentTestimonial.avatar}</span>
                    </div>
                  </motion.div>
                  <div className="text-left">
                    <div className="font-bold text-gray-900 text-lg">{currentTestimonial.name}</div>
                    <div className="text-gray-500 text-sm">{currentTestimonial.role}</div>
                    <div className="text-gray-500 text-sm">{currentTestimonial.company}</div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Navigation Buttons */}
            <button
              onClick={prevTestimonial}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center text-gray-600 hover:text-[#0066FF]"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={nextTestimonial}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center text-gray-600 hover:text-[#0066FF]"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Dots Indicator */}
          <div className="flex justify-center gap-2 mt-8">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-3 h-3 rounded-full transition-all duration-200 ${
                  index === currentIndex ? 'bg-[#0066FF]' : 'bg-gray-300 hover:bg-gray-400'
                }`}
              />
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}