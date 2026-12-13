import { BrowserRouter } from 'react-router-dom';
import { BookingProvider } from './context/BookingContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Toast from './components/common/Toast';
import AuthModal from './features/auth/components/AuthModal';
import AmbientBackdrop from './components/layout/AmbientBackdrop';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  return (
    <BookingProvider>
      <BrowserRouter>
        <div className="app-shell">
          <AmbientBackdrop />
          <Navbar />
          <main className="main-content">
            <AppRoutes />
          </main>
          <Footer />
          <Toast />
          <AuthModal />
        </div>
      </BrowserRouter>
    </BookingProvider>
  );
}
