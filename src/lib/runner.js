// Runs user code in a throwaway Web Worker so infinite loops can be killed and
// user code can't touch the page.

export const TIME_LIMIT_MS = 4000;

export function runTests({ problem, code, tests, timeoutMs = TIME_LIMIT_MS }) {
  return new Promise((resolve) => {
    const worker = new Worker(new URL('./runner.worker.js', import.meta.url), { type: 'module' });
    const started = performance.now();

    const finish = (result) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(result);
    };

    const timer = setTimeout(() => {
      finish({
        status: 'Time Limit Exceeded',
        error: `Execution took longer than ${timeoutMs / 1000}s. Look for an infinite loop or an algorithm that is too slow.`,
        passed: 0,
        total: tests.length,
        cases: [],
        runtimeMs: Math.round(performance.now() - started),
        logs: [],
      });
    }, timeoutMs);

    worker.onmessage = (e) => finish(e.data);
    worker.onerror = (e) => {
      e.preventDefault();
      finish({
        status: 'Runtime Error',
        error: e.message || 'The code runner crashed.',
        passed: 0,
        total: tests.length,
        cases: [],
        runtimeMs: 0,
        logs: [],
      });
    };

    worker.postMessage({
      code,
      functionName: problem.functionName,
      params: problem.params,
      returns: problem.returns,
      compare: problem.compare,
      tests,
    });
  });
}
