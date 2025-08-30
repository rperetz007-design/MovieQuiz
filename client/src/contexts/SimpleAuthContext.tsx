import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface SimpleAuthContextType {
  user: { name: string } | null
  loading: boolean
  login: (username: string) => void
  logout: () => void
}

const SimpleAuthContext = createContext<SimpleAuthContextType | undefined>(undefined)

export function useSimpleAuth() {
  const context = useContext(SimpleAuthContext)
  if (context === undefined) {
    throw new Error('useSimpleAuth must be used within a SimpleAuthProvider')
  }
  return context
}

interface SimpleAuthProviderProps {
  children: ReactNode
}

export function SimpleAuthProvider({ children }: SimpleAuthProviderProps) {
  const [user, setUser] = useState<{ name: string } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for saved user in localStorage
    const savedUser = localStorage.getItem('quiz-user')
    if (savedUser) {
      setUser({ name: savedUser })
    }
    setLoading(false)
  }, [])

  const login = (username: string) => {
    const userData = { name: username }
    setUser(userData)
    localStorage.setItem('quiz-user', username)
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('quiz-user')
  }

  return (
    <SimpleAuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </SimpleAuthContext.Provider>
  )
}