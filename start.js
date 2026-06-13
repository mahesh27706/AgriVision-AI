#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');
const os = require('os');

const isWindows = os.platform() === 'win32';
const rootDir = path.join(__dirname);
const serverDir = path.join(rootDir, 'server');
const clientDir = path.join(rootDir, 'client');

console.clear();
console.log('\n========================================');
console.log('   AGRIVISION AI - Development Servers');
console.log('========================================\n');

let serverProcess;
let clientProcess;

// Handle cleanup on exit
const cleanup = () => {
  console.log('\n\n🛑 Stopping servers...\n');
  if (serverProcess) {
    serverProcess.kill('SIGTERM');
  }
  if (clientProcess) {
    clientProcess.kill('SIGTERM');
  }
  setTimeout(() => process.exit(0), 500);
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

// Start backend server
console.log('🚀 Starting backend server...');
serverProcess = spawn(isWindows ? 'cmd' : 'bash', 
  isWindows 
    ? ['/c', 'npm run dev --prefix server']
    : ['-c', 'npm run dev --prefix server'],
  {
    cwd: rootDir,
    stdio: 'inherit',
    shell: true,
    env: { 
      ...process.env, 
      PATH: `C:\\Program Files\\nodejs;${process.env.PATH}` 
    }
  }
);

// Wait 3 seconds, then start frontend
setTimeout(() => {
  console.log('\n✅ Backend started on http://localhost:3001\n');
  console.log('🚀 Starting frontend server...\n');
  
  clientProcess = spawn(isWindows ? 'cmd' : 'bash',
    isWindows
      ? ['/c', 'npm run dev --prefix client']
      : ['-c', 'npm run dev --prefix client'],
    {
      cwd: rootDir,
      stdio: 'inherit',
      shell: true,
      env: { 
        ...process.env, 
        PATH: `C:\\Program Files\\nodejs;${process.env.PATH}` 
      }
    }
  );

  console.log('\n✅ Frontend started on http://localhost:5173\n');
  console.log('========================================');
  console.log('   Press Ctrl+C to stop all servers');
  console.log('========================================\n');
}, 3000);

serverProcess.on('error', (err) => {
  console.error('❌ Backend error:', err);
  cleanup();
});

clientProcess?.on('error', (err) => {
  console.error('❌ Frontend error:', err);
  cleanup();
});
