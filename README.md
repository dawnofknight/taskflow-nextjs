# Task Management Application

A full-stack task management application built with Next.js 13, featuring authentication, CRUD operations, and a modern UI. Fully containerized with Docker for easy deployment.

## 🚀 Features

### Core Functionality

- **User Authentication**: JWT-based authentication with secure password hashing (bcrypt)
- **Task Management**: Complete CRUD operations (Create, Read, Update, Delete)
- **Task Filtering**: Filter tasks by status (All, Active, Completed)
- **Real-time Updates**: State management with React Context API
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Form Validation**: Type-safe forms with React Hook Form and Zod

### Technical Features

- **Server Components**: Next.js 13 App Router with React Server Components
- **Database**: SQLite with Prisma ORM for type-safe database access
- **Authentication Persistence**: Token-based auth with localStorage
- **Modern UI**: Custom component library built on Radix UI primitives
- **Docker Support**: Production and development containers with hot reload
- **Database Seeding**: Pre-configured mock users and sample data

## 📋 Tech Stack

### Frontend

- **Framework**: Next.js 13.5.6 (App Router)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 3
- **UI Components**: Radix UI primitives (@radix-ui/react-\*)
- **Forms**: React Hook Form 7.48.2
- **Validation**: Zod 3.22.4
- **HTTP Client**: Axios 1.6.2
- **Icons**: Lucide React

### Backend

- **Runtime**: Node.js 18
- **Database**: SQLite
- **ORM**: Prisma 5.7.1
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **API**: Next.js API Routes

### DevOps

- **Containerization**: Docker with multi-stage builds
- **Orchestration**: Docker Compose
- **Package Manager**: pnpm
- **Process Manager**: Built-in Next.js standalone

## 🏗️ Project Structure

```
test-project/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Database seeding script
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── api/               # API routes
│   │   │   ├── auth/          # Authentication endpoints
│   │   │   └── tasks/         # Task CRUD endpoints
│   │   ├── dashboard/         # Protected dashboard pages
│   │   ├── login/             # Login page
│   │   └── signup/            # Signup page
│   ├── components/            # React components
│   │   ├── auth/              # Authentication forms
│   │   ├── tasks/             # Task management components
│   │   └── ui/                # Reusable UI components
│   ├── lib/
│   │   ├── services/          # Context providers (Auth, Tasks)
│   │   ├── hooks/             # Custom React hooks
│   │   ├── utils/             # Utility functions
│   │   ├── auth.ts            # Auth utilities
│   │   ├── db.ts              # Database connection
│   │   └── validations.ts     # Zod schemas
│   └── types/                 # TypeScript type definitions
├── docker-compose.yml         # Docker orchestration
├── Dockerfile                 # Production container
├── Dockerfile.dev             # Development container
├── docker-entrypoint.sh       # Container initialization
├── Makefile                   # Docker command shortcuts
└── DOCKER.md                  # Docker documentation

```

## 🚀 Quick Start

### Prerequisites

- Docker and Docker Compose (recommended)
- OR Node.js 18+ and pnpm (for local development)

### Option 1: Docker (Recommended)

```bash
# Copy environment variables
cp .env.example .env

# Build and start production server
make build
make up

# OR start development server with hot reload
make up-dev

# View logs
make logs

# Stop containers
make down
```

Access the application at http://localhost:3000

### Option 2: Local Development

```bash
# Install dependencies
pnpm install

# Set up database
npx prisma generate
npx prisma db push

# Seed database with sample data
pnpm db:seed

# Start development server
pnpm dev
```

## 👤 Default Credentials

After seeding the database, you can login with:

- **Admin User**

  - Email: `admin@example.com`
  - Password: `admin123`

- **Regular User**
  - Email: `user@example.com`
  - Password: `password123`

## 🐳 Docker Commands

All Docker operations can be done via the Makefile:

```bash
make help          # Show all available commands
make build         # Build Docker images
make up            # Start production server
make up-dev        # Start development server
make logs          # View production logs
make logs-dev      # View development logs
make restart       # Restart containers
make down          # Stop containers
make clean         # Remove containers and volumes
make seed          # Seed database
make shell         # Open container shell
make prisma-studio # Open Prisma Studio UI
make rebuild       # Clean rebuild
```

See [DOCKER.md](./DOCKER.md) for detailed Docker documentation.

## 📦 Available Scripts

```bash
pnpm dev           # Start development server
pnpm build         # Build for production
pnpm start         # Start production server
pnpm lint          # Run ESLint
pnpm test          # Run tests
pnpm test:watch    # Run tests in watch mode
pnpm db:seed       # Seed database with sample data
```

## 🔐 Authentication Flow

1. **Login/Signup**: User submits credentials via forms
2. **Token Generation**: Server validates credentials and issues JWT token
3. **Storage**: Token stored in localStorage with user data
4. **API Requests**: Token included in Authorization header
5. **Protected Routes**: Middleware validates token on protected pages
6. **Auto-logout**: Invalid/expired tokens trigger automatic logout

## 📊 Database Schema

### User Model

```prisma
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  password  String
  name      String?
  tasks     Task[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### Task Model

```prisma
model Task {
  id          Int      @id @default(autoincrement())
  title       String
  description String?
  status      String   @default("pending")
  userId      Int
  user        User     @relation(fields: [userId], references: [id])
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

## 🎨 Component Architecture

### Context Providers

- **AuthContext**: Manages authentication state and operations
- **TasksContext**: Manages task state and CRUD operations

### Key Components

- **LoginForm/SignupForm**: Authentication forms with validation
- **TaskCreationForm**: Modal form for creating tasks
- **TaskEditingModal**: Modal form for editing tasks
- **TaskListView**: Displays tasks with filtering and actions
- **Layout**: Navigation and common layout structure

## 🔧 Environment Variables

Create a `.env` file with:

```env
# Database
DATABASE_URL="file:./dev.db"

# JWT Secret (change in production)
JWT_SECRET="your-super-secret-jwt-key-change-in-production"

# Optional: Seed database on startup
SEED_DB=true
```

## 🚢 Production Deployment

### Docker Production Build

```bash
# Build production image
docker-compose build app

# Start production container
docker-compose up -d app

# Check logs
docker-compose logs -f app
```

### Environment Setup

1. Set strong `JWT_SECRET` in production
2. Configure proper `DATABASE_URL` for production database
3. Set `SEED_DB=false` to disable auto-seeding
4. Use volume mounts for database persistence

### Health Checks

- Application: http://localhost:3000
- API Health: http://localhost:3000/api/auth/user
- Database: Access via `make prisma-studio`

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch
```

## 🛠️ Development Workflow

1. **Start Development**: `make up-dev` or `pnpm dev`
2. **Make Changes**: Edit files in `src/`
3. **Hot Reload**: Changes auto-reload in browser
4. **View Logs**: `make logs-dev` or check terminal
5. **Database Changes**: Update `schema.prisma`, run `prisma db push`
6. **Test Changes**: Access at http://localhost:3000

## 📝 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/user` - Get current user (protected)

### Tasks

- `GET /api/tasks` - Get all user tasks (protected)
- `POST /api/tasks` - Create new task (protected)
- `GET /api/tasks/[id]` - Get single task (protected)
- `PUT /api/tasks/[id]` - Update task (protected)
- `DELETE /api/tasks/[id]` - Delete task (protected)

## 🐛 Troubleshooting

### Docker Issues

```bash
# Clean rebuild
make clean
make rebuild

# Check container status
make status

# View detailed logs
make logs
```

### Database Issues

```bash
# Reset database
docker-compose down -v
docker-compose up -d app

# Re-seed database
make seed
```

### Port Conflicts

If port 3000 is in use, edit `docker-compose.yml`:

```yaml
ports:
  - "3001:3000" # Change 3001 to any available port
```

## 📄 License

This project is private and proprietary.

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📧 Support

For issues or questions, please create an issue in the repository.

---

Built with ❤️ using Next.js, Prisma, and Docker
