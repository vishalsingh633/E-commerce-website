import { Routes, Route, Link } from 'react-router-dom';
import { Navbar, Protected } from './components/ui';
import { Home, Shop, Product } from './pages/Catalog';
import { Auth, Profile, Cart, Wishlist, Checkout, Orders, OrderDetail } from './pages/Account';
import Admin from './pages/Admin';
const guard = (page, admin) => <Protected admin={admin}>{page}</Protected>;
export default function App() {
  return <><div className="promo">Cash on Delivery available on every order</div><Navbar /><main><Routes>
    <Route path="/" element={<Home />} /><Route path="/shop" element={<Shop />} /><Route path="/product/:id" element={<Product />} />
    <Route path="/login" element={<Auth />} /><Route path="/register" element={<Auth register />} />
    <Route path="/cart" element={guard(<Cart />)} /><Route path="/wishlist" element={guard(<Wishlist />)} />
    <Route path="/checkout" element={guard(<Checkout />)} /><Route path="/orders" element={guard(<Orders />)} />
    <Route path="/orders/:id" element={guard(<OrderDetail />)} /><Route path="/profile" element={guard(<Profile />)} />
    <Route path="/admin" element={guard(<Admin />, true)} />
    <Route path="/about" element={<><h1>About us</h1><p>ShopNest is an online store for everyday essentials, with Cash on Delivery.</p></>} />
    <Route path="/contact" element={<><h1>Contact us</h1><p><a className="btn" href="mailto:support@example.com">Email support</a></p></>} />
    <Route path="*" element={<p className="empty">404 – Page not found. <Link to="/">Go home</Link></p>} />
  </Routes></main><footer>© ShopNest · <Link to="/about">About</Link> · <Link to="/contact">Contact</Link></footer></>;
}
