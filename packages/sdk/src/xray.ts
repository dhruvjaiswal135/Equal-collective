import { v4 as uuidv4 } from 'uuid';
import {
  ExecutionTrace,
  StepRecording,
  EvaluationRecord,
  FilterRecord,
  FilterDetail,
  CandidateRecord,
  XRayConfig,
} from './types';

/**
 * XRay - Main SDK for capturing decision context in multi-step processes
 */
export class XRay {
  private currentTrace: ExecutionTrace | null = null;
  private traces: Map<string, ExecutionTrace> = new Map();
  private config: XRayConfig;

  constructor(config: XRayConfig = {}) {
    this.config = {
      captureMetadata: true,
      enablePersistence: false,
      persistenceBackend: 'memory',
      maxRecordings: 1000,
      ...config,
    };
  }

  /**
   * Start a new execution trace
   */
  startTrace(input: Record<string, any>): string {
    const id = uuidv4();
    const now = new Date().toISOString();

    this.currentTrace = {
      id,
      startTime: now,
      steps: [],
      input,
      status: 'in-progress',
    };

    this.traces.set(id, this.currentTrace);
    return id;
  }

  /**
   * Record a step in the current trace
   */
  recordStep(
    step: string,
    input: Record<string, any>,
    output: Record<string, any>,
    reasoning: string,
    options: { evaluations?: EvaluationRecord[]; filtersApplied?: FilterRecord[]; candidates?: CandidateRecord[]; metadata?: Record<string, any> } = {}
  ): void {
    if (!this.currentTrace) {
      throw new Error('No active trace. Call startTrace() first.');
    }

    const stepRecord: StepRecording = {
      step,
      input,
      output,
      reasoning,
      evaluations: options.evaluations,
      filtersApplied: options.filtersApplied,
      candidates: options.candidates,
      metadata: this.config.captureMetadata ? options.metadata : undefined,
    };

    this.currentTrace.steps.push(stepRecord);
  }

  /**
   * Record filter application results
   */
  recordFilters(
    filterName: string,
    rule: string,
    evaluations: Array<{
      itemId: string;
      itemName?: string;
      passed: boolean;
      reason: string;
      metrics?: Record<string, any>;
    }>
  ): FilterRecord {
    const passed = evaluations.filter((e) => e.passed).length;
    const failed = evaluations.length - passed;

    return {
      name: filterName,
      rule,
      passed,
      failed,
      details: evaluations,
    };
  }

  /**
   * Record candidate evaluation
   */
  recordCandidate(
    id: string,
    data: Record<string, any>,
    qualified: boolean,
    failureReasons?: string[],
    score?: number
  ): CandidateRecord {
    return {
      id,
      data,
      qualified,
      failureReasons,
      score,
    };
  }

  /**
   * Record an evaluation result
   */
  recordEvaluation(
    item: Record<string, any>,
    result: boolean | Record<string, any>,
    reason?: string,
    scores?: Record<string, number>
  ): EvaluationRecord {
    return {
      id: uuidv4(),
      item,
      result,
      reason,
      scores,
    };
  }

  /**
   * Complete the current trace
   */
  endTrace(finalOutput?: Record<string, any>, error?: string): ExecutionTrace {
    if (!this.currentTrace) {
      throw new Error('No active trace to end.');
    }

    const now = new Date().toISOString();
    this.currentTrace.endTime = now;
    this.currentTrace.finalOutput = finalOutput;
    this.currentTrace.status = error ? 'failed' : 'completed';
    this.currentTrace.error = error;

    const completed = this.currentTrace;
    this.currentTrace = null;

    return completed;
  }

  /**
   * Get a trace by ID
   */
  getTrace(id: string): ExecutionTrace | undefined {
    return this.traces.get(id);
  }

  /**
   * Get all traces
   */
  getAllTraces(): ExecutionTrace[] {
    return Array.from(this.traces.values());
  }

  /**
   * Clear all traces
   */
  clearTraces(): void {
    this.traces.clear();
  }

  /**
   * Export traces as JSON
   */
  exportTraces(): string {
    return JSON.stringify(Array.from(this.traces.values()), null, 2);
  }

  /**
   * Get current trace (for debugging/testing)
   */
  getCurrentTrace(): ExecutionTrace | null {
    return this.currentTrace;
  }
}

export default XRay;
