import { createBrowserRouter, Navigate } from 'react-router-dom'
import { RootLayout } from './root-layout'
import { QaPage } from '@/features/qa/pages/QaPage'
import { WikiPage } from '@/features/wiki/pages/WikiPage'
import { GraphPage } from '@/features/graph/pages/GraphPage'
import { StudyPage } from '@/features/study/pages/StudyPage'
import { AccountPage } from '@/features/account/pages/AccountPage'
import { SourcesPage } from '@/features/sources/pages/SourcesPage'
import { DesignLayout } from '@/features/design/DesignLayout'
import { ColorsPage } from '@/features/design/pages/ColorsPage'
import { InputPage } from '@/features/design/pages/InputPage'
import { DisplayPage } from '@/features/design/pages/DisplayPage'
import { FeedbackPage } from '@/features/design/pages/FeedbackPage'
import { NavigationPage } from '@/features/design/pages/NavigationPage'
import { GraphDocPage } from '@/features/design/pages/GraphDocPage'
import { KpaPage } from '@/features/design/pages/KpaPage'
import { PatternsPage } from '@/features/design/pages/PatternsPage'
import { DashboardPage } from '@/features/design/pages/DashboardPage'
import { SettingsPage } from '@/features/settings/pages/SettingsPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage'
import { LandingPage } from '@/features/landing/pages/LandingPage'
import { PromptsPage } from '@/features/prompts/pages/PromptsPage'
import { PromptEditorPage } from '@/features/prompts/pages/PromptEditorPage'
import { ModelsPage } from '@/features/models/pages/ModelsPage'
import { StoreLayout } from '@/features/store/StoreLayout'
import { CatalogPage } from '@/features/store/pages/CatalogPage'
import { PluginEditorPage } from '@/features/store/pages/PluginEditorPage'
import { WorkspaceHomePage } from '@/features/home/pages/WorkspaceHomePage'
import { NotFoundPage } from '@/features/errors/pages/NotFoundPage'

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/qa" replace /> },
  { path: '/welcome', element: <LandingPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  {
    element: <RootLayout />,
    children: [
      { path: 'qa', element: <QaPage /> },
      { path: 'wiki', element: <WikiPage /> },
      { path: 'graph', element: <GraphPage /> },
      { path: 'sources', element: <SourcesPage /> },
      { path: 'prompts', element: <PromptsPage /> },
      { path: 'prompts/new', element: <PromptEditorPage /> },
      { path: 'models', element: <ModelsPage /> },
      {
        path: 'design',
        element: <DesignLayout />,
        children: [
          { index: true, element: <Navigate to="colors" replace /> },
          { path: 'colors', element: <ColorsPage /> },
          { path: 'input', element: <InputPage /> },
          { path: 'navigation', element: <NavigationPage /> },
          { path: 'display', element: <DisplayPage /> },
          { path: 'feedback', element: <FeedbackPage /> },
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'graph', element: <GraphDocPage /> },
          { path: 'kpa', element: <KpaPage /> },
          { path: 'patterns', element: <PatternsPage /> },
        ],
      },
      { path: 'home', element: <WorkspaceHomePage /> },
      {
        path: 'store',
        element: <StoreLayout />,
        children: [
          { index: true, element: <Navigate to="plugins" replace /> },
          { path: 'plugins', element: <CatalogPage variant="plugins" /> },
          { path: 'mcps', element: <CatalogPage variant="mcps" /> },
          { path: 'skills', element: <CatalogPage variant="skills" /> },
        ],
      },
      { path: 'store/plugins/new', element: <PluginEditorPage /> },
      { path: 'study', element: <StudyPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'account', element: <AccountPage /> },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
