# goldemo 💰

> B2B Kuyumcu Platform — **React Frontend**. [goldb2b-backend](https://github.com/bartug/goldb2b-backend)'in web arayüzü.

OTP ile giriş yapan kuyumcular için ürün listeleme, sipariş oluşturma; admin için dashboard, ürün yönetimi, sipariş takibi.

## Tech Stack

| Katman | Teknoloji |
|--------|-----------|
| Framework | React 19 (Create React App) |
| Routing | react-router-dom v7 |
| HTTP | axios (interceptor + JWT refresh) |
| Styling | Tailwind CSS 3 + PostCSS |
| Icons | lucide-react |
| Testing | @testing-library/react, jest-dom |

## Klasör Yapısı

```
src/
├── App.js
├── pages/
│   ├── LoginPage.jsx         # OTP login
│   ├── admin/                # Admin paneli
│   └── user/                 # Kuyumcu sayfaları
├── components/
│   ├── layout/               # Header, Sidebar, Layout
│   └── ui/                   # Button, Modal, Card, vb.
├── api/
│   ├── axiosInstance.js      # base axios + interceptor
│   ├── authApi.js            # /auth/send-otp, /auth/verify
│   ├── adminApi.js
│   ├── productApi.js
│   ├── orderApi.js
│   ├── userApi.js
│   └── notificationApi.js
├── context/                  # Auth context, vb.
└── data/                     # static/mock data
```

## Hızlı Başlangıç

### 1. Bağımlılıkları yükle
```bash
npm install
```

### 2. `.env` dosyası oluştur
```env
REACT_APP_API_BASE_URL=http://localhost:8080/api
```

### 3. Geliştirme sunucusunu çalıştır
```bash
npm start
# → http://localhost:3000
```

Backend'i ayrı bir terminalde başlatmalısın → [goldb2b-backend](https://github.com/bartug/goldb2b-backend) README'sine bak.

## Build

```bash
npm run build
```

`build/` klasörü çıkarır → herhangi bir statik web sunucuyla deploy edilebilir.

## Test

```bash
npm test
```

## Sayfalar

**Kullanıcı (kuyumcu):**
- Login (OTP)
- Ürün listesi + detay
- Sipariş oluşturma
- Sipariş geçmişi

**Admin:**
- Dashboard (KPI'lar)
- Ürün yönetimi (CRUD)
- Sipariş yönetimi
- Bildirim gönderme

## Lisans

MIT
