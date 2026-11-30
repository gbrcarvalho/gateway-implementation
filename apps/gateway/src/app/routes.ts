export const routes = {
  auth: {
    $: 'auth',
    login: {
      $: 'login',
      destinyPort: '4002',
      gatewayPort: '4001',
      destiny: 'http://localhost:4002/users/login', // USERS_URL + login_route
      gateway: 'http://localhost:4001/auth/login'
    }
  }
} as const
