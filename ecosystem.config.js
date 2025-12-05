module.exports = {
  apps: [{
    name: 'woonuxt-frontend',
    cwd: '/root/fe/woonuxt_base',
    script: 'npm',
    args: 'run preview',
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
      // IMPORTANT: This must be your production WordPress GraphQL endpoint
      // Update this to match your actual WordPress backend URL
      GQL_HOST: 'https://be.dragonelectronics.net/graphql',
      APP_HOST: 'https://dragonelectronics.net'
    }
  }]
}