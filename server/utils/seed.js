import mongoose from 'mongoose';
import connect from '../config/db.js';
import { Category, Product } from '../models/index.js';
const art = (emoji, bg) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="${bg}"/><text x="200" y="255" font-size="150" text-anchor="middle">${emoji}</text></svg>`);
// name, emoji, colour, then products: name, emoji, price, discount price
const data = [
  ['Electronics', '💻', '#dbeafe', [['Wireless Headphones', '🎧', 2999, 2199], ['Smart Watch', '⌚', 4999, 3999], ['Bluetooth Speaker', '🔊', 1999]]],
  ['Fashion', '👕', '#fce7f3', [['Cotton T-Shirt', '👕', 699, 499], ['Running Shoes', '👟', 3499, 2799], ['Classic Backpack', '🎒', 1799]]],
  ['Home & Kitchen', '🏠', '#fef3c7', [['Ceramic Mug Set', '☕', 899, 649], ['Table Lamp', '💡', 1499], ['Indoor Plant', '🪴', 599, 449]]],
  ['Books & Stationery', '📚', '#dcfce7', [['Hardcover Notebook', '📓', 399], ['Gel Pen Pack', '🖊️', 249, 199], ['Desk Organiser', '🗂️', 799]]],
];
await connect();
const upsert = (Model, name, fields) => Model.findOneAndUpdate({ name }, { $setOnInsert: fields }, { upsert: true, new: true });
for (const [name, icon, bg, products] of data) {
  const category = await upsert(Category, name, { image: art(icon, bg) });
  for (const [title, emoji, price, discountPrice] of products)
    await upsert(Product, title, { description: `${title} from our ${name} collection.`, image: art(emoji, bg), category: category._id, price, discountPrice, stock: 20 });
}
console.log('Sample data ready');
await mongoose.disconnect();
