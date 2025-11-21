# Classroom Resource Usage Tracker - Vision Edition

A comprehensive full-stack application for managing classroom resources, bookings, and usage tracking with JWT authentication and computer vision detection placeholder integration.

## 🚀 Features

### Core Functionality
- **JWT Authentication**: Secure user registration and login with role-based access (Admin, Teacher, Student)
- **Resource Management**: Browse and search available classroom resources (projectors, laptops, tablets, whiteboards, lab equipment, rooms)
- **Smart Booking System**: Book resources with automatic conflict detection to prevent double-bookings
- **Usage Tracking**: Start and stop usage sessions with automatic duration calculation
- **Real-time Dashboard**: View resource availability, active bookings, and recent activity
- **CV Detection Endpoints**: Placeholder endpoints for future computer vision integration

### Tech Stack

#### Frontend
- **React 18** with TypeScript
- **Wouter** for client-side routing
- **TanStack Query v5** for data fetching and caching
- **Tailwind CSS** with Material Design aesthetic
- **Shadcn/ui** component library
- **Lucide React** icons

#### Backend
- **Node.js** with Express
- **PostgreSQL** database with Drizzle ORM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **TypeScript** for type safety

## 📋 Prerequisites

- Node.js 20.x or higher
- PostgreSQL database (automatically provisioned on Replit)

## 🛠️ Installation & Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

The database is automatically provisioned on Replit. For local development, copy `.env.example` to `.env` and configure your environment variables:

```bash
cp .env.example .env
```

Key environment variables:
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret key for JWT token signing (change in production!)
- `SESSION_SECRET`: Session secret key

### 3. Database Setup

Push the schema to your database:

```bash
npm run db:push
```

### 4. Seed the Database

Populate the database with sample data:

```bash
npm run seed
```

This creates:
- 4 test users (admin, teacher, student, maintenance)
- 4 sample rooms with different types
- 8 sample resources across rooms
- 5 sample bookings

### Test Accounts

Use these credentials to login:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@classroom.edu | password123 |
| Teacher | teacher@classroom.edu | password123 |
| Student | student@classroom.edu | password123 |
| Maintenance | maintenance@classroom.edu | password123 |
- 4 rooms (Science Lab, Computer Lab, Conference Room, Study Room)
- 8 resources (projectors, laptops, tablets, whiteboards, lab equipment)
- Sample bookings and usage logs

**Test Accounts:**
- **Admin**: admin@classroom.edu / password123
- **Teacher**: teacher@classroom.edu / password123
- **Student**: student@classroom.edu / password123

### 5. Start the Application

```bash
npm run dev
```

The application will start on port 5000:
- Frontend: http://localhost:5000
- Backend API: http://localhost:5000/api

## 📁 Project Structure

```
├── client/                    # Frontend React application
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── ui/           # Shadcn UI components
│   │   │   ├── ResourceCard.tsx
│   │   │   ├── BookingModal.tsx
│   │   │   └── ActivitySidebar.tsx
│   │   ├── lib/              # Utilities and configurations
│   │   │   ├── auth.tsx      # Authentication context
│   │   │   └── queryClient.ts # TanStack Query setup
│   │   ├── pages/            # Page components
│   │   │   ├── login.tsx
│   │   │   └── dashboard.tsx
│   │   ├── App.tsx           # Main app with routing
│   │   └── index.css         # Global styles
│   └── index.html
├── server/                    # Backend Express application
│   ├── middleware/           # Express middleware
│   │   └── auth.ts          # JWT authentication
│   ├── db.ts                # Database connection
│   ├── routes.ts            # API routes
│   ├── storage.ts           # Database operations
│   └── seeder.ts            # Database seeder
├── shared/                   # Shared types and schemas
│   └── schema.ts            # Drizzle ORM schema & Zod validation
└── README.md
```

## 🔒 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and receive JWT token

### Resources
- `GET /api/resources` - Get all resources
- `GET /api/resources/:id` - Get resource by ID

### Rooms
- `GET /api/rooms` - Get all rooms

### Bookings
- `GET /api/bookings` - Get user's bookings
- `GET /api/bookings/active` - Get active bookings
- `POST /api/bookings` - Create new booking
- `POST /api/bookings/check-conflict` - Check booking conflicts

### Usage Tracking
- `GET /api/usage/recent` - Get recent usage logs
- `POST /api/usage/start` - Start usage session
- `POST /api/usage/stop/:id` - Stop usage session

### Computer Vision (Placeholder)
- `POST /api/cv/detect-start` - CV detection for session start
- `POST /api/cv/detect-stop` - CV detection for session end

### Statistics
- `GET /api/stats/quick` - Get quick stats (total/available resources, active bookings)

### Reports
- `GET /api/reports` - Get all reports (future feature)

## 🔐 Authentication Flow

1. User registers or logs in via `/login` page
2. Backend generates JWT token (7-day expiration)
3. Token stored in localStorage
4. All API requests include `Authorization: Bearer <token>` header
5. Protected routes redirect to login if unauthenticated

## 🎨 Design System

The application follows Material Design principles with:

- **Colors**: Primary blue theme with status colors (green=available, amber=in-use, red=booked)
- **Typography**: Inter font family with clear hierarchy
- **Spacing**: Consistent 4/6/8/12 unit spacing
- **Components**: Elevated cards with subtle shadows and hover effects
- **Responsive**: Mobile-first design with breakpoints at md/lg

## 📊 Database Schema

### Main Tables
- **users**: User accounts with roles (admin/teacher/student)
- **rooms**: Physical classroom spaces
- **resources**: Equipment and materials (projectors, laptops, etc.)
- **bookings**: Resource reservations with conflict detection
- **usage_logs**: Actual usage tracking with duration
- **reports**: Analytics and usage summaries (future feature)

## 🔮 Future Enhancements

- **Real CV Integration**: Connect to OpenCV or TensorFlow.js for automatic resource detection
- **Advanced Reports**: Comprehensive analytics dashboard with charts and export functionality
- **Role-based Permissions**: Fine-grained access control for different user types
- **Real-time Notifications**: WebSocket-based updates for booking changes
- **Mobile App**: React Native companion app
- **Calendar Integration**: Sync with Google Calendar/Outlook
- **QR Code Check-in**: Quick resource check-in via QR scanning

## 🐛 Troubleshooting

### Database Issues
```bash
# Reset and recreate database schema
npm run db:push --force

# Re-seed the database
npm run seed
```

### Port Already in Use
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9
```

### Authentication Errors
- Ensure JWT_SECRET is set in environment variables
- Check that tokens aren't expired (7-day default)
- Clear localStorage and re-login

## 📝 Development Scripts

- `npm run dev` - Start development server (frontend + backend)
- `npm run build` - Build for production
- `npm run db:push` - Push database schema changes
- `npm run db:push --force` - Force push schema (destructive)
- `npm run seed` - Seed database with sample data

## 📄 License

MIT License - feel free to use this project for educational purposes.

## 👥 Contributors

Built as an MVP demonstration of a modern full-stack TypeScript application with authentication, real-time features, and extensible architecture.

---

**Note**: This is a development/demonstration project. For production deployment, ensure you:
1. Change JWT_SECRET to a strong random value
2. Enable HTTPS
3. Implement rate limiting
4. Add comprehensive error logging
5. Set up database backups
6. Configure CORS properly
7. Add input sanitization
8. Implement audit logging
