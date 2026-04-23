const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
// Render usa un puerto dinámico, por eso usamos process.env.PORT
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Configuración para la base de datos en la nube
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false // Obligatorio para conectar con Render
    }
});

// Auto-creación de tabla al iniciar
pool.query(`
    CREATE TABLE IF NOT EXISTS corredores (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        apodo VARCHAR(50),
        nivel VARCHAR(20) NOT NULL,
        asistencia INT DEFAULT 0
    );
`).then(() => {
    console.log("✅ Base de datos lista en la nube.");
}).catch(err => {
    console.error("❌ Error de DB:", err.message);
});

// RUTAS
app.get('/corredores', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM corredores ORDER BY id ASC');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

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

app.put('/corredores/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, apodo, nivel, asistencia } = req.body;
        await pool.query(
            'UPDATE corredores SET nombre = $1, apodo = $2, nivel = $3, asistencia = $4 WHERE id = $5',
            [nombre, apodo, nivel, asistencia, id]
        );
        res.json("Actualizado");
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/corredores/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM corredores WHERE id = $1', [id]);
        res.json("Eliminado");
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(port, () => {
    console.log(`🚀 Servidor en línea en puerto ${port}`);
});