# iframe Cookie 设置完整指南

这个示例演示了如何为 iframe 设置固定的 Cookie，包括客户端和服务器端的多种方法。

## 📚 目录

- [快速开始](#快速开始)
- [方法概览](#方法概览)
- [客户端示例](#客户端示例)
- [服务器端示例](#服务器端示例)
- [最佳实践](#最佳实践)
- [常见问题](#常见问题)

## 🚀 快速开始

### 客户端示例（纯前端）

直接在浏览器中打开 `index.html` 即可查看所有客户端方法：

```bash
# 在浏览器中打开
open index.html
# 或者使用任何简单的 HTTP 服务器
python -m http.server 8000
# 然后访问 http://localhost:8000
```

### 服务器端示例（Node.js）

1. 安装依赖：

```bash
npm install express cookie-parser
```

2. 运行服务器：

```bash
node server-example.js
```

3. 访问：

```
http://localhost:3000
```

## 📋 方法概览

| 方法 | 适用场景 | 优点 | 缺点 |
|------|---------|------|------|
| **方法一：父页面直接设置** | 同源场景 | 简单直接 | 仅限同源 |
| **方法二：URL 参数传递** | 跨域，简单数据 | 实现简单 | 参数可见，长度限制 |
| **方法三：postMessage** | 跨域，安全通信 | 最安全，灵活 | 需要双方配合 |
| **方法四：服务器端设置** | 需要认证/授权 | 最标准，最安全 | 需要服务器支持 |

## 💻 客户端示例

### 方法一：同源场景 - 父页面设置 Cookie

适用于 iframe 和父页面在同一域名下。

```javascript
// 在父页面设置 cookie
document.cookie = "username=admin; path=/; max-age=3600";
document.cookie = "session_id=abc123; path=/; max-age=3600";

// iframe 会自动继承这些 cookie（同源情况下）
```

**优点：**
- 实现简单
- 不需要 iframe 页面配合

**限制：**
- 必须同源（协议、域名、端口完全相同）

### 方法二：URL 参数传递

跨域场景下，通过 URL 参数传递数据。

```javascript
// 父页面：构造带参数的 URL
const cookieData = {
    username: 'admin',
    session: 'xyz123'
};
const params = new URLSearchParams(cookieData);
const iframeUrl = `target-page.html?${params.toString()}`;
document.getElementById('myIframe').src = iframeUrl;

// iframe 页面：接收参数并设置 cookie
const params = new URLSearchParams(window.location.search);
params.forEach((value, key) => {
    document.cookie = `${key}=${value}; path=/; max-age=3600`;
});
```

**优点：**
- 跨域可用
- 实现简单

**限制：**
- 参数在 URL 中可见，不适合敏感信息
- URL 长度有限制（约 2000 字符）

### 方法三：postMessage 跨域通信

最安全的跨域通信方式。

```javascript
// 父页面：发送消息
const iframe = document.getElementById('myIframe');
const cookieData = {
    action: 'setCookie',
    cookies: {
        username: 'admin',
        session_id: 'xyz123'
    }
};

iframe.addEventListener('load', () => {
    iframe.contentWindow.postMessage(cookieData, 'https://target-domain.com');
});

// iframe 页面：接收消息
window.addEventListener('message', (event) => {
    // 安全检查
    if (event.origin !== 'https://parent-domain.com') return;
    
    if (event.data.action === 'setCookie') {
        Object.entries(event.data.cookies).forEach(([key, value]) => {
            document.cookie = `${key}=${value}; path=/; max-age=3600`;
        });
        
        // 回复父页面
        event.source.postMessage({ status: 'success' }, event.origin);
    }
});
```

**优点：**
- 最安全的跨域方式
- 支持双向通信
- 可传递复杂数据结构
- 浏览器原生支持

**注意事项：**
- 必须验证 `event.origin`
- 需要 iframe 页面配合

## 🖥️ 服务器端示例

### Node.js + Express

```javascript
const express = require('express');
const app = express();

app.get('/iframe-page', (req, res) => {
    // 设置 cookie
    res.cookie('username', 'admin', {
        maxAge: 3600000,      // 1小时
        httpOnly: true,       // 防止 XSS
        secure: true,         // 仅 HTTPS
        sameSite: 'none'      // 允许跨站点
    });
    
    res.sendFile('iframe-content.html');
});
```

### PHP

```php
<?php
setcookie("username", "admin", [
    'expires' => time() + 3600,
    'path' => '/',
    'secure' => true,
    'httponly' => true,
    'samesite' => 'None'
]);
?>
```

### Python (Flask)

```python
from flask import Flask, make_response

@app.route('/iframe-page')
def iframe_page():
    resp = make_response(render_template('iframe.html'))
    resp.set_cookie(
        'username',
        'admin',
        max_age=3600,
        secure=True,
        httponly=True,
        samesite='None'
    )
    return resp
```

## 🎯 最佳实践

### Cookie 属性设置

| 属性 | 说明 | 推荐值 |
|------|------|--------|
| `httpOnly` | 防止 JavaScript 访问 | `true`（敏感 cookie） |
| `secure` | 仅通过 HTTPS 传输 | `true`（生产环境） |
| `sameSite` | 跨站点请求策略 | `None`（跨域）/ `Lax`（同站） |
| `maxAge` | 有效期（秒） | 根据需求设置 |
| `path` | 有效路径 | `/`（全站有效） |
| `domain` | 有效域 | 谨慎设置 |

### 安全建议

#### ✅ 应该做的：

1. **敏感 Cookie 使用 HttpOnly**
   ```javascript
   res.cookie('session', 'xxx', { httpOnly: true });
   ```

2. **生产环境使用 Secure**
   ```javascript
   res.cookie('token', 'xxx', { secure: true });
   ```

3. **跨域场景设置 SameSite=None + Secure**
   ```javascript
   res.cookie('data', 'xxx', { 
       sameSite: 'none', 
       secure: true 
   });
   ```

4. **postMessage 时验证 origin**
   ```javascript
   if (event.origin !== 'https://trusted-domain.com') return;
   ```

5. **设置合理的过期时间**
   ```javascript
   document.cookie = "key=value; max-age=3600"; // 1小时
   ```

#### ⛔ 不应该做的：

1. ❌ 在 URL 中传递敏感信息
2. ❌ 使用过于宽泛的 Domain 设置
3. ❌ 不验证 postMessage 的来源
4. ❌ 设置过长的过期时间
5. ❌ 在不安全的连接中传输敏感 Cookie

### 场景选择指南

```
┌─────────────────────────────────────┐
│    是否同源？                        │
└──────┬─────────────────────┬────────┘
       │ 是                  │ 否
       ▼                     ▼
  方法一：直接设置      是否需要服务器认证？
                              │
                    ┌─────────┴─────────┐
                    │ 是                │ 否
                    ▼                   ▼
              方法四：服务器设置   是否有安全要求？
                                        │
                              ┌─────────┴─────────┐
                              │ 高                │ 低
                              ▼                   ▼
                        方法三：postMessage   方法二：URL参数
```

## ❓ 常见问题

### Q1: 为什么 iframe 无法获取父页面设置的 Cookie？

**A:** 最常见的原因是跨域。Cookie 遵循同源策略，只有同源的页面才能共享 Cookie。

**解决方案：**
- 同源场景：确保协议、域名、端口完全相同
- 跨域场景：使用 postMessage 或服务器端设置

### Q2: 跨域 iframe 如何设置 Cookie？

**A:** 跨域场景有以下选项：

1. **服务器端设置**（推荐）：通过 Set-Cookie 响应头
2. **postMessage**：父页面和 iframe 通信
3. **URL 参数**：仅适用于非敏感数据

### Q3: SameSite=None 不工作怎么办？

**A:** `SameSite=None` 必须配合 `Secure` 使用：

```javascript
// ❌ 错误
res.cookie('key', 'value', { sameSite: 'none' });

// ✅ 正确
res.cookie('key', 'value', { 
    sameSite: 'none', 
    secure: true  // 必须使用 HTTPS
});
```

### Q4: 如何在本地开发环境测试跨域 Cookie？

**A:** 可以使用以下方法：

1. **使用 localhost 和 127.0.0.1**（被视为不同源）
2. **修改 hosts 文件**创建本地域名
3. **使用 ngrok 等工具**获得 HTTPS 域名
4. **设置 sameSite='none'** + **secure: false**（仅开发环境）

### Q5: HttpOnly Cookie 如何访问？

**A:** HttpOnly Cookie 设计上就是不能被 JavaScript 访问的，只能通过服务器端读取：

```javascript
// 服务器端（Node.js）
app.get('/api/data', (req, res) => {
    const sessionId = req.cookies.session_id;  // 可以读取
    // ...
});

// 客户端 JavaScript
console.log(document.cookie);  // 无法看到 HttpOnly cookie
```

### Q6: 第三方 Cookie 被浏览器阻止怎么办？

**A:** 现代浏览器逐渐限制第三方 Cookie。解决方案：

1. **使用第一方 Cookie**：通过主域名设置
2. **Storage Access API**：请求存储访问权限
3. **替代方案**：使用 localStorage + postMessage
4. **服务器端方案**：通过 URL 参数或 token

## 📖 相关资源

- [MDN - Document.cookie](https://developer.mozilla.org/zh-CN/docs/Web/API/Document/cookie)
- [MDN - Window.postMessage](https://developer.mozilla.org/zh-CN/docs/Web/API/Window/postMessage)
- [HTTP Cookie 完整指南](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Cookies)
- [SameSite Cookie 解释](https://web.dev/samesite-cookies-explained/)

## 📄 许可

MIT License

---

**注意：** 本示例仅用于学习和演示目的。在生产环境中，请根据实际需求和安全要求选择合适的方法。
