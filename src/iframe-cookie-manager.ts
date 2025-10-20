/**
 * iframe Cookie 管理器
 * 用于为 iframe 设置固定的 cookie，供引用的 URL 使用
 */

export interface CookieConfig {
  name: string;
  value: string;
  domain?: string;
  path?: string;
  maxAge?: number;
  secure?: boolean;
  sameSite?: 'Strict' | 'Lax' | 'None';
}

export interface IframeCookieOptions {
  cookies: CookieConfig[];
  src: string;
  method?: 'cookie' | 'postMessage' | 'urlParams';
  crossOrigin?: boolean;
}

/**
 * iframe Cookie 管理器类
 */
export class IframeCookieManager {
  private iframe: HTMLIFrameElement;
  private options: IframeCookieOptions;
  private messageHandler?: (event: MessageEvent) => void;

  constructor(iframe: HTMLIFrameElement, options: IframeCookieOptions) {
    this.iframe = iframe;
    this.options = options;
    this.setupIframe();
  }

  /**
   * 设置 iframe 并应用 cookie 策略
   */
  private setupIframe(): void {
    switch (this.options.method) {
      case 'urlParams':
        this.setIframeWithUrlParams();
        break;
      case 'postMessage':
        this.setIframeWithPostMessage();
        break;
      case 'cookie':
      default:
        this.setIframeWithCookies();
        break;
    }
  }

  /**
   * 方法一：通过 URL 参数传递 cookie 数据
   */
  private setIframeWithUrlParams(): void {
    const url = new URL(this.options.src);
    
    // 将 cookie 作为 URL 参数添加
    this.options.cookies.forEach(cookie => {
      url.searchParams.set(cookie.name, cookie.value);
    });

    this.iframe.src = url.toString();
  }

  /**
   * 方法二：直接设置 cookie（同域情况）
   */
  private setIframeWithCookies(): void {
    // 设置 cookie 到当前域
    this.options.cookies.forEach(cookie => {
      this.setCookie(cookie);
    });

    // 设置 iframe src
    this.iframe.src = this.options.src;
  }

  /**
   * 方法三：通过 postMessage 传递 cookie 数据
   */
  private setIframeWithPostMessage(): void {
    // 先设置 iframe src
    this.iframe.src = this.options.src;

    // 等待 iframe 加载完成后发送消息
    this.iframe.addEventListener('load', () => {
      this.sendCookieDataToIframe();
    });

    // 设置消息监听器
    this.setupMessageListener();
  }

  /**
   * 设置单个 cookie
   */
  private setCookie(config: CookieConfig): void {
    let cookieString = `${config.name}=${config.value}`;

    if (config.domain) {
      cookieString += `; domain=${config.domain}`;
    }

    if (config.path) {
      cookieString += `; path=${config.path}`;
    } else {
      cookieString += `; path=/`;
    }

    if (config.maxAge) {
      cookieString += `; max-age=${config.maxAge}`;
    }

    if (config.secure) {
      cookieString += `; secure`;
    }

    if (config.sameSite) {
      cookieString += `; SameSite=${config.sameSite}`;
    }

    try {
      document.cookie = cookieString;
      console.log(`已设置 cookie: ${config.name}=${config.value}`);
    } catch (error) {
      console.error(`设置 cookie 失败: ${config.name}`, error);
    }
  }

  /**
   * 通过 postMessage 发送 cookie 数据到 iframe
   */
  private sendCookieDataToIframe(): void {
    if (!this.iframe.contentWindow) {
      console.error('iframe contentWindow 不可访问');
      return;
    }

    const message = {
      type: 'IFRAME_COOKIE_DATA',
      cookies: this.options.cookies,
      timestamp: Date.now()
    };

    try {
      this.iframe.contentWindow.postMessage(message, '*');
      console.log('已发送 cookie 数据到 iframe:', message);
    } catch (error) {
      console.error('发送消息到 iframe 失败:', error);
    }
  }

  /**
   * 设置消息监听器
   */
  private setupMessageListener(): void {
    this.messageHandler = (event: MessageEvent) => {
      if (event.data?.type === 'IFRAME_COOKIE_RECEIVED') {
        console.log('iframe 确认收到 cookie 数据:', event.data);
      }
    };

    window.addEventListener('message', this.messageHandler);
  }

  /**
   * 更新 cookie 配置
   */
  public updateCookies(cookies: CookieConfig[]): void {
    this.options.cookies = cookies;
    this.setupIframe();
  }

  /**
   * 更新 iframe src
   */
  public updateSrc(src: string): void {
    this.options.src = src;
    this.setupIframe();
  }

  /**
   * 获取当前所有 cookie
   */
  public getCurrentCookies(): { [key: string]: string } {
    const cookies: { [key: string]: string } = {};
    
    if (document.cookie) {
      document.cookie.split(';').forEach(cookie => {
        const [name, value] = cookie.trim().split('=');
        if (name && value) {
          cookies[name] = value;
        }
      });
    }

    return cookies;
  }

  /**
   * 清除指定的 cookie
   */
  public clearCookie(name: string, domain?: string, path?: string): void {
    let cookieString = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
    
    if (domain) {
      cookieString += `; domain=${domain}`;
    }
    
    if (path) {
      cookieString += `; path=${path}`;
    } else {
      cookieString += `; path=/`;
    }

    document.cookie = cookieString;
    console.log(`已清除 cookie: ${name}`);
  }

  /**
   * 清除所有相关 cookie
   */
  public clearAllCookies(): void {
    this.options.cookies.forEach(cookie => {
      this.clearCookie(cookie.name, cookie.domain, cookie.path);
    });
  }

  /**
   * 销毁管理器，清理事件监听器
   */
  public destroy(): void {
    if (this.messageHandler) {
      window.removeEventListener('message', this.messageHandler);
      this.messageHandler = undefined;
    }
  }

  /**
   * 创建用于 iframe 内部的 cookie 接收脚本
   */
  public static createIframeScript(): string {
    return `
      <script>
        // iframe 内部接收 cookie 数据的脚本
        window.addEventListener('message', function(event) {
          if (event.data?.type === 'IFRAME_COOKIE_DATA') {
            console.log('iframe 收到 cookie 数据:', event.data);
            
            // 将 cookie 数据存储到 localStorage 或设置为 cookie
            if (event.data.cookies && Array.isArray(event.data.cookies)) {
              event.data.cookies.forEach(function(cookie) {
                // 尝试设置 cookie
                try {
                  var cookieString = cookie.name + '=' + cookie.value;
                  if (cookie.path) cookieString += '; path=' + cookie.path;
                  if (cookie.maxAge) cookieString += '; max-age=' + cookie.maxAge;
                  if (cookie.sameSite) cookieString += '; SameSite=' + cookie.sameSite;
                  
                  document.cookie = cookieString;
                  console.log('iframe 已设置 cookie:', cookie.name + '=' + cookie.value);
                } catch (error) {
                  console.error('iframe 设置 cookie 失败:', error);
                  // 如果设置 cookie 失败，存储到 localStorage
                  localStorage.setItem('cookie_' + cookie.name, cookie.value);
                }
              });
              
              // 发送确认消息
              event.source.postMessage({
                type: 'IFRAME_COOKIE_RECEIVED',
                success: true,
                timestamp: Date.now()
              }, event.origin);
            }
          }
        });
      </script>
    `;
  }
}

/**
 * 工厂函数：创建 iframe cookie 管理器
 */
export function createIframeCookieManager(
  iframe: HTMLIFrameElement, 
  options: IframeCookieOptions
): IframeCookieManager {
  return new IframeCookieManager(iframe, options);
}

/**
 * 辅助函数：创建带 cookie 的 iframe 元素
 */
export function createIframeWithCookies(
  src: string,
  cookies: CookieConfig[],
  options: Partial<IframeCookieOptions> = {}
): HTMLIFrameElement {
  const iframe = document.createElement('iframe');
  
  // 设置 iframe 基本属性
  iframe.style.width = '100%';
  iframe.style.height = '400px';
  iframe.style.border = 'none';
  iframe.style.borderRadius = '4px';

  // 创建管理器
  const manager = createIframeCookieManager(iframe, {
    src,
    cookies,
    method: options.method || 'cookie',
    crossOrigin: options.crossOrigin || false
  });

  // 将管理器实例附加到 iframe 元素上，便于后续访问
  (iframe as any)._cookieManager = manager;

  return iframe;
}