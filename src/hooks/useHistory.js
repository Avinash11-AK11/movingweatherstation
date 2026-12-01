import { useEffect, useState } from 'react'
import { subscribeHistory } from '../services/dataSource'

export function useHistory(limit = null) {
  const [state, setState] = useState({ data: [], loading: true, error: null })

  useEffect(() => {
    const unsubscribe = subscribeHistory((data) => {
      setState({ data, loading: false, error: null })
    }, limit)
    return unsubscribe
  }, [limit])

  return state
}
