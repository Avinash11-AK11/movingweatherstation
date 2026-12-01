import { createContext, useContext } from 'react'
import { useStation } from './useStation'

const StationContext = createContext(null)

export function StationProvider({ children }) {
  const value = useStation()
  return <StationContext.Provider value={value}>{children}</StationContext.Provider>
}

export function useStationData() {
  return useContext(StationContext)
}