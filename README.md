# TaskManager

A Team Task & Workload Manager built with a **Laravel API backend** and a **React (MUI) frontend**. Admins can create tasks, assign them to employees, and monitor progress across the team; employees get a personal dashboard to track and update the status of tasks assigned to them.

## Features

- **Role-based access** (Admin / Employee) powered by `spatie/laravel-permission`
- **Token authentication** via Laravel Sanctum
- **Admin dashboard** — task/employee summary counters and per-employee progress breakdown
- **Task management** — create, edit, delete, search, filter (status/priority/employee), and sort tasks
- **Task assignment** — assign a task to one or more employees
- **Employee portal** — employees see only their assigned tasks and can update task status
- Clean, custom UI theme (green/gold palette) built on Material UI

## Tech Stack

**Backend**
- PHP 8.3 / Laravel 13
- Laravel Sanctum (API tokens)
- spatie/laravel-permission (roles)
- MySQL (via XAMPP) or SQLite

**Frontend**
- React 19 + Vite
- Material UI (MUI) v6
- React Router v7
- Axios, Day.js

## Project Structure

```
TaskManager/
├── app/                      # Laravel application code
│   ├── Http/Controllers/Api/ # Auth, Task, User, Dashboard controllers
│   └── Models/                # Task, User
├── database/
│   ├── migrations/
│   └── seeders/                # RoleSeeder creates admin + sample employees
├── routes/api.php             # All API endpoints
├── taskmanager-frontend/      # Standalone React (Vite) app
│   └── src/
│       ├── pages/admin/       # Overview, Tasks, Employees
│       ├── pages/employee/    # Employee dashboard
│       ├── pages/auth/        # Login
│       └── context/           # Auth & Snackbar context
└── taskmanager.sql            # MySQL database dump (schema + seed data)
```

## Getting Started

### Prerequisites

- PHP 8.3+ and Composer
- Node.js 18+ and npm
- MySQL (e.g. via XAMPP) or SQLite

### 1. Backend setup (Laravel API)

```bash
cd TaskManager
composer install
cp .env.example .env
php artisan key:generate
```

Configure your database in `.env`. If using XAMPP/MySQL, import the provided dump directly and point `.env` at it:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=taskmanager
DB_USERNAME=root
DB_PASSWORD=
```

Then either import the SQL dump:

```bash
mysql -u root -p taskmanager < taskmanager.sql
```

...or run migrations + seeders instead of importing the dump:

```bash
php artisan migrate --seed
```

Start the API server:

```bash
php artisan serve
```

The API will be available at `http://localhost:8000/api`.

### 2. Frontend setup (React)

```bash
cd taskmanager-frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173` (default Vite port). It talks to the API at `http://localhost:8000/api` (configured in `src/assets/api.js`).

### Default seeded accounts

| Role     | Email                     | Password |
|----------|---------------------------|----------|
| Admin    | admin@taskmanager.test    | password |
| Employee | alice@taskmanager.test    | password |
| Employee | ben@taskmanager.test      | password |
| Employee | carla@taskmanager.test    | password |
| Employee | dave@taskmanager.test     | password |

## API Overview

| Method | Endpoint                        | Description                        | Role      |
|--------|----------------------------------|-------------------------------------|-----------|
| POST   | `/api/auth/login`                | Log in, returns token               | Public    |
| GET    | `/api/auth/me`                   | Get current user                    | Auth      |
| POST   | `/api/auth/logout`               | Revoke current token                | Auth      |
| GET    | `/api/users`                     | List employees                      | Admin     |
| GET    | `/api/dashboard/summary`         | Task/employee counters              | Admin     |
| GET    | `/api/dashboard/employee-progress` | Per-employee task breakdown       | Admin     |
| GET    | `/api/tasks`                     | List/search/filter/sort all tasks   | Admin     |
| POST   | `/api/tasks`                     | Create a task                       | Admin     |
| GET    | `/api/tasks/{task}`              | Show a task                         | Admin     |
| PUT    | `/api/tasks/{task}`              | Update a task                       | Admin     |
| DELETE | `/api/tasks/{task}`              | Delete a task                       | Admin     |
| GET    | `/api/my-tasks`                  | List tasks assigned to current user | Employee  |
| PATCH  | `/api/tasks/{task}/status`       | Update status of an assigned task   | Employee  |

All authenticated routes require a `Bearer` token from the login response.

## License

This project is open-sourced software. The underlying framework (Laravel) is licensed under the [MIT license](https://opensource.org/licenses/MIT).
