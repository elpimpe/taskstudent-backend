const { Router } = require('express');
const crypto = require('crypto');
const { supabaseAdmin } = require('../supabase');
const { authMiddleware } = require('../middleware/auth');

const router = Router();
router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('tareas')
      .select('*')
      .eq('user_id', req.userId)
      .order('fecha', { ascending: true });

    if (error) throw error;

    res.json(data || []);
  } catch (err) {
    console.error('Error al obtener tareas:', err);
    res.status(500).json({ error: err.message || 'Error al obtener tareas' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { nombre, materia, fecha, prioridad } = req.body;

    if (!nombre || !materia || !fecha) {
      return res.status(400).json({ error: 'Faltan nombre, materia o fecha' });
    }

    const { data, error } = await supabaseAdmin
      .from('tareas')
      .insert({
        id: crypto.randomUUID(),
        user_id: req.userId,
        nombre,
        materia,
        fecha,
        prioridad: prioridad || 'media',
      })
      .select();

    if (error) throw error;

    res.json(data[0]);
  } catch (err) {
    console.error('Error al crear tarea:', err);
    res.status(500).json({ error: err.message || 'Error al crear tarea' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, materia, fecha, prioridad, completada } = req.body;

    const updates = {};
    if (nombre !== undefined) updates.nombre = nombre;
    if (materia !== undefined) updates.materia = materia;
    if (fecha !== undefined) updates.fecha = fecha;
    if (prioridad !== undefined) updates.prioridad = prioridad;
    if (completada !== undefined) updates.completada = completada;

    const { data, error } = await supabaseAdmin
      .from('tareas')
      .update(updates)
      .eq('id', id)
      .eq('user_id', req.userId)
      .select();

    if (error) throw error;

    if (!data || data.length === 0) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    res.json(data[0]);
  } catch (err) {
    console.error('Error al actualizar tarea:', err);
    res.status(500).json({ error: err.message || 'Error al actualizar tarea' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabaseAdmin
      .from('tareas')
      .delete()
      .eq('id', id)
      .eq('user_id', req.userId);

    if (error) throw error;

    res.json({ message: 'Tarea eliminada' });
  } catch (err) {
    console.error('Error al eliminar tarea:', err);
    res.status(500).json({ error: err.message || 'Error al eliminar tarea' });
  }
});

module.exports = router;
