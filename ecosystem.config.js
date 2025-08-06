module.exports = {
  apps: [{
    name: 'woonuxt-frontend',
    cwd: '/root/fe/woonuxt_base',
    script: 'npm',
    args: 'run preview',
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
      GQL_HOST: 'http://localhost:8080/graphql',
      APP_HOST: 'https://dragonelectronics.net'
    }
  }]
}