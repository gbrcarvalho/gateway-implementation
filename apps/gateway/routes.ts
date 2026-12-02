export const routes = {
  auth: {
    $: 'auth',
    login: {
      $: 'login',
      destinyPort: '4002',
      gatewayPort: '4001',
      destiny: 'http://localhost:4002/user/login', // USERS_URL + login_route
      gateway: 'http://localhost:4001/auth/login'
    },
    register: {
      $: 'register',
      destinyPort: '4002',
      gatewayPort: '4001',
      destiny: 'http://localhost:4002/user/register',
      gateway: 'http://localhost:4001/auth/register'
    },
    forgotPassword: {
      $: 'forgot-password',
      destinyPort: '4002',
      gatewayPort: '4001',
      destiny: 'http://localhost:4002/user/forgot-password',
      gateway: 'http://localhost:4001/auth/forgot-password'
    },
    resetPassword: {
      $: 'reset-password',
      destinyPort: '4002',
      gatewayPort: '4001',
      destiny: 'http://localhost:4002/user/reset-password',
      gateway: 'http://localhost:4001/auth/reset-password'
    },
    logout: {
      $: 'logout',
      gateway: 'http://localhost:4001/auth/logout'
    }
  }
} as const
