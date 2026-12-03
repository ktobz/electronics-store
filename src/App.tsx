import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import FeaturedProducts from './components/FeaturedProducts';
import Categories from './components/Categories';
import Footer from './components/Footer';
import Recommendations from './components/Recommendations';
import BlogSection from './components/BlogSection';
import WhatsAppChatbot from './components/WhatsAppChatbot';
import { StoreProvider } from './context/StoreContext';
import Toast from './components/Toast';
import CartDrawer from './components/CartDrawer';
import './styles/main.scss';

const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const OrderTracking = lazy(() => import('./pages/OrderTracking'));
const ComparisonPage = lazy(() => import('./pages/ComparisonPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const SignupPage = lazy(() => import('./pages/SignupPage'));
const WishlistPage = lazy(() => import('./pages/WishlistPage'));
const BlogPage = lazy(() => import('./pages/BlogPage'));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage'));
const CustomersBoughtPage = lazy(() => import('./pages/CustomersBoughtPage'));
const ShopByCategoryPage = lazy(() => import('./pages/ShopByCategoryPage'));
const CategoryPage = lazy(() => import('./pages/CategoryPage'));
const FAQPage = lazy(() => import('./pages/FAQPage'));
const ShippingReturnsPage = lazy(() => import('./pages/ShippingReturnsPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const PromoDetailsPage = lazy(() => import('./pages/PromoDetailsPage'));
const TermsOfServicePage = lazy(() => import('./pages/TermsOfServicePage'));
const AboutUsPage = lazy(() => import('./pages/AboutUsPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const OrdersPage = lazy(() => import('./pages/OrdersPage'));
const AuthCallback = lazy(() => import('./pages/AuthCallback'));

const PageLoader = () => (
  <div className="page-loader" role="status" aria-label="Loading">
    <div className="page-loader__spinner" />
  </div>
);

function App() {
  return (
    <Router>
      <StoreProvider>
        <div className="app">
          <Toast />
          <CartDrawer />
          <Navbar />
          <main>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={
                  <>
                    <Hero />
                    <Categories />
                    <FeaturedProducts />
                    <Recommendations />
                  </>
                } />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/wishlist" element={<WishlistPage />} />
                <Route path="/tracking" element={<OrderTracking />} />
                <Route path="/compare" element={<ComparisonPage />} />
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/blog/:slug" element={<BlogPostPage />} />
                <Route path="/customers-bought" element={<CustomersBoughtPage />} />
                <Route path="/shop-by-category" element={<ShopByCategoryPage />} />
                <Route path="/category/:categoryId" element={<CategoryPage />} />
                <Route path="/faq" element={<FAQPage />} />
                <Route path="/shipping-returns" element={<ShippingReturnsPage />} />
                <Route path="/privacy" element={<PrivacyPolicyPage />} />
                <Route path="/promo-details" element={<PromoDetailsPage />} />
                <Route path="/terms" element={<TermsOfServicePage />} />
                <Route path="/about" element={<AboutUsPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/orders" element={<OrdersPage />} />
                <Route path="/auth/callback" element={<AuthCallback />} />
              </Routes>
            </Suspense>
          </main>
          <BlogSection />
          <Footer />
          <WhatsAppChatbot />
        </div>
      </StoreProvider>
    </Router>
  );
}

export default App;
