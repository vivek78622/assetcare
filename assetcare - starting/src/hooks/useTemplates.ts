import { useState, useEffect } from 'react'
import { templateAPI } from '@/lib/api'
import { useAuth } from '@/context/FirebaseAuthContext'

export const useTemplates = () => {
  const [templates, setTemplates] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { userProfile } = useAuth()

  useEffect(() => {
    if (userProfile?.companyId && userProfile.companyId !== 'undefined') {
      loadTemplates()
    } else {
      setLoading(false)
    }
  }, [userProfile?.companyId])

  const loadTemplates = async () => {
    if (!userProfile?.companyId || userProfile.companyId === 'undefined') {
      setLoading(false)
      return
    }
    
    try {
      setLoading(true)
      const data = await templateAPI.getTemplates(userProfile.companyId)
      setTemplates(data)
    } catch (error) {
      console.error('Failed to load templates:', error)
    } finally {
      setLoading(false)
    }
  }

  const createTemplate = async (templateData: any) => {
    try {
      if (!userProfile?.companyId) {
        return { success: false, error: 'Company ID not found' }
      }
      
      const result = await templateAPI.createTemplate(userProfile.companyId, templateData)
      if (result.success) {
        await loadTemplates()
      }
      return result
    } catch (error) {
      return { success: false, error: 'Failed to create template' }
    }
  }

  const updateTemplate = async (templateId: string, data: any) => {
    try {
      const result = await templateAPI.updateTemplate(templateId, data)
      if (result.success) {
        await loadTemplates()
      }
      return result
    } catch (error) {
      return { success: false, error: 'Failed to update template' }
    }
  }

  const deleteTemplate = async (templateId: string) => {
    try {
      const result = await templateAPI.deleteTemplate(templateId)
      if (result.success) {
        await loadTemplates()
      }
      return result
    } catch (error) {
      return { success: false, error: 'Failed to delete template' }
    }
  }

  return {
    templates,
    loading,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    refresh: loadTemplates
  }
}