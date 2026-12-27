import { useEffect, useMemo, useState } from "react"
import { createSeedData } from "../data/seed"
import { AttendanceContext } from "./AttendanceStore"

const STORAGE_KEY = "northstar-attendance-demo-v1"

export function AttendanceProvider({ children }) {
  const [data, setData] = useState(null)
  const [currentUserId, setCurrentUserId] = useState(null)
  const [storageError, setStorageError] = useState("")

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      setData(saved ? JSON.parse(saved) : createSeedData())
      setCurrentUserId(localStorage.getItem(`${STORAGE_KEY}-user`) || null)
    } catch {
      setData(createSeedData())
      setStorageError("Saved demo data could not be read. Fresh sample data has been loaded.")
    }
  }, [])

  useEffect(() => {
    if (!data) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      setStorageError("Changes could not be saved in this browser. Check available storage and try again.")
    }
  }, [data])

  const currentUser = data?.users.find((user) => user.id === currentUserId) || null
  const signIn = (userId) => {
    setCurrentUserId(userId)
    localStorage.setItem(`${STORAGE_KEY}-user`, userId)
  }
  const signOut = () => {
    setCurrentUserId(null)
    localStorage.removeItem(`${STORAGE_KEY}-user`)
  }
  const resetDemo = () => {
    setData(createSeedData())
    setStorageError("")
  }
  const value = useMemo(() => ({ data, setData, currentUser, signIn, signOut, resetDemo, storageError, setStorageError }), [data, currentUser, storageError])

  if (!data) return <div className="loading-screen"><span className="spinner" />Loading demo data…</div>
  return <AttendanceContext.Provider value={value}>{children}</AttendanceContext.Provider>
}
