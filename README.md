# Mini Console - Edge 扩展

一个轻量的 Microsoft Edge 浏览器扩展，提供 popup 内的迷你 JavaScript 控制台，支持执行 JS 代码并查看 console 输出和错误信息。

## 功能特性

- 🖥️ **迷你控制台**：在扩展 popup 中提供简洁的代码编辑和执行界面
- 📝 **代码执行**：支持执行任意 JavaScript 代码
- 📋 **Console 输出**：实时显示 console.log、console.error 等输出
- 🛠️ **库支持**：内置支持 lodash、dayjs、moment 等常用库
- 🔒 **安全沙盒**：代码在隔离的沙盒环境中执行，不影响主页面

## 安装步骤

1. **下载项目**
   ```bash
   git clone https://github.com/your-username/edge-extensions.git
   cd edge-extensions/js-runner
   ```

2. **添加图标文件**
   - 在 `icons/` 文件夹中添加 `logo.png`（建议 48x48 和 128x128 像素 PNG 格式）
   - 您可以从网上下载免费图标或使用图像编辑软件创建

3. **加载扩展到 Edge**
   - 打开 Microsoft Edge 浏览器
   - 访问 `edge://extensions/`
   - 启用"开发者模式"（右上角开关）
   - 点击"加载解压缩的扩展"
   - 选择项目文件夹 `E:\Project\github-projects\edge-extensions\js-runner`

## 使用方法

1. 点击 Edge 工具栏中的扩展图标打开 popup
2. 在代码输入框中输入 JavaScript 代码
3. 点击"运行"按钮执行代码
4. 查看下方的日志区域，显示执行结果和 console 输出
5. 点击"清空"按钮清除日志

### 示例代码

```javascript
// 基本输出
console.log('Hello, Mini Console!');

// 使用内置库
const now = dayjs();
console.log('当前时间:', now.format('YYYY-MM-DD HH:mm:ss'));

// 使用 lodash
const array = [1, 2, 3, 4, 5];
const filtered = _.filter(array, n => n > 3);
console.log('过滤结果:', filtered);

// 使用 moment
const m = moment();
console.log('Moment 时间:', m.format());
```

## 项目结构

```
js-runner/
├── manifest.json      # 扩展清单文件
├── popup.html         # 扩展 popup 页面
├── popup.js           # popup 页面逻辑
├── sandbox.html       # 代码执行沙盒页面
├── sandbox.js         # 沙盒页面逻辑
└── icons/             # 图标文件夹
    └── logo.png       # 扩展图标
```

## 依赖库

项目支持以下库（需要在 sandbox.html 中引用）：

- [lodash](https://lodash.com/) - 实用工具库
- [dayjs](https://day.js.org/) - 轻量级日期库
- [moment](https://momentjs.com/) - 日期处理库

## 注意事项

- 代码在沙盒环境中执行，不会影响您的浏览体验
- 某些复杂的 DOM 操作可能受限
- 如果遇到 CSP 相关错误，请确保 manifest.json 中的 content_security_policy 配置正确

## 开发

如需修改扩展：

1. 编辑相关文件
2. 在 `edge://extensions/` 中点击扩展的"重新加载"按钮
3. 测试功能

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

## 兼容性

- Microsoft Edge (Chromium 内核)
- 可能兼容其他基于 Chromium 的浏览器