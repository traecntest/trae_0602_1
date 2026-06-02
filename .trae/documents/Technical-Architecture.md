## 1. 架构设计

```mermaid
graph TD
    A["Next.js 前端 (App Router)"] --> B["API Routes"]
    B --> C["Prisma ORM"]
    C --> D["PostgreSQL 数据库"]
    E["Session/Cookie 管理"] --> A
    F["Zustand 状态管理"] --> A
```

## 2. 技术描述

* **前端框架**：Next.js 14 (App Router) + React 18 + TypeScript

* **样式方案**：Tailwind CSS 3 + CSS 变量

* **数据库**：PostgreSQL + Prisma ORM

* **状态管理**：Zustand（前端）+ iron-session（服务端 Session）

* **表单处理**：React Hook Form + Zod 验证

* **图标库**：lucide-react

* **富文本编辑**：简单的自定义 Markdown 编辑器

* **初始化方式**：使用 `create-next-app` 脚手架

## 3. 路由定义

| Route              | 页面     | 用途           |
| ------------------ | ------ | ------------ |
| `/`                | 首页     | 品牌展示、精选商品    |
| `/products`        | 商品列表   | 所有商品展示、筛选    |
| `/products/[slug]` | 商品详情   | SKU 选择、加入购物车 |
| `/cart`            | 购物车    | 商品管理、运费计算    |
| `/checkout`        | 结算页    | 收货信息、模拟支付    |
| `/orders`          | 订单列表   | 查看所有订单       |
| `/orders/[id]`     | 订单详情   | 订单状态追踪       |
| `/about`           | 关于页面   | 品牌介绍         |
| `/admin/products`  | 商品管理   | CRUD 操作      |
| `/admin/orders`    | 订单管理   | 状态管理         |
| `/admin/cms`       | CMS 编辑 | 页面内容编辑       |

## 4. API 定义

### 4.1 TypeScript 类型定义

```typescript
// 商品相关
interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  basePrice: number;
  images: string[];
  createdAt: Date;
  updatedAt: Date;
}

interface ProductAttribute {
  id: string;
  productId: string;
  name: string; // "size" | "color"
  value: string;
}

interface SKU {
  id: string;
  productId: string;
  sku: string;
  price: number;
  stock: number;
  attributes: ProductAttribute[];
}

// 购物车相关
interface CartItem {
  skuId: string;
  productId: string;
  quantity: number;
  price: number;
  name: string;
  image: string;
  attributes: Record<string, string>;
}

interface Cart {
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
}

// 订单相关
type OrderStatus = 'pending' | 'paid' | 'shipped' | 'completed' | 'returned' | 'cancelled';

interface Order {
  id: string;
  orderNo: string;
  status: OrderStatus;
  subtotal: number;
  shipping: number;
  total: number;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
  createdAt: Date;
  updatedAt: Date;
}

interface ShippingAddress {
  name: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  zipCode: string;
}

// CMS 相关
interface CMSPage {
  id: string;
  slug: string;
  title: string;
  content: string;
  updatedAt: Date;
}
```

### 4.2 API 端点

| Method | Path                      | 描述             |
| ------ | ------------------------- | -------------- |
| GET    | `/api/products`           | 获取商品列表         |
| GET    | `/api/products/[slug]`    | 获取商品详情         |
| POST   | `/api/products`           | 创建商品（管理员）      |
| PUT    | `/api/products/[id]`      | 更新商品（管理员）      |
| DELETE | `/api/products/[id]`      | 删除商品（管理员）      |
| GET    | `/api/cart`               | 获取购物车          |
| POST   | `/api/cart/items`         | 添加购物车商品        |
| PUT    | `/api/cart/items/[skuId]` | 更新购物车商品数量      |
| DELETE | `/api/cart/items/[skuId]` | 删除购物车商品        |
| POST   | `/api/cart/shipping`      | 计算运费           |
| POST   | `/api/orders`             | 创建订单           |
| GET    | `/api/orders`             | 获取订单列表         |
| GET    | `/api/orders/[id]`        | 获取订单详情         |
| PUT    | `/api/orders/[id]/status` | 更新订单状态         |
| POST   | `/api/orders/[id]/pay`    | 模拟支付           |
| POST   | `/api/orders/[id]/return` | 申请退货           |
| GET    | `/api/cms/[slug]`         | 获取 CMS 页面      |
| PUT    | `/api/cms/[slug]`         | 更新 CMS 页面（管理员） |

## 5. 服务端架构

```mermaid
graph LR
    A["API Routes (Route Handlers)"] --> B["Service Layer"]
    B --> C["Prisma Repository"]
    C --> D["PostgreSQL"]
    E["Session Middleware"] --> A
    F["Validation (Zod)"] --> A
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    PRODUCT ||--o{ SKU : has
    PRODUCT ||--o{ PRODUCT_IMAGE : has
    SKU ||--o{ SKU_ATTRIBUTE : has
    CART ||--o{ CART_ITEM : contains
    CART_ITEM }o--|| SKU : references
    ORDER ||--o{ ORDER_ITEM : contains
    ORDER_ITEM }o--|| SKU : references
    CMS_PAGE ||--|| PRODUCT : "featured"

    PRODUCT {
        uuid id PK
        string name
        string slug
        text description
        decimal base_price
        datetime created_at
        datetime updated_at
    }

    PRODUCT_IMAGE {
        uuid id PK
        uuid product_id FK
        string url
        int sort_order
    }

    SKU {
        uuid id PK
        uuid product_id FK
        string sku_code
        decimal price
        int stock
    }

    SKU_ATTRIBUTE {
        uuid id PK
        uuid sku_id FK
        string name
        string value
    }

    CART {
        uuid id PK
        string session_id
    }

    CART_ITEM {
        uuid id PK
        uuid cart_id FK
        uuid sku_id FK
        int quantity
    }

    ORDER {
        uuid id PK
        string order_no
        string status
        decimal subtotal
        decimal shipping
        decimal total
        text shipping_address
        datetime created_at
        datetime updated_at
    }

    ORDER_ITEM {
        uuid id PK
        uuid order_id FK
        uuid sku_id FK
        int quantity
        decimal price
        string snapshot
    }

    CMS_PAGE {
        uuid id PK
        string slug
        string title
        text content
        datetime updated_at
    }
```

### 6.2 DDL 语句

```sql
-- 启用 UUID 扩展
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 商品表
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    base_price DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 商品图片表
CREATE TABLE product_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    url VARCHAR(500) NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- SKU 表
CREATE TABLE skus (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    sku_code VARCHAR(100) UNIQUE NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- SKU 属性表
CREATE TABLE sku_attributes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku_id UUID REFERENCES skus(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    value VARCHAR(100) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(sku_id, name)
);

-- 购物车表
CREATE TABLE carts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 购物车商品表
CREATE TABLE cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_id UUID REFERENCES carts(id) ON DELETE CASCADE,
    sku_id UUID REFERENCES skus(id),
    quantity INT NOT NULL CHECK (quantity > 0),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(cart_id, sku_id)
);

-- 订单表
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_no VARCHAR(50) UNIQUE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    subtotal DECIMAL(10, 2) NOT NULL,
    shipping DECIMAL(10, 2) NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    shipping_address JSONB NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 订单商品表
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    sku_id UUID REFERENCES skus(id),
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    product_snapshot JSONB NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CMS 页面表
CREATE TABLE cms_pages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(100) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_skus_product_id ON skus(product_id);
CREATE INDEX idx_skus_sku_code ON skus(sku_code);
CREATE INDEX idx_sku_attributes_sku_id ON sku_attributes(sku_id);
CREATE INDEX idx_orders_order_no ON orders(order_no);
CREATE INDEX idx_cms_pages_slug ON cms_pages(slug);
```

### 6.3 初始化数据

```sql
-- 插入示例商品
INSERT INTO products (id, name, slug, description, base_price) VALUES
    ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', '经典棉质T恤', 'classic-cotton-tee', '采用100%精梳棉制成，舒适透气，四季皆宜。', 129.00),
    ('b2c3d4e5-f6a7-8901-bcde-f12345678901', '修身牛仔裤', 'slim-fit-jeans', '经典修身版型，弹力面料，舒适有型。', 299.00),
    ('c3d4e5f6-a7b8-9012-cdef-123456789012', '真皮手提包', 'leather-handbag', '头层牛皮制作，简约设计，大容量空间。', 599.00),
    ('d4e5f6a7-b8c9-0123-def1-234567890123', '休闲运动鞋', 'casual-sneakers', '轻量透气网面，缓震鞋底，适合日常穿着。', 359.00);

-- 插入商品图片
INSERT INTO product_images (product_id, url, sort_order) VALUES
    ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=white%20cotton%20t-shirt%20product%20photography%20on%20plain%20background&image_size=square_hd', 0),
    ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=white%20tshirt%20back%20view%20product%20photo&image_size=square_hd', 1),
    ('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=blue%20slim%20fit%20jeans%20product%20photography&image_size=square_hd', 0),
    ('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=jeans%20detail%20stitching%20close%20up%20product%20photo&image_size=square_hd', 1),
    ('c3d4e5f6-a7b8-9012-cdef-123456789012', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=brown%20leather%20handbag%20luxury%20product%20photography&image_size=square_hd', 0),
    ('c3d4e5f6-a7b8-9012-cdef-123456789012', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=leather%20bag%20interior%20detail%20product%20photo&image_size=square_hd', 1),
    ('d4e5f6a7-b8c9-0123-def1-234567890123', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=white%20casual%20sneakers%20product%20photography&image_size=square_hd', 0),
    ('d4e5f6a7-b8c9-0123-def1-234567890123', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sneakers%20sole%20detail%20product%20photo&image_size=square_hd', 1);

-- 插入 SKU
INSERT INTO skus (id, product_id, sku_code, price, stock) VALUES
    ('sku001-ws', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'TEE-WHT-S', 129.00, 50),
    ('sku002-wm', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'TEE-WHT-M', 129.00, 45),
    ('sku003-wl', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'TEE-WHT-L', 129.00, 30),
    ('sku004-bs', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'TEE-BLK-S', 129.00, 40),
    ('sku005-bm', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'TEE-BLK-M', 129.00, 35),
    ('sku006-bl', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'TEE-BLK-L', 129.00, 25),
    ('sku007-j28', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'JEAN-BLU-28', 299.00, 20),
    ('sku008-j30', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'JEAN-BLU-30', 299.00, 25),
    ('sku009-j32', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'JEAN-BLU-32', 299.00, 15),
    ('sku010-bb', 'c3d4e5f6-a7b8-9012-cdef-123456789012', 'BAG-BRN', 599.00, 10),
    ('sku011-bk', 'c3d4e5f6-a7b8-9012-cdef-123456789012', 'BAG-BLK', 599.00, 12),
    ('sku012-sw40', 'd4e5f6a7-b8c9-0123-def1-234567890123', 'SHOE-WHT-40', 359.00, 18),
    ('sku013-sw41', 'd4e5f6a7-b8c9-0123-def1-234567890123', 'SHOE-WHT-41', 359.00, 22),
    ('sku014-sw42', 'd4e5f6a7-b8c9-0123-def1-234567890123', 'SHOE-WHT-42', 359.00, 16),
    ('sku015-sw43', 'd4e5f6a7-b8c9-0123-def1-234567890123', 'SHOE-WHT-43', 359.00, 8);

-- 插入 SKU 属性
INSERT INTO sku_attributes (sku_id, name, value) VALUES
    ('sku001-ws', 'size', 'S'), ('sku001-ws', 'color', '白色'),
    ('sku002-wm', 'size', 'M'), ('sku002-wm', 'color', '白色'),
    ('sku003-wl', 'size', 'L'), ('sku003-wl', 'color', '白色'),
    ('sku004-bs', 'size', 'S'), ('sku004-bs', 'color', '黑色'),
    ('sku005-bm', 'size', 'M'), ('sku005-bm', 'color', '黑色'),
    ('sku006-bl', 'size', 'L'), ('sku006-bl', 'color', '黑色'),
    ('sku007-j28', 'size', '28'), ('sku007-j28', 'color', '蓝色'),
    ('sku008-j30', 'size', '30'), ('sku008-j30', 'color', '蓝色'),
    ('sku009-j32', 'size', '32'), ('sku009-j32', 'color', '蓝色'),
    ('sku010-bb', 'color', '棕色'),
    ('sku011-bk', 'color', '黑色'),
    ('sku012-sw40', 'size', '40'), ('sku012-sw40', 'color', '白色'),
    ('sku013-sw41', 'size', '41'), ('sku013-sw41', 'color', '白色'),
    ('sku014-sw42', 'size', '42'), ('sku014-sw42', 'color', '白色'),
    ('sku015-sw43', 'size', '43'), ('sku015-sw43', 'color', '白色');

-- 插入 CMS 页面
INSERT INTO cms_pages (slug, title, content) VALUES
    ('home', '首页', '{"hero":{"title":"发现美好生活","subtitle":"精选品质商品，为您的生活添彩"},"featuredTitle":"精选商品"}'),
    ('about', '关于我们', '{"title":"关于我们","content":"我们致力于为客户提供优质的商品和卓越的购物体验。","mission":"让每一次购物都充满惊喜","team":["产品团队","技术团队","客服团队"]}');
```

