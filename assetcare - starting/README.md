# AssetCare PM - Preventive Maintenance Management

A modern SaaS-style Preventive Maintenance Management application built with Next.js 14, TypeScript, TailwindCSS, and shadcn/ui.

## Features

### 🔐 Authentication
- Professional login page with role selection (Worker/Manager)
- Form validation with helpful error messages
- Social login buttons (Google, GitHub)
- Password show/hide toggle
- Loading states and animations

### 👥 Role-Based Dashboards

#### Worker Dashboard
- Today's shift information with location and time
- Task management with status tracking
- Upcoming shifts calendar preview
- Quick actions for rescheduling and availability

#### Manager Dashboard
- **Modern Glass-morphism Design**: Gradient backgrounds with backdrop blur effects
- **Enhanced KPI Cards**: Total Equipment, Pending Tasks, Reschedule Requests, Worker Activity with hover animations
- **Interactive Charts**: Task completion by worker (bar chart), Equipment maintenance frequency (pie chart), Reschedule trends (area chart)
- **PM Calendar**: Drag & drop task scheduling with color-coded status (Pending=Yellow, Completed=Green, Overdue=Red)
- **Real-time Notifications**: Bell icon with unread count badge, detailed notification drawer
- **Enhanced Search**: Global search with real-time filtering for tasks, workers, equipment, vendors
- **Activity Feed**: Live updates of PM operations with type-based icons
- **Quick Actions Panel**: Direct access to equipment management, vendor management, PM templates, reports
- **Responsive Design**: Mobile-first with collapsible elements and touch-friendly interactions

### 🎨 Design System
- **Colors**: Blue 600 (Primary), Indigo 600 (Secondary), Gradient backgrounds, Professional accent colors
- **Typography**: Inter font for modern SaaS feel
- **Components**: shadcn/ui with custom glass-morphism styling
- **Charts**: Recharts with interactive hover effects and tooltips
- **Animations**: Framer Motion with staggered animations and micro-interactions
- **Layout**: Glass-morphism cards with backdrop blur, rounded edges, soft shadows
- **Responsive**: Mobile-first design with adaptive layouts and touch-friendly interactions
- **Accessibility**: ARIA labels, color contrast optimization, keyboard navigation

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **Components**: shadcn/ui + Radix UI
- **Animations**: Framer Motion
- **Charts**: Recharts
- **Icons**: Lucide React

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Authentication

The application uses Firebase Authentication with role-based access control. Users can sign up and be assigned Worker or Manager roles by company administrators.

## Project Structure

```
src/
├── app/
│   ├── (auth)/
│   │   └── login/          # Login page
│   ├── (dashboard)/
│   │   ├── worker/         # Worker dashboard
│   │   ├── manager/        # Manager dashboard
│   │   └── layout.tsx      # Dashboard layout
│   ├── globals.css         # Global styles
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Home redirect
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── layout/             # Layout components
│   └── dashboard/          # Dashboard components
│       ├── DashboardCard.tsx
│       ├── TeamStatus.tsx
│       ├── ReschedulePanel.tsx
│       ├── DashboardCharts.tsx
│       ├── ActivityFeed.tsx
│       └── PMScheduleHeatmap.tsx
├── context/
│   └── AuthContext.tsx     # Authentication context
├── lib/
│   └── utils.ts            # Utility functions
└── types/
    └── auth.ts             # TypeScript types
```

## Key Features Implemented

### Authentication System
- Firebase Authentication with role-based access control
- Context-based auth state management
- Role-based routing and access control

### Dashboard Components
- **DashboardCard**: Reusable KPI cards with trends
- **PMScheduleHeatmap**: Visual calendar showing task distribution
- **TeamStatus**: Worker progress tracking with avatars
- **ReschedulePanel**: Request approval workflow
- **DashboardCharts**: PM completion and task distribution charts
- **ActivityFeed**: Real-time PM activity updates
- **Sidebar**: PM-focused navigation (Equipment, Vendors, Templates)
- **Topbar**: PM-focused search, notifications, and profile

### Responsive Design
- Mobile-first approach
- Collapsible sidebar for smaller screens
- Responsive grid layouts
- Touch-friendly interactions

### Animations & UX
- Page transitions with Framer Motion
- Loading states and spinners
- Hover effects and micro-interactions
- Smooth sidebar collapse/expand

## Customization

### Theme Colors
Update the CSS variables in `src/app/globals.css`:
```css
:root {
  --primary: 238.7 83.5% 66.7%;     /* Indigo 600 */
  --secondary: 158.1 64.4% 51.6%;   /* Emerald 500 */
}
```

### Adding New Routes
1. Create new pages in `src/app/(dashboard)/`
2. Add navigation items to `Sidebar.tsx`
3. Update role-based access in `FirebaseAuthContext.tsx`

## Deployment

Build the application:
```bash
npm run build
npm start
```

The app is ready for deployment on Vercel, Netlify, or any Node.js hosting platform.

## License

MIT License - feel free to use this project for your own applications.