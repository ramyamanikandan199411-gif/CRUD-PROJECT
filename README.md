# Advanced MERN Stack CRUD Application

A full-featured CRUD (Create, Read, Update, Delete) application built with the MERN stack (MongoDB, Express.js, React, Node.js) featuring advanced functionalities like authentication, real-time updates, file uploads, and more.

## Features

### Backend Features
- **Authentication & Authorization**: JWT-based authentication with role-based access control
- **CRUD Operations**: Complete Create, Read, Update, Delete functionality for items
- **File Upload**: Multi-file image upload with validation
- **Real-time Updates**: Socket.io integration for real-time notifications
- **Search & Filtering**: Full-text search with category and tag filtering
- **Pagination**: Efficient pagination for large datasets
- **Security**: Helmet, CORS, rate limiting, input validation with Joi
- **Error Handling**: Comprehensive error handling and logging
- **API Documentation**: RESTful API endpoints

### Frontend Features
- **Modern UI**: Material-UI components for a polished interface
- **State Management**: Redux Toolkit for predictable state management
- **Form Handling**: Formik with Yup validation for robust forms
- **File Upload**: Drag-and-drop file upload with preview
- **Responsive Design**: Mobile-friendly responsive layout
- **Real-time Updates**: Socket.io client for live notifications
- **Routing**: React Router for client-side navigation

### Advanced Features
- **User Profiles**: User registration, login, and profile management
- **Item Management**: Create, edit, delete, and view items
- **Like System**: Users can like/unlike items
- **View Tracking**: Track item views
- **Tag System**: Items can have multiple tags
- **Category Filtering**: Filter items by categories
- **Search Functionality**: Search items by title, description, or tags
- **Sorting Options**: Sort by date, price, title, or views
- **Image Gallery**: Multiple image support per item

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **Socket.io** - Real-time communication
- **Multer** - File upload handling
- **Joi** - Input validation
- **Helmet** - Security headers
- **CORS** - Cross-origin resource sharing
- **Morgan** - HTTP request logger
- **Compression** - Response compression

### Frontend
- **React** - UI library
- **Redux Toolkit** - State management
- **Material-UI** - Component library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Formik** - Form handling
- **Yup** - Form validation
- **React Dropzone** - File upload
- **Socket.io Client** - Real-time client

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd mern-crud-app
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Environment Setup**
   - Copy `.env` file in backend directory and update MongoDB URI and JWT secret
   - Update CLIENT_URL in .env if needed

4. **Start MongoDB**
   Make sure MongoDB is running on your system

5. **Start the application**
   ```bash
   npm run dev
   ```

   This will start both backend (port 5000) and frontend (port 3000) concurrently.

### API Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile

#### Items
- `GET /api/items` - Get all items (with pagination, search, filters)
- `GET /api/items/:id` - Get single item
- `POST /api/items` - Create new item
- `PUT /api/items/:id` - Update item
- `DELETE /api/items/:id` - Delete item
- `POST /api/items/:id/like` - Like/unlike item

#### File Upload
- `POST /api/upload/single` - Upload single image
- `POST /api/upload/multiple` - Upload multiple images

## Project Structure

```
mern-crud-app/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   └── Item.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── items.js
│   │   └── upload.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── validation.js
│   ├── uploads/          # Uploaded files
│   ├── index.js          # Main server file
│   ├── package.json
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.js
│   │   │   ├── Sidebar.js
│   │   │   ├── ItemCard.js
│   │   │   └── ItemForm.js
│   │   ├── pages/
│   │   │   ├── Home.js
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── CreateItem.js
│   │   │   ├── ItemDetail.js
│   │   │   └── EditItem.js
│   │   ├── store/
│   │   │   ├── store.js
│   │   │   └── slices/
│   │   │       ├── authSlice.js
│   │   │       ├── itemSlice.js
│   │   │       └── uiSlice.js
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── package.json         # Root package.json for concurrent running
```

## Usage

1. **Register/Login**: Create an account or login with existing credentials
2. **Browse Items**: View all items on the home page with search and filter options
3. **Create Items**: Authenticated users can create new items with images, tags, etc.
4. **Manage Items**: Edit or delete your own items
5. **Interact**: Like items and view detailed information

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the ISC License.

## Acknowledgments

- Material-UI for the component library
- Redux Toolkit for state management
- Socket.io for real-time features
- All contributors and the open-source community