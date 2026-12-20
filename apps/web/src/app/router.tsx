import { createBrowserRouter } from 'react-router';
import { ActivityDetailPage } from '../features/activities/ActivityDetailPage.js';
import { ActivityFullPage } from '../features/activities/ActivityFullPage.js';
import { CreateActivityPage } from '../features/activities/CreateActivityPage.js';
import { EditActivityPage } from '../features/activities/EditActivityPage.js';
import { JoinSuccessPage } from '../features/activities/JoinSuccessPage.js';
import { ReportsPage } from '../features/admin/ReportsPage.js';
import { CheckEmailPage } from '../features/auth/CheckEmailPage.js';
import { ActivityChatPage } from '../features/chat/ActivityChatPage.js';
import { LoginPage } from '../features/auth/LoginPage.js';
import { RegisterPage } from '../features/auth/RegisterPage.js';
import { VerifyEmailPage } from '../features/auth/VerifyEmailPage.js';
import { DiscoverPage } from '../features/discover/DiscoverPage.js';
import { SearchPage } from '../features/discover/SearchPage.js';
import { ConversationPage } from '../features/inbox/ConversationPage.js';
import { ConversationsPage } from '../features/inbox/ConversationsPage.js';
import { ConnectionRequestsPage } from '../features/people/ConnectionRequestsPage.js';
import { DiscoverStudentsPage } from '../features/people/DiscoverStudentsPage.js';
import { StudentProfilePage } from '../features/people/StudentProfilePage.js';
import { NotificationsPage } from '../features/notifications/NotificationsPage.js';
import { MyPlansPage } from '../features/plans/MyPlansPage.js';
import { EditProfilePage } from '../features/profile/EditProfilePage.js';
import { MyProfilePage } from '../features/profile/MyProfilePage.js';
import { AppShell } from './layouts/AppShell.js';
import { AuthLayout } from './layouts/AuthLayout.js';
import { NotFoundPage } from './NotFoundPage.js';
import { RequireAdmin } from './RequireAdmin.js';
import { RequireAuth } from './RequireAuth.js';

// Route table (docs/architecture.md §12.2).
export const router = createBrowserRouter([
  // Public: registration and login (FR10).
  {
    element: <AuthLayout />,
    children: [
      { path: 'login', handle: { title: 'Log in' }, element: <LoginPage /> },
      { path: 'register', handle: { title: 'Create account' }, element: <RegisterPage /> },
      {
        path: 'register/check-email',
        handle: { title: 'Check your email' },
        element: <CheckEmailPage />,
      },
      { path: 'verify-email', handle: { title: 'Verify email' }, element: <VerifyEmailPage /> },
    ],
  },
  // Everything else needs a logged-in student.
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, handle: { title: 'Discover' }, element: <DiscoverPage /> },
          { path: 'search', handle: { title: 'Search activities' }, element: <SearchPage /> },
          { path: 'plans', handle: { title: 'My plans' }, element: <MyPlansPage /> },
          { path: 'inbox', handle: { title: 'Inbox' }, element: <ConversationsPage /> },
          {
            path: 'inbox/:userId',
            handle: { title: 'Conversation' },
            element: <ConversationPage />,
          },
          {
            path: 'notifications',
            handle: { title: 'Notifications' },
            element: <NotificationsPage />,
          },
          { path: 'profile', handle: { title: 'Profile' }, element: <MyProfilePage /> },
          { path: 'profile/edit', handle: { title: 'Edit profile' }, element: <EditProfilePage /> },
          {
            path: 'users/:id',
            handle: { title: 'Student profile' },
            element: <StudentProfilePage />,
          },
          { path: 'people', handle: { title: 'Meet Spartans' }, element: <DiscoverStudentsPage /> },
          {
            path: 'people/requests',
            handle: { title: 'Connection requests' },
            element: <ConnectionRequestsPage />,
          },
          {
            path: 'activities/new',
            handle: { title: 'Create activity' },
            element: <CreateActivityPage />,
          },
          {
            path: 'activities/:id',
            handle: { title: 'Activity' },
            element: <ActivityDetailPage />,
          },
          {
            path: 'activities/:id/edit',
            handle: { title: 'Edit activity' },
            element: <EditActivityPage />,
          },
          {
            path: 'activities/:id/joined',
            handle: { title: "You're in" },
            element: <JoinSuccessPage />,
          },
          {
            path: 'activities/:id/full',
            handle: { title: 'Activity full' },
            element: <ActivityFullPage />,
          },
          {
            path: 'activities/:id/chat',
            handle: { title: 'Group chat' },
            element: <ActivityChatPage />,
          },
          {
            element: <RequireAdmin />,
            children: [
              { path: 'admin/reports', handle: { title: 'Reports' }, element: <ReportsPage /> },
            ],
          },
          { path: '*', handle: { title: 'Page not found' }, element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
