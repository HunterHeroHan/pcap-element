/**
 * iframe Cookie 设置 - Node.js/Express 服务器端示例
 * 
 * 安装依赖:
 * npm install express cookie-parser
 * 
 * 运行:
 * node server-example.js
 * 
 * 访问:
 * http://localhost:3000
 */

const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// 使用 cookie-parser 中间件
app.use(cookieParser());

// 静态文件服务
app.use(express.static(__dirname));

// 主页面 - 包含 iframe
app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html lang="zh-CN">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>iframe Cookie 服务器端示例</title>
            <style>
                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }
                body {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    padding: 20px;
                    min-height: 100vh;
                }
                .container {
                    max-width: 1200px;
                    margin: 0 auto;
                    background: white;
                    border-radius: 12px;
                    padding: 30px;
                    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
                }
                h1 {
                    color: #667eea;
                    margin-bottom: 20px;
                }
                .btn {
                    padding: 12px 24px;
                    background: #667eea;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 14px;
                    margin: 10px 5px;
                    transition: all 0.3s;
                }
                .btn:hover {
                    background: #5568d3;
                    transform: translateY(-2px);
                }
                .info {
                    background: #e7f3ff;
                    border-left: 4px solid #2196F3;
                    padding: 15px;
                    margin: 20px 0;
                    border-radius: 4px;
                }
                iframe {
                    width: 100%;
                    height: 500px;
                    border: 2px solid #e0e0e0;
                    border-radius: 8px;
                    margin-top: 20px;
                }
                .cookie-display {
                    background: #f8f9fa;
                    padding: 15px;
                    border-radius: 6px;
                    margin: 20px 0;
                    font-family: monospace;
                    font-size: 13px;
                }
                pre {
                    white-space: pre-wrap;
                    word-wrap: break-word;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>🍪 iframe Cookie 服务器端设置示例</h1>
                
                <div class="info">
                    <strong>说明：</strong>
                    <p>此示例演示如何通过服务器端设置 Cookie，iframe 加载时会自动获得这些 Cookie。</p>
                </div>

                <div>
                    <button class="btn" onclick="loadIframeWithCookies()">加载 iframe（服务器自动设置 Cookie）</button>
                    <button class="btn" onclick="loadIframeWithParams()">加载 iframe（通过参数设置）</button>
                    <button class="btn" onclick="checkCookies()">查看当前 Cookies</button>
                </div>

                <div id="cookieDisplay" class="cookie-display" style="display: none;">
                    <strong>当前页面的 Cookies：</strong>
                    <pre id="cookieContent"></pre>
                </div>

                <iframe id="myIframe" style="display: none;"></iframe>
            </div>

            <script>
                function loadIframeWithCookies() {
                    const iframe = document.getElementById('myIframe');
                    // 加载服务器端点，服务器会自动设置 cookie
                    iframe.src = '/iframe-with-cookies';
                    iframe.style.display = 'block';
                }

                function loadIframeWithParams() {
                    const iframe = document.getElementById('myIframe');
                    // 通过 URL 参数传递数据
                    const params = new URLSearchParams({
                        username: 'admin',
                        session_id: 'xyz123',
                        theme: 'dark'
                    });
                    iframe.src = '/iframe-with-params?' + params.toString();
                    iframe.style.display = 'block';
                }

                function checkCookies() {
                    const display = document.getElementById('cookieDisplay');
                    const content = document.getElementById('cookieContent');
                    
                    const cookies = document.cookie;
                    content.textContent = cookies || '暂无 Cookie';
                    display.style.display = 'block';
                }

                // 监听来自 iframe 的消息
                window.addEventListener('message', (event) => {
                    console.log('收到 iframe 消息:', event.data);
                    if (event.data.type === 'cookieUpdate') {
                        alert('iframe 已设置 Cookie: ' + JSON.stringify(event.data.cookies));
                    }
                });
            </script>
        </body>
        </html>
    `);
});

// 方法一：服务器端在响应头中设置 Cookie
app.get('/iframe-with-cookies', (req, res) => {
    // 设置多个 cookie
    res.cookie('username', 'admin', {
        maxAge: 3600000,      // 1小时（毫秒）
        httpOnly: false,      // 允许 JavaScript 访问（演示用）
        secure: false,        // 开发环境可以为 false，生产环境应该为 true
        sameSite: 'lax',      // 同站点策略
        path: '/'
    });

    res.cookie('session_id', 'xyz123456789', {
        maxAge: 3600000,
        httpOnly: true,       // 防止 XSS 攻击
        secure: false,
        sameSite: 'lax',
        path: '/'
    });

    res.cookie('theme', 'dark', {
        maxAge: 7200000,      // 2小时
        httpOnly: false,
        secure: false,
        sameSite: 'lax',
        path: '/'
    });

    res.cookie('user_role', 'administrator', {
        maxAge: 3600000,
        httpOnly: false,
        secure: false,
        sameSite: 'lax',
        path: '/'
    });

    // 返回 HTML 内容
    res.send(`
        <!DOCTYPE html>
        <html lang="zh-CN">
        <head>
            <meta charset="UTF-8">
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 20px;
                    background: linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%);
                }
                .container {
                    background: white;
                    padding: 20px;
                    border-radius: 8px;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
                }
                h2 {
                    color: #333;
                    margin-bottom: 15px;
                }
                .cookie-item {
                    background: #f8f9fa;
                    padding: 10px;
                    margin: 8px 0;
                    border-radius: 4px;
                    border-left: 4px solid #28a745;
                    font-family: monospace;
                    font-size: 13px;
                }
                .info-box {
                    background: #d4edda;
                    border: 1px solid #c3e6cb;
                    padding: 12px;
                    border-radius: 4px;
                    margin: 15px 0;
                }
                .note {
                    background: #fff3cd;
                    border: 1px solid #ffeaa7;
                    padding: 12px;
                    border-radius: 4px;
                    margin: 15px 0;
                }
                code {
                    background: #f4f4f4;
                    padding: 2px 6px;
                    border-radius: 3px;
                    font-family: monospace;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h2>🍪 iframe 内容页面（服务器端已设置 Cookie）</h2>
                
                <div class="info-box">
                    <strong>✅ 服务器端已设置以下 Cookie：</strong>
                </div>
                
                <div id="serverCookies">
                    <div class="cookie-item">username = admin</div>
                    <div class="cookie-item">session_id = xyz123456789 (HttpOnly)</div>
                    <div class="cookie-item">theme = dark</div>
                    <div class="cookie-item">user_role = administrator</div>
                </div>

                <div class="note">
                    <strong>📝 注意：</strong> <code>session_id</code> 设置了 HttpOnly 标志，
                    JavaScript 无法访问，但服务器可以读取。
                </div>

                <div class="info-box">
                    <strong>JavaScript 可以访问的 Cookie：</strong>
                    <div id="jsCookies" style="margin-top: 10px;"></div>
                </div>

                <h3 style="margin-top: 20px;">Cookie 属性说明：</h3>
                <ul style="line-height: 1.8;">
                    <li><strong>maxAge</strong>: Cookie 的有效期（毫秒）</li>
                    <li><strong>httpOnly</strong>: 如果为 true，JavaScript 无法访问</li>
                    <li><strong>secure</strong>: 如果为 true，仅通过 HTTPS 传输</li>
                    <li><strong>sameSite</strong>: 控制跨站点请求时的 Cookie 行为</li>
                    <li><strong>path</strong>: Cookie 的有效路径</li>
                </ul>
            </div>

            <script>
                // 显示 JavaScript 可以访问的 cookies
                const jsCookiesDiv = document.getElementById('jsCookies');
                const cookies = document.cookie.split(';').map(c => c.trim()).filter(c => c);
                
                if (cookies.length === 0) {
                    jsCookiesDiv.innerHTML = '<div class="cookie-item">无（所有 Cookie 都设置了 HttpOnly）</div>';
                } else {
                    jsCookiesDiv.innerHTML = cookies.map(cookie => 
                        '<div class="cookie-item">' + cookie + '</div>'
                    ).join('');
                }

                // 通知父页面
                window.parent.postMessage({
                    type: 'cookieUpdate',
                    cookies: cookies
                }, '*');
            </script>
        </body>
        </html>
    `);
});

// 方法二：通过 URL 参数传递并设置 Cookie
app.get('/iframe-with-params', (req, res) => {
    // 从 URL 参数中读取数据并设置 cookie
    const params = req.query;
    
    // 为每个参数设置 cookie
    Object.entries(params).forEach(([key, value]) => {
        res.cookie(key, value, {
            maxAge: 3600000,
            httpOnly: false,
            secure: false,
            sameSite: 'lax',
            path: '/'
        });
    });

    res.send(`
        <!DOCTYPE html>
        <html lang="zh-CN">
        <head>
            <meta charset="UTF-8">
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 20px;
                    background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
                }
                .container {
                    background: white;
                    padding: 20px;
                    border-radius: 8px;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
                }
                h2 {
                    color: #333;
                    margin-bottom: 15px;
                }
                .param-item {
                    background: #fff3cd;
                    padding: 10px;
                    margin: 8px 0;
                    border-radius: 4px;
                    border-left: 4px solid #ffc107;
                    font-family: monospace;
                    font-size: 13px;
                }
                .cookie-item {
                    background: #d4edda;
                    padding: 10px;
                    margin: 8px 0;
                    border-radius: 4px;
                    border-left: 4px solid #28a745;
                    font-family: monospace;
                    font-size: 13px;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h2>📦 通过 URL 参数传递并设置 Cookie</h2>
                
                <h3>接收到的 URL 参数：</h3>
                <div id="params">
                    ${Object.entries(params).length > 0 
                        ? Object.entries(params).map(([key, value]) => 
                            `<div class="param-item">${key} = ${value}</div>`
                          ).join('')
                        : '<p>无参数</p>'
                    }
                </div>

                <h3 style="margin-top: 20px;">已设置的 Cookies：</h3>
                <div id="cookies"></div>

                <h3 style="margin-top: 20px;">当前 URL：</h3>
                <div class="param-item" id="currentUrl"></div>
            </div>

            <script>
                // 显示 cookies
                const cookiesDiv = document.getElementById('cookies');
                const cookies = document.cookie.split(';').map(c => c.trim()).filter(c => c);
                
                if (cookies.length === 0) {
                    cookiesDiv.innerHTML = '<p>暂无 Cookie</p>';
                } else {
                    cookiesDiv.innerHTML = cookies.map(cookie => 
                        '<div class="cookie-item">' + cookie + '</div>'
                    ).join('');
                }

                // 显示当前 URL
                document.getElementById('currentUrl').textContent = window.location.href;

                // 通知父页面
                window.parent.postMessage({
                    type: 'cookieUpdate',
                    cookies: cookies,
                    params: ${JSON.stringify(params)}
                }, '*');
            </script>
        </body>
        </html>
    `);
});

// API 端点：获取当前 cookies
app.get('/api/cookies', (req, res) => {
    res.json({
        cookies: req.cookies,
        signedCookies: req.signedCookies
    });
});

// API 端点：清除所有 cookies
app.get('/api/clear-cookies', (req, res) => {
    Object.keys(req.cookies).forEach(cookieName => {
        res.clearCookie(cookieName);
    });
    
    res.json({
        message: 'All cookies cleared',
        cleared: Object.keys(req.cookies)
    });
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   🍪 iframe Cookie 示例服务器已启动                            ║
║                                                               ║
║   服务器地址: http://localhost:${PORT}                          ║
║                                                               ║
║   可用端点:                                                    ║
║   - /                          主页面                          ║
║   - /iframe-with-cookies       服务器端设置 Cookie            ║
║   - /iframe-with-params        通过参数设置 Cookie            ║
║   - /api/cookies               查看 Cookie (JSON)             ║
║   - /api/clear-cookies         清除所有 Cookie                ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
    `);
});

// 错误处理
process.on('uncaughtException', (err) => {
    console.error('未捕获的异常:', err);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('未处理的 Promise 拒绝:', reason);
});
