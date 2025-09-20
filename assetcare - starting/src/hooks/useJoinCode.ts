import { useState } from 'react'
import { generateJoinCode } from '../../firebase/companies/generateJoinCode'

export const useJoinCode = () => {
  const [joinCode, setJoinCode] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const generateCode = async (companyId: string) => {
    setLoading(true)
    try {
      const result = await generateJoinCode(companyId)
      if (result.success) {
        setJoinCode(result.joinCode)
      } else {
        // Fallback to demo code
        setJoinCode(`${companyId}-WRK-${Math.random().toString(36).substr(2, 4).toUpperCase()}`)
      }
    } catch (error) {
      // Fallback to demo code
      setJoinCode(`${companyId}-WRK-${Math.random().toString(36).substr(2, 4).toUpperCase()}`)
    } finally {
      setLoading(false)
    }
  }

  return { joinCode, loading, generateCode }
}