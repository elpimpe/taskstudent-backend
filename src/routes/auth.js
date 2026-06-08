const { Router } = require('express');
const { supabaseAdmin, supabaseAnon } = require('../supabase');

const router = Router();

const SUPABASE_URL = process.env.SUPABASE_URL;
const ANON_KEY = process.env.SUPABASE_ANON_KEY;

router.post('/register', async (req, res) => {
  try {
    const { name, age, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Faltan nombre, email o contraseña' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
    }

    const signupRes = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
      method: 'POST',
      headers: {
        'apikey': ANON_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const signupData = await signupRes.json();

    if (!signupRes.ok) {
      return res.status(400).json({ error: signupData.msg || signupData.error || 'Error al registrarse' });
    }

    const userId = signupData.id;

    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .insert({ id: userId, name, age: age ? parseInt(age) : null });

    if (profileError) {
      console.error('Error al crear perfil:', profileError);
    }

    res.json({ message: 'Cuenta creada. Revisá tu email para verificar.' });
  } catch (err) {
    console.error('Error en registro:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Faltan email o contraseña' });
    }

    const loginRes = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        'apikey': ANON_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const loginData = await loginRes.json();

    if (!loginRes.ok) {
      return res.status(401).json({ error: loginData.msg || loginData.error_description || loginData.error || 'Credenciales inválidas' });
    }

    res.json({
      access_token: loginData.access_token,
      user: {
        id: loginData.user.id,
        email: loginData.user.email,
      },
    });
  } catch (err) {
    console.error('Error en login:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;
