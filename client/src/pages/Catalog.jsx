import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useFetch, Wait, Grid, Price } from '../components/ui';
import { useStore } from '../context/Store';
export function Home() {
  const cats = useFetch('/categories'), products = useFetch('/products');
  return <>
    <section className="hero"><small>New season collection</small><h1>Everyday things,<br />well made</h1><p>Fresh picks across tech, fashion and home.</p><Link className="btn" to="/shop">Shop now →</Link></section>
    <div className="perks"><div>💵 <b>Cash on Delivery</b></div><div>📦 <b>Track order status</b></div><div>♡ <b>Save to wishlist</b></div></div>
    <h2>Shop by category</h2><Wait q={cats}>{(c) => <div className="grid tiles">{c.map((x) => <Link className="card" key={x._id} to={`/shop?category=${x._id}`}>{x.image && <img src={x.image} alt="" />}<h3>{x.name}</h3></Link>)}</div>}</Wait>
    <h2>New arrivals</h2><Wait q={products}>{(p) => <Grid items={p.slice(0, 8)} />}</Wait>
    <section className="hero offer"><h2>Deals on everyday favourites</h2><Link className="btn" to="/shop?sort=price_asc">Browse by lowest price</Link></section>
  </>;
}
export function Shop() {
  const [params, setParams] = useSearchParams();
  const cats = useFetch('/categories'), products = useFetch(`/products?${params}`);
  const set = (k, v) => { const n = new URLSearchParams(params); v ? n.set(k, v) : n.delete(k); setParams(n, { replace: true }); };
  const field = (k) => ({ value: params.get(k) || '', onChange: (e) => set(k, e.target.value), 'aria-label': k });
  return <><h1>Shop</h1><div className="row">
    <select {...field('category')}><option value="">All categories</option>{cats.data?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select>
    <input type="number" placeholder="Min price" {...field('min')} /><input type="number" placeholder="Max price" {...field('max')} />
    <select {...field('sort')}><option value="">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select>
  </div><Wait q={products}>{(p) => <Grid items={p} />}</Wait></>;
}
export function Product() {
  const { id } = useParams();
  const q = useFetch(`/products/${id}`);
  const { add, toggleWish } = useStore();
  return <Wait q={q}>{({ product: p, related }) => <>
    <div className="split"><img src={p.image} alt={p.name} /><div>
      <h1>{p.name}</h1><Price p={p} /><p>{p.description}</p><p>{p.stock ? `${p.stock} in stock` : 'Sold out'}</p>
      <div className="row"><button disabled={!p.stock} onClick={() => add(p)}>Add to cart</button><button className="alt" onClick={() => toggleWish(p)}>Wishlist</button></div>
    </div></div>
    <h2>Related products</h2><Grid items={related} />
  </>}</Wait>;
}
