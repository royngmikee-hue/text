class BarcodeScanner {
    constructor() {
        this.video = document.getElementById('video');
        this.scanRegion = document.getElementById('scan-region');
        this.scanBtn = document.getElementById('scan-btn');
        this.stopBtn = document.getElementById('stop-btn');
        this.barcodeInput = document.getElementById('barcode-input');
        this.addBtn = document.getElementById('add-btn');
        this.tableBody = document.getElementById('table-body');
        this.clearBtn = document.getElementById('clear-btn');
        this.exportBtn = document.getElementById('export-btn');
        
        this.mediaStream = null;
        this.barcodeDetector = null;
        this.scanInterval = null;
        this.scanResults = this.loadFromLocalStorage();
        
        this.init();
    }

    async init() {
        this.setupEventListeners();
        this.renderTable();
        
        // 检查浏览器是否支持Barcode Detection API
        if ('BarcodeDetector' in window) {
            try {
                this.barcodeDetector = new BarcodeDetector({
                    formats: ['codabar', 'code_39', 'code_93', 'code_128', 'ean_8', 'ean_13', 'itf', 'upc_a', 'upc_e']
                });
                console.log('Barcode Detection API supported');
            } catch (error) {
                console.error('Barcode Detection API initialization failed:', error);
                this.barcodeDetector = null;
            }
        } else {
            console.log('Barcode Detection API not supported');
            this.scanBtn.disabled = true;
            this.scanBtn.textContent = '浏览器不支持扫描';
        }
    }

    setupEventListeners() {
        this.scanBtn.addEventListener('click', () => this.startScan());
        this.stopBtn.addEventListener('click', () => this.stopScan());
        this.addBtn.addEventListener('click', () => this.addBarcodeManually());
        this.clearBtn.addEventListener('click', () => this.clearTable());
        this.exportBtn.addEventListener('click', () => this.exportToCSV());
        
        // 回车添加手动输入的条形码
        this.barcodeInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addBarcodeManually();
            }
        });
    }

    async startScan() {
        try {
            // 获取摄像头权限
            this.mediaStream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'environment',
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            });
            
            this.video.srcObject = this.mediaStream;
            this.video.style.display = 'block';
            this.scanRegion.style.display = 'block';
            this.scanBtn.disabled = true;
            this.stopBtn.disabled = false;
            
            // 等待视频加载完成
            await new Promise(resolve => {
                this.video.onloadedmetadata = resolve;
            });
            
            this.video.play();
            this.startDetection();
        } catch (error) {
            console.error('Error accessing camera:', error);
            alert('无法访问摄像头，请检查权限设置');
        }
    }

    stopScan() {
        if (this.mediaStream) {
            this.mediaStream.getTracks().forEach(track => track.stop());
            this.mediaStream = null;
        }
        
        if (this.scanInterval) {
            clearInterval(this.scanInterval);
            this.scanInterval = null;
        }
        
        this.video.style.display = 'none';
        this.scanRegion.style.display = 'none';
        this.scanBtn.disabled = false;
        this.stopBtn.disabled = true;
    }

    startDetection() {
        this.scanInterval = setInterval(async () => {
            if (this.barcodeDetector && this.video.readyState === this.video.HAVE_ENOUGH_DATA) {
                try {
                    const barcodes = await this.barcodeDetector.detect(this.video);
                    if (barcodes.length > 0) {
                        const barcode = barcodes[0].rawValue;
                        this.addBarcode(barcode);
                        // 扫描成功后暂停2秒，避免重复扫描
                        this.stopScan();
                        setTimeout(() => {
                            this.startScan();
                        }, 2000);
                    }
                } catch (error) {
                    console.error('Barcode detection error:', error);
                }
            }
        }, 500);
    }

    addBarcode(barcode) {
        if (!barcode || barcode.trim() === '') {
            return;
        }

        const timestamp = new Date();
        const record = {
            id: Date.now(),
            barcode: barcode.trim(),
            timestamp: timestamp.toLocaleString('zh-CN')
        };

        this.scanResults.push(record);
        this.saveToLocalStorage();
        this.renderTable();
        
        // 提示用户扫描成功
        this.showNotification('扫描成功！', 'success');
    }

    addBarcodeManually() {
        const barcode = this.barcodeInput.value;
        if (barcode.trim()) {
            this.addBarcode(barcode);
            this.barcodeInput.value = '';
        }
    }

    deleteBarcode(id) {
        this.scanResults = this.scanResults.filter(record => record.id !== id);
        this.saveToLocalStorage();
        this.renderTable();
    }

    clearTable() {
        if (confirm('确定要清空所有记录吗？')) {
            this.scanResults = [];
            this.saveToLocalStorage();
            this.renderTable();
            this.showNotification('表格已清空', 'info');
        }
    }

    renderTable() {
        this.tableBody.innerHTML = '';
        
        this.scanResults.forEach((record, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${record.barcode}</td>
                <td>${record.timestamp}</td>
                <td>
                    <button class="delete-btn" data-id="${record.id}">删除</button>
                </td>
            `;
            this.tableBody.appendChild(row);
        });
        
        // 添加删除按钮事件监听
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.dataset.id);
                this.deleteBarcode(id);
            });
        });
    }

    exportToCSV() {
        if (this.scanResults.length === 0) {
            alert('没有数据可以导出');
            return;
        }

        const headers = ['序号', '条形码', '扫描时间'];
        const csvContent = [
            headers.join(','),
            ...this.scanResults.map((record, index) => [
                index + 1,
                record.barcode,
                `"${record.timestamp}"`
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `barcode_scan_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        this.showNotification('CSV导出成功', 'success');
    }

    saveToLocalStorage() {
        localStorage.setItem('barcodeScanResults', JSON.stringify(this.scanResults));
    }

    loadFromLocalStorage() {
        const saved = localStorage.getItem('barcodeScanResults');
        return saved ? JSON.parse(saved) : [];
    }

    showNotification(message, type = 'info') {
        // 创建简单的通知
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            border-radius: 6px;
            color: white;
            font-weight: 600;
            z-index: 1000;
            animation: slideIn 0.3s ease;
            background-color: ${type === 'success' ? '#2ecc71' : type === 'error' ? '#e74c3c' : '#3498db'};
        `;
        
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    new BarcodeScanner();
});

// 服务工作线程注册（用于PWA支持）
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('ServiceWorker registration successful with scope: ', registration.scope);
            })
            .catch(error => {
                console.log('ServiceWorker registration failed: ', error);
            });
    });
}