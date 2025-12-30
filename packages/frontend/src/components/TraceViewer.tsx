import React, { useState } from 'react';

interface TraceViewerProps {
  trace: any;
  result: any;
}

const TraceViewer: React.FC<TraceViewerProps> = ({ trace, result }) => {
  const [expandedStep, setExpandedStep] = useState<string | null>(null);

  const toggleStep = (stepName: string) => {
    setExpandedStep(expandedStep === stepName ? null : stepName);
  };

  const renderCandidate = (candidate: any) => {
    if (candidate.data?.title) {
      return (
        <div className="candidate-card">
          <span className="candidate-title">{candidate.data.title}</span>
          <span className="candidate-score">{candidate.score ? `Score: ${candidate.score.toFixed(2)}` : ''}</span>
        </div>
      );
    }
    return null;
  };

  const renderFilter = (filter: any) => {
    if (!filter) return null;
    return (
      <div className="filter-summary">
        <div className="filter-header">
          <strong>{filter.name}</strong>
          <span className={`filter-stats passed`}>✓ {filter.passed}</span>
          <span className={`filter-stats failed`}>✗ {filter.failed}</span>
        </div>
        <p className="filter-rule">{filter.rule}</p>
        {filter.details && (
          <details className="filter-details">
            <summary>View evaluations ({filter.details.length})</summary>
            <div className="filter-evaluations">
              {filter.details.map((detail: any, idx: number) => (
                <div key={idx} className={`evaluation ${detail.passed ? 'passed' : 'failed'}`}>
                  <span className="eval-name">{detail.itemName || detail.itemId}</span>
                  <span className="eval-result">{detail.passed ? '✓ PASSED' : '✗ FAILED'}</span>
                  <span className="eval-reason">{detail.reason}</span>
                </div>
              ))}
            </div>
          </details>
        )}
      </div>
    );
  };

  if (!trace) {
    return <div className="trace-viewer">Loading trace...</div>;
  }

  return (
    <div className="trace-viewer">
      <div className="trace-header">
        <h2>Execution Trace</h2>
        <div className="trace-meta">
          <span className={`status ${trace.status}`}>{trace.status.toUpperCase()}</span>
          <span className="trace-id">ID: {trace.id.slice(0, 8)}...</span>
        </div>
      </div>

      {result && result.selectedCompetitor && (
        <div className="result-card success">
          <h3>✓ Selected Competitor</h3>
          <div className="result-content">
            <div className="result-title">{result.selectedCompetitor.title}</div>
            <div className="result-metrics">
              <span className="metric">
                Price: <strong>${result.selectedCompetitor.price.toFixed(2)}</strong>
              </span>
              <span className="metric">
                Rating: <strong>{result.selectedCompetitor.rating} ⭐</strong>
              </span>
              <span className="metric">
                Reviews: <strong>{result.selectedCompetitor.reviews.toLocaleString()}</strong>
              </span>
            </div>
          </div>
        </div>
      )}

      {trace.error && (
        <div className="result-card error">
          <h3>✗ Error</h3>
          <p>{trace.error}</p>
        </div>
      )}

      <div className="steps-timeline">
        <h3>Pipeline Steps</h3>
        {trace.steps?.map((step: any, idx: number) => (
          <div key={idx} className="step-item">
            <button
              className={`step-header ${expandedStep === step.step ? 'expanded' : ''}`}
              onClick={() => toggleStep(step.step)}
            >
              <span className="step-number">{idx + 1}</span>
              <span className="step-name">{formatStepName(step.step)}</span>
              <span className="step-arrow">▶</span>
            </button>

            {expandedStep === step.step && (
              <div className="step-content">
                <div className="step-section">
                  <h4>Reasoning</h4>
                  <p className="reasoning-text">{step.reasoning}</p>
                </div>

                {step.input && Object.keys(step.input).length > 0 && (
                  <div className="step-section">
                    <h4>Input</h4>
                    <div className="json-display">{renderInputSummary(step.input)}</div>
                  </div>
                )}

                {step.output && Object.keys(step.output).length > 0 && (
                  <div className="step-section">
                    <h4>Output</h4>
                    <div className="json-display">{renderOutputSummary(step.output)}</div>
                  </div>
                )}

                {step.filtersApplied && step.filtersApplied.length > 0 && (
                  <div className="step-section">
                    <h4>Filters Applied</h4>
                    {step.filtersApplied.map((filter: any, fidx: number) => (
                      <div key={fidx}>{renderFilter(filter)}</div>
                    ))}
                  </div>
                )}

                {step.candidates && step.candidates.length > 0 && (
                  <div className="step-section">
                    <h4>Candidates</h4>
                    <div className="candidates-list">
                      {step.candidates
                        .filter((c: any) => c.qualified)
                        .map((candidate: any, cidx: number) => (
                          <div key={cidx}>{renderCandidate(candidate)}</div>
                        ))}
                    </div>
                  </div>
                )}

                {step.evaluations && step.evaluations.length > 0 && (
                  <div className="step-section">
                    <h4>Evaluations ({step.evaluations.length})</h4>
                    <details>
                      <summary>View details</summary>
                      <div className="evaluations-list">
                        {step.evaluations.map((eval_: any, eidx: number) => (
                          <div key={eidx} className="evaluation-item">
                            <span className="eval-result">{eval_.result ? '✓' : '✗'}</span>
                            <span className="eval-text">{JSON.stringify(eval_.item).slice(0, 100)}...</span>
                          </div>
                        ))}
                      </div>
                    </details>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

function formatStepName(step: string): string {
  return step
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function renderInputSummary(input: any): React.ReactNode {
  const entries = Object.entries(input).slice(0, 3);
  return (
    <ul className="summary-list">
      {entries.map(([key, value]) => (
        <li key={key}>
          <strong>{key}:</strong> {JSON.stringify(value).slice(0, 60)}
        </li>
      ))}
    </ul>
  );
}

function renderOutputSummary(output: any): React.ReactNode {
  const entries = Object.entries(output).slice(0, 3);
  return (
    <ul className="summary-list">
      {entries.map(([key, value]) => (
        <li key={key}>
          <strong>{key}:</strong> {JSON.stringify(value).slice(0, 60)}
        </li>
      ))}
    </ul>
  );
}

export default TraceViewer;
