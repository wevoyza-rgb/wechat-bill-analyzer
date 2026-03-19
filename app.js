// 微信账单分析器 - 主逻辑
class WeChatBillAnalyzer {
    constructor() {
        this.billData = [];
        this.categories = this.loadCategories();
        this.settings = this.loadSettings();
        this.checkPassword();
    }

    // 密码验证
    checkPassword() {
        // 默认密码，建议第一次使用后修改
        const DEFAULT_PASSWORD = '123456';
        
        // 从设置加载密码，如果没有则使用默认
        const savedPassword = this.settings.appPassword || DEFAULT_PASSWORD;
        
        // 如果已经验证过，跳过
        if (sessionStorage.getItem('wechat_bill_authenticated') === 'true') {
            this.init();
            return;
        }

        // 显示密码输入界面
        this.showPasswordPrompt(savedPassword);
    }

    // 显示密码输入界面
    showPasswordPrompt(correctPassword) {
        // 创建密码输入界面
        const passwordHTML = `
            <div class="password-overlay">
                <div class="password-container">
                    <div class="password-header">
                        <i class="fas fa-lock"></i>
                        <h2>微信账单分析器</h2>
                        <p class="password-subtitle">受保护的应用</p>
                    </div>
                    
                    <div class="password-form">
                        <div class="form-group">
                            <label for="passwordInput">
                                <i class="fas fa-key"></i> 请输入访问密码
                            </label>
                            <input type="password" id="passwordInput" 
                                   placeholder="输入密码" 
                                   autocomplete="current-password">
                            <div class="password-hint">
                                <i class="fas fa-info-circle"></i>
                                首次使用默认密码：123456
                            </div>
                        </div>
                        
                        <div class="password-actions">
                            <button id="submitPassword" class="btn btn-primary">
                                <i class="fas fa-unlock"></i> 进入应用
                            </button>
                            <button id="resetPassword" class="btn btn-secondary">
                                <i class="fas fa-redo"></i> 重置密码
                            </button>
                        </div>
                        
                        <div class="password-error" id="passwordError" style="display: none;">
                            <i class="fas fa-exclamation-triangle"></i>
                            <span>密码错误，请重试</span>
                        </div>
                    </div>
                    
                    <div class="password-footer">
                        <p><i class="fas fa-shield-alt"></i> 数据本地存储，安全私密</p>
                    </div>
                </div>
            </div>
        `;

        // 添加到页面
        document.body.innerHTML = passwordHTML + document.body.innerHTML;
        
        // 添加样式
        this.addPasswordStyles();
        
        // 设置事件监听
        this.setupPasswordEvents(correctPassword);
    }

    // 添加密码界面样式
    addPasswordStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .password-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: linear-gradient(135deg, #07C160, #576B95);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 9999;
                padding: 20px;
            }
            
            .password-container {
                background: white;
                border-radius: 20px;
                padding: 40px;
                max-width: 400px;
                width: 100%;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
                text-align: center;
            }
            
            .password-header {
                margin-bottom: 30px;
            }
            
            .password-header i {
                font-size: 48px;
                color: #07C160;
                margin-bottom: 15px;
            }
            
            .password-header h2 {
                color: #333;
                margin-bottom: 8px;
                font-size: 24px;
            }
            
            .password-subtitle {
                color: #666;
                font-size: 14px;
                opacity: 0.8;
            }
            
            .password-form {
                margin-bottom: 25px;
            }
            
            .form-group {
                margin-bottom: 20px;
                text-align: left;
            }
            
            .form-group label {
                display: block;
                color: #333;
                margin-bottom: 8px;
                font-weight: 500;
                display: flex;
                align-items: center;
                gap: 8px;
            }
            
            .form-group label i {
                color: #07C160;
            }
            
            #passwordInput {
                width: 100%;
                padding: 14px;
                border: 2px solid #e0e0e0;
                border-radius: 10px;
                font-size: 16px;
                transition: border-color 0.3s;
            }
            
            #passwordInput:focus {
                border-color: #07C160;
                outline: none;
            }
            
            .password-hint {
                font-size: 12px;
                color: #666;
                margin-top: 8px;
                display: flex;
                align-items: center;
                gap: 6px;
                opacity: 0.7;
            }
            
            .password-hint i {
                color: #FF9500;
            }
            
            .password-actions {
                display: flex;
                gap: 12px;
                margin-top: 20px;
            }
            
            .password-actions .btn {
                flex: 1;
                padding: 14px;
                font-size: 16px;
            }
            
            .password-error {
                background: #FF3B30;
                color: white;
                padding: 12px;
                border-radius: 10px;
                margin-top: 15px;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 8px;
                animation: shake 0.5s;
            }
            
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                25% { transform: translateX(-5px); }
                75% { transform: translateX(5px); }
            }
            
            .password-footer {
                border-top: 1px solid #f0f0f0;
                padding-top: 20px;
                margin-top: 20px;
            }
            
            .password-footer p {
                color: #666;
                font-size: 12px;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 6px;
            }
            
            .password-footer i {
                color: #07C160;
            }
            
            @media (max-width: 480px) {
                .password-container {
                    padding: 30px 20px;
                }
                
                .password-actions {
                    flex-direction: column;
                }
            }
        `;
        document.head.appendChild(style);
    }

    // 设置密码事件
    setupPasswordEvents(correctPassword) {
        const passwordInput = document.getElementById('passwordInput');
        const submitBtn = document.getElementById('submitPassword');
        const resetBtn = document.getElementById('resetPassword');
        const errorDiv = document.getElementById('passwordError');

        // 自动聚焦
        passwordInput.focus();

        // 提交密码
        submitBtn.addEventListener('click', () => {
            const inputPassword = passwordInput.value.trim();
            
            if (!inputPassword) {
                this.showPasswordError('请输入密码');
                return;
            }
            
            if (inputPassword === correctPassword) {
                // 密码正确，标记为已验证
                sessionStorage.setItem('wechat_bill_authenticated', 'true');
                
                // 如果是默认密码，提示修改
                if (correctPassword === '123456') {
                    setTimeout(() => {
                        if (confirm('检测到您在使用默认密码。为了安全，建议在设置中修改密码。\n\n现在去修改密码？')) {
                            this.saveSetting('appPassword', prompt('请输入新密码（至少6位）：') || '123456');
                            this.showToast('密码修改成功', 'success');
                        }
                    }, 1000);
                }
                
                // 移除密码界面，初始化应用
                document.querySelector('.password-overlay').remove();
                this.init();
            } else {
                this.showPasswordError('密码错误，请重试');
                passwordInput.value = '';
                passwordInput.focus();
            }
        });

        // 重置密码（使用默认密码）
        resetBtn.addEventListener('click', () => {
            if (confirm('重置密码将使用默认密码"123456"。确定重置吗？')) {
                this.saveSetting('appPassword', '123456');
                location.reload();
            }
        });

        // 回车键提交
        passwordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                submitBtn.click();
            }
        });

        // 显示错误
        this.showPasswordError = (message) => {
            errorDiv.querySelector('span').textContent = message;
            errorDiv.style.display = 'flex';
            setTimeout(() => {
                errorDiv.style.display = 'none';
            }, 3000);
        };
    }

    init() {
        this.setupEventListeners();
        this.loadRecentActivity();
        this.updateQuickStats();
        this.checkFirstTime();
    }

    // 事件监听器设置
    setupEventListeners() {
        // 菜单按钮
        document.getElementById('menuBtn').addEventListener('click', () => {
            document.getElementById('sideMenu').classList.add('active');
        });

        document.getElementById('closeMenu').addEventListener('click', () => {
            document.getElementById('sideMenu').classList.remove('active');
        });

        // 侧边菜单项
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const page = e.currentTarget.dataset.page;
                this.switchPage(page);
                document.getElementById('sideMenu').classList.remove('active');
            });
        });

        // 底部导航
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const page = e.currentTarget.dataset.page;
                this.switchPage(page);
            });
        });

        // 文件上传
        const fileInput = document.getElementById('fileInput');
        const uploadArea = document.getElementById('uploadArea');

        fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        
        // 拖放上传
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = '#07C160';
            uploadArea.style.backgroundColor = 'rgba(7, 193, 96, 0.05)';
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.style.borderColor = '#E0E0E0';
            uploadArea.style.backgroundColor = '';
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = '#E0E0E0';
            uploadArea.style.backgroundColor = '';
            
            if (e.dataTransfer.files.length) {
                this.processFile(e.dataTransfer.files[0]);
            }
        });

        // 点击上传区域
        uploadArea.addEventListener('click', () => {
            fileInput.click();
        });

        // 设置更改
        document.getElementById('monthlyBudget').addEventListener('change', (e) => {
            this.saveSetting('monthlyBudget', e.target.value);
        });

        document.getElementById('themeSelect').addEventListener('change', (e) => {
            this.saveSetting('theme', e.target.value);
            this.applyTheme(e.target.value);
        });

        // 初始化主题
        this.applyTheme(this.settings.theme || 'auto');
    }

    // 页面切换
    switchPage(pageName) {
        // 隐藏所有页面
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });

        // 显示目标页面
        const targetPage = document.getElementById(pageName + 'Page');
        if (targetPage) {
            targetPage.classList.add('active');
        }

        // 更新菜单状态
        document.querySelectorAll('.menu-item, .nav-btn').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.page === pageName) {
                item.classList.add('active');
            }
        });

        // 页面特定初始化
        switch(pageName) {
            case 'analysis':
                this.updateAnalysis();
                break;
            case 'categories':
                this.updateCategoriesList();
                break;
        }
    }

    // 文件选择处理
    handleFileSelect(event) {
        const file = event.target.files[0];
        if (file) {
            this.processFile(file);
        }
    }

    // 处理文件
    async processFile(file) {
        this.showLoading('正在读取文件...');

        try {
            const text = await this.readFileAsText(file);
            const billData = this.parseWeChatCSV(text);
            
            if (billData.length === 0) {
                this.showToast('未找到有效的账单数据', 'warning');
                return;
            }

            this.billData = billData;
            this.saveBillData(billData);
            this.showFilePreview(file, billData.length);
            this.showToast(`成功导入 ${billData.length} 条记录`, 'success');

        } catch (error) {
            console.error('文件处理错误:', error);
            this.showToast('文件处理失败: ' + error.message, 'error');
        } finally {
            this.hideLoading();
        }
    }

    // 读取文件为文本
    readFileAsText(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(new Error('文件读取失败'));
            reader.readAsText(file, 'UTF-8');
        });
    }

    // 解析微信CSV
    parseWeChatCSV(csvText) {
        const lines = csvText.split('\n');
        const billData = [];
        
        // 微信账单CSV格式检测
        let startIndex = 0;
        for (let i = 0; i < Math.min(10, lines.length); i++) {
            if (lines[i].includes('交易时间') || lines[i].includes('交易时间,')) {
                startIndex = i;
                break;
            }
        }

        // 解析数据行
        for (let i = startIndex + 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;

            // 处理CSV行（简单解析）
            const columns = this.parseCSVLine(line);
            if (columns.length >= 8) {
                const record = {
                    time: columns[0] || '',
                    type: columns[1] || '',
                    counterparty: columns[2] || '',
                    product: columns[3] || '',
                    incomeExpense: columns[4] || '',
                    amount: this.parseAmount(columns[5] || '0'),
                    paymentMethod: columns[6] || '',
                    status: columns[7] || '',
                    category: this.autoCategorize(columns[2], columns[3], columns[4])
                };
                
                // 只保留支出记录
                if (record.incomeExpense.includes('支出') && record.amount > 0) {
                    billData.push(record);
                }
            }
        }

        return billData;
    }

    // 解析CSV行（简单实现）
    parseCSVLine(line) {
        const result = [];
        let current = '';
        let inQuotes = false;

        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                result.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        
        result.push(current.trim());
        return result;
    }

    // 解析金额
    parseAmount(amountStr) {
        // 移除货币符号和逗号
        const cleanStr = amountStr.replace(/[¥¥$,，]/g, '');
        const amount = parseFloat(cleanStr);
        return isNaN(amount) ? 0 : Math.abs(amount);
    }

    // 自动分类
    autoCategorize(counterparty, product, incomeExpense) {
        const rules = this.categories.rules || [];
        
        for (const rule of rules) {
            const keywords = rule.keywords || [];
            for (const keyword of keywords) {
                if (counterparty.includes(keyword) || product.includes(keyword)) {
                    return rule.category;
                }
            }
        }

        // 默认分类
        if (incomeExpense.includes('餐饮')) return '餐饮';
        if (incomeExpense.includes('购物')) return '购物';
        if (incomeExpense.includes('交通')) return '交通';
        if (incomeExpense.includes('娱乐')) return '娱乐';
        
        return '其他';
    }

    // 显示文件预览
    showFilePreview(file, recordCount) {
        document.getElementById('fileName').textContent = file.name;
        document.getElementById('fileSize').textContent = this.formatFileSize(file.size);
        document.getElementById('recordCount').textContent = `${recordCount} 条记录`;
        
        document.getElementById('filePreview').style.display = 'block';
        document.getElementById('uploadArea').style.display = 'none';
    }

    // 清除文件
    clearFile() {
        document.getElementById('fileInput').value = '';
        document.getElementById('filePreview').style.display = 'none';
        document.getElementById('uploadArea').style.display = 'block';
    }

    // 分析文件
    analyzeFile() {
        if (this.billData.length === 0) {
            this.showToast('请先上传文件', 'warning');
            return;
        }

        this.showLoading('正在分析数据...');
        
        setTimeout(() => {
            this.updateAnalysis();
            this.updateQuickStats();
            this.saveRecentActivity();
            this.hideLoading();
            this.switchPage('analysis');
            this.showToast('分析完成', 'success');
        }, 1000);
    }

    // 更新分析页面
    updateAnalysis() {
        if (this.billData.length === 0) return;

        const period = document.getElementById('periodSelect').value;
        const filteredData = this.filterByPeriod(this.billData, period);
        
        this.updateSummaryCards(filteredData);
        this.updateCategoryAnalysis(filteredData);
        this.updateTopExpenses(filteredData);
    }

    // 按时间段过滤
    filterByPeriod(data, period) {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        
        return data.filter(record => {
            const recordDate = this.parseWeChatDate(record.time);
            if (!recordDate) return false;

            switch(period) {
                case 'today':
                    return recordDate >= today;
                case 'week':
                    const weekAgo = new Date(today);
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return recordDate >= weekAgo;
                case 'month':
                    const monthAgo = new Date(today);
                    monthAgo.setMonth(monthAgo.getMonth() - 1);
                    return recordDate >= monthAgo;
                case 'year':
                    const yearAgo = new Date(today);
                    yearAgo.setFullYear(yearAgo.getFullYear() - 1);
                    return recordDate >= yearAgo;
                default:
                    return true;
            }
        });
    }

    // 解析微信日期
    parseWeChatDate(dateStr) {
        try {
            // 微信日期格式: "2025-03-16 14:30:21"
            return new Date(dateStr.replace(' ', 'T'));
        } catch {
            return null;
        }
    }

    // 更新汇总卡片
    updateSummaryCards(data) {
        if (data.length === 0) {
            document.getElementById('totalSpent').textContent = '¥0.00';
            document.getElementById('dailyAverage').textContent = '¥0.00';
            document.getElementById('transactionCount').textContent = '0';
            return;
        }

        const total = data.reduce((sum, record) => sum + record.amount, 0);
        const days = this.getUniqueDays(data);
        const average = days > 0 ? total / days : 0;

        document.getElementById('totalSpent').textContent = `¥${total.toFixed(2)}`;
        document.getElementById('dailyAverage').textContent = `¥${average.toFixed(2)}`;
        document.getElementById('transactionCount').textContent = data.length;
    }

    // 获取唯一天数
    getUniqueDays(data) {
        const dates = new Set();
        data.forEach(record => {
            const date = this.parseWeChatDate(record.time);
            if (date) {
                dates.add(date.toDateString());
            }
        });
        return dates.size || 1;
    }

    // 更新分类分析
    updateCategoryAnalysis(data) {
        const categoryTotals = {};
        data.forEach(record => {
            const category = record.category || '其他';
            categoryTotals[category] = (categoryTotals[category] || 0) + record.amount;
        });

        const total = Object.values(categoryTotals).reduce((a, b) => a + b, 0);
        const categoryList = document.getElementById('categoryList');
        
        if (total === 0) {
            categoryList.innerHTML = `
                <div class="empty-categories">
                    <i class="fas fa-tag"></i>
                    <p>暂无分类数据</p>
                    <p class="hint">上传账单自动分类</p>
                </div>
            `;
            return;
        }

        let html = '';
        Object.entries(categoryTotals)
            .sort(([, a], [, b]) => b - a)
            .forEach(([category, amount]) => {
                const percentage = total > 0 ? ((amount / total) * 100).toFixed(1) : 0;
                html += `
                    <div class="category-item">
                        <div class="category-info">
                            <span class="category-name">${category}</span>
                            <span class="category-amount">¥${amount.toFixed(2)}</span>
                        </div>
                        <div class="category-bar">
                            <div class="category-fill" style="width: ${percentage}%"></div>
                            <span class="category-percentage">${percentage}%</span>
                        </div>
                    </div>
                `;
            });

        categoryList.innerHTML = html;
    }

    // 更新最高消费
    updateTopExpenses(data) {
        const topExpenses = [...data]
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 5);

        const topExpensesList = document.getElementById('topExpenses');
        
        if (topExpenses.length === 0) {
            topExpensesList.innerHTML = `
                <div class="empty-expenses">
                    <i class="fas fa-receipt"></i>
                    <p>暂无消费记录</p>
                </div>
            `;
            return;
        }

        let html = '';
        topExpenses.forEach(expense => {
            const time = expense.time.split(' ')[1] || expense.time;
            html += `
                <div class="expense-item">
                    <div class="expense-info">
                        <span class="expense-counterparty">${expense.counterparty}</span>
                        <span class="expense-time">${time}</span>
                    </div>
                    <div class="expense-amount">¥${expense.amount.toFixed(2)}</div>
                </div>
            `;
        });

        topExpensesList.innerHTML = html;
    }

    // 更新快速统计
    updateQuickStats() {
        const todayData = this.filterByPeriod(this.billData, 'today');
        const weekData = this.filterByPeriod(this.billData, 'week');
        
        const todayTotal = todayData.reduce((sum, record) => sum + record.amount, 0);
        const weekTotal = weekData.reduce((sum, record) => sum + record.amount, 0);

        document.getElementById('todaySpent').textContent = `¥${todayTotal.toFixed(2)}`;
        document.getElementById('weekSpent').textContent = `¥${weekTotal.toFixed(2)}`;
    }

    // 加载最近活动
    loadRecentActivity() {
        const activity = JSON.parse(localStorage.getItem('wechat_bill_activity') || '[]');
        const activityList = document.getElementById('recentActivity');
        
        if (activity.length === 0) return;

        let html = '';
        activity.slice(0, 3).forEach(item => {
            html += `
                <div class="activity-item">
                    <i class="fas fa-file-import"></i>
                    <div class="activity-info">
                        <div class="activity-title">${item.action}</div>
                        <div class="activity-time">${item.time}</div>
                    </div>
                </div>
            `;
        });

        activityList.innerHTML = html;
    }

    // 保存最近活动
    saveRecentActivity() {
        const activity = JSON.parse(localStorage.getItem('wechat_bill_activity') || '[]');
        activity.unshift({
            action: `分析了 ${this.billData.length} 条账单记录`,
            time: new Date().toLocaleString('zh-CN')
        });

        // 只保留最近10条
        if (activity.length > 10) {
            activity.length = 10;
        }

        localStorage.setItem('wechat_bill_activity', JSON.stringify(activity));
        this.loadRecentActivity();
    }

    // 加载分类
    loadCategories() {
        const defaultCategories = {
            rules: [
                { category: '餐饮', keywords: ['餐厅', '饭店', '快餐', '咖啡', '奶茶', '外卖'] },
                { category: '交通', keywords: ['地铁', '公交', '出租车', '滴滴', '加油', '停车'] },
                { category: '购物', keywords: ['超市', '商场', '网购', '淘宝', '京东', '拼多多'] },
                { category: '娱乐', keywords: ['电影', 'KTV', '游戏', '旅游', '门票'] },
                { category: '生活用品', keywords: ['水电', '燃气', '物业', '维修', '日用品'] }
            ]
        };

        try {
            const saved = localStorage.getItem('wechat_bill_categories');
            return saved ? JSON.parse(saved) : defaultCategories;
        } catch {
            return defaultCategories;
        }
    }

    // 保存分类
    saveCategories() {
        localStorage.setItem('wechat_bill_categories', JSON.stringify(this.categories));
    }

    // 加载设置
    loadSettings() {
        const defaultSettings = {
            theme: 'auto',
            monthlyBudget: 0,
            appPassword: '123456'  // 默认应用密码
        };

        try {
            const saved = localStorage.getItem('wechat_bill_settings');
            return saved ? JSON.parse(saved) : defaultSettings;
        } catch {
            return defaultSettings;
        }
    }

    // 保存设置
    saveSetting(key, value) {
        this.settings[key] = value;
        localStorage.setItem('wechat_bill_settings', JSON.stringify(this.settings));
    }

    // 应用主题
    applyTheme(theme) {
        if (theme === 'dark' || (theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.documentElement.setAttribute('data-theme', 'dark');
        } else {
            document.documentElement.setAttribute('data-theme', 'light');
        }
    }

    // 保存账单数据
    saveBillData(data) {
        localStorage.setItem('wechat_bill_data', JSON.stringify(data));
    }

    // 加载账单数据
    loadBillData() {
        try {
            const saved = localStorage.getItem('wechat_bill_data');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    }

    // 检查首次使用
    checkFirstTime() {
        const firstTime = !localStorage.getItem('wechat_bill_first_time');
        if (firstTime) {
            localStorage.setItem('wechat_bill_first_time', 'true');
            this.showToast('欢迎使用微信账单分析器！', 'info');
        }
    }

    // 工具函数
    formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }

    showLoading(text = '处理中...') {
        document.getElementById('loadingText').textContent = text;
        document.getElementById('loadingOverlay').classList.add('active');
    }

    hideLoading() {
        document.getElementById('loadingOverlay').classList.remove('active');
    }

    showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = 'toast show';
        
        // 设置颜色
        const colors = {
            success: '#07C160',
            error: '#FF3B30',
            warning: '#FF9500',
            info: '#007AFF'
        };
        
        toast.style.backgroundColor = colors[type] || '#333333';
        
        setTimeout(() => {
            toast.className = 'toast';
        }, 3000);
    }

    // 导出报告
    exportReport(format) {
        if (this.billData.length === 0) {
            this.showToast('暂无数据可导出', 'warning');
            return;
        }

        this.showToast(`正在生成${format.toUpperCase()}报告...`, 'info');
        
        // 简单实现：导出为CSV
        if (format === 'csv') {
            this.exportAsCSV();
        } else {
            this.showToast('该功能开发中', 'info');
        }
    }

    exportAsCSV() {
        let csvContent = '交易时间,交易类型,交易对方,商品,收/支,金额,支付方式,当前状态,分类\n';
        
        this.billData.forEach(record => {
            csvContent += `${record.time},${record.type},${record.counterparty},${record.product},${record.incomeExpense},${record.amount},${record.paymentMethod},${record.status},${record.category}\n`;
        });

        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const date = new Date().toISOString().split('T')[0];
        
        if (navigator.msSaveBlob) {
            navigator.msSaveBlob(blob, `微信账单分析_${date}.csv`);
        } else {
            link.href = URL.createObjectURL(blob);
            link.download = `微信账单分析_${date}.csv`;
            link.style.display = 'none';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }

        this.showToast('导出成功', 'success');
    }

    // 清空所有数据
    clearAllData() {
        if (confirm('确定要清空所有数据吗？此操作不可恢复。')) {
            localStorage.removeItem('wechat_bill_data');
            localStorage.removeItem('wechat_bill_activity');
            this.billData = [];
            this.updateQuickStats();
            this.loadRecentActivity();
            this.showToast('数据已清空', 'success');
        }
    }

    // 备份数据
    backupData() {
        const allData = {
            billData: this.billData,
            categories: this.categories,
            settings: this.settings,
            activity: JSON.parse(localStorage.getItem('wechat_bill_activity') || '[]'),
            backupTime: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(allData, null, 2)], { type: 'application/json' });
        const link = document.createElement('a');
        const date = new Date().toISOString().split('T')[0];
        
        link.href = URL.createObjectURL(blob);
        link.download = `微信账单备份_${date}.json`;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        this.showToast('备份成功', 'success');
    }

    // 显示关于信息
    showAbout() {
        alert(`微信账单分析器 v1.0\n\n功能：\n• 微信账单CSV导入\n• 智能消费分类\n• 消费趋势分析\n• 数据本地存储\n\n隐私说明：\n所有数据仅在本地处理，不会上传到任何服务器。`);
    }
}

// 全局函数供HTML调用
function switchPage(page) {
    window.analyzer.switchPage(page);
}

function analyzeFile() {
    window.analyzer.analyzeFile();
}

function clearFile() {
    window.analyzer.clearFile();
}

function exportReport(format) {
    window.analyzer.exportReport(format);
}

function clearAllData() {
    window.analyzer.clearAllData();
}

function backupData() {
    window.analyzer.backupData();
}

function showAbout() {
    window.analyzer.showAbout();
}

function addNewCategory() {
    window.analyzer.showToast('该功能开发中', 'info');
}

function addAutoRule() {
    window.analyzer.showToast('该功能开发中', 'info');
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    window.analyzer = new WeChatBillAnalyzer();
    
    // 加载保存的账单数据
    const savedData = window.analyzer.loadBillData();
    if (savedData.length > 0) {
        window.analyzer.billData = savedData;
        window.analyzer.updateQuickStats();
    }
    
    // 添加一些额外的CSS
    const extraStyles = document.createElement('style');
    extraStyles.textContent = `
        .category-item {
            margin-bottom: 16px;
            padding: 12px;
            background-color: var(--card-color);
            border-radius: var(--border-radius);
        }
        
        .category-info {
            display: flex;
            justify-content: space-between;
            margin-bottom: 8px;
        }
        
        .category-name {
            font-weight: 500;
            color: var(--text-primary);
        }
        
        .category-amount {
            color: var(--primary-color);
            font-weight: 600;
        }
        
        .category-bar {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .category-fill {
            height: 8px;
            background-color: var(--primary-color);
            border-radius: 4px;
            transition: width 0.5s ease;
        }
        
        .category-percentage {
            font-size: 14px;
            color: var(--text-muted);
            min-width: 40px;
        }
        
        .expense-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px;
            background-color: var(--card-color);
            border-radius: var(--border-radius);
            margin-bottom: 8px;
        }
        
        .expense-info {
            flex: 1;
        }
        
        .expense-counterparty {
            display: block;
            font-weight: 500;
            color: var(--text-primary);
            margin-bottom: 4px;
        }
        
        .expense-time {
            font-size: 12px;
            color: var(--text-muted);
        }
        
        .expense-amount {
            font-weight: 600;
            color: var(--primary-color);
        }
        
        .activity-item {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 12px;
            background-color: var(--card-color);
            border-radius: var(--border-radius);
            margin-bottom: 8px;
        }
        
        .activity-item i {
            font-size: 20px;
            color: var(--primary-color);
        }
        
        .activity-title {
            font-weight: 500;
            color: var(--text-primary);
        }
        
        .activity-time {
            font-size: 12px;
            color: var(--text-muted);
        }
        
        [data-theme="dark"] {
            color-scheme: dark;
        }
    `;
    document.head.appendChild(extraStyles);
});

// 注册Service Worker（PWA支持）
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js').catch(error => {
            console.log('Service Worker 注册失败:', error);
        });
    });
}