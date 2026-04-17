export default () => ({
  app: {
    port: parseInt(process.env.PORT || '3001', 10),
    apiPrefix: process.env.API_PREFIX || 'api',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
    jwtSecret: process.env.JWT_SECRET || 'change-me',
    jwtExpiration: process.env.JWT_EXPIRATION || '7d',
    jwtRefreshExpiration: process.env.JWT_REFRESH_EXPIRATION || '30d',
  },
  database: {
    url: process.env.DATABASE_URL,
  },
});
