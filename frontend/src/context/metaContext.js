import { createContext, useContext } from 'react'
export const MetaContext = createContext(null)
export const useMeta = () => useContext(MetaContext)
