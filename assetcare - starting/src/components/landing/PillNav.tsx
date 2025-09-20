'use client'

import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface NavItem {
  label: string
  href: string
}

interface PillNavProps {
  logo?: string
  logoAlt?: string
  items: NavItem[]
  activeHref?: string
  className?: string
  ease?: string
  baseColor?: string
  pillColor?: string
  hoveredPillTextColor?: string
  pillTextColor?: string
}

export default function PillNav({
  logo,
  logoAlt = "Logo",
  items,
  activeHref,
  className = "",
  baseColor = "#000000",
  pillColor = "#ffffff",
  hoveredPillTextColor = "#ffffff",
  pillTextColor = "#000000"
}: PillNavProps) {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null)
  const [activeItem, setActiveItem] = useState<string | null>(activeHref || null)
  const pathname = usePathname()
  const navRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const currentItem = items.find(item => pathname === item.href)
    setActiveItem(currentItem?.href || activeHref || null)
  }, [pathname, items, activeHref])

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 ${className}`} style={{ position: 'fixed' }}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-sm">
              <span className="text-sm font-bold text-white">AC</span>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              AssetCare PM
            </span>
          </Link>

          {/* Navigation Pills */}
          <div 
            ref={navRef}
            className="relative flex items-center space-x-1 bg-gray-50/80 rounded-full p-1 backdrop-blur-sm"
          >
            {items.map((item) => {
              const isActive = activeItem === item.href
              const isHovered = hoveredItem === item.href
              
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="relative z-10"
                  onMouseEnter={() => setHoveredItem(item.href)}
                  onMouseLeave={() => setHoveredItem(null)}
                  onClick={() => setActiveItem(item.href)}
                >
                  <motion.div
                    className={`
                      relative px-4 py-2 text-sm font-medium rounded-full transition-colors duration-200
                      ${isActive 
                        ? 'text-white' 
                        : isHovered 
                          ? 'text-gray-900' 
                          : 'text-gray-600 hover:text-gray-900'
                      }
                    `}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {/* Active/Hover Background Pill */}
                    {(isActive || isHovered) && (
                      <motion.div
                        layoutId="pill"
                        className={`
                          absolute inset-0 rounded-full shadow-sm
                          ${isActive 
                            ? 'bg-gradient-to-r from-blue-600 to-indigo-600' 
                            : 'bg-white/80'
                          }
                        `}
                        initial={false}
                        transition={{
                          type: "spring",
                          stiffness: 500,
                          damping: 30
                        }}
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </motion.div>
                </Link>
              )
            })}
          </div>

          {/* CTA Button */}
          <Link href="/login">
            <motion.button
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-2.5 rounded-full font-medium shadow-sm transition-all duration-200"
              whileHover={{ scale: 1.05, y: -1 }}
              whileTap={{ scale: 0.95 }}
            >
              Get Started
            </motion.button>
          </Link>
        </div>
      </div>
    </nav>
  )
}