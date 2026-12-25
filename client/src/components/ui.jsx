import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import api, { message } from '../services/api';
import { useStore } from '../context/Store';
export const money = (n) => '₹' + Number(n).toLocaleString('en-IN');
export function useFetch(url) {
  const [s, set] = useState({});
  const [n, setN] = useState(0);
  useEffect(() => {
    let live = true;
    api.get(url).then((r) => live && set({ url, data: r.data })).catch((e) => live && set({ url, error: message(e) }));
    return () => { live = false; };
  }, [url, n]);
  return { ...(s.url === url ? s : {}), reload: () => setN((x) => x + 1) };
}
export const Wait = ({ q, children }) => q.error ? <p className="empty">{q.error}</p> : q.data ? children(q.data) : <p className="empty">Loading…</p>;
export const Price = ({ p }) => <p><b>{money(p.discountPrice ?? p.price)}</b> {p.discountPrice != null && <s>{money(p.price)}</s>}</p>;
export function Card({ p }) {
  const { add, toggleWish, wish } = useStore();
  return <article className="card">
    {p.discountPrice != null && <span className="badge">{Math.round((1 - p.discountPrice / p.price) * 100)}% off</span>}
    <Link to={`/product/${p._id}`}><img src={p.image} alt={p.name} /><h3>{p.name}</h3></Link><Price p={p} />
    <div className="row"><button disabled={!p.stock} onClick={() => add(p)}>{p.stock ? 'Add to cart' : 'Sold out'}</button>
      <button className="alt" aria-label="Toggle wishlist" onClick={() => toggleWish(p)}>{wish.some((w) => w._id === p._id) ? '♥' : '♡'}</button></div>
  </article>;
}
export const Grid = ({ items }) => items.length ? <div className="grid">{items.map((p) => <Card key={p._id} p={p} />)}</div> : <p className="empty">No products found.</p>;
export function Protected({ admin, children }) {
  const { user } = useStore();
  if (user === undefined) return <p className="empty">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  return admin && user.role !== 'admin' ? <Navigate to="/" replace /> : children;
}
export function Navbar() {
  const { user, setUser, cart, wish, run } = useStore();
  const go = useNavigate();
  const search = (e) => { e.preventDefault(); go(`/shop?search=${encodeURIComponent(e.target.q.value)}`); };
  const logout = () => run(async () => { await api.post('/auth/logout'); setUser(null); go('/'); });
  return <header><Link to="/" className="logo">ShopNest</Link>
    <form onSubmit={search}><input name="q" placeholder="Search products" aria-label="Search" /></form>
    <nav><Link to="/shop">Shop</Link><Link to="/wishlist">Wishlist ({wish.length})</Link><Link to="/cart">Cart ({cart.length})</Link>
      {user ? <><Link to="/orders">Orders</Link><Link to="/profile">Profile</Link>{user.role === 'admin' && <Link to="/admin">Admin</Link>}<button onClick={logout}>Logout</button></> : <Link to="/login">Login</Link>}
    </nav></header>;
}
