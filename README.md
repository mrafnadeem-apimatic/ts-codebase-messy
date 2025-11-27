# Messy Legacy TypeScript App

This is an intentionally messy legacy-style application built with NestJS (backend) and Angular (frontend). The codebase contains various anti-patterns and legacy code smells that make it difficult to add new features.

## Features

- Carousel component displaying items (top 30% of page)
- Item detail view with image and Buy Now button (bottom 70% of page)
- Click on carousel item to view details

## Running the Application

### Backend (NestJS)

1. **Set up environment variables:**
   ```bash
   cd backend
   cp .env.example .env
   ```
   
   Then edit `.env` and add your PayPal credentials:
   ```
   PAYPAL_CLIENT_ID=your_paypal_client_id_here
   PAYPAL_CLIENT_SECRET=your_paypal_client_secret_here
   PAYPAL_ENVIRONMENT=Sandbox
   ```
   
   Get your PayPal credentials from: https://developer.paypal.com/dashboard/

2. **Install dependencies and run:**
   ```bash
   npm install
   npm run dev
   ```

Backend runs on http://localhost:3000

### Frontend (Angular)

```bash
cd frontend
npm install
npm start
```

Frontend runs on http://localhost:4200

## Code Quality Issues (Intentional)

This codebase intentionally contains:
- Magic numbers and hardcoded values
- No type safety (extensive use of `any`)
- Mixed concerns and responsibilities
- Inconsistent naming conventions
- No error handling
- Tight coupling between components
- Inline styles instead of proper CSS
- No proper state management
- Direct DOM manipulation
- No validation
- Hardcoded URLs and configuration

## Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── main.ts
│   │   ├── app.module.ts
│   │   ├── items.controller.ts
│   │   └── items.service.ts
│   ├── package.json
│   └── tsconfig.json
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── app.component.ts
    │   │   ├── app.module.ts
    │   │   ├── carousel.component.ts
    │   │   ├── item-detail.component.ts
    │   │   └── item.service.ts
    │   ├── index.html
    │   ├── main.ts
    │   └── styles.css
    ├── package.json
    ├── angular.json
    └── tsconfig.json
```

