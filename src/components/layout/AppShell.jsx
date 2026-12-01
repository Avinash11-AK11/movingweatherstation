import { Outlet } from 'react-router-dom'
import AuroraBackground from './AuroraBackground'
import Navbar from './Navbar'
import Footer from './Footer'
import ScrollProgress from './ScrollProgress'

export default function AppShell() {
  return (
    <>
      <AuroraBackground />
      <ScrollProgress />
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 pb-16 pt-28">
        <Outlet />
      </main>
      <Footer />
    </>
  )
}