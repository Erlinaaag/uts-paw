import { Outlet } from 'react-router-dom'
import Navigasi from "./Navigasi";
import './Layout.css'

export default function Layout() {
  return (
    <div className="kerangka">
      <header className="kepala">
        <strong>AnakPruyek</strong>
        <Navigasi />
      </header>
      <main className="isi">
        <Outlet />
      </main>
      <footer className="kaki">
        <span>Ujian Tengah Semester Pengembangan Aplikasi Web</span>
      </footer>
    </div>
  )
}