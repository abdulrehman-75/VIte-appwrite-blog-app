import React from "react"
import ReactDOM from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import App from "./App.jsx"
import { AttendanceProvider } from "./attendance/AttendanceContext.jsx"
import { ToastProvider } from "./components/ToastProvider.jsx"
import "./index.css"

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ToastProvider>
      <AttendanceProvider>
        <BrowserRouter><App /></BrowserRouter>
      </AttendanceProvider>
    </ToastProvider>
  </React.StrictMode>,
)
