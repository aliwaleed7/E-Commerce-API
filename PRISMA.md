# Prisma ORM Setup - E-Commerce Express

## ✅ Installation Complete

Prisma has been successfully installed and configured for your E-Commerce application.

## 📊 Database Schema

### Models Created:

#### 1. **User** (`users` table)
```prisma
- id: BigInt (Primary Key, Auto-increment)
- name: String
- email: String (Unique)
- password: String
- role: String
- created_at: DateTime
- Relations: Has many Orders
```

#### 2. **Category** (`categories` table)
```prisma
- id: BigInt (Primary Key, Auto-increment)
- name: String
- slug: String (Unique)
- created_at: DateTime
- Relations: Has many Products
```

#### 3. **Product** (`products` table)
```prisma
- id: BigInt (Primary Key, Auto-increment)
- name: String
- slug: String (Unique)
- category_id: BigInt (Foreign Key → categories.id)
- description: String
- price: BigInt
- stock: BigInt
- image: String
- created_at: DateTime
- Relations: Belongs to Category, Has many OrderItems
```

#### 4. **Order** (`orders` table)
```prisma
- id: BigInt (Primary Key, Auto-increment)
- user_id: BigInt (Foreign Key → users.id)
- total: BigInt
- status: OrderStatus (Enum: pending, paid, shipped, delivered, cancelled)
- payment_status: PaymentStatus (Enum: paid, unpaid)
- payment_method: String
- created_at: DateTime
- Relations: Belongs to User, Has many OrderItems
```

#### 5. **OrderItem** (`order_items` table)
```prisma
- id: BigInt (Primary Key, Auto-increment)
- order_id: BigInt (Foreign Key → orders.id)
- product_id: BigInt (Foreign Key → products.id)
- quantity: BigInt
- subtotal: BigInt
- created_at: DateTime
- Relations: Belongs to Order, Belongs to Product
```

### Enums:
```prisma
enum OrderStatus {
  pending
  paid
  shipped
  delivered
  cancelled
}

enum PaymentStatus {
  paid
  unpaid
}
```

## 🔗 Relationships

```
User (1) ─────< Orders (Many)
Category (1) ─────< Products (Many)
Order (1) ─────< OrderItems (Many)
Product (1) ─────< OrderItems (Many)
```

## 📁 Files Created

```
prisma/
├── schema.prisma                               # Prisma schema definition
└── migrations/
    └── 20260124220657_initial_schema/
        └── migration.sql                       # SQL migration file

src/config/
└── prisma.js                                   # Prisma Client instance
```

## 🚀 Available Commands

```bash
# Generate Prisma Client (after schema changes)
npm run prisma:generate

# Create a new migration
npm run prisma:migrate

# Open Prisma Studio (GUI for database)
npm run prisma:studio

# Push schema changes without migration
npm run prisma:push

# Run database seeds
npm run prisma:seed
```

## 💻 Using Prisma in Your Code

### Import Prisma Client:
```javascript
const prisma = require('./src/config/prisma');
```

### Example Queries:

#### Create a User:
```javascript
const user = await prisma.user.create({
  data: {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'hashed_password',
    role: 'customer'
  }
});
```

#### Find User by Email:
```javascript
const user = await prisma.user.findUnique({
  where: { email: 'john@example.com' }
});
```

#### Create Product with Category:
```javascript
const product = await prisma.product.create({
  data: {
    name: 'Laptop',
    slug: 'laptop-dell-xps',
    description: 'High performance laptop',
    price: 1299,
    stock: 50,
    image: '/images/laptop.jpg',
    category: {
      connect: { id: categoryId }
    }
  }
});
```

#### Create Order with Items:
```javascript
const order = await prisma.order.create({
  data: {
    user: {
      connect: { id: userId }
    },
    total: 2500,
    status: 'pending',
    payment_status: 'unpaid',
    payment_method: 'credit_card',
    order_items: {
      create: [
        {
          product: { connect: { id: productId1 } },
          quantity: 2,
          subtotal: 1500
        },
        {
          product: { connect: { id: productId2 } },
          quantity: 1,
          subtotal: 1000
        }
      ]
    }
  },
  include: {
    order_items: {
      include: {
        product: true
      }
    }
  }
});
```

#### Get Orders with Related Data:
```javascript
const orders = await prisma.order.findMany({
  where: { user_id: userId },
  include: {
    user: true,
    order_items: {
      include: {
        product: {
          include: {
            category: true
          }
        }
      }
    }
  }
});
```

#### Update Product Stock:
```javascript
const product = await prisma.product.update({
  where: { id: productId },
  data: {
    stock: {
      decrement: quantitySold
    }
  }
});
```

#### Search Products:
```javascript
const products = await prisma.product.findMany({
  where: {
    OR: [
      { name: { contains: searchTerm, mode: 'insensitive' } },
      { description: { contains: searchTerm, mode: 'insensitive' } }
    ]
  },
  include: {
    category: true
  }
});
```

## 🔍 Prisma Studio

Launch the GUI to explore and edit your database:

```bash
npm run prisma:studio
```

Access at: `http://localhost:5555`

## 📝 Migration Workflow

### 1. Modify Schema
Edit `prisma/schema.prisma`

### 2. Create Migration
```bash
npm run prisma:migrate
# Enter migration name when prompted
```

### 3. Apply Migration
Migrations are automatically applied in development

### 4. Production
```bash
npx prisma migrate deploy
```

## 🎯 Key Features

✅ **Type Safety** - Full TypeScript support  
✅ **Auto-completion** - IntelliSense for all models  
✅ **Migrations** - Version-controlled database changes  
✅ **Relations** - Easy to query related data  
✅ **Indexes** - Optimized for performance  
✅ **Enums** - Type-safe status fields  
✅ **Cascade Delete** - Automatic cleanup of related records  

## 📚 Documentation

- Prisma Docs: https://www.prisma.io/docs
- Schema Reference: https://www.prisma.io/docs/reference/api-reference/prisma-schema-reference
- Prisma Client API: https://www.prisma.io/docs/reference/api-reference/prisma-client-reference

## ⚠️ Important Notes

1. **BigInt Fields**: All IDs are `BigInt` for scalability
2. **Cascade Delete**: Related records are automatically deleted
3. **Default Values**: Status fields have sensible defaults
4. **Indexes**: Created for foreign keys and frequently queried fields
5. **Unique Constraints**: Email and slug fields are unique

## 🔒 Security

- Never commit `.env` file (already in `.gitignore`)
- Hash passwords before storing (use bcrypt)
- Validate input before database operations
- Use transactions for complex operations

## 🧪 Testing

Prisma makes testing easy with:
- Test database isolation
- Transaction rollback in tests
- Mock Prisma Client

---

**Status**: ✅ Database tables created and ready to use!

