/**
 * 该文件为PCAP元素库的入口文件。
 * 主要导出Web组件及相关工具类，供外部使用。
 */
import './pcap-element'; // 引入自定义元素的实现文件
import './pcap-iframe-element'; // 引入带 iframe 功能的扩展元素
import './styles.css';

// 导出主要类和工具，便于外部引用和类型推断
export { PcapElement } from './pcap-element'; // 导出PCAP自定义元素
export { PcapIframeElement } from './pcap-iframe-element'; // 导出带 iframe 功能的扩展元素

// 导出 iframe cookie 管理相关功能
export { 
  IframeCookieManager, 
  createIframeCookieManager, 
  createIframeWithCookies 
} from './iframe-cookie-manager';

// 注意：以下导出仅用于类型推断，实际使用时所有功能都已打包到主组件中
// export { PcapParser } from './utils/pcap-parser'; // 导出PCAP解析器
// export { I18nManager } from './i18n/i18n-manager'; // 导出国际化管理器
// export { PcapRenderer } from './renderers/pcap-renderer'; // 导出渲染器
// export { FormatUtils } from './utils/format-utils'; // 导出格式化工具
// export * from './types/index'; // 导出所有类型定义 