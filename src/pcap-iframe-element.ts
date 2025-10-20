import { PcapElement } from './pcap-element';
import { IframeCookieManager, CookieConfig, createIframeWithCookies } from './iframe-cookie-manager';

/**
 * PcapIframeElement 扩展类
 * 在原有 PcapElement 基础上添加 iframe 和 cookie 管理功能
 */
export class PcapIframeElement extends PcapElement {
  private iframeContainer: HTMLElement | null = null;
  private currentIframe: HTMLIFrameElement | null = null;
  private cookieManager: IframeCookieManager | null = null;
  private iframeMode: boolean = false;

  constructor() {
    super();
  }

  // 扩展监听的属性列表
  static get observedAttributes() {
    return [
      ...PcapElement.observedAttributes,
      'iframe-src',
      'iframe-cookies',
      'iframe-method',
      'enable-iframe'
    ];
  }

  // 重写属性变化回调
  async attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    // 先调用父类的处理
    await super.attributeChangedCallback(name, oldValue, newValue);

    // 处理 iframe 相关属性
    if (name === 'iframe-src' && oldValue !== newValue) {
      await this.updateIframeSrc();
    } else if (name === 'iframe-cookies' && oldValue !== newValue) {
      await this.updateIframeCookies();
    } else if (name === 'iframe-method' && oldValue !== newValue) {
      await this.updateIframeMethod();
    } else if (name === 'enable-iframe' && oldValue !== newValue) {
      this.iframeMode = newValue !== null && newValue !== 'false';
      await this.toggleIframeMode();
    }
  }

  // 重写连接回调，添加 iframe 初始化
  async connectedCallback() {
    await super.connectedCallback();
    
    // 检查是否启用 iframe 模式
    this.iframeMode = this.hasAttribute('enable-iframe') && 
                     this.getAttribute('enable-iframe') !== 'false';
    
    if (this.iframeMode) {
      await this.initializeIframe();
    }
  }

  // 初始化 iframe 容器和功能
  private async initializeIframe(): Promise<void> {
    if (!this.iframeContainer) {
      this.createIframeContainer();
    }

    const iframeSrc = this.getAttribute('iframe-src');
    if (iframeSrc) {
      await this.createIframeWithCookieSupport();
    }
  }

  // 创建 iframe 容器
  private createIframeContainer(): void {
    this.iframeContainer = document.createElement('div');
    this.iframeContainer.className = 'iframe-container';
    this.iframeContainer.style.cssText = `
      margin: 20px 0;
      border: 1px solid #e0e0e0;
      border-radius: 6px;
      overflow: hidden;
      background: #fff;
    `;

    // 插入到内容元素之后
    const shadowRoot = this.shadowRoot;
    if (shadowRoot) {
      const contentElement = shadowRoot.querySelector('.content');
      if (contentElement && contentElement.parentNode) {
        contentElement.parentNode.insertBefore(this.iframeContainer, contentElement.nextSibling);
      }
    }
  }

  // 创建带 cookie 支持的 iframe
  private async createIframeWithCookieSupport(): Promise<void> {
    const src = this.getAttribute('iframe-src');
    if (!src || !this.iframeContainer) return;

    // 解析 cookie 配置
    const cookies = this.parseIframeCookies();
    const method = this.getAttribute('iframe-method') as 'cookie' | 'postMessage' | 'urlParams' || 'cookie';

    // 清理旧的 iframe
    if (this.currentIframe && this.cookieManager) {
      this.cookieManager.destroy();
      this.currentIframe.remove();
    }

    // 创建新的 iframe
    this.currentIframe = createIframeWithCookies(src, cookies, { method });
    this.cookieManager = (this.currentIframe as any)._cookieManager;

    // 添加到容器
    this.iframeContainer.innerHTML = '';
    this.iframeContainer.appendChild(this.currentIframe);

    console.log('已创建带 cookie 支持的 iframe:', { src, cookies, method });
  }

  // 解析 iframe-cookies 属性
  private parseIframeCookies(): CookieConfig[] {
    const cookiesAttr = this.getAttribute('iframe-cookies');
    if (!cookiesAttr) return [];

    try {
      const cookiesData = JSON.parse(cookiesAttr);
      
      // 如果是对象格式，转换为数组格式
      if (typeof cookiesData === 'object' && !Array.isArray(cookiesData)) {
        return Object.entries(cookiesData).map(([name, value]) => ({
          name,
          value: String(value),
          path: '/',
          maxAge: 3600,
          sameSite: 'Lax' as const
        }));
      }
      
      // 如果已经是数组格式，直接返回
      if (Array.isArray(cookiesData)) {
        return cookiesData.map(cookie => ({
          ...cookie,
          path: cookie.path || '/',
          maxAge: cookie.maxAge || 3600,
          sameSite: cookie.sameSite || 'Lax'
        }));
      }
    } catch (error) {
      console.error('解析 iframe-cookies 失败:', error);
    }

    return [];
  }

  // 更新 iframe src
  private async updateIframeSrc(): Promise<void> {
    if (this.iframeMode && this.cookieManager) {
      const newSrc = this.getAttribute('iframe-src');
      if (newSrc) {
        this.cookieManager.updateSrc(newSrc);
      }
    }
  }

  // 更新 iframe cookies
  private async updateIframeCookies(): Promise<void> {
    if (this.iframeMode && this.cookieManager) {
      const cookies = this.parseIframeCookies();
      this.cookieManager.updateCookies(cookies);
    }
  }

  // 更新 iframe 方法
  private async updateIframeMethod(): Promise<void> {
    if (this.iframeMode) {
      // 重新创建 iframe 以应用新的方法
      await this.createIframeWithCookieSupport();
    }
  }

  // 切换 iframe 模式
  private async toggleIframeMode(): Promise<void> {
    if (this.iframeMode) {
      await this.initializeIframe();
    } else {
      // 隐藏或移除 iframe 容器
      if (this.iframeContainer) {
        this.iframeContainer.style.display = 'none';
      }
      if (this.cookieManager) {
        this.cookieManager.destroy();
        this.cookieManager = null;
      }
    }
  }

  // 公共方法：手动设置 iframe cookie
  public setIframeCookie(name: string, value: string, options: Partial<CookieConfig> = {}): void {
    if (!this.cookieManager) {
      console.warn('iframe cookie 管理器未初始化');
      return;
    }

    const cookie: CookieConfig = {
      name,
      value,
      path: options.path || '/',
      maxAge: options.maxAge || 3600,
      sameSite: options.sameSite || 'Lax',
      ...options
    };

    const currentCookies = this.parseIframeCookies();
    const existingIndex = currentCookies.findIndex(c => c.name === name);
    
    if (existingIndex >= 0) {
      currentCookies[existingIndex] = cookie;
    } else {
      currentCookies.push(cookie);
    }

    this.cookieManager.updateCookies(currentCookies);
  }

  // 公共方法：获取当前 iframe cookies
  public getIframeCookies(): { [key: string]: string } {
    if (!this.cookieManager) {
      console.warn('iframe cookie 管理器未初始化');
      return {};
    }
    return this.cookieManager.getCurrentCookies();
  }

  // 公共方法：清除 iframe cookie
  public clearIframeCookie(name: string): void {
    if (!this.cookieManager) {
      console.warn('iframe cookie 管理器未初始化');
      return;
    }
    this.cookieManager.clearCookie(name);
  }

  // 公共方法：清除所有 iframe cookies
  public clearAllIframeCookies(): void {
    if (!this.cookieManager) {
      console.warn('iframe cookie 管理器未初始化');
      return;
    }
    this.cookieManager.clearAllCookies();
  }

  // 添加销毁方法
  disconnectedCallback() {
    if (this.cookieManager) {
      this.cookieManager.destroy();
    }
  }
}

// 注册扩展的自定义元素
customElements.define('pcap-iframe-element', PcapIframeElement);