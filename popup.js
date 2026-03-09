(function() {
  const logContainer = document.getElementById('log-container');
  const runBtn = document.getElementById('run');
  const clearBtn = document.getElementById('clear');
  const codeTextarea = document.getElementById('code');
  const statusSpan = document.getElementById('status');

  let currentExecId = 0;
  let sandboxIframe = null;
  let sandboxReady = false;

  function createSandbox() {
    const iframe = document.createElement('iframe');
    // 必须与 manifest 中 sandbox 指令的权限一致
    iframe.sandbox = 'allow-scripts allow-same-origin';
    iframe.src = 'sandbox.html';
    iframe.style.display = 'none';
    document.body.appendChild(iframe);
    return iframe;
  }

  sandboxIframe = createSandbox();

  window.addEventListener('message', (event) => {
    if (event.source !== sandboxIframe.contentWindow) return;
    const msg = event.data;
    switch (msg.type) {
      case 'ready':
        sandboxReady = true;
        statusSpan.textContent = '✅ 已就绪 (lodash / dayjs / moment)';
        break;
      case 'log':
        appendLog(msg.level, msg.args, msg.execId);
        break;
      case 'error':
        appendLog('error', [msg.error.message || JSON.stringify(msg.error)], msg.execId);
        break;
      case 'unhandledrejection':
        appendLog('error', [`🔄 Unhandled Rejection: ${msg.reason}`], msg.execId);
        break;
    }
  });

  function appendLog(level, argsArray, execId) {
    if (execId !== undefined && execId !== currentExecId) return;
    const entry = document.createElement('div');
    entry.className = `log-entry log-${level}`;
    const message = argsArray.join(' ');
    entry.textContent = `[${level.toUpperCase()}] ${message}`;
    logContainer.appendChild(entry);
    logContainer.scrollTop = logContainer.scrollHeight;
  }

  function clearConsole() {
    logContainer.innerHTML = '';
  }

  runBtn.addEventListener('click', () => {
    if (!sandboxReady) {
      appendLog('error', ['沙盒尚未初始化完成，请稍后重试'], currentExecId);
      return;
    }
    const code = codeTextarea.value.trim();
    if (!code) {
      appendLog('warn', ['没有输入代码'], currentExecId);
      return;
    }
    clearConsole();
    currentExecId = (currentExecId + 1) % 1000000;
    sandboxIframe.contentWindow.postMessage({
      action: 'execute',
      code: code,
      execId: currentExecId
    }, '*');
  });

  clearBtn.addEventListener('click', clearConsole);
})();