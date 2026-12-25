import { Product, Cart, Wishlist, Order, User, STATUSES } from '../models/index.js';
import fail from '../utils/fail.js';
export async function getCart(req, res) {
  const cart = await Cart.findOne({ user: req.user.id }).populate('items.product');
  res.json(cart?.items.filter((i) => i.product) || []);
}
export async function setCart(req, res) { // quantity 0 removes
  const { productId, quantity } = req.body;
  if (!Number.isInteger(quantity) || quantity < 0) fail(400, 'Invalid quantity');
  if (quantity) {
    const p = await Product.findById(productId) || fail(404, 'Product not found');
    if (quantity > p.stock) fail(400, `Only ${p.stock} in stock`);
  }
  const cart = await Cart.findOne({ user: req.user.id }) || new Cart({ user: req.user.id });
  cart.items = cart.items.filter((i) => String(i.product) !== productId);
  if (quantity) cart.items.push({ product: productId, quantity });
  await cart.save();
  return getCart(req, res);
}
export async function getWishlist(req, res) {
  const list = await Wishlist.findOne({ user: req.user.id }).populate('products');
  res.json(list?.products || []);
}
export async function changeWishlist(req, res) {
  const { id } = req.params;
  if (req.method === 'POST' && !(await Product.exists({ _id: id }))) fail(404, 'Product not found');
  const op = req.method === 'POST' ? '$addToSet' : '$pull';
  await Wishlist.updateOne({ user: req.user.id }, { [op]: { products: id } }, { upsert: true });
  return getWishlist(req, res);
}
const restock = (items) => Promise.all(items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } })));
export async function placeOrder(req, res) {
  // Claiming the cart first stops a double click creating two orders
  const cart = await Cart.findOneAndDelete({ user: req.user.id });
  if (!cart?.items.length) fail(400, 'Cart is empty');
  const items = [];
  try {
    for (const { product, quantity } of cart.items) {
      const p = await Product.findOneAndUpdate({ _id: product, stock: { $gte: quantity } }, { $inc: { stock: -quantity } });
      if (!p) fail(409, 'An item is out of stock. Please update your cart');
      items.push({ product, name: p.name, price: p.discountPrice ?? p.price, quantity });
    }
    const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    res.status(201).json(await Order.create({ user: req.user.id, items, total, shipping: req.body.shipping }));
  } catch (err) {
    await restock(items);
    await Cart.create({ user: cart.user, items: cart.items });
    throw err;
  }
}
export const myOrders = async (req, res) => res.json(await Order.find({ user: req.user.id }).sort('-createdAt'));
export async function orderDetail(req, res) {
  const order = await Order.findById(req.params.id);
  if (!order || (String(order.user) !== req.user.id && req.user.role !== 'admin')) fail(404, 'Order not found');
  res.json(order);
}
export const allOrders = async (req, res) => res.json(await Order.find().populate('user', 'name email').sort('-createdAt'));
export async function setStatus(req, res) {
  const { status } = req.body;
  if (!STATUSES.includes(status)) fail(400, 'Invalid status');
  const order = await Order.findOneAndUpdate({ _id: req.params.id, status: { $ne: 'Cancelled' } }, { status }, { new: true })
    || fail(400, 'Order not found or already cancelled');
  if (status === 'Cancelled') await restock(order.items);
  res.json(order);
}
export const stats = async (req, res) => res.json({
  products: await Product.countDocuments(), orders: await Order.countDocuments(), users: await User.countDocuments(),
});
