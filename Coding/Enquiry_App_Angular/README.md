# Enquiry App Angular

Angular 18 standalone application for enquiry management with:

- Real backend login flow (`admin` / `agent`)
- Auth-guarded routes
- Enquiry CRUD and filter integration
- Category CRUD integration
- Status CRUD integration
- Dashboard summary

## Run

```bash
npm install
npm start
```

App runs at `http://localhost:4200`.

## API Host Configuration

- This project uses direct API calls (no Angular proxy).
- Current backend host:
  - `http://localhost:5000`
- To change backend host, update `apiBaseUrl` in:

- [`src/environments/environment.development.ts`](./src/environments/environment.development.ts)
- [`src/environments/environment.production.ts`](./src/environments/environment.production.ts)
- [`src/environments/environment.ts`](./src/environments/environment.ts)

## Real Backend

Node.js + MySQL backend has been added under:

- [`backend/README.md`](./backend/README.md)

Follow that README for:

- DB setup
- manual SQL execution flow
- backend run steps
- API flow
- endpoint documentation

## Login Credentials

- `admin@enquiry.com / admin123`
- `agent@enquiry.com / agent123`

## API Endpoints Integrated

Base path used in code: `/api/Enquiry` (configured in `src/app/services/enquiry-api.service.ts`).

- `POST /filter-enquiries`
- `GET /get-enquiries`
- `GET /get-enquiry/{id}`
- `POST /create-enquiry`
- `PUT /update-enquiry/{id}`
- `DELETE /delete-enquiry/{id}`
- `GET /get-categories`
- `POST /create-category`
- `PUT /update-category/{id}`
- `DELETE /delete-category/{id}`
- `GET /get-statuses`
- `POST /create-status`
- `PUT /update-status/{id}`
- `DELETE /delete-status/{id}`
