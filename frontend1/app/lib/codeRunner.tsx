export function runJavaScript(code: string): {
  output: string[];
  error: string | null;
} {
  const logs: string[] = [];
  const originalLog = console.log;

  try {
    console.log = (...args: any[]) => {
      logs.push(args.map(String).join(' '));
    };

    // Run user code in browser
    // eslint-disable-next-line no-new-func
    new Function(code)();

    return { output: logs, error: null };
  } catch (err: any) {
    return { output: logs, error: err.message };
  } finally {
    console.log = originalLog;
  }
}
