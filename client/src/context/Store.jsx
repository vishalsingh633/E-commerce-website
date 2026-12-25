import { createContext, useContext, useEffect, useState } from 'react';
import api, { message } from '../services/api';
const Ctx = createContext();
export const useStore = () => useContext(Ctx);
export function Store({ children }) {
  const [user, setUser] = useState(undefined);
  const [cart, setCart] = useState([]);
  const [wish, setWish] = useState([]);
  const [note, setNote] = useState('');
  const run = async (fn, ok) => {
    try { await fn(); setNote(ok || ''); return true; } catch (e) { setNote(message(e)); return false; }
  };
  useEffect(() => { api.get('/auth/me').then((r) => setUser(r.data)).catch(() => setUser(null)); }, []);
  useEffect(() => {
    if (!user) { setCart([]); setWish([]); return; }
    run(async () => {
      setCart((await api.get('/cart')).data);
      setWish((await api.get('/wishlist')).data);
    });
  }, [user?._id]);
  useEffect(() => { const t = setTimeout(() => setNote(''), 3000); return () => clearTimeout(t); }, [note]);
  const needLogin = () => !user && (setNote('Please log in first'), true);
  const setQty = (productId, quantity, ok) => needLogin() || run(async () => setCart((await api.put('/cart', { productId, quantity })).data), ok);
  const add = (p) => setQty(p._id, (cart.find((i) => i.product._id === p._id)?.quantity || 0) + 1, 'Added to cart');
  const toggleWish = (p) => needLogin() || run(async () => {
    const method = wish.some((w) => w._id === p._id) ? 'delete' : 'post';
    setWish((await api[method](`/wishlist/${p._id}`)).data);
  }, 'Wishlist updated');
  return <Ctx.Provider value={{ user, setUser, cart, setCart, wish, run, setQty, add, toggleWish }}>
    {children}{note && <div className="toast" role="status">{note}</div>}
  </Ctx.Provider>;
}
