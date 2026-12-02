# Kitaab Ghar

Second-hand textbook marketplace for students. Buy, sell and request books with a formal, premium interface.

## Tech Stack
- Next.js 14 (App Router) for frontend and backend API routes
- MongoDB Atlas with Mongoose
- JWT authentication stored in an httpOnly cookie, passwords hashed with bcrypt
- Deployed on Vercel

## Features
- Signup, login, logout (authentication)
- Books: create, read, update, delete (CRUD), with search, subject and condition filters, and sorting
- Purchase requests with a status flow: pending, accepted, rejected, completed, cancelled
- Book is reserved when a request is accepted and marked sold when completed
- Contact details are shared only after a request is accepted
- Dashboard for listings, incoming requests and outgoing requests

## Local Setup
1. `npm install`
2. Copy `.env.example` to `.env` and fill in `MONGODB_URI` and `JWT_SECRET`.
3. Load sample data: `npm run seed` (uses `db/kitaabghar-seed.json`)
4. `npm run dev` and open http://localhost:3000

Demo accounts (after seeding):
- Admin: admin@kitaabghar.com / Admin@123
- Student: ali@example.com / Student@123

## Deployment
1. Push the repo to a public GitHub repository.
2. Import the repo in Vercel.
3. Add `MONGODB_URI` and `JWT_SECRET` in Vercel Environment Variables.
4. Deploy. The live link is the deliverable.

## Database File
`db/kitaabghar-seed.json` contains the users and books collections used for seeding.
