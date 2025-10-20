# PCAP-Element iframe功能实现

## 功能概述

为PCAP-Element组件添加了iframe模式支持，允许通过iframe加载PCAP文件并设置固定的cookie。这个功能特别适用于需要跨域访问、身份验证或绕过CORS限制的场景。

## 新增属性

### 基础属性
- `useIframe`: boolean - 是否使用iframe模式加载PCAP文件
- `iframeCookies`: string - 为iframe设置的固定cookie
- `iframeSandbox`: string - iframe的sandbox安全策略
- `iframeAllow`: string - iframe的allow权限设置
- `iframeReferrerPolicy`: string - iframe的referrer策略

### 属性详细说明

#### useIframe
- **类型**: boolean
- **默认值**: false
- **说明**: 设置为"true"时启用iframe模式，否则使用直接fetch模式

#### iframeCookies
- **类型**: string
- **默认值**: 空字符串
- **说明**: 为iframe设置的固定cookie，支持多种格式：
  - 分号分隔: `"name1=value1; name2=value2"`
  - 换行分隔: `"name1=value1\nname2=value2"`
  - 逗号分隔: `"name1=value1,name2=value2"`

#### iframeSandbox
- **类型**: string
- **默认值**: "allow-scripts allow-same-origin"
- **说明**: 控制iframe的安全策略，常用值：
  - `"allow-scripts"` - 允许执行脚本
  - `"allow-same-origin"` - 允许同源访问
  - `"allow-forms"` - 允许表单提交
  - `"allow-popups"` - 允许弹出窗口

#### iframeAllow
- **类型**: string
- **默认值**: 空字符串
- **说明**: 指定iframe的权限，如：
  - `"camera; microphone"` - 允许摄像头和麦克风
  - `"geolocation"` - 允许地理位置
  - `"fullscreen"` - 允许全屏

#### iframeReferrerPolicy
- **类型**: string
- **默认值**: "no-referrer-when-downgrade"
- **说明**: 控制referrer信息发送策略

## 使用示例

### 基础iframe使用
```html
<pcap-element 
  src="/path/to/file.pcap" 
  useIframe="true">
</pcap-element>
```

### 带cookie的iframe
```html
<pcap-element 
  src="/api/secure-file.pcap" 
  useIframe="true"
  iframeCookies="sessionId=abc123; authToken=xyz789">
</pcap-element>
```

### 完整配置
```html
<pcap-element 
  src="/api/secure-file.pcap" 
  useIframe="true"
  iframeCookies="sessionId=abc123; authToken=xyz789"
  iframeSandbox="allow-scripts allow-same-origin allow-forms"
  iframeAllow="camera; microphone"
  iframeReferrerPolicy="strict-origin-when-cross-origin">
</pcap-element>
```

## 实现细节

### Cookie处理机制
1. **URL参数传递**: 将cookie作为URL参数传递给iframe
2. **postMessage通信**: 通过postMessage向iframe发送cookie信息
3. **直接设置**: 如果是同源iframe，直接设置document.cookie

### 安全考虑
- iframe模式会加载外部内容，需要确保来源可信
- Cookie信息会暴露在客户端，避免包含敏感信息
- 合理配置sandbox属性，限制iframe权限
- 建议使用HTTPS确保传输安全

### 错误处理
- 监听iframe的load和error事件
- 提供友好的错误提示
- 支持超时控制

## 应用场景

### 1. 企业内部系统
需要认证的PCAP文件访问，通过cookie传递身份信息。

### 2. 第三方API集成
需要特殊认证的第三方服务，通过iframe绕过CORS限制。

### 3. 跨域资源共享
绕过CORS限制，访问不同域名的PCAP文件。

## 文件结构

```
src/
├── pcap-element.ts          # 主要组件实现，包含iframe功能
├── pcap-element-lib.ts      # 库入口文件
└── ...

example/
├── iframe/
│   ├── index.html          # 详细使用示例和说明
│   ├── test.html           # 交互式测试页面
│   └── simple-test.html    # 简单功能测试
└── ...

dist/
├── pcap-element.esm.min.js  # ES模块构建文件
├── pcap-element.umd.min.js  # UMD构建文件
└── ...
```

## 测试

运行以下命令进行测试：

```bash
# 构建项目
npm run build

# 启动开发服务器
npm run dev

# 访问测试页面
# http://localhost:3000/example/iframe/simple-test.html
```

## 注意事项

1. **兼容性**: iframe功能需要现代浏览器支持
2. **性能**: iframe模式可能比直接fetch稍慢
3. **安全**: 需要谨慎处理cookie和外部内容
4. **调试**: 可以通过浏览器开发者工具查看iframe内容

## 未来改进

1. 添加更多iframe安全策略选项
2. 支持iframe内容与父页面的通信
3. 添加iframe加载进度指示器
4. 支持动态更新cookie
5. 添加iframe错误重试机制