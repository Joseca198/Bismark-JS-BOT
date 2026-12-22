const { runMigrations } = require('bismark-bdd/migrate');
const { spawn } = require('child_process');

console.log('[Bismark] Iniciando...');
runMigrations();

const bot = spawn('node', ['../bot/index.js'], { stdio: 'inherit' });
bot.on('close', code => console.log(`[Bismark] Bot cerrado con código ${code}`));