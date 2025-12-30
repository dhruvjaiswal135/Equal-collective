import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import TraceViewer from './components/TraceViewer';
import ExecutionForm from './components/ExecutionForm';

interface ExecutionResult {
  traceId: string;
  result: any;
  trace: any;
}

function App() {
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExecute = async (productData: any) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post('/api/execute', productData);
      setExecutionResult(response.data);
    } catch (err) {
      setError((err as any).response?.data?.error || (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>X-Ray Dashboard</h1>
        <p className="subtitle">Transparent debugging for multi-step decision systems</p>
      </header>

      <main className="app-main">
        <div className="container">
          <div className="input-section">
            <h2>Competitor Selection Demo</h2>
            <ExecutionForm onExecute={handleExecute} loading={loading} />
            {error && <div className="error-message">{error}</div>}
          </div>

          {executionResult && (
            <div className="trace-section">
              <TraceViewer trace={executionResult.trace} result={executionResult.result} />
            </div>
          )}
        </div>
      </main>

      <footer className="app-footer">
        <p>X-Ray System - Debugging Non-Deterministic Decision Pipelines</p>
      </footer>
    </div>
  );
}

export default App;
