import { useEffect, useState } from 'react'
import { loadAdminCustomOrders } from '../lib/adminCustomOrders'

export function useCustomOrders() {
  const [customOrders, setCustomOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let isMounted = true

    loadAdminCustomOrders().then(({ data, error: loadError }) => {
      if (!isMounted) return

      if (loadError) {
        setError(loadError.message)
        setCustomOrders([])
      } else {
        setError(null)
        setCustomOrders(data ?? [])
      }

      setLoading(false)
    })

    return () => {
      isMounted = false
    }
  }, [])

  return { customOrders, loading, error }
}
