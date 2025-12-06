import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';
import { ReservationData, PageType } from './types';
import { preloadLocations } from './config/locations';

function App() {
  const [currentPage, setCurrentPage] = useState<PageType>('home');
  const [reservation, setReservation] = useState<Partial<ReservationData>>({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Check for admin route in URL
  useEffect(() => {
    const path = window.location.pathname;
    if (path === '/admin') {
      setCurrentPage('admin');
    }
  }, []);

  // Update URL when page changes
  useEffect(() => {
    if (currentPage === 'admin') {
      window.history.pushState({}, '', '/admin');
    } else {
      window.history.pushState({}, '', '/');
    }
  }, [currentPage]);

  // Preload locations cache
  useEffect(() => {
    preloadLocations();
  }, []);

  return (
    <div className="min-h-screen">
      {/* Only show header for non-admin pages */}
      {currentPage !== 'admin' && (
        <Header
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
        />
      )}

      {currentPage === 'home' && (
        <HomePage
          reservation={reservation}
          setReservation={setReservation}
        />
      )}

      {currentPage === 'about' && <AboutPage />}
      {currentPage === 'contact' && <ContactPage />}
      {currentPage === 'admin' && <AdminPage />}

      {currentPage !== 'admin' && <Footer setCurrentPage={setCurrentPage} />}
    </div>
  );
}

export default App;