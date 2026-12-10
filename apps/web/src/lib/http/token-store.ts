/** Plain in-memory token holder — axios-client reads/writes it without importing React context. */
let accessToken: string | null = null
let refreshToken: string | null = null

export const tokenStore = {
  get accessToken() {
    return accessToken
  },
  get refreshToken() {
    return refreshToken
  },
  set(tokens: { accessToken: string; refreshToken: string }) {
    accessToken = tokens.accessToken
    refreshToken = tokens.refreshToken
  },
  clear() {
    accessToken = null
    refreshToken = null
  },
}
