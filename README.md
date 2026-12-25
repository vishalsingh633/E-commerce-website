# E-commerce (MERN)
Status: written, not yet run end to end.

## Run the API (Node 22+)
1. Install MongoDB locally, or create an Atlas cluster and copy its connection string.
2. `cd server && npm install && cp .env.example .env`, then edit `.env`.
3. `npm run dev`
4. Register via `POST /api/auth/register` (name, email, password), then `npm run admin -- you@example.com`.

## Deploy the API on Render
Root directory `server`, build `npm install`, start `npm start`. Add the `.env.example` variables, with `NODE_ENV=production` and `CLIENT_URL` set to the Netlify URL.

## Run the frontend (second terminal)
`cd client && npm install && npm run dev`, then open http://localhost:5173. After `npm run admin`, log in again, add categories, then products.

## Deploy the frontend on Netlify
Base directory `client`, build `npm run build`, publish `dist`, environment variable `VITE_API_URL=/api`. Put your Render URL in `client/public/_redirects` (proxying keeps the login cookie first-party).

## MongoDB Atlas
Create a cluster and database user, allow your IP (and Render's outbound IPs) under Network Access, and copy the connection string into `MONGO_URI`.

## Sample data
In `server`, run `npm run seed` to add 4 categories and 12 products. Existing items with the same name are left unchanged.
