// PC头部交互改 hover
if (document.body.clientWidth >= 1280) {
    var oHeaderMain = document.querySelector(".wsc-header2020-navbar-main");
    if (oHeaderMain) {
        var oHeaderDropdownMenu = oHeaderMain.querySelectorAll(".wsc-header2020-navbar-dropdown,.trigger-exploration-box");
        var oHeaderNavbarDropdown = oHeaderMain.querySelectorAll(".wsc-header2020-navbarDropdown-menu");
        var oHeaderNavbarNav = oHeaderMain.querySelector(".wsc-header2020-navbar-nav");
        var nowIndex = oHeaderDropdownMenu.length;
        var hideTimer = null;

        function cancelHide() {
            if (hideTimer) {
                clearTimeout(hideTimer);
                hideTimer = null;
            }
        }

        function scheduleHide() {
            cancelHide();
            hideTimer = setTimeout(function () {
                if (nowIndex < oHeaderDropdownMenu.length) {
                    var activeToggle = oHeaderDropdownMenu[nowIndex].querySelector(".wsc-header2020-navbarDropdown-toggle");
                    if (activeToggle) {
                        activeToggle.setAttribute("aria-expanded", "false");
                    }
                    nowIndex = oHeaderDropdownMenu.length;
                }
            }, 150);
        }

        // 移入某个下拉触发项时，展开对应下拉并收起上一个
        oHeaderDropdownMenu.forEach(function (oMenu, index) {
            var currentIndex = index;
            oMenu.addEventListener("mouseenter", function () {
                cancelHide();
                if (currentIndex !== nowIndex) {
                    if (nowIndex < oHeaderDropdownMenu.length) {
                        var lastToggle = oHeaderDropdownMenu[nowIndex].querySelector(".wsc-header2020-navbarDropdown-toggle");
                        if (lastToggle) {
                            lastToggle.setAttribute("aria-expanded", "false");
                        }
                    }
                    var currentToggle = oHeaderDropdownMenu[currentIndex].querySelector(".wsc-header2020-navbarDropdown-toggle");
                    if (currentToggle) {
                        currentToggle.setAttribute("aria-expanded", "true");
                    }
                    nowIndex = currentIndex;
                }
            });
        });

        // 鼠标进入/离开具体下拉菜单区域时，控制延时收起
        oHeaderNavbarDropdown.forEach(function (oNavbar) {
            oNavbar.addEventListener("mouseenter", function () {
                cancelHide();
            });
            oNavbar.addEventListener("mouseleave", function () {
                scheduleHide();
            });
        });

        // 鼠标进入/离开整个导航区（.wsc-header2020-navbar-nav）时，控制延时收起
        if (oHeaderNavbarNav) {
            oHeaderNavbarNav.addEventListener("mouseenter", function () {
                cancelHide();
            });
            oHeaderNavbarNav.addEventListener("mouseleave", function () {
                scheduleHide();
            });
        }
    }
}


// 鼠标移入/移出“探索万兴”区域时，控制推荐产品导航的展开/收起
(function () {
    const hotlineBox = document.querySelector('.wsc-header2020-navbar-service-hotline');
    const triggerBox = document.querySelector('.trigger-exploration-box');
    const productDropdown = document.querySelector('.wsc-header2020-navbar-dropdown-product');
    const productToggle = productDropdown && productDropdown.querySelector('.wsc-header2020-navbarDropdown-toggle');

    if (!hotlineBox || !triggerBox || !productDropdown || !productToggle) {
        return;
    }

    // 推荐产品对应的下拉菜单容器
    const productMenu = productDropdown.querySelector('.wsc-header2020-navbarDropdown-menu');

    // 工具方法：展开/收起推荐产品，同时维护 triggerBox 的 active 状态
    function openProductMenu() {
        productToggle.setAttribute('aria-expanded', 'true');
        triggerBox.classList.add('active');
    }

    function closeProductMenu() {
        productToggle.setAttribute('aria-expanded', 'false');
        triggerBox.classList.remove('active');
    }

    // 为了保证移入导航区域也保持展开，这里监听整个热线区域和下拉菜单
    let hoverTimer = null;

    function handleMouseEnter() {
        if (hoverTimer) {
            clearTimeout(hoverTimer);
            hoverTimer = null;
        }
        openProductMenu();
    }

    function handleMouseLeave() {
        // 延迟关闭，避免快速移动时闪烁
        hoverTimer = setTimeout(function () {
            closeProductMenu();
        }, 150);
    }

    // 只要鼠标在触发区域或对应下拉菜单上，就保持展开
    triggerBox.addEventListener('mouseenter', handleMouseEnter);
    triggerBox.addEventListener('mouseleave', handleMouseLeave);

    if (productMenu) {
        productMenu.addEventListener('mouseenter', handleMouseEnter);
        productMenu.addEventListener('mouseleave', handleMouseLeave);
    }
})();





// 覆盖wsc-common.js中的scroll方法，支持resize事件
// 等待页面加载完成后再覆盖
document.addEventListener('DOMContentLoaded', function() {
    // 保存原始的scroll方法引用
    var originalScroll = window.WscHeaderFooter2020.prototype.scroll;

    // 存储resize定时器
    var resizeTimer = null;

    // 扩展scroll方法，在resize时重新执行
    window.WscHeaderFooter2020.prototype.scroll = function() {
        // 调用原始的scroll方法
        originalScroll.call(this);

        // 移除之前的resize监听（如果存在）
        if (window.customResizeHandler) {
            window.removeEventListener('resize', window.customResizeHandler);
        }

        // 新增resize事件监听
        window.customResizeHandler = function() {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function() {
                // 在尺寸变化时重新执行scroll方法
                if (window.wscHeaderFooterInstance) {
                    window.wscHeaderFooterInstance.scroll();
                }
            }, 300); // 防抖延迟300ms
        };

        window.addEventListener('resize', window.customResizeHandler);
    };

    // 获取实例并初始化
    if (window.WscHeaderFooter2020) {
        window.wscHeaderFooterInstance = new window.WscHeaderFooter2020();
        window.wscHeaderFooterInstance.init();
    }
});  