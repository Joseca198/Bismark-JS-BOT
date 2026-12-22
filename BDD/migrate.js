const fs   = require('fs');
const path = require('path');
const db   = require('./database');

// Tabla interna que lleva el registro de qué migraciones ya se aplicaron
db.exec(`
    CREATE TABLE IF NOT EXISTS _migrations (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        name       TEXT NOT NULL UNIQUE,
        applied_at TEXT NOT NULL
    );
`);

const runMigrations = () => {
    const migrationsDir = path.join(__dirname, 'migrations');

    // Lee las carpetas en orden alfabético (por eso el prefijo numérico 001_, 002_...)
    const folders = fs.readdirSync(migrationsDir)
        .filter(f => fs.statSync(path.join(migrationsDir, f)).isDirectory())
        .sort();

    for (const folder of folders) {
        const alreadyApplied = db.prepare(
            'SELECT id FROM _migrations WHERE name = ?'
        ).get(folder);

        if (alreadyApplied) continue; // Ya fue aplicada, se salta

        const sqlFile = path.join(migrationsDir, folder, 'schema.sql');

        if (!fs.existsSync(sqlFile)) {
            console.warn(`[DB] Migración ${folder} no tiene schema.sql, se omite.`);
            continue;
        }

        const sql = fs.readFileSync(sqlFile, 'utf-8');

        // Ejecuta la migración dentro de una transacción atómica
        // Si falla cualquier línea, revierte todo y lanza el error
        const applyMigration = db.transaction(() => {
            db.exec(sql);
            db.prepare(
                'INSERT INTO _migrations (name, applied_at) VALUES (?, ?)'
            ).run(folder, new Date().toISOString());
        });

        try {
            applyMigration();
            console.log(`[DB] ✅ Migración aplicada: ${folder}`);
        } catch (err) {
            console.error(`[DB] ❌ Error en migración ${folder}:`, err.message);
            throw err; // Detiene el bot si una migración falla — correcto en producción
        }
    }

    console.log('[DB] Migraciones completadas.');
};

module.exports = { runMigrations };