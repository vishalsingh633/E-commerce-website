import { Product, Category } from '../models/index.js';
import fail from '../utils/fail.js';
const FIELDS = ['name', 'description', 'image', 'category', 'price', 'discountPrice', 'stock'];
export async function list(req, res) {
  const { search, category, min, max, sort } = req.query;
  const filter = {};
  if (search) filter.name = { $regex: String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (category) filter.category = category;
  const value = (p) => p.discountPrice ?? p.price;
  const products = (await Product.find(filter).populate('category').sort('-createdAt'))
    .filter((p) => (!min || value(p) >= Number(min)) && (!max || value(p) <= Number(max)));
  if (sort === 'price_asc') products.sort((a, b) => value(a) - value(b));
  if (sort === 'price_desc') products.sort((a, b) => value(b) - value(a));
  res.json(products);
}
export async function detail(req, res) {
  const product = await Product.findById(req.params.id).populate('category') || fail(404, 'Product not found');
  const related = await Product.find({ category: product.category, _id: { $ne: product._id } }).limit(4);
  res.json({ product, related });
}
export async function save(req, res) {
  const product = req.params.id ? await Product.findById(req.params.id) || fail(404, 'Product not found') : new Product();
  for (const k of FIELDS) if (req.body[k] !== undefined) product[k] = req.body[k] === '' ? undefined : req.body[k];
  if (!(await Category.exists({ _id: product.category }))) fail(400, 'Choose a valid category');
  res.json(await product.save());
}
export async function remove(req, res) {
  await Product.findByIdAndDelete(req.params.id) || fail(404, 'Product not found');
  res.json({ ok: true });
}
export const categories = async (req, res) => res.json(await Category.find().sort('name'));
export async function saveCategory(req, res) {
  const c = req.params.id ? await Category.findById(req.params.id) || fail(404, 'Category not found') : new Category();
  c.set({ name: req.body.name, image: req.body.image });
  res.json(await c.save());
}
export async function removeCategory(req, res) {
  if (await Product.exists({ category: req.params.id })) fail(400, 'Category still has products');
  await Category.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
}
