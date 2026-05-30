/**
 * Vibe Station 模組開發規範 (Module Interface)
 * 
 * 歡迎加入 Vibe Coding 接龍！
 * 為了保持系統能自動載入與切換，請每位參與者遵循以下介面設計。
 */

export class VibeModule {
  /**
   * @param {Object} config 模組基本資訊
   * @param {string} config.id - 模組唯一 ID (例如 'my-awesome-tool')
   * @param {string} config.title - 側邊欄顯示名稱
   * @param {string} config.description - 頁首顯示的副標題描述
   * @param {string} config.icon - Lucide 圖標名稱 (參考 https://lucide.dev/icons)
   */
  constructor({ id, title, description, icon }) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.icon = icon;
  }

  /**
   * 模組初始化生命週期：當使用者切換至此分頁時觸發。
   * 您應該在此處動態生成 HTML 並插入至 container 中，並設定事件監聽器。
   * 
   * @param {HTMLElement} container - 作用區 Canvas/WORKSPACE 容器
   * @param {Object} context - 全域共享上下文 (例如互動背景 canvas 控制器)
   */
  init(container, context) {
    throw new Error(`模組 ${this.id} 必須實作 init(container, context) 方法。`);
  }

  /**
   * 模組銷毀生命週期：當使用者離開此分頁時觸發。
   * 您必須在此清除計時器 (setInterval/setTimeout)、取消全域監聽器，以防止記憶體洩漏。
   */
  destroy() {
    // 預設無操作，子類別可視需求實作覆寫
  }
}
