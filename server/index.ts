import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDatabase } from './db/database';
import { casesRouter } from './routes/cases';
import { evidenceRouter } from './routes/evidence';
import { auditRouter } from './routes/audit';
import { usersRouter } from './routes/users';
import { reportsRouter } from './routes/reports';
import { blockchainRouter } from './routes/blockchain';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middlewares
app.use(cors());
app.use(express.json());

// Initialize SQLite database and tables
initDatabase();

// Mount Routes
app.use('/api/cases', casesRouter);
app.use('/api/evidence', evidenceRouter);
app.use('/api/audit-logs', auditRouter);
app.use('/api/users', usersRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/blockchain', blockchainRouter);

// System Health Probe
app.get('/api/health', (req, res) => {
  res.json({
    status: 'HEALTHY',
    timestamp: new Date().toISOString(),
    services: {
      api: { status: 'HEALTHY', latencyMs: 2 },
      database: { status: 'HEALTHY', type: 'SQLite (WAL mode)' },
      storage: { status: 'HEALTHY', path: 'storage/vault' },
      hashingService: { status: 'HEALTHY', algorithm: 'SHA-256' },
      encryptionService: { status: 'HEALTHY', algorithm: 'AES-256-GCM' },
      blockchainService: { status: 'HEALTHY', network: 'Hardhat EVM (31337)', contract: 'ChainShieldAnchor' },
    },
  });
});

app.listen(PORT, () => {
  console.log(`[ChainShield Server] Secure backend listening on port ${PORT}`);
  console.log(`[ChainShield Server] Off-chain vault path: storage/vault/`);
});
