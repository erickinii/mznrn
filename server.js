const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
// Render asignará un puerto automáticamente, si no usa el 3000
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// --- CONFIGURACIÓN DE LA BASE DE DATOS PARA RENDER ---
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false // Requerido para conectar con bases de datos seguras en Render
    }
});

// --- AUTO-REPARACIÓN: CREAR TABLA SI NO EXISTE ---
pool.query(`
    CREATE TABLE IF NOT EXISTS corredores (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        apodo VARCHAR(50),
        nivel VARCHAR(20) NOT NULL,
        asistencia INT DEFAULT 0
    );
`).then(() => {
    console.log("✅ Base de datos conectada y tabla verificada.");
}).catch(err => {
    console.error("❌ Error de conexión:", err.message);
});

// --- RUTAS DEL API ---

// GET: Leer todos
app.get('/corredores', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM corredores ORDER BY id ASC');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST: Crear nuevo
app.post('/corredores', async (req, res) => {
    try {
        const { nombre, apodo, nivel, asistencia } = req.body;
        const newCorredor = await pool.query(
            'INSERT INTO corredores (nombre, apodo, nivel, asistencia) VALUES ($1, $2, $3, $4) RETURNING *',
            [nombre, apodo, nivel, asistencia]
        );
        res.json(newCorredor.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT: Actualizar
app.put('/corredores/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, apodo, nivel, asistencia } = req.body;
        await pool.query(
            'UPDATE corredores SET nombre = $1, apodo = $2, nivel = $3, asistencia = $4 WHERE id = $5',
            [nombre, apodo, nivel, asistencia, id]
        );
        res.json({ mensaje: "Corredor actualizado" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE: Eliminar
app.delete('/corredores/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM corredores WHERE id = $1', [id]);
        res.json({ mensaje: "Corredor eliminado" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(port, () => {
    console.log(`🚀 Servidor corriendo en puerto ${port}`);
});