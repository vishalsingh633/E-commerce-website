import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name, required: true });
const opts = { timestamps: true };
const text = { type: String, required: true, trim: true };
export const STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
export const User = model('User', new Schema({
  name: text, email: { ...text, unique: true, lowercase: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  phone: String, address: String,
}, opts));
export const Category = model('Category', new Schema({ name: { ...text, unique: true }, image: String }, opts));
export const Product = model('Product', new Schema({
  name: text, description: text, image: text, category: ref('Category'),
  price: { type: Number, required: true, min: 0 },
  discountPrice: { type: Number, min: 0, validate: function (v) { return v == null || v < this.price; } },
  stock: { type: Number, required: true, min: 0, validate: Number.isInteger },
}, opts));
const item = { product: ref('Product'), quantity: { type: Number, min: 1, default: 1 } };
export const Cart = model('Cart', new Schema({ user: { ...ref('User'), unique: true }, items: [item] }, opts));
export const Wishlist = model('Wishlist', new Schema({ user: { ...ref('User'), unique: true }, products: [ref('Product')] }, opts));
export const Order = model('Order', new Schema({
  user: ref('User'),
  items: [{ product: ref('Product'), name: String, price: Number, quantity: Number }],
  shipping: { name: text, phone: text, address: text, city: text, pincode: text },
  total: Number, payment: { type: String, default: 'COD' },
  status: { type: String, enum: STATUSES, default: 'Pending' },
}, opts));
