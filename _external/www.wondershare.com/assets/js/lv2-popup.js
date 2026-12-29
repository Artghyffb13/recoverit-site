  (function() {
  'use strict';

  // 从download-redirect.js处获取,并新增了tw
  var lanArr = ['ae', 'ar', 'br', 'de', 'es', 'fr', 'it', 'ja', 'jp', 'ko', 'kr', 'nl', 'pl', 'pt-br', 'ro', 'ru', 'id', 'tw', 'com']
  var urlLang = getLan()
  function getLan() {
    if (lanArr.includes(window.location.host.split('.')[window.location.host.split('.').length - 1])) {
      return urlLang = window.location.host.split('.')[window.location.host.split('.').length - 1] === 'br' ? 'pt' : window.location.host.split('.')[window.location.host.split('.').length - 1]
    }
    if (lanArr.includes(window.location.pathname.split('/')[1])) {
      return urlLang = (window.location.pathname.split('/')[1] === 'br' || window.location.pathname.split('/')[1] === 'pt-br') ? 'pt' : window.location.pathname.split('/')[1]
    }
    if (lanArr.includes(document.documentElement.lang.toLowerCase())) {
      return urlLang = document.documentElement.lang.toLowerCase()
    }
    if (document.body.getAttribute('data-lan') && lanArr.includes(document.body.getAttribute('data-lan').toLowerCase())) {
      return urlLang = document.body.getAttribute('data-lan').toLowerCase()
    }
  }

  // 根据当前页面地址获取对应的 accounts 域名
  // 规律：www.wondershare.{tld} → accounts.wondershare.{tld}
  function getAccountsUrl() {
    return 'https://accounts.wondershare.' + urlLang;
  }

  var copyMappingTable = {
    mainMenu: {
      en: 'Main menu',
      de: 'Hauptmenü',
      fr: 'Accueil',
      it: 'Menu principale',
      es: 'Menú principal',
      pt: 'Menu principal',
      ru: 'Главное меню',
      jp: 'トップメニュー',
      kr: '메인 메뉴',
      tw: '主選單'
    },
    signIn: {
      en: 'Sign in',
      de: 'Anmelden',
      fr: 'Se connecter',
      it: 'Accedi',
      es: 'Iniciar sesión',
      pt: 'Entrar',
      ru: 'Войти',
      jp: 'ログイン',
      kr: '로그인',
      tw: '登入'
    },
    viewAll: {
      en: 'View all products',
      de: 'Alle Produkte anzeigen',
      fr: 'Tous les produits',
      it: 'Visualizza tutti i prodotti',
      es: 'Ver todos los productos',
      pt: 'Ver todos os produtos',
      ru: 'Посмотреть все продукты',
      jp: '製品一覧',
      kr: '모든 제폼 알아보가',
      tw: '查看所有產品'
    },
  }

  // 根据 urlLang 从 copyMappingTable 中取对应文案，fallback 到 en
  function getCopy(key) {
    var item = copyMappingTable[key];
    if (!item) return '';
    return item[urlLang] || item['en'] || '';
  }

  // 动态注入 lv2-popup HTML 结构
  function injectLv2Popup() {
    const header = document.querySelector('header.wsc-header2020');
    if (!header) return;

    const accountsUrl = getAccountsUrl();
    // 2026-7-21 shuch新增如果页面本身就没有登录则不需要额外添加
    const hasUserPanel = document.querySelector('.wondershare-user-panel.log-out');
    const logHTML = hasUserPanel ? `
        <div class="lv2-popup-log">
          <div class="wondershare-user-panel log-out">
            <a data-href="${accountsUrl}" class="wsc-header2020-navbar-linkBtn login-link" style="text-transform:none;" href="#">${getCopy('signIn')}</a>
          </div>
        </div>` : '';
    const lv2PopupHTML = `
      <div class="lv2-popup">
        <div class="lv2-popup-nav">
          <div class="lv2-popup-nav-return-btn">
            ${getCopy('mainMenu')}
          </div>
          <div class="lv2-popup-nav-close-btn"></div>
        </div>
        <div class="lv2-popup-title"></div>
        <div class="lv2-popup-content-wrapper">
          <div class="lv2-popup-tabs"></div>
          <div class="lv2-popup-items"></div>
        </div>
        ${logHTML}
      </div>
    `;

    header.insertAdjacentHTML('beforeend', lv2PopupHTML);
  }

  // 获取 trigger-lv2-popup 元素身后的第一个菜单元素
  function getMenuElement(triggerElement) {
    const menu = triggerElement.nextElementSibling;
    return menu;
  }

  // 从菜单中获取所有 lv2-popup-tab 的标题
  function getTabTitles(menuElement) {
    const tabs = menuElement.querySelectorAll('[lv2-popup-tab]');
    const titles = [];
    tabs.forEach(tab => {
      if (tab.textContent.trim()) {
        titles.push(tab.textContent.trim());
      }
    });
    return titles;
  }

  // 从 lv2-popup-tab 身后的第一个元素（ul）中获取链接数据
  function getLinksData(tabElement) {
    const list = tabElement.nextElementSibling;
    if (!list) {
      return [];
    }

    const links = [];
    const listItems = list.querySelectorAll('li');
    
    listItems.forEach(li => {
      const titleEl = li.querySelector('.wsc-header2020-dropdownMenuBody-list-li-title');
      const detailEl = li.querySelector('.wsc-header2020-dropdownMenuBody-list-li-detail');
      const linkEl = li.querySelector('a');
      
      links.push({
        title: titleEl ? titleEl.textContent.trim() : '',
        titleHTML: titleEl ? titleEl.innerHTML.trim() : '',
        detail: detailEl ? detailEl.textContent.trim() : '',
        href: linkEl && linkEl.href ? linkEl.href : '#'
      });
    });

    return links;
  }

  // 获取所有 tab 的链接数据
  function getAllTabsLinksData(menuElement) {
    const tabs = menuElement.querySelectorAll('[lv2-popup-tab]');
    const allLinksData = [];

    tabs.forEach(tab => {
      const links = getLinksData(tab);
      allLinksData.push(links);
    });

    return allLinksData;
  }

  // 渲染 lv2-popup-tabs
  function renderTabs(tabTitles) {
    const tabsContainer = document.querySelector('.lv2-popup-tabs');
    if (!tabsContainer) return;

    tabsContainer.innerHTML = '';
    tabTitles.forEach((title, index) => {
      const tabEl = document.createElement('div');
      tabEl.className = 'lv2-popup-tab' + (index === 0 ? ' active' : '');
      tabEl.textContent = title;
      tabEl.dataset.tabIndex = index;
      tabsContainer.appendChild(tabEl);
    });
  }

  // 渲染 lv2-popup-items
  function renderItems(allLinksData) {
    const itemsContainer = document.querySelector('.lv2-popup-items');
    if (!itemsContainer) return;

    itemsContainer.innerHTML = '';
    
    allLinksData.forEach((linksArray, itemIndex) => {
      const itemEl = document.createElement('div');
      itemEl.className = 'lv2-popup-item' + (itemIndex === 0 ? ' active' : '');
      itemEl.dataset.itemIndex = itemIndex;

      linksArray.forEach(linkData => {
        const linkEl = document.createElement('a');
        linkEl.href = linkData.href;
        linkEl.className = 'lv2-popup-item-link';

        const titleEl = document.createElement('div');
        titleEl.className = 'lv2-popup-item-link-title';
        
        if (linkData.titleHTML) {
          titleEl.innerHTML = linkData.titleHTML;
        } else {
          titleEl.textContent = linkData.title;
        }

        const detailEl = document.createElement('div');
        detailEl.className = 'lv2-popup-item-link-detail';
        detailEl.textContent = linkData.detail;

        linkEl.appendChild(titleEl);
        linkEl.appendChild(detailEl);
        itemEl.appendChild(linkEl);
      });

      itemsContainer.appendChild(itemEl);
    });
  }

  // 设置 lv2-popup-title
  function setPopupTitle(title) {
    const titleEl = document.querySelector('.lv2-popup-title');
    if (titleEl) {
      titleEl.textContent = title;
    }
  }

  // 显示 lv2-popup
  function showPopup() {
    const popup = document.querySelector('.lv2-popup');
    if (popup) {
      popup.classList.add('active');
    }
  }

  // 隐藏 lv2-popup
  function hidePopup() {
    const popup = document.querySelector('.lv2-popup');
    if (popup) {
      popup.classList.remove('active');
    }
  }

  // 切换 tab
  function switchTab(tabIndex) {
    // 移除所有 active 类
    const tabs = document.querySelectorAll('.lv2-popup-tab');
    const items = document.querySelectorAll('.lv2-popup-item');

    tabs.forEach(tab => tab.classList.remove('active'));
    items.forEach(item => item.classList.remove('active'));

    // 添加 active 类到对应的 tab 和 item
    if (tabs[tabIndex]) tabs[tabIndex].classList.add('active');
    if (items[tabIndex]) items[tabIndex].classList.add('active');
  }

  // 初始化事件监听
  function initEventListeners() {
    // trigger-lv2-popup 点击事件 (监听所有含有此属性的元素)
    document.addEventListener('click', function(e) {
      const triggerElement = e.target.closest('[trigger-lv2-popup]');
      if (!triggerElement) return;

      // 将所有 trigger-lv2-popup 属性改为 false
      const allTriggers = document.querySelectorAll('[trigger-lv2-popup]');
      allTriggers.forEach(trigger => {
        trigger.setAttribute('trigger-lv2-popup', 'false');
      });

      // 将当前点击的元素属性改为 true
      triggerElement.setAttribute('trigger-lv2-popup', 'true');

      // 获取 trigger-lv2-popup 元素的第一个 span 或其文本内容作为标题
      const spanElement = triggerElement.querySelector('span');
      const titleText = spanElement ? spanElement.textContent.trim() : triggerElement.textContent.trim();
      
      // 获取菜单元素
      const menuElement = getMenuElement(triggerElement);
      if (!menuElement) return;

      // 获取 tab 标题
      const tabTitles = getTabTitles(menuElement);
      
      // 获取所有 tab 的链接数据
      const allLinksData = getAllTabsLinksData(menuElement);

      // 渲染 popup 内容
      setPopupTitle(titleText);
      renderTabs(tabTitles);
      renderItems(allLinksData);

      // 如果 trigger 元素有 lv2-popup-learn-more 属性，则在 lv2-popup-items 末尾添加一个 div
      if (triggerElement.hasAttribute('lv2-popup-learn-more')) {
        const itemsContainer = document.querySelector('.lv2-popup-items');
        if (itemsContainer) {
          const learnMoreDiv = document.createElement('a');
          learnMoreDiv.className = 'lv2-popup-learn-more';
          learnMoreDiv.href = 'https://www.wondershare.' + urlLang + '/shop/individuals.html';
          learnMoreDiv.textContent = getCopy('viewAll');
          itemsContainer.appendChild(learnMoreDiv);
        }
      }

      // 显示 popup
      showPopup();
    });

    // lv2-popup-tab 点击事件
    document.addEventListener('click', function(e) {
      const tabElement = e.target.closest('.lv2-popup-tab');
      if (!tabElement) return;

      const tabIndex = parseInt(tabElement.dataset.tabIndex);
      switchTab(tabIndex);
    });

    // 返回按钮点击事件
    document.addEventListener('click', function(e) {
      if (e.target.closest('.lv2-popup-nav-return-btn')) {
        hidePopup();
      }
    });

    // 关闭按钮点击事件
    document.addEventListener('click', function(e) {
      if (e.target.closest('.lv2-popup-nav-close-btn')) {
        hidePopup();
        // 设置 wsc-header2020-navbar-collapse-toggle 的 aria-expanded 为 false
        const collapseToggle = document.querySelector('.wsc-header2020-navbar-collapse-toggle');
        if (collapseToggle) {
          collapseToggle.setAttribute('aria-expanded', 'false');
        }
      }
    });
  }

  injectLv2Popup();
  initEventListeners();
})();