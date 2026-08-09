import express from 'express';
import cca from '../server/auth/msalClient.js'; // adjust path to match your actual file location

const router = express.Router();
const REDIRECT_URI = process.env.MS_REDIRECT_URI;

const pendingTokens = new Map(); // simple in-memory store; fine for dev

router.get('/login', async (req, res) => {
  const { state } = req.query;
  const authCodeUrlParameters = {
    scopes: ['openid', 'profile', 'offline_access', `api://platform-chokehold-tutor.ngrok-free.dev/${process.env.MS_CLIENT_ID}/access_as_user`],
    redirectUri: REDIRECT_URI,
    state, // pass it through so we get it back in the callback
  };

  try {
    const authUrl = await cca.getAuthCodeUrl(authCodeUrlParameters);
    res.redirect(authUrl);
  } catch (error) {
    console.error('Error generating auth URL:', error);
    res.status(500).send('Failed to start login');
  }
});

router.get('/callback', async (req, res) => {
  console.log('Callback hit, state:', req.query.state, 'code present:', !!req.query.code);
  
  const tokenRequest = {
    code: req.query.code,
    scopes: ['openid', 'profile', 'offline_access', `api://platform-chokehold-tutor.ngrok-free.dev/${process.env.MS_CLIENT_ID}/access_as_user`],
    redirectUri: REDIRECT_URI,
  };

  try {
    const response = await cca.acquireTokenByCode(tokenRequest);
    pendingTokens.set(req.query.state, response.accessToken);
    console.log('Token stored for state:', req.query.state, 'Map size:', pendingTokens.size);
    setTimeout(() => pendingTokens.delete(req.query.state), 2 * 60 * 1000);

    res.send(`
      <html><body>
        <div>Signed in! You can close this window.</div>
        <script>setTimeout(function() { window.close(); }, 500);</script>
      </body></html>
    `);
  } catch (error) {
    console.error('Error acquiring token:', error);
    res.status(500).send('Login failed');
  }
});

router.get('/token', (req, res) => {
  const { state } = req.query;
  const token = pendingTokens.get(state);
  if (!token) {
    return res.status(404).json({ error: 'Token not found or not ready yet' });
  }
  pendingTokens.delete(state); // one-time use
  res.json({ accessToken: token });
});

router.get('/token', (req, res) => {
  const { state } = req.query;
  const token = pendingTokens.get(state);
  if (!token) {
    return res.status(404).json({ error: 'Token not found or not ready yet' });
  }
  pendingTokens.delete(state); // one-time use
  res.json({ accessToken: token });
});


export default router;