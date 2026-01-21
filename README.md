# 条形码扫描器应用

一个基于Web的手机条形码扫描应用，可以通过手机摄像头扫描条形码并将结果保存到表格中，支持导出CSV文件。

## 功能特点

- 📱 **手机扫描**：使用手机摄像头快速扫描各种条形码
- 📝 **手动输入**：支持手动输入条形码
- 📊 **表格记录**：实时显示扫描记录，包含序号、条形码和扫描时间
- 🗑️ **删除功能**：可以删除单条记录或清空整个表格
- 💾 **数据持久化**：使用浏览器本地存储保存扫描记录
- 📤 **CSV导出**：支持将扫描记录导出为CSV文件
- 📱 **PWA支持**：可以安装到手机桌面，离线使用

## 支持的条形码格式

- codabar
- code_39
- code_93
- code_128
- ean_8
- ean_13
- itf
- upc_a
- upc_e

## 浏览器兼容性

- Chrome 83+
- Safari 14.1+
- Edge 83+

## 使用方法

### 本地运行

1. 在项目目录中启动本地服务器：
   ```bash
   # 使用Python 3
   python -m http.server 8000
   
   # 或使用Node.js
   npx http-server -p 8000
   
   # 或使用PHP
   php -S localhost:8000
   ```

2. 在手机浏览器中访问：
   ```
   http://your-computer-ip:8000
   ```

3. 点击"开始扫描"按钮，授权摄像头权限

4. 将条形码对准扫描区域，等待自动识别

5. 扫描结果会自动添加到表格中

### 安装到手机桌面

1. 使用支持PWA的浏览器打开应用
2. 点击浏览器菜单中的"添加到主屏幕"或"安装应用"
3. 按照提示完成安装
4. 从手机桌面启动应用

## 项目结构

```
├── index.html          # 应用主页面
├── styles.css          # 样式文件
├── app.js              # 核心功能实现
├── manifest.json       # PWA配置文件
├── sw.js               # Service Worker
├── icons/              # 应用图标目录（需自行创建）
│   ├── icon-192x192.png
│   └── icon-512x512.png
└── README.md           # 项目说明文档
```

## 开发说明

### 添加应用图标

1. 创建`icons`目录
2. 添加192x192和512x512像素的PNG图标
3. 确保图标文件名与`manifest.json`中的配置一致

### 自定义样式

修改`styles.css`文件可以自定义应用的外观，包括颜色、字体、布局等。

### 扩展功能

可以通过修改`app.js`文件来扩展应用功能，例如：
- 添加更多条形码格式支持
- 实现批量扫描功能
- 添加商品信息查询功能
- 实现数据同步到云端

## 注意事项

1. 确保手机浏览器支持Barcode Detection API
2. 使用时需要授予摄像头访问权限
3. 扫描时请确保光线充足，条形码清晰
4. 离线使用时，数据仅保存在当前设备的浏览器中
5. 清空浏览器数据会丢失扫描记录

## 技术栈

- HTML5
- CSS3
- JavaScript (ES6+)
- Web APIs：
  - Barcode Detection API
  - MediaDevices API
  - Local Storage API
  - Service Worker API
  - Web App Manifest

## 许可证

MIT