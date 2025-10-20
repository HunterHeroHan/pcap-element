# iframe Cookie 设置指南

本文档详细介绍了如何在 pcap-element 中为 iframe 设置固定的 cookie，供引用的 URL 使用。

## 概述

在 Web 应用中，有时需要为 iframe 设置特定的 cookie 以便：
- 传递认证信息
- 维持会话状态
- 提供配置参数
- 实现单点登录 (SSO)

本库提供了三种主要方法来实现这一功能：

1. **直接设置 Cookie** - 适用于同域场景
2. **URL 参数传递** - 兼容性最好，适用于所有场景
3. **PostMessage 通信** - 适用于跨域场景

## 快速开始

### 基本用法

```html
<!-- 使用扩展的 pcap-iframe-element -->
<pcap-iframe-element 
    src="sample-data/http-packets.pcap"
    enable-iframe="true"
    iframe-src="https://example.com/viewer"
    iframe-cookies='{"auth_token":"your-token","user_id":"123"}'
    iframe-method="cookie">
</pcap-iframe-element>
```

### JavaScript API

```javascript
// 获取元素实例
const element = document.querySelector('pcap-iframe-element');

// 设置单个 cookie
element.setIframeCookie('session_id', 'abc123', {
    maxAge: 3600,
    sameSite: 'Lax'
});

// 获取当前所有 cookies
const cookies = element.getIframeCookies();

// 清除特定 cookie
element.clearIframeCookie('session_id');
```

## 详细配置

### 属性说明

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `enable-iframe` | boolean | false | 是否启用 iframe 功能 |
| `iframe-src` | string | - | iframe 的 URL 地址 |
| `iframe-cookies` | string/JSON | - | Cookie 配置（JSON 格式） |
| `iframe-method` | string | 'cookie' | Cookie 设置方法 |

### Cookie 配置格式

#### 简单对象格式
```json
{
    "auth_token": "your-token-value",
    "user_id": "123",
    "session_id": "abc123"
}
```

#### 完整配置格式
```json
[
    {
        "name": "auth_token",
        "value": "your-token-value",
        "domain": ".example.com",
        "path": "/",
        "maxAge": 3600,
        "secure": true,
        "sameSite": "Lax"
    }
]
```

### Cookie 设置方法

#### 1. 直接设置 Cookie (`method="cookie"`)

**适用场景：** 同域或子域场景

```html
<pcap-iframe-element 
    iframe-src="https://same-domain.com/viewer"
    iframe-cookies='{"token":"abc123"}'
    iframe-method="cookie">
</pcap-iframe-element>
```

**工作原理：**
- 直接在当前域设置 cookie
- iframe 加载时自动携带这些 cookie
- 最简单直接的方式

#### 2. URL 参数传递 (`method="urlParams"`)

**适用场景：** 所有场景，兼容性最好

```html
<pcap-iframe-element 
    iframe-src="https://external-site.com/api"
    iframe-cookies='{"api_key":"key123","format":"json"}'
    iframe-method="urlParams">
</pcap-iframe-element>
```

**工作原理：**
- 将 cookie 数据作为 URL 参数添加
- 实际访问的 URL：`https://external-site.com/api?api_key=key123&format=json`
- 服务端可以从 URL 参数中获取数据

#### 3. PostMessage 通信 (`method="postMessage"`)

**适用场景：** 跨域场景，需要 iframe 内部配合

```html
<pcap-iframe-element 
    iframe-src="https://cross-domain.com/viewer"
    iframe-cookies='{"session":"xyz789"}'
    iframe-method="postMessage">
</pcap-iframe-element>
```

**工作原理：**
- 通过 `window.postMessage` 发送数据到 iframe
- iframe 内部监听消息并处理 cookie 数据
- 需要在 iframe 内部添加接收脚本

**iframe 内部接收脚本：**
```html
<script>
window.addEventListener('message', function(event) {
    if (event.data?.type === 'IFRAME_COOKIE_DATA') {
        // 处理接收到的 cookie 数据
        event.data.cookies.forEach(function(cookie) {
            document.cookie = cookie.name + '=' + cookie.value + '; path=/';
        });
        
        // 发送确认消息
        event.source.postMessage({
            type: 'IFRAME_COOKIE_RECEIVED',
            success: true
        }, event.origin);
    }
});
</script>
```

## 高级用法

### 动态管理 Cookie

```javascript
const element = document.querySelector('pcap-iframe-element');

// 批量设置 cookies
const cookies = [
    { name: 'token', value: 'new-token', maxAge: 7200 },
    { name: 'lang', value: 'zh-CN', path: '/' }
];

cookies.forEach(cookie => {
    element.setIframeCookie(cookie.name, cookie.value, cookie);
});

// 监听 cookie 变化
element.addEventListener('cookieUpdated', function(event) {
    console.log('Cookie 已更新:', event.detail);
});
```

### 自定义 Cookie 管理器

```javascript
import { IframeCookieManager, createIframeWithCookies } from 'pcap-element-lib';

// 创建自定义 iframe
const iframe = createIframeWithCookies('https://example.com', [
    { name: 'custom_token', value: 'value123', maxAge: 3600 }
], { method: 'postMessage' });

// 添加到页面
document.body.appendChild(iframe);

// 获取管理器实例
const manager = iframe._cookieManager;

// 更新 cookies
manager.updateCookies([
    { name: 'updated_token', value: 'new_value', maxAge: 7200 }
]);
```

## 安全考虑

### 同源策略
- 浏览器的同源策略会限制跨域 cookie 设置
- 建议使用 URL 参数方式进行跨域数据传递

### Cookie 安全属性
```javascript
// 推荐的安全配置
element.setIframeCookie('secure_token', 'value', {
    secure: true,        // 仅 HTTPS
    sameSite: 'Strict',  // 严格同站策略
    maxAge: 1800         // 30分钟过期
});
```

### HTTPS 要求
- 设置 `secure: true` 的 cookie 只能在 HTTPS 环境下工作
- 跨域场景建议使用 HTTPS

## 故障排除

### 常见问题

**1. Cookie 没有生效**
- 检查域名是否匹配
- 确认 `sameSite` 策略设置
- 验证 HTTPS 环境（如果设置了 `secure: true`）

**2. 跨域问题**
- 使用 `urlParams` 方法代替直接设置 cookie
- 配置适当的 CORS 策略
- 检查 iframe 内部是否有接收脚本

**3. PostMessage 不工作**
- 确认 iframe 已完全加载
- 检查消息格式是否正确
- 验证 origin 设置

### 调试方法

```javascript
// 启用调试模式
const element = document.querySelector('pcap-iframe-element');

// 查看当前 cookies
console.log('当前 cookies:', element.getIframeCookies());

// 监听消息事件
window.addEventListener('message', function(event) {
    console.log('收到消息:', event.data);
});
```

## 示例项目

完整的示例代码请参考：
- [基本使用示例](./example/iframe-cookie-usage.html)
- [高级配置示例](./iframe-cookie-example.html)

## API 参考

### PcapIframeElement 类

#### 属性
- `enable-iframe: boolean` - 启用 iframe 功能
- `iframe-src: string` - iframe URL
- `iframe-cookies: string` - Cookie 配置（JSON）
- `iframe-method: string` - Cookie 设置方法

#### 方法
- `setIframeCookie(name, value, options)` - 设置单个 cookie
- `getIframeCookies()` - 获取所有 cookies
- `clearIframeCookie(name)` - 清除指定 cookie
- `clearAllIframeCookies()` - 清除所有 cookies

### IframeCookieManager 类

#### 构造函数
```javascript
new IframeCookieManager(iframe, options)
```

#### 方法
- `updateCookies(cookies)` - 更新 cookie 配置
- `updateSrc(src)` - 更新 iframe URL
- `getCurrentCookies()` - 获取当前 cookies
- `clearCookie(name)` - 清除指定 cookie
- `destroy()` - 销毁管理器

## 版本兼容性

- 支持现代浏览器（Chrome 60+, Firefox 55+, Safari 11+）
- 需要 ES2017+ 支持
- 建议在 HTTPS 环境下使用

## 许可证

本功能遵循项目主许可证。