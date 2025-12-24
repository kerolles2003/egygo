import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { AIChatWidget } from './components/chat/AIChatWidget';
import Home from './pages/Home';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';
import { AttractionListPage } from './pages/AttractionListPage';
import { TripListPage } from './pages/trips/TripListPage';
import { TripDetailPage } from './pages/trips/TripDetailPage';
import { CreateTripPage } from './pages/trips/CreateTripPage';
import { TripGuidesPage } from './pages/trips/TripGuidesPage';
import { PaymentSuccessPage } from './pages/trips/PaymentSuccessPage';
import { ProfilePage } from './pages/profile/ProfilePage';
import { GuideDashboard } from './pages/guide/GuideDashboard';
import { GuideApplyPage } from './pages/guide/GuideApplyPage';
import { GuideDocumentsPage } from './pages/guide/GuideDocumentsPage';
import { GuideGalleryPage } from './pages/guide/GuideGalleryPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminGuideDetailPage } from './pages/admin/AdminGuideDetailPage';
import { AdminAttractionPage } from './pages/admin/AdminAttractionPage';
import { CallPage } from './pages/CallPage';
import ProvinceListPage from './pages/ProvinceListPage';
import PlaceListPage from './pages/PlaceListPage';
import { PlaceDetailPage } from './pages/PlaceDetailPage';
import { ProvinceDetailPage } from './pages/ProvinceDetailPage';
import { ProvinceCategoryPage } from './pages/ProvinceCategoryPage';
import GuideListPage from './pages/GuideListPage';
import GuideDetailPage from './pages/GuideDetailPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="verify-email" element={<VerifyEmailPage />} />
          <Route path="attractions" element={<AttractionListPage />} />
          <Route path="provinces" element={<ProvinceListPage />} />
          <Route path="provinces/:slug" element={<ProvinceDetailPage />} />
          <Route path="provinces/:slug/:category" element={<ProvinceCategoryPage />} />
          <Route path="places" element={<PlaceListPage />} />
          <Route path="places/:id" element={<PlaceDetailPage />} />
          <Route path="guides" element={<GuideListPage />} />
          <Route path="guides/:id" element={<GuideDetailPage />} />

          {/* Protected Routes - Ideally wrapped in a RequireAuth component */}
          <Route path="trips" element={<TripListPage />} />
          <Route path="trips/create" element={<CreateTripPage />} />
          <Route path="trips/:tripId/guides" element={<TripGuidesPage />} />
          <Route path="trips/:tripId/payment/success" element={<PaymentSuccessPage />} />
          <Route path="trips/:id" element={<TripDetailPage />} />
          <Route path="profile" element={<ProfilePage />} />

          {/* Guide Routes */}
          <Route path="guide/dashboard" element={<GuideDashboard />} />
          <Route path="guide/apply" element={<GuideApplyPage />} />
          <Route path="guide/documents" element={<GuideDocumentsPage />} />
          <Route path="guide/gallery" element={<GuideGalleryPage />} />

          {/* Admin Routes */}
          <Route path="admin/dashboard" element={<AdminDashboard />} />
          <Route path="admin/guides/:id" element={<AdminGuideDetailPage />} />
          <Route path="admin/attractions" element={<AdminAttractionPage />} />

          {/* Call Routes */}
          <Route path="calls/:callId" element={<CallPage />} />
          {/* New route for initiating call from trip */}
          <Route path="trips/:tripId/call" element={<CallPage />} />
        </Route>
      </Routes>
      <AIChatWidget />
    </BrowserRouter>
  );
}

export default App;
