import { app } from './app.js';

const PORT = 3001;
app.listen(PORT, '127.0.0.1', () => console.log(`API running on http://localhost:${PORT}`));
