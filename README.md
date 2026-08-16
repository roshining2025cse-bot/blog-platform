# 📝 Blog Platform

A full-stack blog platform where users can create, view, edit, delete, like, and comment on blog posts.

## 🚀 Features

- 🔐 User registration and login
- 🔑 JWT-based authentication
- 📝 Create blog posts
- 👀 View all blog posts
- ✏️ Edit your own posts
- 🗑️ Delete your own posts
- ❤️ Like and unlike posts
- 💬 Add and view comments
- 👤 Display post authors
- 📊 Dashboard with post, comment, and like statistics
- 🔒 Users can only edit or delete their own posts
- 📱 Responsive user interface

## 🛠️ Technologies Used

### Frontend

- React
- React Router
- JavaScript
- CSS
- Fetch API

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- CORS
- dotenv

## 📂 Project Structure

```text
Blog Platform/
│
├── backend/
│   ├── models/
│   │   ├── Post.js
│   │   ├── User.js
│   │   └── Comment.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── postRoutes.js
│   │   └── commentRoutes.js
│   │
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── ...
│
├── .gitignore
└── README.md
