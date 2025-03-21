const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from .env file
dotenv.config();

module.exports = {
  apps: [
    {
      name: 'jlptweb',
      script: 'npm',
      args: 'start',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
        NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
        NEXT_PUBLIC_FE_URL: process.env.NEXT_PUBLIC_FE_URL,
        NEXT_PUBLIC_MODE: 'production',
      },
      env_development: {
        NODE_ENV: 'development',
        PORT: 3001,
        NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
        NEXT_PUBLIC_FE_URL: process.env.NEXT_PUBLIC_FE_URL,
        NEXT_PUBLIC_MODE: 'development',
      },
      instances: 'max',
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      out_file: './logs/out.log',
      error_file: './logs/error.log',
      merge_logs: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      exp_backoff_restart_delay: 100,
      max_restarts: 10,
    }
  ]
};
