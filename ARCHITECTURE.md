# E-Commerce Express - Application Architecture

## 📐 Application Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT REQUEST                          │
└────────────────────────────────┬────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                           index.js                              │
│  • Server Entry Point                                           │
│  • Database Connection Initialization                           │
│  • Server Startup & Port Binding                                │
└────────────────────────────────┬────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                            app.js                               │
│  • Middleware Configuration                                     │
│  • Route Forwarding Hub                                         │
│  • Error Handling                                               │
└────────────────────────────────┬────────────────────────────────┘
                                 │
                 ┌───────────────┼───────────────┐
                 ▼               ▼               ▼
         ┌──────────┐    ┌──────────┐    ┌──────────┐
         │  Users   │    │ Products │    │  Orders  │
         │  Routes  │    │  Routes  │    │  Routes  │
         └─────┬────┘    └─────┬────┘    └─────┬────┘
               │               │               │
               ▼               ▼               ▼
         ┌──────────┐    ┌──────────┐    ┌──────────┐
         │  Users   │    │ Products │    │  Orders  │
         │Controller│    │Controller│    │Controller│
         └─────┬────┘    └─────┬────┘    └─────┬────┘
               │               │               │
               └───────────────┼───────────────┘
                               ▼
                    ┌──────────────────┐
                    │    Services      │
                    │ (Business Logic) │
                    └────────┬─────────┘
                             │
                    ┌────────┼─────────┐
                    ▼        ▼         ▼
              ┌─────────┐ ┌─────────┐ ┌─────────┐
              │  User   │ │ Product │ │  Order  │
              │ Service │ │ Service │ │ Service │
              └────┬────┘ └────┬────┘ └────┬────┘
                   │           │           │
                   └───────────┼───────────┘
                               ▼
                    ┌──────────────────┐
                    │  Models/Repos    │
                    │  (Data Access)   │
                    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │    PostgreSQL    │
                    │    Database      │
                    └──────────────────┘
```

## 🏗️ Three-Tier Architecture Implementation

### **Entry Points**
```
index.js  ──────────► Server initialization & DB connection
    │
    └──► app.js  ───► Middleware & Route forwarding
```

### **Tier 1: Presentation Layer** 🌐
**Location:** `src/routes/` & `src/controllers/`

**Flow:**
```
Request → Route → Controller → Service
```

**Responsibilities:**
- Handle HTTP requests/responses
- Request validation
- Route to appropriate controller
- Format responses

**Files:**
```
src/routes/
  ├── user.routes.js       → /api/v1/users/*
  ├── product.routes.js    → /api/v1/products/*
  └── order.routes.js      → /api/v1/orders/*

src/controllers/
  ├── user.controller.js
  ├── product.controller.js
  └── order.controller.js
```

### **Tier 2: Business Logic Layer** 💼
**Location:** `src/services/`

**Flow:**
```
Controller → Service → Model/Repository
```

**Responsibilities:**
- Business rules & validations
- Data transformation
- Coordinate between layers
- Transaction management

**Files:**
```
src/services/
  ├── user.service.js      → User business logic
  ├── product.service.js   → Product business logic
  ├── order.service.js     → Order business logic
  └── auth.service.js      → Authentication logic
```

### **Tier 3: Data Access Layer** 📊
**Location:** `src/models/` & `src/repositories/`

**Flow:**
```
Service → Repository → Database
```

**Responsibilities:**
- Database queries
- Data persistence
- Query optimization
- Schema definitions

**Files:**
```
src/models/
  ├── user.model.js        → User schema
  ├── product.model.js     → Product schema
  └── order.model.js       → Order schema

src/repositories/
  ├── user.repository.js   → User DB operations
  ├── product.repository.js → Product DB operations
  └── order.repository.js  → Order DB operations
```

## 🔧 Supporting Components

### **Configuration**
```
src/config/
  ├── database.config.js   → DB settings
  ├── db.js                → DB connection pool
  └── app.config.js        → App settings
```

### **Middleware**
```
src/middleware/
  ├── auth.middleware.js       → JWT authentication
  ├── validation.middleware.js → Request validation
  └── error.middleware.js      → Error handling
```

### **Utilities**
```
src/utils/
  ├── logger.js            → Logging utility
  ├── errors.js            → Custom error classes
  └── response.js          → Response formatter
```

## 📍 Request Flow Example

### Example: Creating a new product

```
1. POST /api/v1/products
   ↓
2. app.js → routes/product.routes.js
   ↓
3. product.controller.js → createProduct()
   ↓
4. services/product.service.js → business validation
   ↓
5. repositories/product.repository.js → DB query
   ↓
6. PostgreSQL Database
   ↓
7. Response ← ← ← ← ← (reverse flow)
```

## 🎯 Key Benefits

✅ **Separation of Concerns** - Each layer has distinct responsibility  
✅ **Maintainability** - Changes in one layer don't affect others  
✅ **Testability** - Each layer can be unit tested independently  
✅ **Scalability** - Layers can be scaled horizontally  
✅ **Reusability** - Business logic can be reused across different interfaces  
✅ **Security** - Centralized authentication & validation  

## 🚀 Next Steps

1. ✅ Database connection established
2. ⏳ Create database tables (manual)
3. ⏳ Implement routes
4. ⏳ Implement controllers
5. ⏳ Implement services
6. ⏳ Implement models/repositories
7. ⏳ Add authentication middleware
8. ⏳ Add validation middleware

