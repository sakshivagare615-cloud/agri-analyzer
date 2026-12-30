import { useCallback, useEffect, useState } from 'react'
import { MetaContext } from './metaContext'
import { getMeta } from '../api'

export default function MetaProvider({ children }) {
  const [state, setState] = useState({ meta: null, error: false, loading: true })
  const load = useCallback(() => {
    setState({ meta: null, error: false, loading: true })
    getMeta()
      .then((meta) => setState({ meta, error: false, loading: false }))
      .catch(() => setState({ meta: null, error: true, loading: false }))
  }, [])
  useEffect(() => { load() }, [load])
  return <MetaContext.Provider value={{ ...state, reload: load }}>{children}</MetaContext.Provider>
}
