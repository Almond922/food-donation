# 🍽️ Food Donation Management System

A comprehensive web application for managing food donations, connecting donors with recipients, and coordinating volunteer deliveries. Built with Next.js 15, React 19, MySQL, and Tailwind CSS.

![License](https://img.shields.io/badge/license-MIT-green)
![Next.js](https://img.shields.io/badge/Next.js-15-black)
![React](https://img.shields.io/badge/React-19-blue)
![MySQL](https://img.shields.io/badge/MySQL-8.0-orange)

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Getting Started](#-getting-started)
- [Database Schema](#-database-schema)
- [API Reference](#-api-reference)
- [Project Structure](#-project-structure)
- [Contributing](#-contributing)

## ✨ Features

### Core Functionality
- **👥 User Management** - Create and manage users with different roles (Donor, Recipient, Volunteer, Admin)
- **🍲 Food Listings** - Track food donations with categories, quantities, and expiry times
- **📋 Request Management** - Handle food requests from recipients
- **🚚 Assignment Tracking** - Assign volunteers to pickup and deliver food donations
- **⭐ Feedback System** - Collect ratings and reviews between users

### UI/UX Features
- 📱 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile devices
- 🎨 **Modern UI** - Clean, intuitive interface with smooth animations
- 🔍 **Search & Filter** - Quickly find records with built-in search functionality
- 📊 **Dashboard Analytics** - Real-time statistics and quick actions
- 🏷️ **Status Badges** - Visual indicators for different states
- ⌨️ **Keyboard Shortcuts** - Press ESC to close modals
- 🔄 **Loading States** - Skeleton loaders for better UX
- 🔔 **Toast Notifications** - Feedback for user actions

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| **Frontend** | Next.js 15, React 19, Tailwind CSS 4 |
| **Backend** | Next.js API Routes |
| **Database** | MySQL 8.0 |
| **Containerization** | Docker & Docker Compose |

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Docker & Docker Compose** (for MySQL database)

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/sahay-aaditya-raj/dbmsel.git
cd dbmsel
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Database

```bash
docker-compose up -d
```

This will start a MySQL 8.0 container with:
- **Port:** 3306
- **Database:** mydb
- **User:** user
- **Password:** password

The database schema will be automatically initialized from `init/01_schema.sql`.

### 4. Configure Environment (Optional)

Create a `.env.local` file for custom database configuration:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=user
DB_PASSWORD=password
DB_NAME=mydb
```

### 5. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📊 Database Schema

The application uses a normalized relational database with the following structure:

### Tables Overview

| Table | Description |
|-------|-------------|
| `Users` | System users with roles |
| `User_Roles` | User role definitions (Donor, Recipient, Volunteer, Admin) |
| `Food_Listings` | Food donation listings |
| `Food_Categories` | Categories for food items |
| `Listing_Status` | Status options for listings |
| `Pickup_Locations` | Donor pickup locations |
| `Requests` | Food requests from recipients |
| `Request_Status` | Status options for requests |
| `Assignments` | Volunteer delivery assignments |
| `Assignment_Status` | Status options for assignments |
| `Feedback` | User ratings and reviews |

### Entity Relationship

```
Users ──┬── Pickup_Locations
        │
        ├── Food_Listings ── Requests ── Assignments
        │
        └── Feedback
```

## 📡 API Reference

### Users API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | Get all users |
| POST | `/api/users` | Create a new user |
| PUT | `/api/users` | Update an existing user |
| DELETE | `/api/users?id={id}` | Delete a user |
| GET | `/api/roles` | Get all user roles |

### Food Listings API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/food-listings` | Get all listings |
| POST | `/api/food-listings` | Create a new listing |
| PUT | `/api/food-listings` | Update a listing |
| DELETE | `/api/food-listings?id={id}` | Delete a listing |
| GET | `/api/food-listings/options` | Get dropdown options |

### Requests API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/requests` | Get all requests |
| POST | `/api/requests` | Create a new request |
| PUT | `/api/requests` | Update a request |
| DELETE | `/api/requests?id={id}` | Delete a request |
| GET | `/api/requests/options` | Get dropdown options |

### Assignments API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/assignments` | Get all assignments |
| POST | `/api/assignments` | Create a new assignment |
| PUT | `/api/assignments` | Update an assignment |
| DELETE | `/api/assignments?id={id}` | Delete an assignment |
| GET | `/api/assignments/options` | Get dropdown options |

### Feedback API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/feedback` | Get all feedback |
| POST | `/api/feedback` | Create new feedback |
| PUT | `/api/feedback` | Update feedback |
| DELETE | `/api/feedback?id={id}` | Delete feedback |

## 📁 Project Structure

```
dbmsel/
├── docker-compose.yml      # Docker configuration for MySQL
├── init/
│   └── 01_schema.sql       # Database schema and seed data
├── public/                 # Static assets
├── src/
│   ├── app/
│   │   ├── layout.js       # Root layout with navbar
│   │   ├── page.js         # Dashboard page
│   │   ├── globals.css     # Global styles and animations
│   │   ├── api/            # API routes
│   │   │   ├── users/
│   │   │   ├── roles/
│   │   │   ├── food-listings/
│   │   │   ├── requests/
│   │   │   ├── assignments/
│   │   │   └── feedback/
│   │   ├── users/          # Users page
│   │   ├── food-listings/  # Food listings page
│   │   ├── requests/       # Requests page
│   │   ├── assignments/    # Assignments page
│   │   └── feedback/       # Feedback page
│   ├── components/
│   │   ├── Button.js       # Reusable button component
│   │   ├── Card.js         # Card container component
│   │   ├── EmptyState.js   # Empty state placeholder
│   │   ├── LoadingSpinner.js # Loading indicator
│   │   ├── Modal.js        # Modal dialog component
│   │   ├── Navbar.js       # Navigation bar
│   │   ├── StatsCard.js    # Statistics card component
│   │   ├── StatusBadge.js  # Status indicator badges
│   │   ├── Table.js        # Data table with search/pagination
│   │   └── Toast.js        # Toast notification component
│   └── lib/
│       └── db.js           # Database connection pool
├── package.json
└── README.md
```

## 🔧 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## 🐳 Docker Commands

```bash
# Start the database
docker-compose up -d

# Stop the database
docker-compose down

# View logs
docker-compose logs -f mysql

# Reset database (removes all data)
docker-compose down -v && docker-compose up -d
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Database powered by [MySQL](https://www.mysql.com/)

---

<p align="center">Made with 💚 for reducing food waste and helping communities</p>
