import { useState } from 'react';
import api from '../services/api';
import { useStore } from '../context/Store';
import { useFetch, Wait, money } from '../components/ui';
import { values } from './Account';
export default function Admin() {
  const { run } = useStore();
  const [tab, setTab] = useState('products');
  const [edit, setEdit] = useState(null);
  const stats = useFetch('/admin/stats'), cats = useFetch('/categories'), products = useFetch('/products'), orders = useFetch('/admin/orders');
  const act = (fn) => run(async () => { await fn(); [stats, cats, products, orders].forEach((q) => q.reload()); }, 'Done');
  const save = async (e) => {
    const body = values(e), form = e.target, path = tab === 'products' ? '/products' : '/categories';
    if (await act(() => edit ? api.put(`${path}/${edit._id}`, body) : api.post(path, body))) { setEdit(null); form.reset(); }
  };
  const actions = (path, x) => <div className="row"><button onClick={() => setEdit(x)}>Edit</button>
    <button className="alt" onClick={() => window.confirm(`Delete ${x.name}?`) && act(() => api.delete(`${path}/${x._id}`))}>Delete</button></div>;
  const input = (name, extra) => <input name={name} placeholder={name} defaultValue={edit?.[name]} {...extra} />;
  return <><h1>Admin dashboard</h1>
    <Wait q={stats}>{(s) => <div className="row">{Object.entries(s).map(([k, v]) => <div className="chip" key={k}>Total {k}: <b>{v}</b></div>)}</div>}</Wait>
    <div className="row">{['products', 'categories', 'orders'].map((t) => <button key={t} className={t === tab ? '' : 'alt'} onClick={() => { setTab(t); setEdit(null); }}>{t}</button>)}</div>
    {tab !== 'orders' && <form className="panel" key={tab + edit?._id + cats.data?.length} onSubmit={save}>
      <h2>{edit ? 'Edit' : 'Add'} {tab === 'products' ? 'product' : 'category'}</h2>
      {input('name', { required: true })}{input('image', { placeholder: 'image URL', required: tab === 'products' })}
      {tab === 'products' && <>{input('description', { required: true })}{input('price', { type: 'number', min: 0, required: true })}
        {input('discountPrice', { type: 'number', min: 0 })}{input('stock', { type: 'number', min: 0, required: true })}
        <select name="category" defaultValue={edit?.category?._id} required>{cats.data?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></>}
      <button>Save</button>{edit && <button type="button" className="alt" onClick={() => setEdit(null)}>Cancel</button>}</form>}
    {tab === 'products' && <Wait q={products}>{(l) => l.map((p) => <div className="line" key={p._id}><span>{p.name}</span><span>Stock {p.stock}</span>{actions('/products', p)}</div>)}</Wait>}
    {tab === 'categories' && <Wait q={cats}>{(l) => l.map((c) => <div className="line" key={c._id}><span>{c.name}</span>{actions('/categories', c)}</div>)}</Wait>}
    {tab === 'orders' && <Wait q={orders}>{(l) => l.map((o) => <div className="line" key={o._id}><span>{o.user?.name} · {o.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}<br />{Object.values(o.shipping).join(', ')}</span><b>{money(o.total)}</b>
      <select aria-label="Status" value={o.status} disabled={o.status === 'Cancelled'} onChange={(e) => act(() => api.put(`/admin/orders/${o._id}`, { status: e.target.value }))}>
        {['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map((s) => <option key={s}>{s}</option>)}</select></div>)}</Wait>}
  </>;
}
