import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router'

import { CompareTray } from './components/CompareTray'
import { Footer } from './components/Footer'
import { Nav } from './components/Nav'
import { ToastProvider } from './components/Toast'
import { ShortlistProvider } from './lib/shortlist'
import { About } from './pages/About'
import { Article } from './pages/Article'
import { Blog } from './pages/Blog'
import { Compare } from './pages/Compare'
import { Contact } from './pages/Contact'
import { Home } from './pages/Home'
import { Homes } from './pages/Homes'
import { ListingPage } from './pages/Listing'
import { NotFound } from './pages/NotFound'
import { Saved } from './pages/Saved'
import { Sold } from './pages/Sold'
import { Styleguide } from './pages/Styleguide'
import { Valuation } from './pages/Valuation'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  return null
}

function Pages() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.main
        id="main"
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="flex-1"
      >
        <Routes location={location}>
          <Route index element={<Home />} />
          <Route path="homes" element={<Homes />} />
          <Route path="homes/:slug" element={<ListingPage />} />
          <Route path="sold" element={<Sold />} />
          <Route path="about" element={<About />} />
          <Route path="blog" element={<Blog />} />
          <Route path="blog/:slug" element={<Article />} />
          <Route path="contact" element={<Contact />} />
          <Route path="valuation" element={<Valuation />} />
          <Route path="saved" element={<Saved />} />
          <Route path="compare" element={<Compare />} />
          <Route path="styleguide" element={<Styleguide />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </motion.main>
    </AnimatePresence>
  )
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ShortlistProvider>
          <ToastProvider>
            <ScrollToTop />
            <a href="#main" className="sr-only z-[100] rounded bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
              Skip to content
            </a>
            <div className="flex min-h-svh flex-col">
              <Nav />
              <Pages />
              <Footer />
            </div>
            <CompareTray />
          </ToastProvider>
        </ShortlistProvider>
      </BrowserRouter>
    </MotionConfig>
  )
}
