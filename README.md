# Teddy AI - AI Maturity Audit Dashboard

A comprehensive AI maturity assessment platform with admin dashboard for managing users and providing feedback.

## Features

### User Features
- **AI Maturity Assessment**: 13-question survey covering 8 key dimensions
- **Interactive Dashboard**: Visual analytics with charts and scores
- **Dimension Analysis**: Deep-dive into each AI maturity dimension
- **Action Items**: Track progress with customizable action items
- **Admin Feedback**: Receive personalized feedback from administrators

### Admin Features
- **User Management**: View, edit, and manage all user accounts
- **Analytics Dashboard**: Comprehensive insights across all users
- **User Detail View**: Complete user data with charts and timeline
- **Comments System**: Leave feedback visible to users
- **Data Editing**: Modify user profiles, surveys, and scores
- **Impersonation Mode**: View dashboard as any user

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Backend**: Supabase (PostgreSQL + Auth)
- **Charts**: Recharts
- **Styling**: Tailwind CSS
- **State Management**: React Hooks

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- Supabase account

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd teddy-ai-DASHBOARD
```

2. Install dependencies:
```bash
npm install
```

3. Set up Supabase:
   - Create a new Supabase project
   - Update `/services/supabase.ts` with your Supabase URL and anon key
   - Run the SQL scripts in order:
     - `enable-rls-clean.sql` - Sets up security policies
     - `create-comments-clean.sql` - Creates comments system

4. Start the development server:
```bash
npm run dev
```

5. Open [http://localhost:3001](http://localhost:3001)

## Database Schema

### Tables
- `profiles` - User profiles with admin flag
- `business_contexts` - Company information and metrics
- `audit_responses` - Individual question responses
- `audit_history` - Score snapshots over time
- `action_items` - User action items per dimension
- `admin_comments` - Admin feedback for users

## Admin Access

**Default Admin Credentials:**
- Email: `admin@admin.com`
- Password: `password`

To add more admins, update the `ADMIN_EMAILS` array in `/services/mockDb.ts`:
```typescript
const ADMIN_EMAILS = ['admin@admin.com', 'your-email@example.com'];
```

## Security

- Row Level Security (RLS) enabled on all tables
- Admins have full access via `is_admin_user()` function
- Regular users can only access their own data
- No sensitive data in codebase (all via Supabase)

## Build for Production

```bash
npm run build
```

## Project Structure

```
teddy-ai-DASHBOARD/
├── components/          # React components
│   ├── Landing.tsx      # Landing/login page
│   ├── Survey.tsx       # Assessment questionnaire
│   ├── Dashboard.tsx    # User dashboard
│   ├── AdminDashboard.tsx        # Admin analytics
│   ├── AdminUserList.tsx         # User management table
│   ├── AdminUserDetail.tsx       # Comprehensive user view
│   ├── AdminUserEditor.tsx       # Data editing interface
│   └── CommentsWidget.tsx        # User feedback display
├── services/            # API services
│   ├── supabase.ts      # Supabase client
│   ├── mockDb.ts        # User data operations
│   └── adminDb.ts       # Admin operations
├── types.ts             # TypeScript interfaces
├── constants.ts         # Survey questions & dimensions
└── App.tsx              # Main app router

```

## Contributing

This is a private project. For issues or feature requests, contact the maintainer.

## License

Proprietary - All rights reserved
