import '@testing-library/jest-dom/vitest'
import { vi } from 'vitest'

// Use jsdom storage rather than Node's experimental global web storage.
vi.stubGlobal('localStorage', window.localStorage)
