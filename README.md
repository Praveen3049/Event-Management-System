# College Event Management System

Built on Next.js 14, this is a comprehensive, full-stack platform for managing college events. It allows students and organizers to create, browse, and manage events seamlessly.

## 🔋 Features

👉 **Authentication with Clerk:** Secure user management with automatic MongoDB profile synchronization (no webhooks required).

👉 **Events (CRUD):** Full control over creating, reading, updating, and deleting events.
- **Direct Image Uploads:** Images are converted to Base64 and stored directly in MongoDB (no external storage needed).
- **Size Limit:** Enforced 1MB limit for image uploads to ensure optimal performance.

👉 **Performance Optimized:** 
- **Parallel Data Fetching:** Uses `Promise.all` for faster page loads on Profile and Home pages.
- **Lean Queries:** MongoDB queries are optimized with `.lean()` for high-speed data retrieval.

👉 **Organized Events:** Shows events created by the user on their profile page.
    
👉 **Search & Filter:** Robust system to find events by category or keyword.
    
👉 **New Category:** Dynamic categorization allows for the seamless addition of new event categories.
    
👉 **Ticketing (Stripe Ready):** Prepared for Stripe payment integration for ticket purchases.

## ⚙️ Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** TailwindCSS
- **Authentication:** Clerk
- **Database:** MongoDB with Mongoose
- **Validation:** Zod
- **Form Handling:** React Hook Form
- **UI Components:** Shadcn UI

## 🤸 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/en)
- [npm](https://www.npmjs.com/)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set Up Environment Variables:
Create a `.env` file in the root and add:
```env
# NEXT
NEXT_PUBLIC_SERVER_URL=http://localhost:3000

# CLERK
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/

# MONGODB
MONGODB_URI=

# STRIPE (Optional)
STRIPE_SECRET_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
```

### Running the Project

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📝 Note on Image Uploads
This project has been modified to store images directly in the MongoDB database as Base64 strings. To maintain performance, a **1MB limit** is enforced on all image uploads.

---
*Based on the Evently tutorial by JavaScript Mastery.*
