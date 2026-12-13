/* assets/js/script.js - 完整的JavaScript内容 */

// 默认链接数据 - 地区适应化适配
const defaultLinks = [
    { id: 1, name: 'GitHub 项目仓库', url: 'https://github.com/Zhengruize/startpage', icon: 'fas fa-network-wired' },
    { id: 2, name: '百度', url: 'https://www.baidu.com', icon: 'fas fa-search' },
    { id: 3, name: '淘宝', url: 'https://www.taobao.com', icon: 'fas fa-shopping-cart' },
    { id: 4, name: '京东', url: 'https://www.jd.com', icon: 'fas fa-shopping-bag' },
    { id: 5, name: 'Bilibili', url: 'https://www.bilibili.com', icon: 'fas fa-play-circle' },
    { id: 6, name: '腾讯视频', url: 'https://v.qq.com', icon: 'fas fa-tv' },
    { id: 7, name: '微博', url: 'https://weibo.com', icon: 'fas fa-comments' },
    { id: 8, name: '知乎', url: 'https://www.zhihu.com', icon: 'fas fa-question-circle' },
    { id: 9, name: '网易云音乐', url: 'https://music.163.com', icon: 'fas fa-music' },
    { id: 10, name: '豆瓣', url: 'https://www.douban.com', icon: 'fas fa-film' },
    { id: 11, name: 'GitHub', url: 'https://www.github.com', icon: 'fas fa-code' },
    { id: 12, name: 'Deepseek', url: 'https://chat.deepseek.com/', icon: 'fas fa-robot' },
];

let links = [];
let originalLinks = [];
let isEditing = false;
let hasUserManuallySwitchedTheme = false;

// 高级设置相关变量
let versionClickCount = 0;
let versionClickTimeout = null;

// 高级设置相关变量
let advancedSettingsOriginalState = {};

// ===== 输入设备检测（支持二合一设备在鼠标 / 触摸之间动态切换） =====
const hasTouchHardware = (() => {
    return ('ontouchstart' in window) ||
           (navigator.maxTouchPoints > 0) ||
           (navigator.msMaxTouchPoints > 0) ||
           (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
})();

// 当前正在使用的输入方式：'mouse' | 'touch'
let inputMode = hasTouchHardware ? 'touch' : 'mouse';

function setInputMode(mode) {
    if (mode === inputMode) return;
    inputMode = mode;
    document.body.dataset.input = mode;
    if (mode === 'touch') {
        document.body.setAttribute('data-touch', '');
    } else {
        document.body.removeAttribute('data-touch');
    }
    document.dispatchEvent(new CustomEvent('inputmodechange', { detail: { mode: mode } }));
}

function initInputModeDetection() {
    document.body.dataset.input = inputMode;
    if (inputMode === 'touch') {
        document.body.setAttribute('data-touch', '');
    }
    
    if (window.PointerEvent) {
        // Pointer Events 能区分 pointerType，是二合一设备最可靠的判断依据
        window.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'mouse') setInputMode('mouse');
            else if (e.pointerType === 'touch' || e.pointerType === 'pen') setInputMode('touch');
        }, { passive: true, capture: true });
        
        window.addEventListener('pointermove', (e) => {
            if (e.pointerType === 'mouse') setInputMode('mouse');
        }, { passive: true, capture: true });
    } else {
        window.addEventListener('mousemove', () => setInputMode('mouse'), { passive: true, capture: true });
        window.addEventListener('touchstart', () => setInputMode('touch'), { passive: true, capture: true });
    }
}

// 自定义选择框功能
function initCustomSelects() {
    const customSelects = document.querySelectorAll('.custom-select');
    
    customSelects.forEach(selectContainer => {
        const selected = selectContainer.querySelector('.select-selected');
        const itemsContainer = selectContainer.querySelector('.select-items');
        
        // 选中项点击：打开/关闭下拉
        selected.addEventListener('click', function(e) {
            e.stopPropagation();
            closeAllSelect(this);
            const isOpening = itemsContainer.classList.contains('select-hide');
            this.classList.toggle('select-arrow-active');
            itemsContainer.classList.toggle('select-hide');
            
            if (isOpening) {
                // 把下拉框搬到 body 顶层，彻底脱离弹窗 transform 的层叠上下文
                const rect = this.getBoundingClientRect();
                selectContainer.setAttribute('data-dropdown-open', '');
                itemsContainer._ownerSelect = selectContainer;
                document.body.appendChild(itemsContainer);
                itemsContainer.style.position = 'fixed';
                itemsContainer.style.top = (rect.bottom + 6) + 'px';
                itemsContainer.style.left = rect.left + 'px';
                itemsContainer.style.width = rect.width + 'px';
                itemsContainer.style.zIndex = '99999';
                itemsContainer.style.marginTop = '0';
            } else {
                // 关闭时放回原位
                selectContainer.removeAttribute('data-dropdown-open');
                itemsContainer._ownerSelect = null;
                selectContainer.appendChild(itemsContainer);
                itemsContainer.style.cssText = '';
            }
        });
        
        // 点击选项
        itemsContainer.querySelectorAll('div').forEach(item => {
            item.addEventListener('click', function() {
                selected.textContent = this.textContent;
                const event = new Event('change', { bubbles: true });
                selectContainer.dispatchEvent(event);
                // 放回原位并关闭
                selectContainer.removeAttribute('data-dropdown-open');
                selectContainer.appendChild(itemsContainer);
                itemsContainer.style.cssText = '';
                closeAllSelect();
            });
        });
    });
    
    initOrderSelectors();
    document.addEventListener('click', closeAllSelect);
}

// 初始化排序选择器
function initOrderSelectors() {
    const orderSelectors = document.querySelectorAll('.order-selector-custom');
    
    orderSelectors.forEach(selector => {
        const selected = selector.querySelector('.order-selector-selected');
        const itemsContainer = selector.querySelector('.order-selector-items');
        
        // 点击选中项时显示/隐藏下拉列表
        selected.addEventListener('click', function(e) {
            e.stopPropagation();
            closeAllOrderSelectors(this);
            const isOpening = itemsContainer.classList.contains('order-selector-hide');
            this.classList.toggle('order-arrow-active');
            itemsContainer.classList.toggle('order-selector-hide');
            
            if (isOpening) {
                // 把下拉框搬到 body 顶层，彻底脱离弹窗 transform 的层叠上下文
                const rect = this.getBoundingClientRect();
                selector.setAttribute('data-order-dropdown-open', '');
                itemsContainer._orderOwner = selector;
                document.body.appendChild(itemsContainer);
                itemsContainer.style.position = 'fixed';
                itemsContainer.style.top = (rect.bottom + 4) + 'px';
                itemsContainer.style.left = rect.left + 'px';
                itemsContainer.style.width = rect.width + 'px';
                itemsContainer.style.zIndex = '99999';
                itemsContainer.style.marginTop = '0';
            } else {
                // 关闭时放回原位
                selector.removeAttribute('data-order-dropdown-open');
                itemsContainer._orderOwner = null;
                selector.appendChild(itemsContainer);
                itemsContainer.style.cssText = '';
            }
        });
        
        // 点击选项时更新选择
        itemsContainer.querySelectorAll('div').forEach(item => {
            item.addEventListener('click', function() {
                // 更新选中显示
                selected.textContent = this.textContent;
                
                // 触发change事件
                const event = new Event('change', { bubbles: true });
                selector.dispatchEvent(event);
                
                // 放回原位并关闭
                selector.removeAttribute('data-order-dropdown-open');
                selector.appendChild(itemsContainer);
                itemsContainer.style.cssText = '';
                
                // 关闭下拉列表
                closeAllOrderSelectors();
            });
        });
    });
}

function closeAllSelect(elmnt) {
    const selectItems = document.querySelectorAll('.select-items');
    const selectSelected = document.querySelectorAll('.select-selected');
    
    selectItems.forEach(item => {
        // 跳过当前正在操作的：通过 _ownerSelect 或 previousElementSibling 判断
        const owner = item._ownerSelect || (item.parentElement.classList && item.parentElement.classList.contains('custom-select') ? item.parentElement : null);
        const isExcluded = elmnt && owner && owner.querySelector('.select-selected') === elmnt;
        
        if (isExcluded) return;
        
        item.classList.add('select-hide');
        // 如果下拉框被移到了 body，放回原容器
        if (item.parentElement === document.body) {
            const bodyOwner = item._ownerSelect || document.querySelector('.custom-select[data-dropdown-open]');
            if (bodyOwner) {
                bodyOwner.appendChild(item);
                bodyOwner.removeAttribute('data-dropdown-open');
            }
        }
        item.style.cssText = '';
    });
    
    selectSelected.forEach(selected => {
        if (elmnt !== selected) {
            selected.classList.remove('select-arrow-active');
        }
    });
}

function closeAllOrderSelectors(elmnt) {
    const selectItems = document.querySelectorAll('.order-selector-items');
    const selectSelected = document.querySelectorAll('.order-selector-selected');
    
    selectItems.forEach(item => {
        // 跳过当前正在操作的：通过 _orderOwner 或 parentElement 判断
        const owner = item._orderOwner || (item.parentElement.classList && item.parentElement.classList.contains('order-selector-custom') ? item.parentElement : null);
        const isExcluded = elmnt && owner && owner.querySelector('.order-selector-selected') === elmnt;
        
        if (isExcluded) return;
        
        item.classList.add('order-selector-hide');
        // 如果下拉框被移到了 body，放回原容器
        if (item.parentElement === document.body) {
            const bodyOwner = item._orderOwner || document.querySelector('.order-selector-custom[data-order-dropdown-open]');
            if (bodyOwner) {
                bodyOwner.appendChild(item);
                bodyOwner.removeAttribute('data-order-dropdown-open');
            }
        }
        item.style.cssText = '';
    });
    
    selectSelected.forEach(selected => {
        if (elmnt !== selected) {
            selected.classList.remove('order-arrow-active');
        }
    });
}

// 获取自定义选择框的值
function getCustomSelectValue(containerId) {
    const container = document.getElementById(containerId);
    const selected = container.querySelector('.select-selected');
    const items = container.querySelectorAll('.select-items div');
    
    for (let item of items) {
        if (item.textContent === selected.textContent) {
            return item.getAttribute('data-value');
        }
    }
    return null;
}

// 设置自定义选择框的值
function setCustomSelectValue(containerId, value) {
    const container = document.getElementById(containerId);
    const selected = container.querySelector('.select-selected');
    const items = container.querySelectorAll('.select-items div');
    
    for (let item of items) {
        if (item.getAttribute('data-value') === value) {
            selected.textContent = item.textContent;
            break;
        }
    }
}

// 自定义对话框功能
class CustomDialog {
    constructor() {
        this.dialog = document.getElementById('customDialog');
        this.title = document.getElementById('dialogTitle');
        this.message = document.getElementById('dialogMessage');
        this.icon = document.getElementById('dialogIcon');
        this.confirmBtn = document.getElementById('dialogConfirmBtn');
        this.cancelBtn = document.getElementById('dialogCancelBtn');
        this.saveBtn = document.getElementById('dialogSaveBtn');
        
        this.confirmCallback = null;
        this.cancelCallback = null;
        this.saveCallback = null;
        
        this.init();
    }
    
    init() {
        this.confirmBtn.addEventListener('click', () => {
            this.hide();
            if (this.confirmCallback) this.confirmCallback();
        });
        
        this.cancelBtn.addEventListener('click', () => {
            this.hide();
            if (this.cancelCallback) this.cancelCallback();
        });
        
        this.saveBtn.addEventListener('click', () => {
            this.hide();
            if (this.saveCallback) this.saveCallback();
        });
        
        // 点击外部关闭对话框
        this.dialog.addEventListener('click', (e) => {
            if (e.target === this.dialog) {
                this.hide();
                if (this.cancelCallback) this.cancelCallback();
            }
        });
    }
    
    show(options) {
        this.title.textContent = options.title || '提示';
        this.message.textContent = options.message || '';
        
        // 设置图标类型
        this.icon.className = 'dialog-icon';
        if (options.type === 'warning') {
            this.icon.classList.add('warning');
            this.icon.innerHTML = '<i class="fas fa-exclamation"></i>';
        } else if (options.type === 'error') {
            this.icon.classList.add('error');
            this.icon.innerHTML = '<i class="fas fa-times"></i>';
        } else if (options.type === 'info') {
            this.icon.classList.add('info');
            this.icon.innerHTML = '<i class="fas fa-info"></i>';
        } else {
            this.icon.classList.add('info');
            this.icon.innerHTML = '<i class="fas fa-info"></i>';
        }
        
        // 设置按钮文本
        this.confirmBtn.textContent = options.confirmText || '确定';
        this.cancelBtn.textContent = options.cancelText || '取消';
        this.saveBtn.textContent = options.saveText || '保存并退出';
        
        // 设置回调函数
        this.confirmCallback = options.onConfirm || null;
        this.cancelCallback = options.onCancel || null;
        this.saveCallback = options.onSave || null;
        
        // 显示/隐藏按钮
        if (options.showSaveButton) {
            this.saveBtn.style.display = 'block';
        } else {
            this.saveBtn.style.display = 'none';
        }
        
        if (!options.cancelText) {
            this.cancelBtn.style.display = 'none';
        } else {
            this.cancelBtn.style.display = 'block';
        }
        
        // 显示对话框
        this.dialog.classList.add('active');
    }
    
    hide() {
        // 添加淡出动画
        this.dialog.classList.add('fade-out');
        setTimeout(() => {
            this.dialog.classList.remove('active', 'fade-out');
            // 重置按钮显示状态
            this.cancelBtn.style.display = 'block';
            this.saveBtn.style.display = 'none';
        }, getDialogExitMs());
    }
    
    confirm(message, title = '确认') {
        return new Promise((resolve) => {
            this.show({
                title,
                message,
                type: 'warning',
                confirmText: '确定',
                cancelText: '取消',
                showSaveButton: false,
                onConfirm: () => resolve(true),
                onCancel: () => resolve(false)
            });
        });
    }
    
    alert(message, title = '提示') {
        return new Promise((resolve) => {
            this.show({
                title,
                message,
                type: 'info',
                confirmText: '确定',
                cancelText: null,
                showSaveButton: false,
                onConfirm: () => resolve(true)
            });
        });
    }
    
    saveConfirm(message, title = '确认关闭') {
        return new Promise((resolve) => {
            this.show({
                title,
                message,
                type: 'warning',
                confirmText: '退出不保存',
                cancelText: '继续编辑',
                saveText: '保存并退出',
                showSaveButton: true,
                onConfirm: () => resolve('exit'),
                onCancel: () => resolve('cancel'),
                onSave: () => resolve('save')
            });
        });
    }
}

// 创建自定义对话框实例
const customDialog = new CustomDialog();

// 从本地存储加载链接
function loadLinksFromStorage() {
    const storedLinks = localStorage.getItem('customLinks');
    if (storedLinks) {
        links = JSON.parse(storedLinks);
        originalLinks = JSON.parse(JSON.stringify(links));
    } else {
        resetToDefaultLinks();
    }
}

// 重置为默认链接
function resetToDefaultLinks() {
    links = JSON.parse(JSON.stringify(defaultLinks));
    originalLinks = JSON.parse(JSON.stringify(defaultLinks));
    saveLinksToStorage();
    renderLinksGrid();
    if (document.getElementById('customizeModal').classList.contains('active')) {
        renderLinksList();
    }
}

// 保存链接到本地存储
function saveLinksToStorage() {
    localStorage.setItem('customLinks', JSON.stringify(links));
    originalLinks = JSON.parse(JSON.stringify(links));
    hideSaveCancelButtons();
}

// 渲染链接网格
function renderLinksGrid() {
    const linksGrid = document.getElementById('linksGrid');
    linksGrid.innerHTML = '';
    
    links.forEach(link => {
        const linkCard = document.createElement('a');
        linkCard.href = link.url;
        linkCard.className = 'link-card';
        linkCard.dataset.url = link.url;
        
        // 根据设置决定是否在新标签页打开
        const openInNewTab = localStorage.getItem('quickLinksOpenInNewTab') === 'true';
        if (openInNewTab) {
            linkCard.target = '_blank';
            linkCard.dataset.newTab = 'true';
        }
        
        linkCard.innerHTML = `
            <div class="link-icon">
                ${renderIconHtml(link.icon)}
            </div>
            <span class="link-name">${link.name}</span>
        `;
        
        linksGrid.appendChild(linkCard);
    });
    
    // 重新绑定 Dock 效果
    setupDockEffect();
}

// macOS Dock 风格放大镜效果（仅快捷卡片，触屏设备跳过悬停放大）
function setupDockEffect() {
    const linksGrid = document.getElementById('linksGrid');
    if (!linksGrid) return;
    
    const cards = linksGrid.querySelectorAll('.link-card');
    if (cards.length === 0) return;
    
    const container = document.querySelector('.container');
    if (!container) return;
    
    // ===== 鼠标悬停放大效果（触屏设备跳过） =====
    const iconMaxScale = 1.22;
    const innerIconMaxScale = 1.28;
    let rafId = null;
    
    function resetAll() {
        cards.forEach(card => {
            card.style.transform = '';
            card.classList.remove('dock-hover');
            const icon = card.querySelector('.link-icon');
            const innerIcon = icon ? icon.querySelector('i') : null;
            if (icon) icon.style.transform = '';
            if (innerIcon) innerIcon.style.transform = '';
        });
    }
    
    function updateCards(mouseX, mouseY, containerRect) {
        const dock = window.dockParams;
        const maxScale = dock.maxScale;
        const maxLift = dock.maxLift;
        const radius = dock.radius;
        const sigma = radius / 4.5;
        let closestCard = null;
        let closestDist = Infinity;
        
        cards.forEach(card => {
            const cardRect = card.getBoundingClientRect();
            const cardCenterX = cardRect.left + cardRect.width / 2 - containerRect.left;
            const cardCenterY = cardRect.top + cardRect.height / 2 - containerRect.top;
            
            const dx = mouseX - cardCenterX;
            const dy = mouseY - cardCenterY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            const influence = Math.exp(-(dist * dist) / (2 * sigma * sigma));
            const cardScale = 1 + (maxScale - 1) * influence;
            const lift = maxLift * influence;
            
            card.style.transform = `scale(${cardScale})`;
            
            const icon = card.querySelector('.link-icon');
            const innerIcon = icon ? icon.querySelector('i') : null;
            if (icon) {
                const iconScale = 1 + (iconMaxScale - 1) * influence;
                icon.style.transform = `translateY(${lift}px) scale(${iconScale})`;
            }
            if (innerIcon) {
                const iScale = 1 + (innerIconMaxScale - 1) * influence;
                innerIcon.style.transform = `scale(${iScale})`;
            }
            
            if (dist < closestDist) {
                closestDist = dist;
                closestCard = card;
            }
        });
        
        cards.forEach(card => {
            if (card === closestCard && closestDist < radius * 0.5) {
                card.classList.add('dock-hover');
            } else {
                card.classList.remove('dock-hover');
            }
        });
    }
    
    container.addEventListener('mousemove', (e) => {
        if (!window.dockParams.enabled) return;
        // 二合一设备：触摸操作期间不触发动效
        if (inputMode !== 'mouse') return;
        if (rafId) cancelAnimationFrame(rafId);
        const containerRect = container.getBoundingClientRect();
        const mouseX = e.clientX - containerRect.left;
        const mouseY = e.clientY - containerRect.top;
        rafId = requestAnimationFrame(() => {
            updateCards(mouseX, mouseY, containerRect);
        });
    });
    
    container.addEventListener('mouseleave', () => {
        if (rafId) cancelAnimationFrame(rafId);
        resetAll();
    });
    
    // 输入方式切换：从鼠标切到触摸时立即复位，触摸期间不产生 Dock 动效
    document.addEventListener('inputmodechange', (e) => {
        if (e.detail.mode !== 'mouse') {
            if (rafId) cancelAnimationFrame(rafId);
            resetAll();
        }
    });
    
    // 点击涟漪：光晕散开效果 + 延迟跳转（所有设备通用）
    container.addEventListener('click', (e) => {
        const card = e.target.closest('.link-card');
        if (!card) return;
        
        // 阻止默认跳转，先让动画播放
        e.preventDefault();
        
        const ripple = document.createElement('span');
        ripple.className = 'dock-ripple';
        
        const rect = card.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 2.5;
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
        ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
        
        card.appendChild(ripple);
        ripple.addEventListener('animationend', () => ripple.remove());
        
        // 延迟 400ms 后跳转，让用户看到光晕散开的动画
        const url = card.dataset.url || card.href;
        const openInNewTab = card.dataset.newTab === 'true';
        setTimeout(() => {
            if (openInNewTab) {
                window.open(url, '_blank', 'noopener,noreferrer');
            } else {
                window.location.href = url;
            }
        }, cfgNum('rippleDelay', 200));
    });
    
    // ===== 全局光标光晕 =====
    setupGlobalCursorGlow();
}

// 全局光标光晕：鼠标在哪，光晕跟随到哪（按当前输入设备决定是否显示）
function setupGlobalCursorGlow() {
    const glow = document.createElement('div');
    glow.className = 'cursor-glow';
    document.body.appendChild(glow);
    
    let rafId = null;
    
    function updateGlow(x, y) {
        glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }
    
    document.addEventListener('mousemove', (e) => {
        if (inputMode !== 'mouse') return;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
            updateGlow(e.clientX, e.clientY);
        });
    });
    
    // 鼠标离开页面时隐藏光晕
    document.addEventListener('mouseleave', () => {
        glow.classList.add('glow-hidden');
    });
    
    // 鼠标进入页面时显示光晕
    document.addEventListener('mouseenter', () => {
        glow.classList.remove('glow-hidden');
    });
    
    // 输入方式切换时同步光晕可见性
    document.addEventListener('inputmodechange', (e) => {
        if (e.detail.mode === 'touch') {
            glow.classList.add('glow-hidden');
        } else {
            glow.classList.remove('glow-hidden');
        }
    });
}

// 渲染链接列表（在模态框中）
function renderLinksList() {
    const linksList = document.getElementById('linksList');
    linksList.innerHTML = '';
    
    links.forEach((link, index) => {
        const linkItem = document.createElement('div');
        linkItem.className = 'link-item';
        linkItem.dataset.id = link.id;
        linkItem.dataset.index = index;
        
        // 创建自定义排序选择器
        const orderSelector = document.createElement('div');
        orderSelector.className = 'order-selector-custom';
        
        // 创建选项
        const orderItems = document.createElement('div');
        orderItems.className = 'order-selector-items order-selector-hide';
        
        // 填充选项
        for (let i = 1; i <= links.length; i++) {
            const item = document.createElement('div');
            item.textContent = i;
            orderItems.appendChild(item);
        }
        
        // 创建选中显示
        const orderSelected = document.createElement('div');
        orderSelected.className = 'order-selector-selected';
        orderSelected.textContent = index + 1;
        
        // 组装排序选择器
        orderSelector.appendChild(orderSelected);
        orderSelector.appendChild(orderItems);
        
        // 添加排序选择器变化事件
        orderSelector.addEventListener('change', function() {
            const newPosition = parseInt(orderSelected.textContent) - 1;
            const currentIndex = index;
            
            if (newPosition !== currentIndex) {
                // 移动链接到新位置
                const [movedLink] = links.splice(currentIndex, 1);
                links.splice(newPosition, 0, movedLink);
                
                // 重新渲染列表
                renderLinksList();
                showSaveCancelButtons();
            }
        });
        
        linkItem.innerHTML = `
            <div class="link-info">
                <div class="link-name-small">${link.name}</div>
            </div>
            <div class="link-actions">
                <button class="btn btn-icon btn-edit edit-link">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-icon btn-delete delete-link">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        // 在链接信息前插入排序选择器
        linkItem.querySelector('.link-info').prepend(orderSelector);

        // 拖拽排序
        linkItem.draggable = true;
        linkItem.addEventListener('dragstart', (e) => {
            linkItem.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', String(index));
        });
        linkItem.addEventListener('dragend', () => {
            linkItem.classList.remove('dragging');
            linksList.querySelectorAll('.link-item').forEach(el => el.classList.remove('drag-over'));
        });
        linkItem.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            linkItem.classList.add('drag-over');
        });
        linkItem.addEventListener('dragleave', () => {
            linkItem.classList.remove('drag-over');
        });
        linkItem.addEventListener('drop', (e) => {
            e.preventDefault();
            linkItem.classList.remove('drag-over');
            const from = parseInt(e.dataTransfer.getData('text/plain'), 10);
            const to = index;
            if (Number.isNaN(from) || from === to) return;
            const [movedLink] = links.splice(from, 1);
            links.splice(to, 0, movedLink);
            renderLinksList();
            showSaveCancelButtons();
        });

        linksList.appendChild(linkItem);
    });
    
    // 初始化排序选择器
    initOrderSelectors();
    
    // 编辑链接按钮事件
    document.querySelectorAll('.edit-link').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const linkId = parseInt(this.closest('.link-item').dataset.id);
            const link = links.find(l => l.id === linkId);
            
            document.getElementById('linkName').value = link.name;
            document.getElementById('linkUrl').value = link.url;
            const isImageIcon = /^https?:\/\//i.test(link.icon || '');
            document.getElementById('linkIconCustom').value = isImageIcon ? link.icon : '';
            setCustomSelectValue('linkIconContainer', isImageIcon ? 'fas fa-globe' : link.icon);
            updateIconPreview();
            
            document.getElementById('addLinkBtn').dataset.editingId = linkId;
            document.getElementById('addLinkBtn').textContent = '更新网站';
            document.getElementById('addLinkModalTitle').textContent = '编辑网站';
            
            // 显示子模态框
            document.getElementById('addLinkModal').classList.add('active');
            
            // 标记为编辑状态
            isEditing = true;
        });
    });
    
    // 删除链接按钮事件
    document.querySelectorAll('.delete-link').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const linkId = parseInt(this.closest('.link-item').dataset.id);
            
            customDialog.confirm(`确定要删除"${links.find(l => l.id === linkId).name}"吗？`, '删除网站')
                .then(result => {
                    if (result) {
                        links = links.filter(link => link.id !== linkId);
                        renderLinksList();
                        showSaveCancelButtons();
                    }
                });
        });
    });
}

// 显示保存和取消按钮
function showSaveCancelButtons() {
    document.getElementById('saveCancelButtons').style.display = 'flex';
}

// 隐藏保存和取消按钮
function hideSaveCancelButtons() {
    document.getElementById('saveCancelButtons').style.display = 'none';
}

// 检查是否有更改
function hasChanges() {
    return JSON.stringify(links) !== JSON.stringify(originalLinks);
}

// 更新图标预览
function updateIconPreview() {
    const customInput = document.getElementById('linkIconCustom');
    const customValue = customInput ? customInput.value.trim() : '';
    const iconValue = customValue || getCustomSelectValue('linkIconContainer');
    const iconPreview = document.getElementById('iconPreview');
    iconPreview.innerHTML = renderIconHtml(iconValue);
}

// 优化的风力描述翻译
function getWindLevel(windSpeed) {
    if (windSpeed < 1) return "无风 (0级)";
    if (windSpeed <= 5) return "软风 (1级)";
    if (windSpeed <= 11) return "轻风 (2级)";
    if (windSpeed <= 19) return "微风 (3级)";
    if (windSpeed <= 28) return "和风 (4级)";
    if (windSpeed <= 38) return "清风 (5级)";
    if (windSpeed <= 49) return "强风 (6级)";
    if (windSpeed <= 61) return "疾风 (7级)";
    if (windSpeed <= 74) return "大风 (8级)";
    if (windSpeed <= 88) return "烈风 (9级)";
    if (windSpeed <= 102) return "狂风 (10级)";
    if (windSpeed <= 117) return "暴风 (11级)";
    return "飓风 (12级)";
}

// URL格式验证函数 - 取消特殊豁免
function isValidUrl(url) {
    try {
        const urlObj = new URL(url);
        return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch (e) {
        return false;
    }
}

// 主题切换功能
const themeToggle = document.getElementById('themeToggle');
const themeIcon = themeToggle.querySelector('i');

// 加载主题设置
function loadThemeFromStorage() {
    const storedTheme = localStorage.getItem('theme');
    const systemThemeEnabled = localStorage.getItem('systemTheme') === 'true';
    
    // 如果启用了跟随系统主题，则根据系统主题设置
    if (systemThemeEnabled) {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (prefersDark) {
            document.body.setAttribute('data-theme', 'dark');
            themeIcon.classList.remove('fa-moon');
            themeIcon.classList.add('fa-sun');
            document.getElementById('darkModeToggle').checked = true;
        } else {
            document.body.removeAttribute('data-theme');
            themeIcon.classList.remove('fa-sun');
            themeIcon.classList.add('fa-moon');
            document.getElementById('darkModeToggle').checked = false;
        }
    } else {
        // 否则使用用户保存的主题设置
        if (storedTheme === 'dark') {
            document.body.setAttribute('data-theme', 'dark');
            themeIcon.classList.remove('fa-moon');
            themeIcon.classList.add('fa-sun');
            document.getElementById('darkModeToggle').checked = true;
        } else {
            document.body.removeAttribute('data-theme');
            themeIcon.classList.remove('fa-sun');
            themeIcon.classList.add('fa-moon');
            document.getElementById('darkModeToggle').checked = false;
        }
    }
    
    // 检查用户是否手动切换过主题
    hasUserManuallySwitchedTheme = localStorage.getItem('userManuallySwitchedTheme') === 'true';
}

// 保存主题设置
function saveThemeToStorage() {
    const currentTheme = document.body.getAttribute('data-theme');
    localStorage.setItem('theme', currentTheme || 'light');
}

// 设置主题切换功能
function setupThemeSwitching() {
    const systemThemeToggle = document.getElementById('systemThemeToggle');
    const darkModeToggle = document.getElementById('darkModeToggle');
    
    // 标志位：防止 loadSettings 等程序化设置触发 change 事件
    let isProgrammaticThemeChange = false;
    
    // 监听系统主题变化
    const darkModeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    function handleSystemThemeChange(e) {
        const systemThemeEnabled = localStorage.getItem('systemTheme') === 'true';
        
        // 如果开启了跟随系统主题
        if (systemThemeEnabled) {
            if (e.matches) {
                // 系统切换到深色模式
                document.body.setAttribute('data-theme', 'dark');
                themeIcon.classList.remove('fa-moon');
                themeIcon.classList.add('fa-sun');
                darkModeToggle.checked = true;
                saveThemeToStorage();
            } else {
                // 系统切换到浅色模式
                document.body.removeAttribute('data-theme');
                themeIcon.classList.remove('fa-sun');
                themeIcon.classList.add('fa-moon');
                darkModeToggle.checked = false;
                saveThemeToStorage();
            }
        }
    }
    
    // 初始化监听
    darkModeMediaQuery.addEventListener('change', handleSystemThemeChange);
    
    // 系统主题开关事件
    systemThemeToggle.addEventListener('change', () => {
        localStorage.setItem('systemTheme', systemThemeToggle.checked);
        
        if (systemThemeToggle.checked) {
            // 标记用户已启用系统主题跟随
            hasUserManuallySwitchedTheme = false;
            localStorage.setItem('userManuallySwitchedTheme', 'false');
            
            // 立即应用系统主题
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            if (prefersDark) {
                document.body.setAttribute('data-theme', 'dark');
                themeIcon.classList.remove('fa-moon');
                themeIcon.classList.add('fa-sun');
                darkModeToggle.checked = true;
            } else {
                document.body.removeAttribute('data-theme');
                themeIcon.classList.remove('fa-sun');
                themeIcon.classList.add('fa-moon');
                darkModeToggle.checked = false;
            }
            saveThemeToStorage();
        } else {
            // 禁用系统主题跟随，保持当前视觉状态，仅解除锁定
            localStorage.setItem('userManuallySwitchedTheme', 'false');
        }
    });
    
    // 深色模式开关事件
    darkModeToggle.addEventListener('change', () => {
        // 如果是程序化设置（如 loadSettings），跳过处理
        if (isProgrammaticThemeChange) return;
        
        // 手动切换时自动关闭跟随系统主题
        localStorage.setItem('systemTheme', 'false');
        if (systemThemeToggle) systemThemeToggle.checked = false;
        
        hasUserManuallySwitchedTheme = true;
        localStorage.setItem('userManuallySwitchedTheme', 'true');
        
        if (darkModeToggle.checked) {
            document.body.setAttribute('data-theme', 'dark');
            themeIcon.classList.remove('fa-moon');
            themeIcon.classList.add('fa-sun');
        } else {
            document.body.removeAttribute('data-theme');
            themeIcon.classList.remove('fa-sun');
            themeIcon.classList.add('fa-moon');
        }
        saveThemeToStorage();
    });
    
    // 手动主题切换按钮事件
    themeToggle.addEventListener('click', () => {
        // 手动切换时自动关闭跟随系统主题
        localStorage.setItem('systemTheme', 'false');
        if (systemThemeToggle) systemThemeToggle.checked = false;
        
        hasUserManuallySwitchedTheme = true;
        localStorage.setItem('userManuallySwitchedTheme', 'true');
        
        const currentTheme = document.body.getAttribute('data-theme');
        
        if (currentTheme === 'dark') {
            document.body.removeAttribute('data-theme');
            themeIcon.classList.remove('fa-sun');
            themeIcon.classList.add('fa-moon');
            darkModeToggle.checked = false;
        } else {
            document.body.setAttribute('data-theme', 'dark');
            themeIcon.classList.remove('fa-moon');
            themeIcon.classList.add('fa-sun');
            darkModeToggle.checked = true;
        }
        
        saveThemeToStorage();
    });
    
    // 暴露程序化设置主题的方法（供 loadSettings 使用）
    window._setDarkModeToggleProgrammatic = function(checked) {
        isProgrammaticThemeChange = true;
        darkModeToggle.checked = checked;
        isProgrammaticThemeChange = false;
    };
    
    // 初始检查系统主题
    handleSystemThemeChange(darkModeMediaQuery);
    
    // 光晕开关事件
    const glowLightToggle = document.getElementById('glowLightToggle');
    const glowDarkToggle = document.getElementById('glowDarkToggle');
    
    glowLightToggle.addEventListener('change', () => {
        localStorage.setItem('glowLight', glowLightToggle.checked);
        applyGlowSettings();
    });
    
    glowDarkToggle.addEventListener('change', () => {
        localStorage.setItem('glowDark', glowDarkToggle.checked);
        applyGlowSettings();
    });
    
    // 玻璃效果开关
    const glassEffectToggle = document.getElementById('glassEffectToggle');
    glassEffectToggle.addEventListener('change', () => {
        localStorage.setItem('glassEffect', glassEffectToggle.checked);
        applyGlassSettings();
    });
}

// 时间更新功能
function updateTime() {
    // 联网时间源通过偏移量与本地时钟对齐，偏移为 0 时等价于本地时间
    const now = new Date(Date.now() + (window.timeOffsetMs || 0));
    const use12 = localStorage.getItem('clockFormat') === '12';
    
    const timeElement = document.getElementById('currentTime');
    timeElement.textContent = now.toLocaleTimeString('zh-CN', { hour12: use12 });
    
    const dateElement = document.getElementById('currentDate');
    const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
    dateElement.textContent = now.toLocaleDateString('zh-CN', options);
}

// 同步时间数据源：local / worldtimeapi / timeapi
async function syncTimeSource() {
    const source = localStorage.getItem('timeSource') || 'local';
    window.timeOffsetMs = 0;
    if (source === 'local') return;
    
    const tz = cfgStr('timeZone', 'Asia/Shanghai');
    try {
        let remoteMs = null;
        if (source === 'worldtimeapi') {
            const res = await fetch(`https://worldtimeapi.org/api/timezone/${encodeURIComponent(tz)}`);
            if (!res.ok) throw new Error('WorldTimeAPI 请求失败');
            const data = await res.json();
            remoteMs = new Date(data.datetime).getTime();
        } else if (source === 'timeapi') {
            const res = await fetch(`https://timeapi.io/api/Time/current/zone?timeZone=${encodeURIComponent(tz)}`);
            if (!res.ok) throw new Error('TimeAPI 请求失败');
            const data = await res.json();
            remoteMs = new Date(data.dateTime).getTime();
        }
        if (remoteMs && !Number.isNaN(remoteMs)) {
            window.timeOffsetMs = remoteMs - Date.now();
        }
    } catch (error) {
        console.warn('时间数据源不可用，回退本地时间:', error);
        window.timeOffsetMs = 0;
    }
}

// 获取天气信息
async function getWeather() {
    const weatherTemp = document.getElementById('weatherTemp');
    const weatherDetails = document.getElementById('weatherDetails');
    const locationText = document.getElementById('locationText');
    
    // 自定义坐标优先于城市选择
    const customLocation = cfgStr('customLocation', '');
    const locationValue = customLocation || localStorage.getItem('weatherLocation') || '34.2612,108.9423';
    const [latitude, longitude] = locationValue.split(',').map(Number);
    
    // 更新位置显示
    const customName = cfgStr('customLocationName', '');
    if (customName) {
        locationText.textContent = customName;
    } else {
        const locationContainer = document.getElementById('locationSelectContainer');
        const selectedOption = locationContainer.querySelector('.select-selected');
        locationText.textContent = `${selectedOption.textContent}, 中国`;
    }
    
    const unit = localStorage.getItem('tempUnit') === 'f' ? 'f' : 'c';
    const formatTemp = (celsius) => {
        if (celsius === null || celsius === undefined || Number.isNaN(celsius)) {
            return unit === 'f' ? '--°F' : '--°C';
        }
        const value = unit === 'f' ? celsius * 9 / 5 + 32 : celsius;
        return `${Math.round(value)}°${unit === 'f' ? 'F' : 'C'}`;
    };
    
    try {
        const source = localStorage.getItem('weatherSource') || 'open-meteo';
        let result = null;
        
        if (source === 'accuweather') {
            result = await fetchAccuWeather(latitude, longitude);
        } else if (source === 'weather-com') {
            result = await fetchWeatherCom(latitude, longitude);
        }
        if (!result) {
            result = await fetchOpenMeteo(latitude, longitude);
        }
        
        weatherTemp.textContent = formatTemp(result.tempC);
        weatherDetails.innerHTML = `
            <div>${result.desc}</div>
            <div>${getWindLevel(result.windSpeed)}</div>
            <div>风向: ${result.windDir}°</div>
        `;
        
    } catch (error) {
        console.error('获取天气失败:', error);
        weatherTemp.textContent = formatTemp(null);
        weatherDetails.innerHTML = '<div>天气数据获取失败</div>';
    }
}

// Open-Meteo，无需 API Key
async function fetchOpenMeteo(latitude, longitude) {
    const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=auto`
    );
    if (!res.ok) throw new Error('Open-Meteo 请求失败');
    const data = await res.json();
    const current = data.current_weather;
    const descriptions = {
        0: '晴朗', 1: '晴', 2: '少云', 3: '多云', 45: '雾', 48: '雾',
        51: '毛毛雨', 53: '毛毛雨', 55: '毛毛雨', 56: '冻毛毛雨', 57: '冻毛毛雨',
        61: '小雨', 63: '中雨', 65: '大雨', 66: '冻雨', 67: '冻雨',
        71: '小雪', 73: '中雪', 75: '大雪', 77: '雪粒',
        80: '阵雨', 81: '阵雨', 82: '强阵雨', 85: '阵雪', 86: '阵雪',
        95: '雷暴', 96: '雷暴', 99: '雷暴',
    };
    return {
        tempC: current.temperature,
        desc: descriptions[current.weathercode] || '未知',
        windSpeed: current.windspeed,
        windDir: current.winddirection
    };
}

// AccuWeather，需要 API Key，未配置时返回 null 由调用方回退
async function fetchAccuWeather(latitude, longitude) {
    const key = cfgStr('accuWeatherKey', '');
    if (!key) {
        console.warn('未配置 AccuWeather API Key，回退 Open-Meteo');
        return null;
    }
    const locRes = await fetch(
        `https://dataservice.accuweather.com/locations/v1/cities/geoposition/search?apikey=${encodeURIComponent(key)}&q=${latitude},${longitude}&language=zh-cn`
    );
    if (!locRes.ok) throw new Error('AccuWeather 位置解析失败');
    const locData = await locRes.json();
    const curRes = await fetch(
        `https://dataservice.accuweather.com/currentconditions/v1/${locData.Key}?apikey=${encodeURIComponent(key)}&language=zh-cn&details=true`
    );
    if (!curRes.ok) throw new Error('AccuWeather 天气请求失败');
    const cur = (await curRes.json())[0];
    return {
        tempC: cur.Temperature.Metric.Value,
        desc: cur.WeatherText,
        windSpeed: cur.Wind.Speed.Metric.Value,
        windDir: cur.Wind.Direction.Degrees
    };
}

// Weather.com，需要 API Key，未配置时返回 null 由调用方回退
async function fetchWeatherCom(latitude, longitude) {
    const key = cfgStr('weatherComKey', '');
    if (!key) {
        console.warn('未配置 Weather.com API Key，回退 Open-Meteo');
        return null;
    }
    const res = await fetch(
        `https://api.weather.com/v3/wx/conditions/current?geocode=${latitude},${longitude}&format=json&units=m&language=zh-CN&apiKey=${encodeURIComponent(key)}`
    );
    if (!res.ok) throw new Error('Weather.com 请求失败');
    const data = await res.json();
    return {
        tempC: data.temperature,
        desc: data.wxPhraseLong || '未知',
        windSpeed: data.windSpeed,
        windDir: data.windDirection
    };
}

// 模态框功能
const settingsToggle = document.getElementById('settingsToggle');
const customizeModal = document.getElementById('customizeModal');
const closeModal = document.getElementById('closeModal');
const cancelBtn = document.getElementById('cancelBtn');
const addBtn = document.getElementById('addBtn');
const resetLinksBtn = document.getElementById('resetLinksBtn');
const saveBtn = document.getElementById('saveBtn');

const addLinkModal = document.getElementById('addLinkModal');
const closeAddLinkModal = document.getElementById('closeAddLinkModal');
const addLinkBtn = document.getElementById('addLinkBtn');
const backFromAddLinkBtn = document.getElementById('backFromAddLinkBtn');
const linkIconContainer = document.getElementById('linkIconContainer');

// 图标选择器变化时更新预览
linkIconContainer.addEventListener('change', updateIconPreview);

// 设置相关元素
const settingsModal = document.getElementById('settingsModal');
const closeSettingsModal = document.getElementById('closeSettingsModal');
const openCustomizeBtnInSection = document.getElementById('openCustomizeBtnInSection');
const openCustomizeBtn = document.getElementById('openCustomizeBtn');

// 高级设置相关元素
const advancedSettingsModal = document.getElementById('advancedSettingsModal');
const closeAdvancedSettingsModal = document.getElementById('closeAdvancedSettingsModal');
const saveAdvancedSettingsBtn = document.getElementById('saveAdvancedSettingsBtn');
const cancelAdvancedSettingsBtn = document.getElementById('cancelAdvancedSettingsBtn');
const resetAdvancedSettingsBtn = document.getElementById('resetAdvancedSettingsBtn');

// 关于相关元素
const aboutBtn = document.getElementById('aboutBtn');
const aboutModal = document.getElementById('aboutModal');
const closeAboutModal = document.getElementById('closeAboutModal');
const backFromAboutBtn = document.getElementById('backFromAboutBtn');
const versionNumber = document.getElementById('versionNumber');

// 圆角控制按钮
const dialogBorderRadiusDecrease = document.getElementById('dialogBorderRadiusDecrease');
const dialogBorderRadiusIncrease = document.getElementById('dialogBorderRadiusIncrease');
const dialogBorderRadiusValue = document.getElementById('dialogBorderRadiusValue');

const selectBorderRadiusDecrease = document.getElementById('selectBorderRadiusDecrease');
const selectBorderRadiusIncrease = document.getElementById('selectBorderRadiusIncrease');
const selectBorderRadiusValue = document.getElementById('selectBorderRadiusValue');

const inputBorderRadiusDecrease = document.getElementById('inputBorderRadiusDecrease');
const inputBorderRadiusIncrease = document.getElementById('inputBorderRadiusIncrease');
const inputBorderRadiusValue = document.getElementById('inputBorderRadiusValue');

const buttonBorderRadiusDecrease = document.getElementById('buttonBorderRadiusDecrease');
const buttonBorderRadiusIncrease = document.getElementById('buttonBorderRadiusIncrease');
const buttonBorderRadiusValue = document.getElementById('buttonBorderRadiusValue');

const cardBorderRadiusDecrease = document.getElementById('cardBorderRadiusDecrease');
const cardBorderRadiusIncrease = document.getElementById('cardBorderRadiusIncrease');
const cardBorderRadiusValue = document.getElementById('cardBorderRadiusValue');

const iconBorderRadiusDecrease = document.getElementById('iconBorderRadiusDecrease');
const iconBorderRadiusIncrease = document.getElementById('iconBorderRadiusIncrease');
const iconBorderRadiusValue = document.getElementById('iconBorderRadiusValue');

// 天气更新间隔控制按钮
const weatherUpdateIntervalDecrease = document.getElementById('weatherUpdateIntervalDecrease');
const weatherUpdateIntervalIncrease = document.getElementById('weatherUpdateIntervalIncrease');
const weatherUpdateIntervalValue = document.getElementById('weatherUpdateIntervalValue');

// 卡片显示控制开关
const showTimeCardToggle = document.getElementById('showTimeCardToggle');
const showWeatherCardToggle = document.getElementById('showWeatherCardToggle');

// 天气卡片跳转（带光晕散开效果）
const weatherWidget = document.getElementById('weatherWidget');
weatherWidget.addEventListener('click', (e) => {
    // 添加涟漪效果
    const ripple = document.createElement('span');
    ripple.className = 'dock-ripple';
    const rect = weatherWidget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2.5;
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
    weatherWidget.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
    
    const weatherCardUrl = localStorage.getItem('weatherCardUrl') || 'https://www.weather.com.cn/weathern/101110101.shtml';
    const openInNewTab = localStorage.getItem('searchOpenInNewTab') === 'true';
    setTimeout(() => {
        if (openInNewTab) {
            window.open(weatherCardUrl, '_blank');
        } else {
            window.location.href = weatherCardUrl;
        }
    }, cfgNum('rippleDelay', 200));
});

// 时间卡片跳转（带光晕散开效果）
const timeWidget = document.getElementById('timeWidget');
timeWidget.addEventListener('click', (e) => {
    // 添加涟漪效果
    const ripple = document.createElement('span');
    ripple.className = 'dock-ripple';
    const rect = timeWidget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2.5;
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
    timeWidget.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
    
    const timeCardUrl = localStorage.getItem('timeCardUrl') || 'https://time.is/';
    const openInNewTab = localStorage.getItem('searchOpenInNewTab') === 'true';
    setTimeout(() => {
        if (openInNewTab) {
            window.open(timeCardUrl, '_blank');
        } else {
            window.location.href = timeCardUrl;
        }
    }, cfgNum('rippleDelay', 200));
});

// 设置图标点击事件
settingsToggle.addEventListener('click', () => {
    settingsModal.classList.add('active');
    loadSettings();
});

// 版本号点击计数器（用于打开高级设置）
versionNumber.addEventListener('click', () => {
    versionClickCount++;
    
    // 清除之前的超时
    if (versionClickTimeout) {
        clearTimeout(versionClickTimeout);
    }
    
    // 设置新的超时（2秒内连续点击）
    versionClickTimeout = setTimeout(() => {
        versionClickCount = 0;
    }, 2000);
    
    // 如果点击次数达到10次，打开高级设置
    if (versionClickCount >= cfgNum('advancedEntryClicks', 10)) {
        versionClickCount = 0;
        openAdvancedSettings();
    }
});

// 打开高级设置
function openAdvancedSettings() {
    aboutModal.classList.remove('active');
    advancedSettingsModal.classList.add('active');
    loadAdvancedSettings();
}

// 关闭模态框函数
function closeModalWithAnimation(modal, onClosed) {
    modal.classList.add('fade-out');
    setTimeout(() => {
        modal.classList.remove('active', 'fade-out');
        // 关闭自定义链接对话框时，同时关闭二级添加对话框
        if (modal === customizeModal) {
            addLinkModal.classList.remove('active', 'fade-out');
        }
        if (typeof onClosed === 'function') onClosed();
    }, getDialogExitMs());
}

// 关闭高级设置后回到「关于」，保持面板逐级返回、同一时间只有一层
function closeAdvancedSettingsPanel() {
    closeModalWithAnimation(advancedSettingsModal, () => {
        aboutModal.classList.add('active');
    });
}

closeModal.addEventListener('click', () => {
    if (hasChanges()) {
        customDialog.saveConfirm('您有未保存的更改，确定要关闭吗？', '确认关闭')
            .then(result => {
                if (result === 'save') {
                    saveLinksToStorage();
                    renderLinksGrid();
                    closeModalWithAnimation(customizeModal);
                } else if (result === 'exit') {
                    closeModalWithAnimation(customizeModal);
                    loadLinksFromStorage();
                    renderLinksGrid();
                    hideSaveCancelButtons();
                }
                // 如果result是'cancel'，则不做任何操作，保持对话框打开
            });
    } else {
        closeModalWithAnimation(customizeModal);
    }
});

cancelBtn.addEventListener('click', () => {
    if (hasChanges()) {
        customDialog.saveConfirm('您有未保存的更改，确定要取消吗？', '确认取消')
            .then(result => {
                if (result === 'save') {
                    saveLinksToStorage();
                    renderLinksGrid();
                    closeModalWithAnimation(customizeModal);
                } else if (result === 'exit') {
                    links = JSON.parse(JSON.stringify(originalLinks));
                    renderLinksGrid();
                    closeModalWithAnimation(customizeModal);
                    hideSaveCancelButtons();
                }
                // 如果result是'cancel'，则不做任何操作，保持对话框打开
            });
    } else {
        closeModalWithAnimation(customizeModal);
    }
});

// 恢复默认按钮
resetLinksBtn.addEventListener('click', () => {
    customDialog.confirm('确定要恢复默认网站列表吗？这将丢失所有自定义设置。', '恢复默认设置')
        .then(result => {
            if (result) {
                resetToDefaultLinks();
                // 因为resetToDefaultLinks中已经调用了saveLinksToStorage，所以已经保存了，应该隐藏保存和取消按钮
                hideSaveCancelButtons();
            }
        });
});

saveBtn.addEventListener('click', () => {
    saveLinksToStorage();
    renderLinksGrid();
    closeModalWithAnimation(customizeModal);
});

closeAddLinkModal.addEventListener('click', () => {
    closeModalWithAnimation(addLinkModal);
    resetForm();
    // 如果是编辑状态但没有实际修改，不显示保存按钮
    if (isEditing && !hasChanges()) {
        hideSaveCancelButtons();
    }
    isEditing = false;
});

// 返回按钮事件
backFromAddLinkBtn.addEventListener('click', () => {
    closeModalWithAnimation(addLinkModal);
    resetForm();
    // 如果是编辑状态但没有实际修改，不显示保存按钮
    if (isEditing && !hasChanges()) {
        hideSaveCancelButtons();
    }
    isEditing = false;
});

// 设置对话框功能
closeSettingsModal.addEventListener('click', () => {
    closeModalWithAnimation(settingsModal);
});

// 高级设置对话框功能
closeAdvancedSettingsModal.addEventListener('click', () => {
    closeAdvancedSettingsPanel();
});

cancelAdvancedSettingsBtn.addEventListener('click', () => {
    closeAdvancedSettingsPanel();
});

saveAdvancedSettingsBtn.addEventListener('click', () => {
    saveAdvancedSettings();
    closeAdvancedSettingsPanel();
});

resetAdvancedSettingsBtn.addEventListener('click', () => {
    customDialog.confirm('确定要恢复所有高级设置为默认值吗？', '恢复默认设置')
        .then(result => {
            if (result) {
                resetAdvancedSettings();
                loadAdvancedSettings();
            }
        });
});

// 高级设置：切换开关右边标签实时更新
document.getElementById('searchOpenInNewTabToggle').addEventListener('change', function() {
    document.getElementById('searchOpenModeLabel').textContent = this.checked ? '新标签页' : '当前页面';
});
document.getElementById('quickLinksOpenInNewTabToggle').addEventListener('change', function() {
    document.getElementById('quickLinksOpenModeLabel').textContent = this.checked ? '新标签页' : '当前页面';
});

// 关于对话框功能 - 使用新样式
aboutBtn.addEventListener('click', () => {
    // 关于与设置互斥：先收起设置，避免两层叠加
    settingsModal.classList.remove('active', 'fade-out');
    aboutModal.classList.add('active');
});

closeAboutModal.addEventListener('click', () => {
    closeModalWithAnimation(aboutModal);
});

backFromAboutBtn.addEventListener('click', () => {
    // 从设置进入关于，「返回」回到设置
    closeModalWithAnimation(aboutModal, () => settingsModal.classList.add('active'));
});

// 圆角控制功能
function setupBorderRadiusControls() {
    // 对话框圆角控制
    dialogBorderRadiusDecrease.addEventListener('click', () => {
        let value = parseInt(dialogBorderRadiusValue.textContent);
        if (value > 0) {
            value--;
            dialogBorderRadiusValue.textContent = value;
        }
    });
    
    dialogBorderRadiusIncrease.addEventListener('click', () => {
        let value = parseInt(dialogBorderRadiusValue.textContent);
        if (value < 50) {
            value++;
            dialogBorderRadiusValue.textContent = value;
        }
    });
    
    // 选择框圆角控制
    selectBorderRadiusDecrease.addEventListener('click', () => {
        let value = parseInt(selectBorderRadiusValue.textContent);
        if (value > 0) {
            value--;
            selectBorderRadiusValue.textContent = value;
        }
    });
    
    selectBorderRadiusIncrease.addEventListener('click', () => {
        let value = parseInt(selectBorderRadiusValue.textContent);
        if (value < 50) {
            value++;
            selectBorderRadiusValue.textContent = value;
        }
    });
    
    // 输入框圆角控制
    inputBorderRadiusDecrease.addEventListener('click', () => {
        let value = parseInt(inputBorderRadiusValue.textContent);
        if (value > 0) {
            value--;
            inputBorderRadiusValue.textContent = value;
        }
    });
    
    inputBorderRadiusIncrease.addEventListener('click', () => {
        let value = parseInt(inputBorderRadiusValue.textContent);
        if (value < 50) {
            value++;
            inputBorderRadiusValue.textContent = value;
        }
    });
    
    // 按钮圆角控制
    buttonBorderRadiusDecrease.addEventListener('click', () => {
        let value = parseInt(buttonBorderRadiusValue.textContent);
        if (value > 0) {
            value--;
            buttonBorderRadiusValue.textContent = value;
        }
    });
    
    buttonBorderRadiusIncrease.addEventListener('click', () => {
        let value = parseInt(buttonBorderRadiusValue.textContent);
        if (value < 50) {
            value++;
            buttonBorderRadiusValue.textContent = value;
        }
    });
    
    // 卡片圆角控制
    cardBorderRadiusDecrease.addEventListener('click', () => {
        let value = parseInt(cardBorderRadiusValue.textContent);
        if (value > 0) {
            value--;
            cardBorderRadiusValue.textContent = value;
        }
    });
    
    cardBorderRadiusIncrease.addEventListener('click', () => {
        let value = parseInt(cardBorderRadiusValue.textContent);
        if (value < 50) {
            value++;
            cardBorderRadiusValue.textContent = value;
        }
    });
    
    // 图标圆角控制
    iconBorderRadiusDecrease.addEventListener('click', () => {
        let value = parseInt(iconBorderRadiusValue.textContent);
        if (value > 0) {
            value--;
            iconBorderRadiusValue.textContent = value;
        }
    });
    
    iconBorderRadiusIncrease.addEventListener('click', () => {
        let value = parseInt(iconBorderRadiusValue.textContent);
        if (value < 50) {
            value++;
            iconBorderRadiusValue.textContent = value;
        }
    });
    
    // 天气更新间隔控制
    weatherUpdateIntervalDecrease.addEventListener('click', () => {
        let value = parseInt(weatherUpdateIntervalValue.textContent);
        if (value > 1) {
            value--;
            weatherUpdateIntervalValue.textContent = value;
        }
    });
    
    weatherUpdateIntervalIncrease.addEventListener('click', () => {
        let value = parseInt(weatherUpdateIntervalValue.textContent);
        if (value < 60) {
            value++;
            weatherUpdateIntervalValue.textContent = value;
        }
    });
}

// 加载设置
function loadSettings() {
    const searchEngine = localStorage.getItem('searchEngine') || 'baidu';
    setCustomSelectValue('searchEngineContainer', searchEngine);
    
    const darkMode = localStorage.getItem('theme') === 'dark';
    // 使用程序化设置方法，避免触发 change 事件导致 systemTheme 被意外关闭
    if (window._setDarkModeToggleProgrammatic) {
        window._setDarkModeToggleProgrammatic(darkMode);
    } else {
        document.getElementById('darkModeToggle').checked = darkMode;
    }
    
    const systemTheme = localStorage.getItem('systemTheme') === 'true';
    document.getElementById('systemThemeToggle').checked = systemTheme;
    
    const location = localStorage.getItem('weatherLocation') || '34.2612,108.9423';
    setCustomSelectValue('locationSelectContainer', location);
    
    // 光晕设置
    const glowLight = localStorage.getItem('glowLight') !== 'false'; // 默认开启
    document.getElementById('glowLightToggle').checked = glowLight;
    
    const glowDark = localStorage.getItem('glowDark') !== 'false'; // 默认开启
    document.getElementById('glowDarkToggle').checked = glowDark;
    
    applyGlowSettings();
    
    // 玻璃效果设置
    const glassEffect = localStorage.getItem('glassEffect') !== 'false';
    document.getElementById('glassEffectToggle').checked = glassEffect;
    applyGlassSettings();
}

// 加载高级设置
function loadAdvancedSettings() {
    // 打开方式设置
    const searchOpenInNewTab = localStorage.getItem('searchOpenInNewTab') === 'true';
    document.getElementById('searchOpenInNewTabToggle').checked = searchOpenInNewTab;
    document.getElementById('searchOpenModeLabel').textContent = searchOpenInNewTab ? '新标签页' : '当前页面';
    
    const quickLinksOpenInNewTab = localStorage.getItem('quickLinksOpenInNewTab') === 'true';
    document.getElementById('quickLinksOpenInNewTabToggle').checked = quickLinksOpenInNewTab;
    document.getElementById('quickLinksOpenModeLabel').textContent = quickLinksOpenInNewTab ? '新标签页' : '当前页面';
    
    // 卡片跳转网址
    const weatherCardUrl = localStorage.getItem('weatherCardUrl') || 'https://www.weather.com.cn/weathern/101110101.shtml';
    document.getElementById('weatherCardUrl').value = weatherCardUrl;
    
    const timeCardUrl = localStorage.getItem('timeCardUrl') || 'https://time.is/';
    document.getElementById('timeCardUrl').value = timeCardUrl;
    
    // 圆角大小 - 细分设置
    const dialogBorderRadius = localStorage.getItem('dialogBorderRadius') || '20';
    dialogBorderRadiusValue.textContent = dialogBorderRadius;
    
    const selectBorderRadius = localStorage.getItem('selectBorderRadius') || '16';
    selectBorderRadiusValue.textContent = selectBorderRadius;
    
    const inputBorderRadius = localStorage.getItem('inputBorderRadius') || '16';
    inputBorderRadiusValue.textContent = inputBorderRadius;
    
    const buttonBorderRadius = localStorage.getItem('buttonBorderRadius') || '20';
    buttonBorderRadiusValue.textContent = buttonBorderRadius;
    
    const cardBorderRadius = localStorage.getItem('cardBorderRadius') || '20';
    cardBorderRadiusValue.textContent = cardBorderRadius;
    
    // 图标圆角
    const iconBorderRadius = localStorage.getItem('iconBorderRadius') || '50';
    iconBorderRadiusValue.textContent = iconBorderRadius;
    
    // 卡片显示设置
    const showTimeCard = localStorage.getItem('showTimeCard') !== 'false';
    document.getElementById('showTimeCardToggle').checked = showTimeCard;
    
    const showWeatherCard = localStorage.getItem('showWeatherCard') !== 'false';
    document.getElementById('showWeatherCardToggle').checked = showWeatherCard;
    
    // 应用卡片显示设置
    applyCardVisibility();
    
    // 天气更新间隔
    const weatherUpdateInterval = localStorage.getItem('weatherUpdateInterval') || '2';
    weatherUpdateIntervalValue.textContent = weatherUpdateInterval;
    
    // 数据源设置
    const weatherSource = localStorage.getItem('weatherSource') || 'open-meteo';
    setCustomSelectValue('weatherSourceContainer', weatherSource);
    
    const timeSource = localStorage.getItem('timeSource') || 'local';
    setCustomSelectValue('timeSourceContainer', timeSource);
    
    // 数据源密钥与时区
    document.getElementById('accuWeatherKey').value = localStorage.getItem('accuWeatherKey') || '';
    document.getElementById('weatherComKey').value = localStorage.getItem('weatherComKey') || '';
    document.getElementById('timeZoneInput').value = localStorage.getItem('timeZone') || 'Asia/Shanghai';

    // 自定义位置与搜索
    document.getElementById('customLocationInput').value = localStorage.getItem('customLocation') || '';
    document.getElementById('customLocationNameInput').value = localStorage.getItem('customLocationName') || '';
    document.getElementById('customSearchUrlInput').value = localStorage.getItem('customSearchUrl') || '';

    // 外观与行为
    document.getElementById('pageTitleInput').value = cfgStr('pageTitle', '主页');
    document.getElementById('gridMinWidthInput').value = cfgNum('gridMinWidth', 150);
    document.getElementById('dockEnabledToggle').checked = cfgBool('dockEnabled', true);
    document.getElementById('dockScaleInput').value = cfgNum('dockScale', 130);
    document.getElementById('dockRadiusInput').value = cfgNum('dockRadius', 180);
    document.getElementById('dockLiftInput').value = cfgNum('dockLift', 14);
    document.getElementById('rippleDelayInput').value = cfgNum('rippleDelay', 200);
    document.getElementById('glowSizeInput').value = cfgNum('glowSize', 200);
    document.getElementById('glowColorInput').value = localStorage.getItem('glowColor') || '#4a7fb5';
    document.getElementById('glowAlphaInput').value = cfgNum('glowAlpha', 18);
    document.getElementById('tempUnitToggle').checked = localStorage.getItem('tempUnit') === 'f';
    document.getElementById('tempUnitLabel').textContent = localStorage.getItem('tempUnit') === 'f' ? '华氏度' : '摄氏度';
    document.getElementById('clockFormatToggle').checked = localStorage.getItem('clockFormat') === '12';
    document.getElementById('clockFormatLabel').textContent = localStorage.getItem('clockFormat') === '12' ? '12 小时' : '24 小时';
    document.getElementById('advancedEntryClicksInput').value = cfgNum('advancedEntryClicks', 10);

    // 弹窗动效
    setCustomSelectValue('dialogAnimInContainer', localStorage.getItem('dialogAnimIn') || 'scale');
    setCustomSelectValue('dialogAnimOutContainer', localStorage.getItem('dialogAnimOut') || 'scale');
    document.getElementById('dialogAnimDurationInput').value = cfgNum('dialogAnimDuration', 300);

    // 保存原始状态用于比较
    saveAdvancedSettingsOriginalState();
}

// 新增配置项的当前界面状态
function collectExtraAdvancedState() {
    const val = id => {
        const el = document.getElementById(id);
        return el ? el.value : '';
    };
    const chk = id => {
        const el = document.getElementById(id);
        return el ? el.checked : false;
    };
    return {
        accuWeatherKey: val('accuWeatherKey'),
        weatherComKey: val('weatherComKey'),
        timeZone: val('timeZoneInput'),
        customLocation: val('customLocationInput'),
        customLocationName: val('customLocationNameInput'),
        customSearchUrl: val('customSearchUrlInput'),
        pageTitle: val('pageTitleInput'),
        gridMinWidth: val('gridMinWidthInput'),
        dockEnabled: chk('dockEnabledToggle'),
        dockScale: val('dockScaleInput'),
        dockRadius: val('dockRadiusInput'),
        dockLift: val('dockLiftInput'),
        rippleDelay: val('rippleDelayInput'),
        glowSize: val('glowSizeInput'),
        glowColor: val('glowColorInput'),
        glowAlpha: val('glowAlphaInput'),
        tempUnit: chk('tempUnitToggle'),
        clockFormat: chk('clockFormatToggle'),
        advancedEntryClicks: val('advancedEntryClicksInput'),
        dialogAnimIn: getCustomSelectValue('dialogAnimInContainer'),
        dialogAnimOut: getCustomSelectValue('dialogAnimOutContainer'),
        dialogAnimDuration: val('dialogAnimDurationInput')
    };
}

// 保存高级设置原始状态
function saveAdvancedSettingsOriginalState() {
    advancedSettingsOriginalState = {
        searchOpenInNewTab: document.getElementById('searchOpenInNewTabToggle').checked,
        quickLinksOpenInNewTab: document.getElementById('quickLinksOpenInNewTabToggle').checked,
        weatherCardUrl: document.getElementById('weatherCardUrl').value,
        timeCardUrl: document.getElementById('timeCardUrl').value,
        dialogBorderRadius: dialogBorderRadiusValue.textContent,
        selectBorderRadius: selectBorderRadiusValue.textContent,
        inputBorderRadius: inputBorderRadiusValue.textContent,
        buttonBorderRadius: buttonBorderRadiusValue.textContent,
        cardBorderRadius: cardBorderRadiusValue.textContent,
        iconBorderRadius: iconBorderRadiusValue.textContent,
        showTimeCard: document.getElementById('showTimeCardToggle').checked,
        showWeatherCard: document.getElementById('showWeatherCardToggle').checked,
        weatherUpdateInterval: weatherUpdateIntervalValue.textContent,
        weatherSource: getCustomSelectValue('weatherSourceContainer'),
        timeSource: getCustomSelectValue('timeSourceContainer'),
        ...collectExtraAdvancedState()
    };
}

// 检查高级设置是否有更改
function hasAdvancedSettingsChanges() {
    const currentState = {
        searchOpenInNewTab: document.getElementById('searchOpenInNewTabToggle').checked,
        quickLinksOpenInNewTab: document.getElementById('quickLinksOpenInNewTabToggle').checked,
        weatherCardUrl: document.getElementById('weatherCardUrl').value,
        timeCardUrl: document.getElementById('timeCardUrl').value,
        dialogBorderRadius: dialogBorderRadiusValue.textContent,
        selectBorderRadius: selectBorderRadiusValue.textContent,
        inputBorderRadius: inputBorderRadiusValue.textContent,
        buttonBorderRadius: buttonBorderRadiusValue.textContent,
        cardBorderRadius: cardBorderRadiusValue.textContent,
        iconBorderRadius: iconBorderRadiusValue.textContent,
        showTimeCard: document.getElementById('showTimeCardToggle').checked,
        showWeatherCard: document.getElementById('showWeatherCardToggle').checked,
        weatherUpdateInterval: weatherUpdateIntervalValue.textContent,
        weatherSource: getCustomSelectValue('weatherSourceContainer'),
        timeSource: getCustomSelectValue('timeSourceContainer'),
        ...collectExtraAdvancedState()
    };
    
    return JSON.stringify(currentState) !== JSON.stringify(advancedSettingsOriginalState);
}

// 保存高级设置
function saveAdvancedSettings() {
    // 打开方式设置
    const searchOpenInNewTab = document.getElementById('searchOpenInNewTabToggle').checked;
    localStorage.setItem('searchOpenInNewTab', searchOpenInNewTab);
    
    const quickLinksOpenInNewTab = document.getElementById('quickLinksOpenInNewTabToggle').checked;
    localStorage.setItem('quickLinksOpenInNewTab', quickLinksOpenInNewTab);
    
    // 卡片跳转网址
    const weatherCardUrl = document.getElementById('weatherCardUrl').value.trim();
    if (weatherCardUrl && isValidUrl(weatherCardUrl)) {
        localStorage.setItem('weatherCardUrl', weatherCardUrl);
    }
    
    const timeCardUrl = document.getElementById('timeCardUrl').value.trim();
    if (timeCardUrl && isValidUrl(timeCardUrl)) {
        localStorage.setItem('timeCardUrl', timeCardUrl);
    }
    
    // 圆角大小 - 细分设置
    const dialogBorderRadius = dialogBorderRadiusValue.textContent;
    if (dialogBorderRadius >= 0 && dialogBorderRadius <= 50) {
        localStorage.setItem('dialogBorderRadius', dialogBorderRadius);
    }
    
    const selectBorderRadius = selectBorderRadiusValue.textContent;
    if (selectBorderRadius >= 0 && selectBorderRadius <= 50) {
        localStorage.setItem('selectBorderRadius', selectBorderRadius);
    }
    
    const inputBorderRadius = inputBorderRadiusValue.textContent;
    if (inputBorderRadius >= 0 && inputBorderRadius <= 50) {
        localStorage.setItem('inputBorderRadius', inputBorderRadius);
    }
    
    const buttonBorderRadius = buttonBorderRadiusValue.textContent;
    if (buttonBorderRadius >= 0 && buttonBorderRadius <= 50) {
        localStorage.setItem('buttonBorderRadius', buttonBorderRadius);
    }
    
    const cardBorderRadius = cardBorderRadiusValue.textContent;
    if (cardBorderRadius >= 0 && cardBorderRadius <= 50) {
        localStorage.setItem('cardBorderRadius', cardBorderRadius);
    }
    
    // 图标圆角
    const iconBorderRadius = iconBorderRadiusValue.textContent;
    if (iconBorderRadius >= 0 && iconBorderRadius <= 50) {
        localStorage.setItem('iconBorderRadius', iconBorderRadius);
    }
    
    // 应用所有圆角设置
    applyAllBorderRadius();
    
    // 卡片显示设置
    const showTimeCard = document.getElementById('showTimeCardToggle').checked;
    localStorage.setItem('showTimeCard', showTimeCard);
    
    const showWeatherCard = document.getElementById('showWeatherCardToggle').checked;
    localStorage.setItem('showWeatherCard', showWeatherCard);
    
    // 应用卡片显示设置
    applyCardVisibility();
    
    // 天气更新间隔
    const weatherUpdateInterval = weatherUpdateIntervalValue.textContent;
    if (weatherUpdateInterval >= 1 && weatherUpdateInterval <= 60) {
        localStorage.setItem('weatherUpdateInterval', weatherUpdateInterval);
    }
    
    // 数据源设置
    const weatherSource = getCustomSelectValue('weatherSourceContainer');
    localStorage.setItem('weatherSource', weatherSource);
    
    const timeSource = getCustomSelectValue('timeSourceContainer');
    localStorage.setItem('timeSource', timeSource);
    
    // 数据源密钥与时区
    localStorage.setItem('accuWeatherKey', document.getElementById('accuWeatherKey').value.trim());
    localStorage.setItem('weatherComKey', document.getElementById('weatherComKey').value.trim());
    localStorage.setItem('timeZone', document.getElementById('timeZoneInput').value.trim() || 'Asia/Shanghai');

    // 自定义位置与搜索
    localStorage.setItem('customLocation', document.getElementById('customLocationInput').value.trim());
    localStorage.setItem('customLocationName', document.getElementById('customLocationNameInput').value.trim());
    localStorage.setItem('customSearchUrl', document.getElementById('customSearchUrlInput').value.trim());

    // 外观与行为
    localStorage.setItem('pageTitle', document.getElementById('pageTitleInput').value.trim() || '主页');
    localStorage.setItem('gridMinWidth', document.getElementById('gridMinWidthInput').value || '150');
    localStorage.setItem('dockEnabled', document.getElementById('dockEnabledToggle').checked);
    localStorage.setItem('dockScale', document.getElementById('dockScaleInput').value || '130');
    localStorage.setItem('dockRadius', document.getElementById('dockRadiusInput').value || '180');
    localStorage.setItem('dockLift', document.getElementById('dockLiftInput').value || '14');
    localStorage.setItem('rippleDelay', document.getElementById('rippleDelayInput').value || '200');
    localStorage.setItem('glowSize', document.getElementById('glowSizeInput').value || '200');
    const glowColorValue = document.getElementById('glowColorInput').value || '';
    // 与默认色一致时存空值，保持浅色/深色各自的默认配色
    localStorage.setItem('glowColor', glowColorValue.toLowerCase() === '#4a7fb5' ? '' : glowColorValue);
    localStorage.setItem('glowAlpha', document.getElementById('glowAlphaInput').value || '18');
    localStorage.setItem('tempUnit', document.getElementById('tempUnitToggle').checked ? 'f' : 'c');
    localStorage.setItem('clockFormat', document.getElementById('clockFormatToggle').checked ? '12' : '24');
    localStorage.setItem('advancedEntryClicks', document.getElementById('advancedEntryClicksInput').value || '10');
    
    // 弹窗动效
    localStorage.setItem('dialogAnimIn', getCustomSelectValue('dialogAnimInContainer') || 'scale');
    localStorage.setItem('dialogAnimOut', getCustomSelectValue('dialogAnimOutContainer') || 'scale');
    localStorage.setItem('dialogAnimDuration', document.getElementById('dialogAnimDurationInput').value || '300');

    document.getElementById('tempUnitLabel').textContent = localStorage.getItem('tempUnit') === 'f' ? '华氏度' : '摄氏度';
    document.getElementById('clockFormatLabel').textContent = localStorage.getItem('clockFormat') === '12' ? '12 小时' : '24 小时';

    // 更新界面显示
    document.getElementById('searchOpenModeLabel').textContent = searchOpenInNewTab ? '新标签页' : '当前页面';
    document.getElementById('quickLinksOpenModeLabel').textContent = quickLinksOpenInNewTab ? '新标签页' : '当前页面';
    
    // 重新渲染链接网格以应用新设置
    renderLinksGrid();
    
    // 重新设置天气更新间隔
    setupWeatherUpdateInterval();

    // 立即应用外观与数据源变更
    applyAppearanceSettings();
    applyDialogAnimSettings();
    getWeather();
    syncTimeSource();
    updateTime();
    
    // 保存新的原始状态
    saveAdvancedSettingsOriginalState();
    
    customDialog.alert('高级设置已保存', '设置已更新');
}

// 重置高级设置
function resetAdvancedSettings() {
    localStorage.removeItem('searchOpenInNewTab');
    localStorage.removeItem('quickLinksOpenInNewTab');
    localStorage.removeItem('weatherCardUrl');
    localStorage.removeItem('timeCardUrl');
    localStorage.removeItem('dialogBorderRadius');
    localStorage.removeItem('selectBorderRadius');
    localStorage.removeItem('inputBorderRadius');
    localStorage.removeItem('buttonBorderRadius');
    localStorage.removeItem('cardBorderRadius');
    localStorage.removeItem('iconBorderRadius');
    localStorage.removeItem('showTimeCard');
    localStorage.removeItem('showWeatherCard');
    localStorage.removeItem('weatherUpdateInterval');
    localStorage.removeItem('weatherSource');
    localStorage.removeItem('timeSource');
    ['accuWeatherKey', 'weatherComKey', 'timeZone', 'customLocation', 'customLocationName',
     'customSearchUrl', 'pageTitle', 'gridMinWidth', 'dockEnabled', 'dockScale', 'dockRadius',
     'dockLift', 'rippleDelay', 'glowSize', 'glowColor', 'glowAlpha', 'tempUnit', 'clockFormat',
     'advancedEntryClicks'].forEach(key => localStorage.removeItem(key));
    applyAppearanceSettings();
    
    // 应用默认圆角
    applyDefaultBorderRadius();
    
    // 应用默认卡片显示设置
    applyCardVisibility();
    
    // 设置默认天气更新间隔
    setupWeatherUpdateInterval();
    
    // 重新加载设置
    loadAdvancedSettings();
    
    customDialog.alert('高级设置已恢复为默认值', '设置已重置');
}

// 应用卡片显示设置
function applyCardVisibility() {
    const showTimeCard = localStorage.getItem('showTimeCard') !== 'false';
    const showWeatherCard = localStorage.getItem('showWeatherCard') !== 'false';
    
    const timeWidget = document.getElementById('timeWidget');
    const weatherWidget = document.getElementById('weatherWidget');
    
    if (showTimeCard) {
        timeWidget.style.display = 'block';
    } else {
        timeWidget.style.display = 'none';
    }
    
    if (showWeatherCard) {
        weatherWidget.style.display = 'block';
    } else {
        weatherWidget.style.display = 'none';
    }
}

// 应用光晕设置
function applyGlowSettings() {
    const glowLight = localStorage.getItem('glowLight') !== 'false'; // 默认开启
    const glowDark = localStorage.getItem('glowDark') !== 'false'; // 默认开启
    
    if (glowLight) {
        document.body.classList.add('glow-light-on');
    } else {
        document.body.classList.remove('glow-light-on');
    }
    
    if (glowDark) {
        document.body.classList.add('glow-dark-on');
    } else {
        document.body.classList.remove('glow-dark-on');
    }
}

// 应用玻璃效果设置
function applyGlassSettings() {
    const glassEffect = localStorage.getItem('glassEffect') !== 'false'; // 默认开启
    if (glassEffect) {
        document.body.classList.remove('no-glass');
    } else {
        document.body.classList.add('no-glass');
    }
}

/* ===== 可配置外观与行为 ===== */

function cfgBool(key, def) {
    const v = localStorage.getItem(key);
    return v === null ? def : v !== 'false';
}

function cfgNum(key, def) {
    const v = parseInt(localStorage.getItem(key), 10);
    return Number.isNaN(v) ? def : v;
}

function cfgStr(key, def) {
    const v = localStorage.getItem(key);
    return v === null || v === '' ? def : v;
}

function clampNum(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

function hexToRgb(hex) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '');
    return m ? `${parseInt(m[1], 16)}, ${parseInt(m[2], 16)}, ${parseInt(m[3], 16)}` : null;
}

// 图标既支持 Font Awesome 类名，也支持图片地址
function renderIconHtml(icon) {
    if (!icon) return '<i class="fas fa-globe"></i>';
    if (/^https?:\/\//i.test(icon)) {
        return `<img src="${icon}" alt="">`;
    }
    return `<i class="${icon}"></i>`;
}

// Dock 运行时参数，保存设置后立即生效
window.dockParams = {
    enabled: true,
    maxScale: 1.3,
    maxLift: -14,
    radius: 180
};

// ===== 弹窗动效 =====
function getDialogExitMs() {
    return Math.round(clampNum(cfgNum('dialogAnimDuration', 300), 120, 800) * 0.75);
}

function applyDialogAnimSettings() {
    const animIn = localStorage.getItem('dialogAnimIn') || 'scale';
    const animOut = localStorage.getItem('dialogAnimOut') || 'scale';
    const duration = clampNum(cfgNum('dialogAnimDuration', 300), 120, 800);
    
    document.body.dataset.animIn = animIn;
    document.body.dataset.animOut = animOut;
    document.documentElement.style.setProperty('--dlg-dur-in', duration + 'ms');
    document.documentElement.style.setProperty('--dlg-dur-out', Math.round(duration * 0.75) + 'ms');
}

function applyAppearanceSettings() {
    const dockEnabled = cfgBool('dockEnabled', true);
    window.dockParams.enabled = dockEnabled;
    window.dockParams.maxScale = clampNum(cfgNum('dockScale', 130), 100, 200) / 100;
    window.dockParams.maxLift = -clampNum(cfgNum('dockLift', 14), 0, 40);
    window.dockParams.radius = clampNum(cfgNum('dockRadius', 180), 60, 400);
    document.body.classList.toggle('dock-off', !dockEnabled);

    document.documentElement.style.setProperty('--grid-min', clampNum(cfgNum('gridMinWidth', 150), 100, 400) + 'px');
    document.documentElement.style.setProperty('--glow-size', clampNum(cfgNum('glowSize', 200), 80, 600) + 'px');

    // 光晕颜色与强度
    const alpha = clampNum(cfgNum('glowAlpha', 18), 0, 60) / 100;
    const customColor = cfgStr('glowColor', '');
    const lightRgb = customColor ? hexToRgb(customColor) : null;
    const darkRgb = lightRgb || '91, 142, 196';
    const lightBase = lightRgb || '74, 127, 181';

    if (customColor && !lightRgb) {
        // 颜色格式非法，退回默认
        document.documentElement.style.removeProperty('--glow-light-c1');
        document.documentElement.style.removeProperty('--glow-light-c2');
        document.documentElement.style.removeProperty('--glow-dark-c1');
        document.documentElement.style.removeProperty('--glow-dark-c2');
    } else {
        document.documentElement.style.setProperty('--glow-light-c1', `rgba(${lightBase}, ${alpha})`);
        document.documentElement.style.setProperty('--glow-light-c2', `rgba(${lightBase}, ${(alpha * 0.33).toFixed(3)})`);
        document.documentElement.style.setProperty('--glow-dark-c1', `rgba(${darkRgb}, ${Math.min(alpha + 0.04, 1)})`);
        document.documentElement.style.setProperty('--glow-dark-c2', `rgba(${darkRgb}, ${(alpha * 0.32).toFixed(3)})`);
    }

    document.title = cfgStr('pageTitle', '主页');

    // 关闭 Dock 时清除已应用的缩放
    if (!dockEnabled) {
        document.querySelectorAll('.link-card').forEach(card => {
            card.style.transform = '';
            card.classList.remove('dock-hover');
            const icon = card.querySelector('.link-icon');
            if (icon) icon.style.transform = '';
            const innerIcon = icon ? icon.querySelector('i') : null;
            if (innerIcon) innerIcon.style.transform = '';
        });
    }
}

// 设置天气更新间隔
function setupWeatherUpdateInterval() {
    const weatherUpdateInterval = parseInt(localStorage.getItem('weatherUpdateInterval') || '2');
    const intervalMs = weatherUpdateInterval * 60 * 1000; // 转换为毫秒
    
    // 清除现有的天气更新间隔
    if (window.weatherUpdateIntervalId) {
        clearInterval(window.weatherUpdateIntervalId);
    }
    
    // 设置新的天气更新间隔
    window.weatherUpdateIntervalId = setInterval(getWeather, intervalMs);
}

// 应用所有圆角设置
function applyAllBorderRadius() {
    const dialogBorderRadius = localStorage.getItem('dialogBorderRadius') || '20';
    const selectBorderRadius = localStorage.getItem('selectBorderRadius') || '16';
    const inputBorderRadius = localStorage.getItem('inputBorderRadius') || '16';
    const buttonBorderRadius = localStorage.getItem('buttonBorderRadius') || '20';
    const cardBorderRadius = localStorage.getItem('cardBorderRadius') || '20';
    const iconBorderRadius = localStorage.getItem('iconBorderRadius') || '50';
    
    document.documentElement.style.setProperty('--border-radius-dialog', `${dialogBorderRadius}px`);
    document.documentElement.style.setProperty('--border-radius-select', `${selectBorderRadius}px`);
    document.documentElement.style.setProperty('--border-radius-input', `${inputBorderRadius}px`);
    document.documentElement.style.setProperty('--border-radius-button', `${buttonBorderRadius}px`);
    document.documentElement.style.setProperty('--border-radius-card', `${cardBorderRadius}px`);
    document.documentElement.style.setProperty('--border-radius-icon', `${iconBorderRadius}px`);
}

// 应用默认圆角设置
function applyDefaultBorderRadius() {
    document.documentElement.style.setProperty('--border-radius-dialog', '20px');
    document.documentElement.style.setProperty('--border-radius-select', '16px');
    document.documentElement.style.setProperty('--border-radius-input', '16px');
    document.documentElement.style.setProperty('--border-radius-button', '20px');
    document.documentElement.style.setProperty('--border-radius-card', '20px');
    document.documentElement.style.setProperty('--border-radius-icon', '50px');
}

// 保存搜索引擎设置
document.getElementById('searchEngineContainer').addEventListener('change', () => {
    const searchEngineValue = getCustomSelectValue('searchEngineContainer');
    localStorage.setItem('searchEngine', searchEngineValue);
});

// 保存天气地区设置
document.getElementById('locationSelectContainer').addEventListener('change', () => {
    const locationValue = getCustomSelectValue('locationSelectContainer');
    localStorage.setItem('weatherLocation', locationValue);
    getWeather(); // 更新天气信息
});

// 打开编辑对话框（从常用网站区域）
openCustomizeBtnInSection.addEventListener('click', () => {
    customizeModal.classList.add('active');
    renderLinksList();
    hideSaveCancelButtons();
});

// 打开编辑对话框（从设置中）
openCustomizeBtn.addEventListener('click', () => {
    closeModalWithAnimation(settingsModal);
    customizeModal.classList.add('active');
    renderLinksList();
    hideSaveCancelButtons();
});

// 添加按钮点击事件
addBtn.addEventListener('click', () => {
    addLinkModal.classList.add('active');
    resetForm();
    // 标记为非编辑状态
    isEditing = false;
});

// 点击模态框外部关闭
window.addEventListener('click', (e) => {
    if (e.target === customizeModal) {
        if (hasChanges()) {
            customDialog.saveConfirm('您有未保存的更改，确定要关闭吗？', '确认关闭')
                .then(result => {
                    if (result === 'save') {
                        saveLinksToStorage();
                        renderLinksGrid();
                        closeModalWithAnimation(customizeModal);
                    } else if (result === 'exit') {
                        closeModalWithAnimation(customizeModal);
                        loadLinksFromStorage();
                        renderLinksGrid();
                        hideSaveCancelButtons();
                    }
                    // 如果result是'cancel'，则不做任何操作，保持对话框打开
                });
        } else {
            closeModalWithAnimation(customizeModal);
        }
    }
    
    if (e.target === settingsModal) {
        closeModalWithAnimation(settingsModal);
    }
    
    if (e.target === advancedSettingsModal) {
        if (hasAdvancedSettingsChanges()) {
            customDialog.saveConfirm('您有未保存的更改，确定要关闭吗？', '确认关闭')
                .then(result => {
                    if (result === 'save') {
                        saveAdvancedSettings();
                        closeAdvancedSettingsPanel();
                    } else if (result === 'exit') {
                        closeAdvancedSettingsPanel();
                        loadAdvancedSettings();
                    }
                    // 如果result是'cancel'，则不做任何操作，保持对话框打开
                });
        } else {
            closeAdvancedSettingsPanel();
        }
    }
    
    if (e.target === aboutModal) {
        closeModalWithAnimation(aboutModal);
    }
    
    if (e.target === customDialog.dialog) {
        customDialog.hide();
        if (customDialog.cancelCallback) customDialog.cancelCallback();
    }
});

// 添加/更新链接
addLinkBtn.addEventListener('click', () => {
    const name = document.getElementById('linkName').value.trim();
    const url = document.getElementById('linkUrl').value.trim();
    const customIcon = document.getElementById('linkIconCustom').value.trim();
    const icon = customIcon || getCustomSelectValue('linkIconContainer');
    
    if (!name || !url) {
        customDialog.alert('请输入网站名称和地址', '输入错误');
        return;
    }
    
    // URL格式检查 - 使用改进的验证函数，取消特殊豁免
    let formattedUrl = url;
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
        formattedUrl = 'https://' + formattedUrl;
    }
    
    if (!isValidUrl(formattedUrl)) {
        customDialog.alert('请输入有效的网站地址，例如：https://www.example.com', 'URL格式错误');
        return;
    }
    
    const editingId = addLinkBtn.dataset.editingId;
    if (editingId) {
        const linkIndex = links.findIndex(link => link.id === parseInt(editingId));
        if (linkIndex !== -1) {
            links[linkIndex].name = name;
            links[linkIndex].url = formattedUrl;
            links[linkIndex].icon = icon;
        }
        
        delete addLinkBtn.dataset.editingId;
        addLinkBtn.textContent = '添加网站';
        document.getElementById('addLinkModalTitle').textContent = '添加网站';
    } else {
        const newId = links.length > 0 ? Math.max(...links.map(link => link.id)) + 1 : 1;
        links.push({
            id: newId,
            name: name,
            url: formattedUrl,
            icon: icon
        });
    }
    
    closeModalWithAnimation(addLinkModal);
    renderLinksList();
    resetForm();
    showSaveCancelButtons();
    isEditing = false;
});

// 重置表单
function resetForm() {
    document.getElementById('linkName').value = '';
    document.getElementById('linkUrl').value = '';
    document.getElementById('linkIconCustom').value = '';
    setCustomSelectValue('linkIconContainer', 'fas fa-globe');
    updateIconPreview();
    delete addLinkBtn.dataset.editingId;
    addLinkBtn.textContent = '添加网站';
    document.getElementById('addLinkModalTitle').textContent = '添加网站';
}

// 搜索功能 - 支持多搜索引擎
const searchInput = document.querySelector('.search-input');
const searchBtn = document.querySelector('.search-btn');

searchBtn.addEventListener('click', () => {
    performSearch();
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        performSearch();
    }
});

function performSearch() {
    const query = searchInput.value.trim();
    if (query) {
        const searchEngine = localStorage.getItem('searchEngine') || 'baidu';
        let searchUrl;
        
        if (query.includes('.') && !query.includes(' ')) {
            // 如果是网址，直接跳转
            const searchOpenInNewTab = localStorage.getItem('searchOpenInNewTab') === 'true';
            const url = query.startsWith('http') ? query : `https://${query}`;
            
            if (searchOpenInNewTab) {
                window.open(url, '_blank');
            } else {
                window.location.href = url;
            }
        } else {
            const customSearchUrl = cfgStr('customSearchUrl', '');
            if (customSearchUrl) {
                // 自定义搜索地址，%s 为关键词占位
                searchUrl = customSearchUrl.includes('%s')
                    ? customSearchUrl.replace('%s', encodeURIComponent(query))
                    : customSearchUrl + encodeURIComponent(query);
            } else {
                switch (searchEngine) {
                    case 'bing':
                        searchUrl = `https://www.bing.com/search?q=${encodeURIComponent(query)}`;
                        break;
                    case 'sogou':
                        searchUrl = `https://www.sogou.com/web?query=${encodeURIComponent(query)}`;
                        break;
                    case '360':
                        searchUrl = `https://www.so.com/s?q=${encodeURIComponent(query)}`;
                        break;
                    case 'baidu':
                    default:
                        searchUrl = `https://www.baidu.com/s?wd=${encodeURIComponent(query)}`;
                }
            }
            
            const searchOpenInNewTab = localStorage.getItem('searchOpenInNewTab') === 'true';
            if (searchOpenInNewTab) {
                window.open(searchUrl, '_blank');
            } else {
                window.location.href = searchUrl;
            }
        }
    }
}

// 初始化
function init() {
    // 初始化输入设备检测（支持二合一动态切换）
    initInputModeDetection();
    
    loadLinksFromStorage();
    renderLinksGrid();
    updateTime();
    setInterval(updateTime, 1000);
    // 天气实时更新
    getWeather();
    setupWeatherUpdateInterval();
    updateIconPreview();
    loadThemeFromStorage();
    
    // 设置主题切换功能
    setupThemeSwitching();
    
    // 加载设置
    loadSettings();
    
    // 加载高级设置
    loadAdvancedSettings();
    
    // 应用保存的圆角设置
    applyAllBorderRadius();
    
    // 应用卡片显示设置
    applyCardVisibility();
    
    // 应用可配置外观与时间源
    applyAppearanceSettings();
    applyDialogAnimSettings();
    syncTimeSource();
    
    // 初始化自定义选择框
    initCustomSelects();
    
    // 初始化圆角控制
    setupBorderRadiusControls();
}

/* ===== 配置导入导出 ===== */
const CONFIG_STORAGE_KEYS = [
    'theme', 'systemTheme', 'userManuallySwitchedTheme',
    'searchEngine', 'searchOpenInNewTab', 'customSearchUrl',
    'quickLinksOpenInNewTab', 'customLinks',
    'weatherLocation', 'weatherSource', 'weatherUpdateInterval', 'weatherCardUrl',
    'timeSource', 'timeCardUrl', 'timeZone',
    'showWeatherCard', 'showTimeCard', 'glassEffect',
    'glowLight', 'glowDark', 'glowSize', 'glowColor', 'glowAlpha',
    'dialogBorderRadius', 'selectBorderRadius', 'inputBorderRadius', 'buttonBorderRadius',
    'cardBorderRadius', 'iconBorderRadius',
    'dockEnabled', 'dockScale', 'dockRadius', 'dockLift', 'rippleDelay',
    'tempUnit', 'clockFormat', 'gridMinWidth', 'pageTitle', 'advancedEntryClicks',
    'customLocation', 'customLocationName', 'accuWeatherKey', 'weatherComKey',
    'dialogAnimIn', 'dialogAnimOut', 'dialogAnimDuration'
];

function exportConfig() {
    const payload = {
        app: 'startpage',
        version: 15,
        exportedAt: new Date().toISOString(),
        settings: {}
    };
    CONFIG_STORAGE_KEYS.forEach(key => {
        const value = localStorage.getItem(key);
        if (value !== null) payload.settings[key] = value;
    });
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `startpage-config-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

function importConfig(file) {
    const reader = new FileReader();
    reader.onload = () => {
        try {
            const parsed = JSON.parse(reader.result);
            const settings = parsed.settings || parsed;
            let count = 0;
            CONFIG_STORAGE_KEYS.forEach(key => {
                if (Object.prototype.hasOwnProperty.call(settings, key)) {
                    localStorage.setItem(key, String(settings[key]));
                    count++;
                }
            });
            if (count === 0) throw new Error('没有可识别的配置项');
            customDialog.alert(`已导入 ${count} 项配置，页面即将刷新`, '导入成功');
            setTimeout(() => location.reload(), 800);
        } catch (error) {
            customDialog.alert('配置文件解析失败：' + error.message, '导入失败');
        }
    };
    reader.readAsText(file);
}

const exportConfigBtn = document.getElementById('exportConfigBtn');
if (exportConfigBtn) exportConfigBtn.addEventListener('click', exportConfig);

const importConfigBtn = document.getElementById('importConfigBtn');
const importConfigFile = document.getElementById('importConfigFile');
if (importConfigBtn && importConfigFile) {
    importConfigBtn.addEventListener('click', () => importConfigFile.click());
    importConfigFile.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) importConfig(e.target.files[0]);
        e.target.value = '';
    });
}

// 启动初始化
init();
