/**
 * Core types for the X-Ray debugging system
 */

export interface XRayData {
  id: string;
  timestamp: string;
  step: string;
  input: Record<string, any>;
  output: Record<string, any>;
  reasoning: string;
  metadata?: Record<string, any>;
}

export interface StepRecording {
  step: string;
  input: Record<string, any>;
  output: Record<string, any>;
  reasoning: string;
  evaluations?: EvaluationRecord[];
  filtersApplied?: FilterRecord[];
  candidates?: CandidateRecord[];
  metadata?: Record<string, any>;
}

export interface EvaluationRecord {
  id: string;
  item: Record<string, any>;
  result: boolean | Record<string, any>;
  reason?: string;
  scores?: Record<string, number>;
  details?: Record<string, any>;
}

export interface FilterRecord {
  name: string;
  rule: string;
  passed: number;
  failed: number;
  details?: FilterDetail[];
}

export interface FilterDetail {
  itemId: string;
  itemName?: string;
  passed: boolean;
  reason: string;
  metrics?: Record<string, any>;
}

export interface CandidateRecord {
  id: string;
  data: Record<string, any>;
  qualified: boolean;
  failureReasons?: string[];
  score?: number;
}

export interface ExecutionTrace {
  id: string;
  startTime: string;
  endTime?: string;
  steps: StepRecording[];
  input: Record<string, any>;
  finalOutput?: Record<string, any>;
  status: 'in-progress' | 'completed' | 'failed';
  error?: string;
}

export interface XRayConfig {
  captureMetadata?: boolean;
  enablePersistence?: boolean;
  persistenceBackend?: 'memory' | 'file' | 'api';
  maxRecordings?: number;
}
