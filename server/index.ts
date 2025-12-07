#!/usr/bin/env node

/**
 * Next.js Server Launcher
 * This file wraps Next.js to work with the existing Replit workflow configuration
 */

import { exec } from 'child_process';

const isProduction = process.env.NODE_ENV === 'production';
const command = isProduction ? 'npx next start -p 5000' : 'npx next dev -p 5000';

console.log(`Starting Next.js in ${isProduction ? 'production' : 'development'} mode...`);

const nextProcess = exec(command, (error, stdout, stderr) => {
  if (error) {
    console.error(`Error starting Next.js: ${error.message}`);
    process.exit(1);
  }
  if (stderr) {
    console.error(`stderr: ${stderr}`);
  }
  console.log(stdout);
});

nextProcess.stdout?.pipe(process.stdout);
nextProcess.stderr?.pipe(process.stderr);

process.on('SIGTERM', () => {
  nextProcess.kill('SIGTERM');
});

process.on('SIGINT', () => {
  nextProcess.kill('SIGINT');
});
