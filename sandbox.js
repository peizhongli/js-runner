(function() {
  const originalConsole = window.console;
  let currentExecId = null;

  function postLog(level, args) {
    try {
      const safeArgs = Array.from(args).map(arg => {
        if (arg instanceof Error) {
          return arg.stack || `${arg.name}: ${arg.message}`;
        }
        try { return JSON.stringify(arg); } catch { return String(arg); }
      });
      parent.postMessage({
        type: 'log',
        level: level,
        args: safeArgs,
        execId: currentExecId
      }, '*');
    } catch (e) {}
  }

  window.console = {
    log: function(...args) { postLog('log', args); originalConsole.log(...args); },
    info: function(...args) { postLog('info', args); originalConsole.info(...args); },
    warn: function(...args) { postLog('warn', args); originalConsole.warn(...args); },
    error: function(...args) { postLog('error', args); originalConsole.error(...args); },
    debug: function(...args) { postLog('debug', args); originalConsole.debug(...args); },
  };

  window.addEventListener('error', (event) => {
    const error = event.error || event;
    parent.postMessage({
      type: 'error',
      error: {
        message: error.message || String(error),
        stack: error.stack || null,
        name: error.name || 'Error'
      },
      execId: currentExecId
    }, '*');
  });

  window.addEventListener('unhandledrejection', (event) => {
    let reason = event.reason;
    let reasonStr = reason ? (reason.stack || reason.message || String(reason)) : 'Promise rejected with no reason';
    parent.postMessage({
      type: 'unhandledrejection',
      reason: reasonStr,
      execId: currentExecId
    }, '*');
  });

  parent.postMessage({ type: 'ready' }, '*');

  window.addEventListener('message', (event) => {
    if (event.data.action === 'execute') {
      const { code, execId } = event.data;
      currentExecId = execId;
      try {
        window.eval(code);
      } catch (err) {
        parent.postMessage({
          type: 'error',
          error: {
            message: err.message || String(err),
            stack: err.stack || null,
            name: err.name || 'Error'
          },
          execId: currentExecId
        }, '*');
      }
    }
  });
})();