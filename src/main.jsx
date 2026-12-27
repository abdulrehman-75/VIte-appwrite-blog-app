import React from "react"
import ReactDOM from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import App from "./App.jsx"
import { AttendanceProvider } from "./attendance/AttendanceContext.jsx"
import "./index.css"

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AttendanceProvider>
      <BrowserRouter><App /></BrowserRouter>
    </AttendanceProvider>
  </React.StrictMode>,
)
