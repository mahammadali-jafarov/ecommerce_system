# Laboratoriya İşi 6: E-ticarət Sistemi Arxitekturası

## 1. Monolit vs Mikroservis Yanaşmalarının Müqayisəsi

### Monolit Arxitektura
- **Tərif**: Bütün funksiyalar bir tək proqram prosesində birləşdirilir
- **Üstünlükləri**:
  - Sadə deployment
  - Daha az şəbəkə gecikməsi
  - İlkin inkişaf sürətlisi
  - Debugging asandır
- **Çatışmazlıqları**:
  - Miqyaslanması çətindir
  - Bir hissənin xətası bütün sistemi poza bilər
  - Texnologiya dəyişdirmə çətin
  - Böyük codebase idarə edilməsi çətindir

### Mikroservis Arxitektura
- **Tərif**: Hər xidmət müstəqil prosesdə və verilənlər bazasında işləyir
- **Üstünlükləri**:
  - Müstəqil miqyaslanma
  - Xətaya daha davam qabiliyyətli
  - Texnologiya seçim azadlığı
  - Komanda müstəqilliyi
- **Çatışmazlıqları**:
  - Kompleks deployment
  - Şəbəkə gecikməsi artır
  - Verilənlər tutarlılığı çətin
  - Operational overhead yüksəkdir

### E-ticarət Sistemi üçün Seçim: **Modular Monolit + Servis Yönü**

Böyüməsi ilə birlikdə, ilkin etapda modul əsaslı monolit arxitektura seçilmişdir. Bu sistem, birgə verilənlər bazası ilə işləyərkən, müstəqil modullar vasitəsilə strukturlandırılmışdır.

---

## 2. Əsas Modulların Siyahısı

E-ticarət sistemi aşağıdakı əsas modullardan ibarətdir:

1. **User Management (İstifadəçi İdarəsi)**
   - Qeydiyyat, giriş, profil idarəsi
   - Səlahiyyətlər və roller
   
2. **Product Catalog (Məhsul Kataloqu)**
   - Məhsulların əlavə edilməsi və redaktəsi
   - Kateqoriya idarəsi
   - Axtarış və filtər

3. **Shopping Cart (Alış Səbəti)**
   - Məhsulların səbətə əlavə/silmə
   - Kəmiyyət dəyişdirmə
   - Vəziyyət idarəsi

4. **Order Management (Sifariş İdarəsi)**
   - Sifariş yaradılması
   - Vəziyyət izləməsi
   - Sifariş tarixi

5. **Payment Processing (Ödəniş Emalı)**
   - Ödəniş metodlarının idarəsi
   - Ödəniş keçərmə
   - Tranzaksiya qeydi

6. **Inventory Management (Ehtiyat İdarəsi)**
   - Stok izləməsi
   - Ehtiyat yeniləmə
   - Low-stock alerts

7. **Shipping Management (Göndəriş İdarəsi)**
   - Göndəriş metodları
   - Sifariş izləməsi
   - Çatdırılma hesablanması

8. **Notification Service (Bildirişlər)**
   - Email bildirişləri
   - SMS bildirişləri
   - In-app bildirişləri

9. **Admin Dashboard (Admin Paneli)**
   - Sistem statistikası
   - İstifadəçi idarəsi
   - Sifariş idarəsi

---

## 3. Seçilmiş Arxitektura Modeli

### **Modular Monolit + Servis Yönü (Layered Architecture)**

```
┌─────────────────────────────────────┐
│      Presentation Layer (UI)        │
│  (Web Frontend, Mobile Frontend)    │
└─────────────────────────────────────┘
                ↓
┌─────────────────────────────────────┐
│      API Gateway & Controllers      │
│     (REST API Entry Points)         │
└─────────────────────────────────────┘
                ↓
┌─────────────────────────────────────┐
│    Business Logic Layer (BLL)       │
│   (Services, Use Cases, Rules)      │
└─────────────────────────────────────┘
                ↓
┌─────────────────────────────────────┐
│   Data Access Layer (DAL/Repo)      │
│   (Repository, Query Handlers)      │
└─────────────────────────────────────┘
                ↓
┌─────────────────────────────────────┐
│     Database Layer (PostgreSQL)     │
└─────────────────────────────────────┘
```

### Seçim Arqumenti

1. **İlkin Sadəlik**: Böyümə aşamalarında monolit bəsdir, kompleks deployment infrastrukturu lazım deyil
2. **Mütəşəkkil Strukturu**: Modullar ayrılıb, keçiş mikroservislərə asandır
3. **Özəl Balans**: Təkə başlang pada mikroservislərin yaratdığı overhead-dən qaçılır
4. **Qorunaqlılıq**: Verilənlər tutarlılığı, tranzaksiyalar asandır
5. **Texnologi Seçkinliyi**: Python + Django/FastAPI + PostgreSQL kombinasiyası sübut olunmuşdur

---

## 4. Komponent Diaqramı (Mermaid)

```mermaid
graph TB
    subgraph UI["👥 Presentation Layer"]
        WEB["Web Browser"]
        MOBILE["Mobile App"]
    end
    
    subgraph GATEWAY["🌐 API Gateway"]
        REST["REST API"]
    end
    
    subgraph SERVICE["⚙️ Service Layer"]
        USER["👤 User Service"]
        CATALOG["📦 Catalog Service"]
        CART["🛒 Cart Service"]
        ORDER["📋 Order Service"]
        PAYMENT["💳 Payment Service"]
        INVENTORY["📊 Inventory Service"]
        SHIPPING["🚚 Shipping Service"]
        NOTIFY["🔔 Notification Service"]
        ADMIN["👨‍💼 Admin Service"]
    end
    
    subgraph REPO["🗂️ Repository Layer"]
        REPO_USER["User Repo"]
        REPO_CATALOG["Catalog Repo"]
        REPO_ORDER["Order Repo"]
        REPO_PAYMENT["Payment Repo"]
        REPO_INVENTORY["Inventory Repo"]
        REPO_SHIPPING["Shipping Repo"]
    end
    
    subgraph DATA["💾 Data Layer"]
        DB["PostgreSQL"]
        CACHE["Redis Cache"]
    end
    
    WEB --> REST
    MOBILE --> REST
    
    REST --> USER
    REST --> CATALOG
    REST --> CART
    REST --> ORDER
    REST --> PAYMENT
    REST --> INVENTORY
    REST --> SHIPPING
    REST --> ADMIN
    
    USER --> REPO_USER
    CATALOG --> REPO_CATALOG
    ORDER --> REPO_ORDER
    PAYMENT --> REPO_PAYMENT
    INVENTORY --> REPO_INVENTORY
    SHIPPING --> REPO_SHIPPING
    
    REPO_USER --> DB
    REPO_CATALOG --> DB
    REPO_ORDER --> DB
    REPO_PAYMENT --> DB
    REPO_INVENTORY --> DB
    REPO_SHIPPING --> DB
    
    ORDER --> NOTIFY
    PAYMENT --> NOTIFY
    SHIPPING --> NOTIFY
    
    CART --> INVENTORY
    ORDER --> INVENTORY
    
    ORDER --> PAYMENT
    
    DB --> CACHE
```

---

## 5. Modullar Arası Məlumat Axını (Data Flow)

### Tipik Alış Ssenari: Müştəri Sifariş Veriş Prosesi

```mermaid
sequenceDiagram
    participant User as Müştəri
    participant Frontend as Frontend
    participant API as REST API
    participant Cart as Cart Service
    participant Inventory as Inventory Svc
    participant Order as Order Service
    participant Payment as Payment Svc
    participant Notification as Notification Svc
    participant DB as Database
    
    User->>Frontend: Məhsulları seçir
    Frontend->>API: PUT /cart (məhsul əlavə et)
    API->>Cart: addToCart()
    Cart->>Inventory: checkStock()
    Inventory->>DB: query ehtiyat
    DB-->>Inventory: stok sayı
    Inventory-->>Cart: mövcuddur ✓
    Cart->>DB: save cart
    
    User->>Frontend: Sifariş ver (Checkout)
    Frontend->>API: POST /orders
    API->>Order: createOrder()
    Order->>Cart: getCart()
    Cart->>DB: fetch cart items
    Order->>Inventory: reserveStock()
    Inventory->>DB: update stock
    
    Order->>Payment: processPayment()
    Payment->>DB: save transaction
    Payment-->>Order: ödəniş uğurlu
    
    Order->>DB: update order status → PAID
    Order->>Notification: sendNotification()
    Notification->>DB: save notification
    Notification-->>User: Email/SMS göndər
    
    Order-->>API: Order ID + Status
    API-->>Frontend: Order Created ✓
    Frontend-->>User: Sifariş təsdiqləndi
```

### Məlumat Axını Adımlar

1. **Səbət Əlavə Etməsi**:
   - User → Frontend → Cart Service → Inventory Service → Database
   
2. **Sifariş Yaradılması**:
   - Cart Service → Order Service → Payment Service → Database
   
3. **Ödəniş Emalı**:
   - Order Service → Payment Service → Payment Gateway (External) → Database
   
4. **Ehtiyat Yeniləməsi**:
   - Order Service → Inventory Service → Database
   
5. **Bildirişlər**:
   - Order Service → Notification Service → External Services (Email/SMS)
   
6. **Göndəriş**:
   - Order Service → Shipping Service → External API (Logistics Provider)

---

## 6. Texnoloji Stack

- **Backend**: Python + FastAPI / Django
- **Frontend**: React.js / Vue.js
- **Database**: PostgreSQL
- **Cache**: Redis
- **Message Queue**: RabbitMQ (asynchronous operations üçün)
- **API**: REST + WebSocket (real-time updates)
- **Containerization**: Docker

---

## 7. Nəticə

"E-ticarət sistemi" **modular monolit** arxitektura ilə qurulacaqdır. Bu yanaşma ilkin mərhələdə sadəlik və işgüzarlik təmin edərkən, gələcəkdə mikroservislərə keçiş imkanını saxlayır. Modul əsaslı dizayn həm təkrarlılığı azaldır, həm də komanda müstəqilliyi artırır.

