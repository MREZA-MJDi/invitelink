require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (req, res) => res.json({ success: true, status: 'ok', service: 'nava-invite-backend' }));
app.use('/api', apiRoutes);

app.listen(PORT, () => {
  console.log(`Nava Backend listening on port ${PORT}`);
});
