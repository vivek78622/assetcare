'use client'

import PillNav from './PillNav'

export function Navigation() {
  return (
    <PillNav
      items={[
        { label: 'Home', href: '/landing' },
        { label: 'Features', href: '/features' },
        { label: 'About', href: '#about' },
        { label: 'Contact', href: '#contact' }
      ]}
      activeHref="/landing"
      className="shadow-sm"
      ease="power2.easeOut"
      baseColor="#000000"
      pillColor="#ffffff"
      hoveredPillTextColor="#ffffff"
      pillTextColor="#000000"
    />
  )
}