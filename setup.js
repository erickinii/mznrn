const { Pool } = require('pg');

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'postgres',
    password: '1234', // Tu contraseña
    port: 5432,
});

const crearTabla = async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS corredores (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(100) NOT NULL,
                apodo VARCHAR(50),
                nivel VARCHAR(20) NOT NULL,
                asistencia INT DEFAULT 0
            );
        `);
        console.log("✅ ¡Éxito! La tabla 'corredores' ha sido creada.");
    } catch (err) {
        console.error("❌ Error:", err.message);
    } finally {
        pool.end();
    }
};

crearTabla();