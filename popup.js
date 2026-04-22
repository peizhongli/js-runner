(function () {
  const logContainer = document.getElementById("log-container");
  const runBtn = document.getElementById("run");
  const clearBtn = document.getElementById("clear");
  const codeTextarea = document.getElementById("code");
  const statusSpan = document.getElementById("status");

  let currentExecId = 0;
  let sandboxIframe = null;
  let sandboxReady = false;
  let saveTimeout = null;
  const MAX_SAVED_LOGS = 100;

  function loadSavedData() {
    try {
      chrome.storage.local.get(["savedCode", "savedLogs"], (result) => {
        if (result.savedCode !== undefined) {
          codeTextarea.value = result.savedCode;
        }
        if (result.savedLogs !== undefined && Array.isArray(result.savedLogs)) {
          result.savedLogs.forEach((log) => {
            appendLog(log.level, log.args, log.execId, false);
          });
        }
      });
    } catch (e) {
      console.warn("无法加载保存的数据:", e);
    }
  }

  function saveCode() {
    try {
      chrome.storage.local.set({ savedCode: codeTextarea.value });
    } catch (e) {
      console.warn("无法保存代码:", e);
    }
  }

  function saveLogs() {
    try {
      const logs = [];
      const logEntries = logContainer.querySelectorAll(".log-entry");
      logEntries.forEach((entry) => {
        const levelClass = Array.from(entry.classList).find((cls) =>
          cls.startsWith("log-"),
        );
        const level = levelClass ? levelClass.replace("log-", "") : "log";
        logs.push({
          level: level,
          args: [
            entry.textContent.replace(
              /^\[(LOG|INFO|WARN|ERROR|DEBUG)\]\s*/,
              "",
            ),
          ],
          execId: null,
        });
        if (logs.length >= MAX_SAVED_LOGS) return;
      });
      chrome.storage.local.set({ savedLogs: logs });
    } catch (e) {
      console.warn("无法保存日志:", e);
    }
  }

  function debounceSaveCode() {
    if (saveTimeout) clearTimeout(saveTimeout);
    saveTimeout = setTimeout(saveCode, 500);
  }

  function createSandbox() {
    const iframe = document.createElement("iframe");
    iframe.sandbox = "allow-scripts allow-same-origin";
    iframe.src = "sandbox.html";
    iframe.style.display = "none";
    document.body.appendChild(iframe);
    return iframe;
  }

  sandboxIframe = createSandbox();
  loadSavedData();

  window.addEventListener("message", (event) => {
    if (event.source !== sandboxIframe.contentWindow) return;
    const msg = event.data;
    switch (msg.type) {
      case "ready":
        sandboxReady = true;
        statusSpan.textContent = "✅ 已就绪 (lodash / dayjs / moment)";
        break;
      case "log":
        appendLog(msg.level, msg.args, msg.execId);
        saveLogs();
        break;
      case "error":
        appendLog(
          "error",
          [msg.error.message || JSON.stringify(msg.error)],
          msg.execId,
        );
        saveLogs();
        break;
      case "unhandledrejection":
        appendLog(
          "error",
          [`🔄 Unhandled Rejection: ${msg.reason}`],
          msg.execId,
        );
        saveLogs();
        break;
    }
  });

  function appendLog(level, argsArray, execId, shouldScroll = true) {
    if (execId !== undefined && execId !== null && execId !== currentExecId) return;
    const entry = document.createElement("div");
    entry.className = `log-entry log-${level}`;
    const message = argsArray.join(" ");
    entry.textContent = `[${level.toUpperCase()}] ${message}`;
    logContainer.appendChild(entry);
    if (shouldScroll) {
      logContainer.scrollTop = logContainer.scrollHeight;
    }
  }

  function clearConsole() {
    logContainer.innerHTML = "";
    saveLogs();
  }

  runBtn.addEventListener("click", () => {
    if (!sandboxReady) {
      appendLog("error", ["沙盒尚未初始化完成，请稍后重试"], currentExecId);
      return;
    }
    const code = codeTextarea.value.trim();
    if (!code) {
      appendLog("warn", ["没有输入代码"], currentExecId);
      return;
    }
    clearConsole();
    currentExecId = (currentExecId + 1) % 1000000;
    sandboxIframe.contentWindow.postMessage(
      {
        action: "execute",
        code: code,
        execId: currentExecId,
      },
      "*",
    );
  });

  clearBtn.addEventListener("click", clearConsole);

  // 监听键盘事件
  codeTextarea.addEventListener("keydown", (event) => {
    // 处理Tab键，插入console.log()并将光标放在括号之间
    if (event.key === "Tab") {
      event.preventDefault();
      const start = codeTextarea.selectionStart;
      const end = codeTextarea.selectionEnd;
      const text = codeTextarea.value;
      const newText =
        text.substring(0, start) + "console.log();" + text.substring(end);
      codeTextarea.value = newText;
      // 将光标移动到括号之间
      codeTextarea.selectionStart = codeTextarea.selectionEnd = start + 12; // 11是"console.log("的长度
      debounceSaveCode();
    }
    // 处理Ctrl+Enter组合键，在当前行下插入一行
    else if (event.ctrlKey && event.key === "Enter") {
      event.preventDefault();
      const start = codeTextarea.selectionStart;
      const text = codeTextarea.value;
      // 找到当前行的结束位置
      let lineEnd = text.indexOf("\n", start);
      if (lineEnd === -1) {
        lineEnd = text.length;
      }
      // 在当前行后插入新行
      const newText =
        text.substring(0, lineEnd) + "\n" + text.substring(lineEnd);
      codeTextarea.value = newText;
      // 将光标移动到新插入的行
      codeTextarea.selectionStart = codeTextarea.selectionEnd = lineEnd + 1;
      debounceSaveCode();
    }
  });

  // 监听代码输入变化，自动保存代码
  codeTextarea.addEventListener("input", debounceSaveCode);
})();
