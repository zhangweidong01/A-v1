// A股盘后复盘工具 - 主应用逻辑

let allData = []; // 存储所有数据
let editingDate = null; // 当前正在编辑的日期

// ==================== API调用 ====================

const API = {
    // 获取所有数据
    async getAllData() {
        try {
            const response = await fetch('/api/data');
            const result = await response.json();
            if (result.success) {
                return result.data;
            } else {
                throw new Error(result.error);
            }
        } catch (error) {
            console.error('获取数据失败:', error);
            return [];
        }
    },

    // 保存数据
    async saveData(data) {
        try {
            const response = await fetch('/api/save', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            const result = await response.json();
            return result;
        } catch (error) {
            console.error('保存数据失败:', error);
            return { success: false, error: error.message };
        }
    },

    // 删除数据
    async deleteData(date) {
        try {
            const response = await fetch('/api/delete', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ date })
            });
            const result = await response.json();
            return result;
        } catch (error) {
            console.error('删除数据失败:', error);
            return { success: false, error: error.message };
        }
    },

    // 清空所有数据
    async clearAllData() {
        try {
            const response = await fetch('/api/clear', {
                method: 'POST'
            });
            const result = await response.json();
            return result;
        } catch (error) {
            console.error('清空数据失败:', error);
            return { success: false, error: error.message };
        }
    }
};

// ==================== 图表管理 ====================

const ChartManager = {
    charts: {},

    // 初始化所有图表
    initCharts() {
        this.initTradingChart();
        this.initFearGreedChart();
        this.initVolumeChart();
        this.initCiticsChart();
    },

    // 初始化交易情况图表
    initTradingChart() {
        const ctx = document.getElementById('tradingChart').getContext('2d');
        this.charts.trading = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: '沪指',
                        data: [],
                        borderColor: '#667eea',
                        backgroundColor: 'rgba(102, 126, 234, 0.1)',
                        tension: 0.3,
                        fill: false
                    },
                    {
                        label: '深证',
                        data: [],
                        borderColor: '#764ba2',
                        backgroundColor: 'rgba(118, 75, 162, 0.1)',
                        tension: 0.3,
                        fill: false
                    },
                    {
                        label: '创业板',
                        data: [],
                        borderColor: '#f093fb',
                        backgroundColor: 'rgba(240, 147, 251, 0.1)',
                        tension: 0.3,
                        fill: false
                    },
                    {
                        label: '科创50',
                        data: [],
                        borderColor: '#4facfe',
                        backgroundColor: 'rgba(79, 172, 254, 0.1)',
                        tension: 0.3,
                        fill: false
                    },
                    {
                        label: '恒生科技',
                        data: [],
                        borderColor: '#43e97b',
                        backgroundColor: 'rgba(67, 233, 123, 0.1)',
                        tension: 0.3,
                        fill: false
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            boxWidth: 12,
                            padding: 10,
                            font: { size: 11 }
                        }
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        grid: { color: 'rgba(0,0,0,0.05)' }
                    },
                    x: {
                        grid: { display: false }
                    }
                }
            }
        });
    },

    // 初始化恐贪值图表
    initFearGreedChart() {
        const ctx = document.getElementById('fearGreedChart').getContext('2d');
        this.charts.fearGreed = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: '恐贪值',
                    data: [],
                    borderColor: '#ff6b6b',
                    backgroundColor: 'rgba(255, 107, 107, 0.1)',
                    tension: 0.3,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                let value = context.parsed.y;
                                let status = value < 30 ? '极度恐惧' : value < 45 ? '恐惧' :
                                            value < 55 ? '中性' : value < 70 ? '贪婪' : '极度贪婪';
                                return `恐贪值: ${value} (${status})`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        min: 0,
                        max: 100,
                        grid: { color: 'rgba(0,0,0,0.05)' }
                    },
                    x: {
                        grid: { display: false }
                    }
                }
            }
        });
    },

    // 初始化成交额图表
    initVolumeChart() {
        const ctx = document.getElementById('volumeChart').getContext('2d');
        this.charts.volume = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: '总成交额',
                        data: [],
                        borderColor: '#667eea',
                        backgroundColor: 'rgba(102, 126, 234, 0.1)',
                        tension: 0.3,
                        fill: true
                    },
                    {
                        label: '沪市',
                        data: [],
                        borderColor: '#764ba2',
                        backgroundColor: 'rgba(118, 75, 162, 0.1)',
                        tension: 0.3,
                        fill: false
                    },
                    {
                        label: '深市',
                        data: [],
                        borderColor: '#f093fb',
                        backgroundColor: 'rgba(240, 147, 251, 0.1)',
                        tension: 0.3,
                        fill: false
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            boxWidth: 12,
                            padding: 10,
                            font: { size: 11 }
                        }
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        callbacks: {
                            label: function(context) {
                                return `${context.dataset.label}: ${context.parsed.y.toFixed(2)} 亿元`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        grid: { color: 'rgba(0,0,0,0.05)' }
                    },
                    x: {
                        grid: { display: false }
                    }
                }
            }
        });
    },

    // 初始化中信持仓图表
    initCiticsChart() {
        const ctx = document.getElementById('citicsChart').getContext('2d');
        this.charts.citics = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: '中信净持仓',
                    data: [],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.3,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `净持仓: ${context.parsed.y} 手`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        grid: { color: 'rgba(0,0,0,0.05)' }
                    },
                    x: {
                        grid: { display: false }
                    }
                }
            }
        });
    },

    // 辅助函数：安全地转换数值，空值返回null
    safeParseFloat(value) {
        if (value === '' || value === null || value === undefined) return null;
        const num = parseFloat(value);
        return isNaN(num) ? null : num;
    },

    safeParseInt(value) {
        if (value === '' || value === null || value === undefined) return null;
        const num = parseInt(value);
        return isNaN(num) ? null : num;
    },

    // 更新所有图表
    updateAllCharts() {
        const recentData = this.getRecentData(allData, 10);
        const labels = recentData.map(item => this.formatDate(item.date));

        // 更新交易情况图表
        this.charts.trading.data.labels = labels;
        this.charts.trading.data.datasets[0].data = recentData.map(item => this.safeParseFloat(item.shIndex));
        this.charts.trading.data.datasets[1].data = recentData.map(item => this.safeParseFloat(item.szIndex));
        this.charts.trading.data.datasets[2].data = recentData.map(item => this.safeParseFloat(item.cybIndex));
        this.charts.trading.data.datasets[3].data = recentData.map(item => this.safeParseFloat(item.kc50Index));
        this.charts.trading.data.datasets[4].data = recentData.map(item => this.safeParseFloat(item.hsTechIndex));
        this.charts.trading.update();

        // 更新恐贪值图表
        this.charts.fearGreed.data.labels = labels;
        this.charts.fearGreed.data.datasets[0].data = recentData.map(item => this.safeParseInt(item.fearGreed));
        this.charts.fearGreed.update();

        // 更新成交额图表
        this.charts.volume.data.labels = labels;
        this.charts.volume.data.datasets[0].data = recentData.map(item => this.safeParseFloat(item.totalVolume));
        this.charts.volume.data.datasets[1].data = recentData.map(item => this.safeParseFloat(item.shVolume));
        this.charts.volume.data.datasets[2].data = recentData.map(item => this.safeParseFloat(item.szVolume));
        this.charts.volume.update();

        // 更新中信持仓图表
        this.charts.citics.data.labels = labels;
        this.charts.citics.data.datasets[0].data = recentData.map(item => this.safeParseInt(item.citicsNetChange));
        this.charts.citics.update();
    },

    // 获取最近N天的数据
    getRecentData(dataArray, days = 10) {
        return dataArray.slice(-days);
    },

    // 格式化日期显示
    formatDate(dateStr) {
        const date = new Date(dateStr);
        return `${date.getMonth() + 1}/${date.getDate()}`;
    }
};

// ==================== UI管理 ====================

const UIManager = {
    // 显示消息提示
    showMessage(message, type = 'success') {
        const element = document.getElementById('message');
        element.textContent = message;
        element.className = `message ${type}`;
        element.style.display = 'block';
        setTimeout(() => {
            element.style.display = 'none';
        }, 3000);
    },

    // 更新数据表格
    updateTable() {
        const tbody = document.querySelector('#dataTable tbody');
        tbody.innerHTML = '';

        // 按日期倒序显示（最新的在前）
        const sortedData = [...allData].reverse();

        sortedData.forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${item.date}</td>
                <td style="color: ${(parseFloat(item.shIndex) || 0) >= 0 ? '#dc3545' : '#28a745'}">${item.shIndex || '-'}</td>
                <td style="color: ${(parseFloat(item.szIndex) || 0) >= 0 ? '#dc3545' : '#28a745'}">${item.szIndex || '-'}</td>
                <td style="color: ${(parseFloat(item.cybIndex) || 0) >= 0 ? '#dc3545' : '#28a745'}">${item.cybIndex || '-'}</td>
                <td style="color: ${(parseFloat(item.kc50Index) || 0) >= 0 ? '#dc3545' : '#28a745'}">${item.kc50Index || '-'}</td>
                <td style="color: ${(parseFloat(item.hsTechIndex) || 0) >= 0 ? '#dc3545' : '#28a745'}">${item.hsTechIndex || '-'}</td>
                <td>${item.fearGreed || '-'}</td>
                <td>${item.totalVolume ? parseFloat(item.totalVolume).toFixed(2) + '亿' : '-'}</td>
                <td>${item.shVolume ? parseFloat(item.shVolume).toFixed(2) + '亿' : '-'}</td>
                <td>${item.szVolume ? parseFloat(item.szVolume).toFixed(2) + '亿' : '-'}</td>
                <td style="color: ${(parseInt(item.citicsNetChange) || 0) >= 0 ? '#dc3545' : '#28a745'}">${item.citicsNetChange || '-'}</td>
                <td>
                    <button class="btn btn-warning btn-small" onclick="editRecord('${item.date}')">编辑</button>
                    <button class="btn btn-danger btn-small" onclick="deleteRecord('${item.date}')">删除</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    },

    // 填充表单进行编辑
    fillFormForEdit(record) {
        document.getElementById('tradeDate').value = record.date;
        document.getElementById('shIndex').value = record.shIndex || '';
        document.getElementById('szIndex').value = record.szIndex || '';
        document.getElementById('cybIndex').value = record.cybIndex || '';
        document.getElementById('kc50Index').value = record.kc50Index || '';
        document.getElementById('hsTechIndex').value = record.hsTechIndex || '';
        document.getElementById('fearGreed').value = record.fearGreed || '';
        document.getElementById('totalVolume').value = record.totalVolume || '';
        document.getElementById('shVolume').value = record.shVolume || '';
        document.getElementById('szVolume').value = record.szVolume || '';
        document.getElementById('citicsNetChange').value = record.citicsNetChange || '';

        // 显示取消编辑按钮，修改提交按钮文字
        document.getElementById('cancelEditBtn').style.display = 'inline-block';
        document.getElementById('submitBtn').textContent = '更新数据';

        // 滚动到表单顶部
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    // 重置表单
    resetForm() {
        document.getElementById('dataForm').reset();
        document.getElementById('cancelEditBtn').style.display = 'none';
        document.getElementById('submitBtn').textContent = '保存数据';
        editingDate = null;
        UIManager.setDefaultDate();
    },

    // 设置默认日期为今天
    setDefaultDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('tradeDate').value = today;
    }
};

// ==================== 事件处理 ====================

// 表单提交处理
document.getElementById('dataForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const data = {
        date: document.getElementById('tradeDate').value,
        shIndex: document.getElementById('shIndex').value,
        szIndex: document.getElementById('szIndex').value,
        cybIndex: document.getElementById('cybIndex').value,
        kc50Index: document.getElementById('kc50Index').value,
        hsTechIndex: document.getElementById('hsTechIndex').value,
        fearGreed: document.getElementById('fearGreed').value,
        totalVolume: document.getElementById('totalVolume').value,
        shVolume: document.getElementById('shVolume').value,
        szVolume: document.getElementById('szVolume').value,
        citicsNetChange: document.getElementById('citicsNetChange').value
    };

    // 验证至少填写了一个字段
    const hasData = Object.values(data).some(val => val !== '' && val !== null);
    if (!hasData) {
        UIManager.showMessage('请至少填写一项数据', 'error');
        return;
    }

    // 保存数据
    const result = await API.saveData(data);

    if (result.success) {
        UIManager.showMessage(result.message || '数据保存成功！', 'success');
        UIManager.resetForm();
        await refreshAllData();
    } else {
        UIManager.showMessage('保存失败: ' + result.error, 'error');
    }
});

// 全局函数 - 供HTML调用
async function editRecord(date) {
    const record = allData.find(item => item.date === date);
    if (record) {
        editingDate = date;
        UIManager.fillFormForEdit(record);
    }
}

function cancelEdit() {
    UIManager.resetForm();
    UIManager.showMessage('已取消编辑', 'success');
}

async function deleteRecord(date) {
    if (confirm(`确定要删除 ${date} 的数据吗？`)) {
        const result = await API.deleteData(date);
        if (result.success) {
            UIManager.showMessage('数据删除成功', 'success');
            await refreshAllData();
        } else {
            UIManager.showMessage('删除失败: ' + result.error, 'error');
        }
    }
}

async function clearAllData() {
    if (confirm('确定要清空所有数据吗？此操作不可恢复！')) {
        const result = await API.clearAllData();
        if (result.success) {
            UIManager.showMessage('所有数据已清空', 'success');
            await refreshAllData();
        } else {
            UIManager.showMessage('清空失败: ' + result.error, 'error');
        }
    }
}

// 刷新所有数据显示
async function refreshAllData() {
    allData = await API.getAllData();
    ChartManager.updateAllCharts();
    UIManager.updateTable();
}

// ==================== 初始化 ====================

document.addEventListener('DOMContentLoaded', async function() {
    // 设置默认日期
    UIManager.setDefaultDate();

    // 初始化图表
    ChartManager.initCharts();

    // 加载并显示已有数据
    await refreshAllData();
});
