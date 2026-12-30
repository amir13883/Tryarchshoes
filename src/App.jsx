import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import StoreLayout, { ScrollManager } from './components/layout/StoreLayout'
import Home from './pages/Home'
import Collection from './pages/Collection'
import Shop from './pages/Shop'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderConfirmation from './pages/OrderConfirmation'
import Wishlist from './pages/Wishlist'
import { Login, Register } from './pages/Auth'
import Account from './pages/Account'
import About from './pages/About'
import Contact from './pages/Contact'
import TrackOrder from './pages/TrackOrder'
import NotFound from './pages/NotFound'

// The admin dashboard is code-split so shoppers never download it.
const AdminLayout = lazy(() => import('./admin/AdminLayout'))
const Dashboard = lazy(() => import('./admin/Dashboard'))
const AdminProducts = lazy(() => import('./admin/Products'))
const ProductForm = lazy(() => import('./admin/ProductForm'))
const AdminCategories = lazy(() => import('./admin/Categories'))
const AdminInventory = lazy(() => import('./admin/Inventory'))
const AdminOrders = lazy(() => import('./admin/Orders'))
const AdminCustomers = lazy(() => import('./admin/Customers'))

function AdminFallback() {
  return (
    <div className="grid min-h-screen place-items-center bg-ivory">
      <span className="eyebrow animate-pulse">Loading atelier…</span>
    </div>
  )
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route element={<StoreLayout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="collections/:slug" element={<Collection />} />
          <Route path="men" element={<Navigate to="/collections/men" replace />} />
          <Route path="women" element={<Navigate to="/collections/women" replace />} />
          <Route path="kids" element={<Navigate to="/collections/kids" replace />} />
          <Route path="summer" element={<Navigate to="/collections/summer" replace />} />
          <Route path="winter" element={<Navigate to="/collections/winter" replace />} />
          <Route path="product/:slug" element={<ProductDetail />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="order-confirmation/:orderId" element={<OrderConfirmation />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="account" element={<Account />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="track-order" element={<TrackOrder />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route
          path="admin"
          element={
            <Suspense fallback={<AdminFallback />}>
              <AdminLayout />
            </Suspense>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/new" element={<ProductForm />} />
          <Route path="products/:id" element={<ProductForm />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="inventory" element={<AdminInventory />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </>
  )
}
