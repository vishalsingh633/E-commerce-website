import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { useStore } from '../context/Store';
import { useFetch, Wait, Grid, money } from '../components/ui';
export const values = (e) => { e.preventDefault(); return Object.fromEntries(new FormData(e.target)); };
const total = (cart) => cart.reduce((s, i) => s + (i.product.discountPrice ?? i.product.price) * i.quantity, 0);
export function Auth({ register }) {
  const { setUser, run } = useStore();
  const go = useNavigate();
  const submit = (e) => { const body = values(e); run(async () => { setUser((await api.post(`/auth/${register ? 'register' : 'login'}`, body)).data); go('/'); }); };
  return <form className="panel" key={String(register)} onSubmit={submit}><h1>{register ? 'Register' : 'Login'}</h1>
    {register && <input name="name" placeholder="Name" required />}
    <input name="email" type="email" placeholder="Email" required /><input name="password" type="password" placeholder="Password" minLength="8" required />
    <button>{register ? 'Create account' : 'Log in'}</button>
    <Link to={register ? '/login' : '/register'}>{register ? 'I have an account' : 'Create an account'}</Link></form>;
}
export function Profile() {
  const { user, setUser, run } = useStore();
  const submit = (e) => { const body = values(e); run(async () => setUser((await api.put('/auth/me', body)).data), 'Saved'); };
  return <form className="panel" onSubmit={submit}><h1>Profile</h1><p>{user.email}</p>
    {['name', 'phone', 'address'].map((k) => <input key={k} name={k} placeholder={k} defaultValue={user[k]} required={k === 'name'} />)}<button>Save</button></form>;
}
export function Cart() {
  const { cart, setQty } = useStore();
  if (!cart.length) return <p className="empty">Your cart is empty. <Link to="/shop">Browse products</Link></p>;
  return <><h1>Cart</h1>{cart.map(({ product: p, quantity: n }) => <div className="line" key={p._id}>
    <img src={p.image} alt="" /><span>{p.name}</span>
    <div className="row"><button disabled={n < 2} onClick={() => setQty(p._id, n - 1)}>−</button>{n}<button onClick={() => setQty(p._id, n + 1)}>+</button></div>
    <b>{money((p.discountPrice ?? p.price) * n)}</b><button className="alt" onClick={() => setQty(p._id, 0)}>Remove</button></div>)}
    <h2>Total: {money(total(cart))}</h2><Link className="btn" to="/checkout">Checkout</Link></>;
}
export const Wishlist = () => { const { wish } = useStore(); return <><h1>Wishlist</h1><Grid items={wish} /></>; };
export function Checkout() {
  const { user, cart, setCart, run } = useStore();
  const go = useNavigate();
  const submit = (e) => { const shipping = values(e); run(async () => { const { data } = await api.post('/orders', { shipping }); setCart([]); go(`/orders/${data._id}`); }, 'Order placed'); };
  if (!cart.length) return <p className="empty">Your cart is empty.</p>;
  return <form className="panel" onSubmit={submit}><h1>Checkout</h1>
    {['name', 'phone', 'address', 'city', 'pincode'].map((k) => <input key={k} name={k} placeholder={k} defaultValue={user[k]} required />)}
    <p>Cash on Delivery · <b>{money(total(cart))}</b></p><button>Place order</button></form>;
}
export function Orders() {
  return <><h1>My orders</h1><Wait q={useFetch('/orders')}>{(list) => list.length ? list.map((o) => <Link className="line" key={o._id} to={`/orders/${o._id}`}>
    <span>{new Date(o.createdAt).toLocaleDateString()}</span><span>{o.status}</span><b>{money(o.total)}</b></Link>) : <p className="empty">No orders yet.</p>}</Wait></>;
}
export function OrderDetail() {
  const { id } = useParams();
  return <Wait q={useFetch(`/orders/${id}`)}>{(o) => <><h1>Order {o._id.slice(-6)}</h1><p>Status: <b>{o.status}</b> · Cash on Delivery</p>
    {o.items.map((i) => <div className="line" key={i.product}><span>{i.name} × {i.quantity}</span><b>{money(i.price * i.quantity)}</b></div>)}
    <h2>Total: {money(o.total)}</h2><p>{Object.values(o.shipping).join(', ')}</p></>}</Wait>;
}
