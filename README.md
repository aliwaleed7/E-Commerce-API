# E-Commerce Express API

A modern e-commerce REST API built with Express.js following three-tier architecture principles.

## 🏗️ Project Structure

```
E-Commerce-Express/
│
├── src/
│   ├── config/              # Configuration files
│   │   ├── app.config.js    # Application settings
│   │   ├── database.config.js
│   │   └── index.js
│   │
│   ├── models/              # 📊 TIER 1: Data Access Layer
│   │   ├── user.model.js    # User database schema
│   │   ├── product.model.js # Product database schema
│   │   ├── order.model.js   # Order database schema
│   │   └── index.js
│   │
│   ├── repositories/        # 📊 TIER 1: Data Access Layer
│   │   ├── user.repository.js
│   │   ├── product.repository.js
│   │   └── order.repository.js
│   │
│   ├── services/            # 💼 TIER 2: Business Logic Layer
│   │   ├── user.service.js  # User business logic
│   │   ├── product.service.js
│   │   ├── order.service.js
│   │   └── auth.service.js
│   │
│   ├── controllers/         # 🌐 TIER 3: Presentation Layer
│   │   ├── user.controller.js
│   │   ├── product.controller.js
│   │   └── order.controller.js
│   │
│   ├── routes/              # 🌐 TIER 3: Presentation Layer
│   │   ├── index.js         # Main router
│   │   ├── user.routes.js   # User endpoints
│   │   ├── product.routes.js
│   │   └── order.routes.js
│   │
│   ├── middleware/          # 🔧 Supporting Components
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   └── validation.middleware.js
│   │
│   ├── validators/          # 🔧 Supporting Components
│   │   ├── user.validator.js
│   │   └── product.validator.js
│   │
│   └── utils/               # 🔧 Supporting Components
│       ├── logger.js
│       ├── errors.js
│       └── response.js
│
├── public/                  # 📁 Static files
│   ├── images/
│   └── uploads/
│
├── tests/                   # 🧪 Test files
│   ├── unit/
│   └── integration/
│
├── logs/                    # 📝 Application logs
│   ├── error.log
│   └── combined.log
│
├── .env                     # Environment variables (not in git)
├── .env.example             # Example environment variables
├── .gitignore               # Git ignore rules
├── index.js                 # Application entry point
├── package.json             # Dependencies and scripts
└── README.md                # This file
```



## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- MongoDB (or your preferred database)

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd E-Commerce-Express
```

2. Install dependencies
```bash
npm install
```

3. Create environment file
```bash
cp env.example .env
```

4. Configure your environment variables in `.env`
   - See `env.example` for all required variables
   - Update database connection string
   - Add Twilio credentials for WhatsApp OTP (optional for development)

5. Start the development server
```bash
npm start
```

## 📚 API Documentation

API documentation will be available at `http://localhost:9000/api/docs` (coming soon)

## 🧪 Testing

```bash
npm test
```

## 📝 License

ISC

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

