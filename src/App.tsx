/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { ErrorBoundary } from './components/shared/ErrorBoundary';
import { ToastProvider } from './utils/notifications';
import Home from './pages/Home';
import Marketplace from './pages/Marketplace';
import Services from './pages/Services';
import ProductDetail from './pages/ProductDetail';
import About from './pages/About';
import Contact from './pages/Contact';
import AdminPage from './pages/Admin';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ScrollToTop from './components/shared/ScrollToTop';
import { notifyError } from './utils/notifications';
import { refreshMarketplaceData } from './utils/marketplaceStore';

export default function App() {
  useEffect(() => {
    let active = true;
    refreshMarketplaceData().catch((error: unknown) => {
      console.error('Unable to refresh live marketplace data:', error);
      if (active) {
        notifyError('Unable to load the latest listings. Please refresh the page.');
      }
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <Router>
          <ToastProvider />
          <div className="min-h-screen bg-[#F9FAFB] dark:bg-[#0B0F19] text-[#111827] dark:text-white transition-colors duration-300">
            <ScrollToTop />
            <Navbar />
            <main>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/marketplace" element={<Marketplace />} />
                <Route path="/services" element={<Services />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/admin" element={<AdminPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
