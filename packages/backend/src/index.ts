import express, { Request, Response } from 'express';
import cors from 'cors';
import CompetitorSelectionSystem from './competitor-selection';

const app = express();
const port = 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize the demo system
const system = new CompetitorSelectionSystem();

/**
 * Execute competitor selection for a given product
 */
app.post('/api/execute', async (req: Request, res: Response) => {
  try {
    const { productTitle, price, rating, reviews, category } = req.body;

    if (!productTitle || price === undefined || rating === undefined || reviews === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const referenceProduct = {
      asin: 'B0REF001',
      title: productTitle,
      price,
      rating,
      reviews,
      category: category || 'General',
    };

    const { traceId, result } = await system.executeSelection(referenceProduct);

    res.json({
      traceId,
      result,
      trace: system.getTrace(traceId),
    });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

/**
 * Get a specific trace
 */
app.get('/api/trace/:id', (req: Request, res: Response) => {
  const trace = system.getTrace(req.params.id);
  if (!trace) {
    return res.status(404).json({ error: 'Trace not found' });
  }
  res.json(trace);
});

/**
 * Get all traces
 */
app.get('/api/traces', (req: Request, res: Response) => {
  const traces = system.getAllTraces();
  res.json(traces);
});

/**
 * Health check
 */
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(port, () => {
  console.log(`🔍 X-Ray Backend running on http://localhost:${port}`);
  console.log(`📊 API endpoints:`);
  console.log(`   POST /api/execute - Execute competitor selection`);
  console.log(`   GET /api/trace/:id - Get a specific trace`);
  console.log(`   GET /api/traces - Get all traces`);
  console.log(`   GET /api/health - Health check`);
});

export default app;
