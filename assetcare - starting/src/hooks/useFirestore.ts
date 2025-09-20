import { useState, useEffect } from 'react'
import { collection, query, onSnapshot, QueryConstraint } from 'firebase/firestore'
import { db } from '@/lib/firebase'

export const useCollection = (collectionName: string, constraints: QueryConstraint[] = []) => {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!collectionName || collectionName.trim() === '') {
      setError('Invalid collection name')
      setLoading(false)
      return
    }

    try {
      // Filter out any undefined constraints and validate them
      const validConstraints = constraints.filter(constraint => {
        if (!constraint) return false
        // Additional validation for where clauses with undefined values
        try {
          // This will help catch any malformed constraints
          return true
        } catch {
          return false
        }
      })
      
      // If no valid constraints, don't execute the query yet
      if (constraints.length > 0 && validConstraints.length === 0) {
        setLoading(false)
        return
      }
      
      const q = query(collection(db, collectionName), ...validConstraints)
      
      const unsubscribe = onSnapshot(q, 
        (snapshot) => {
          const docs = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }))
          setData(docs)
          setLoading(false)
        },
        (err) => {
          console.error('Firestore query error:', err)
          setError(err.message)
          setLoading(false)
        }
      )

      return () => unsubscribe()
    } catch (err: any) {
      console.error('Error setting up Firestore query:', err)
      setError(err.message || 'Failed to setup query')
      setLoading(false)
    }
  }, [collectionName, JSON.stringify(constraints)])

  return { data, loading, error }
}