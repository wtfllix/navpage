document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('search-input');
    const searchButton = document.getElementById('search-button');
    const bookmarksContainer = document.getElementById('bookmarks-container');
    const themeToggle = document.getElementById('theme-toggle');
    const quickActions = document.getElementById('quick-actions');
    const loadingSpinner = document.getElementById('loading-spinner');
    const refreshBtn = document.getElementById('refresh-btn');

    let bookmarksData = {};
    let filteredCategories = [];

    // 版本控制 - 每次更新书签时增加版本号
    const BOOKMARKS_VERSION = '1.0.1';

    // 简化主题切换功能
    function initTheme() {
        const savedTheme = localStorage.getItem('nav-theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
    }

    themeToggle.addEventListener('click', function() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('nav-theme', newTheme);
        themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
    });

    // 简化搜索功能
    function performSearch() {
        const query = searchInput.value.trim();
        if (query) {
            window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank');
            searchInput.value = '';
        }
    }

    // 搜索书签功能
    function searchBookmarks(query) {
        if (!bookmarksData.categories) return;

        filteredCategories = bookmarksData.categories.map(category => ({
            ...category,
            links: category.links.filter(link =>
                link.name.toLowerCase().includes(query.toLowerCase())
            )
        })).filter(category => category.links.length > 0);

        renderBookmarks(filteredCategories);
    }

    // 搜索事件监听
    searchButton.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') performSearch();
    });

    // 实时搜索书签
    searchInput.addEventListener('input', function() {
        const query = this.value.trim();
        if (query) {
            searchBookmarks(query);
        } else {
            renderBookmarks(bookmarksData.categories);
        }
    });

    // 生成快速操作按钮
    function renderQuickActions() {
        if (!bookmarksData.categories) return;

        const quickLinks = [];
        bookmarksData.categories.forEach(category => {
            category.links.forEach(link => quickLinks.push(link));
        });

        quickLinks.slice(0, 6).forEach(link => {
            const btn = document.createElement('a');
            btn.href = link.url;
            btn.target = '_blank';
            btn.className = 'quick-action-btn';

            // 提取图标
            const iconMatch = link.name.match(/^([\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F700}-\u{1F77F}]|[\u{1F780}-\u{1F7FF}]|[\u{1F800}-\u{1F8FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}])/u);
            const icon = iconMatch ? iconMatch[0] : '🌐';
            const nameWithoutIcon = iconMatch ? link.name.slice(iconMatch[0].length) : link.name;

            btn.textContent = nameWithoutIcon;
            btn.title = nameWithoutIcon;
            quickActions.appendChild(btn);
        });
    }

    // 加载书签数据
    async function loadBookmarks() {
        try {
            loadingSpinner.style.display = 'block';
            // 添加缓存破坏参数，确保每次都获取最新数据
            const cacheBuster = `${BOOKMARKS_VERSION}_${new Date().getTime()}_${Math.random()}`;
            const response = await fetch(`bookmarks.json?t=${cacheBuster}`);
            if (!response.ok) throw new Error('无法加载书签数据');

            bookmarksData = await response.json();

            setTimeout(() => {
                loadingSpinner.style.display = 'none';
                renderBookmarks(bookmarksData.categories);
                renderQuickActions();
            }, 300);

        } catch (error) {
            console.error('加载书签失败:', error);
            loadingSpinner.style.display = 'none';
            bookmarksContainer.innerHTML = `
                <div style="text-align: center; padding: 40px; color: var(--text-secondary);">
                    <h3>加载失败</h3>
                    <p>无法加载书签数据</p>
                </div>`;
        }
    }

    // 渲染书签
    function renderBookmarks(categories) {
        bookmarksContainer.innerHTML = '';
        if (!categories || categories.length === 0) {
            bookmarksContainer.innerHTML = `
                <div style="text-align: center; padding: 40px; color: var(--text-secondary);">
                    <h3>没有找到书签</h3>
                    <p>试试搜索其他关键词</p>
                </div>`;
            return;
        }

        categories.forEach((category, index) => {
            const categoryDiv = document.createElement('div');
            categoryDiv.className = 'category fade-in';
            categoryDiv.style.animationDelay = `${index * 0.1}s`;

            const headerDiv = document.createElement('div');
            headerDiv.className = 'category-header';

            const title = document.createElement('h2');
            title.textContent = category.name;

            const count = document.createElement('span');
            count.className = 'category-count';
            count.textContent = category.links.length;

            headerDiv.appendChild(title);
            headerDiv.appendChild(count);
            categoryDiv.appendChild(headerDiv);

            const linksDiv = document.createElement('div');
            linksDiv.className = 'links';

            category.links.forEach(link => {
                const a = document.createElement('a');
                a.href = link.url;
                a.target = '_blank';
                a.rel = 'noopener noreferrer';

                // 提取图标
                const iconMatch = link.name.match(/^([\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F700}-\u{1F77F}]|[\u{1F780}-\u{1F7FF}]|[\u{1F800}-\u{1F8FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}])/u);
                const icon = iconMatch ? iconMatch[0] : '🌐';
                const nameWithoutIcon = iconMatch ? link.name.slice(iconMatch[0].length) : link.name;

                const iconSpan = document.createElement('span');
                iconSpan.className = 'link-icon';
                iconSpan.textContent = icon;

                const text = document.createElement('span');
                text.textContent = nameWithoutIcon;

                a.appendChild(iconSpan);
                a.appendChild(text);
                a.title = nameWithoutIcon;

                // 为窄卡片优化文字显示
                text.style.overflow = 'hidden';
                text.style.textOverflow = 'ellipsis';
                text.style.flex = '1';
                text.style.minWidth = '0';

                linksDiv.appendChild(a);
            });

            categoryDiv.appendChild(linksDiv);
            bookmarksContainer.appendChild(categoryDiv);
        });
    }

    // 初始化
    initTheme();
    loadBookmarks();
    searchInput.focus();

    // 刷新按钮功能 - 强制重新加载书签数据
    refreshBtn.addEventListener('click', function(e) {
        if (e.ctrlKey || e.metaKey) {
            // 强制硬刷新页面
            location.reload(true);
        } else {
            // 正常刷新 - 重新加载书签数据
            bookmarksData = {};
            filteredCategories = [];
            loadBookmarks();
            // 显示刷新动画
            this.style.transform = 'rotate(360deg)';
            setTimeout(() => {
                this.style.transform = 'rotate(0deg)';
            }, 300);
        }
    });
});

