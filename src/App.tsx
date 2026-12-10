import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import Home from './pages/Home'
import { Preloader } from './components/Preloader'
import { TransitionOverlay } from './components/TransitionOverlay'

// the category pages are only needed after a door is opened
const CategoryPage = lazy(() => import('./pages/CategoryPage'))

export default function App() {
  return (
    // "user": framer-motion honours the OS prefers-reduced-motion setting everywhere
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/work/:doorId"
          element={
            <Suspense fallback={null}>
              <CategoryPage />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <TransitionOverlay />
      <Preloader />
    </MotionConfig>
  )
}
