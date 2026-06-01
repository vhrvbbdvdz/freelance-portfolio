// App Configuration & State
const EXCHANGE_RATE = 25400; // 1 USD = 25,400 VND

let state = {
    selectedService: 'translation', // translation, writing, design
    quantity: 1000,
    addons: {
        express: false,
        sourceFile: false
    },
    isUnlocked: false
};

// Service Configuration Matrix
const servicesConfig = {
    translation: {
        min: 200,
        max: 5000,
        step: 100,
        defaultVal: 1000,
        ratePerUnit: 0.01, // 0.01 USD per word
        unitLabel: 'Số từ dịch thuật:',
        unitName: 'từ',
        basePrice: 5.00
    },
    writing: {
        min: 300,
        max: 5000,
        step: 100,
        defaultVal: 1000,
        ratePerUnit: 0.016, // 0.016 USD per word
        unitLabel: 'Số từ bài viết:',
        unitName: 'từ',
        basePrice: 8.00
    },
    design: {
        min: 5,
        max: 50,
        step: 1,
        defaultVal: 10,
        ratePerUnit: 2.0, // 2.0 USD per slide
        unitLabel: 'Số trang slide:',
        unitName: 'slide',
        basePrice: 10.00
    }
};

// Addon Configuration
const addonPrices = {
    express: 5.00,
    sourceFile: 3.00
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    // Check if blueprint was already unlocked in this session
    if (sessionStorage.getItem('blueprint_unlocked') === 'true') {
        state.isUnlocked = true;
    }
    
    // Set initial values
    calculatePrice();
});

// Switch Main Tabs (Portfolio vs Blueprint)
function switchTab(tabName) {
    // Check lock state for blueprint
    if (tabName === 'blueprint' && !state.isUnlocked) {
        openBlueprintUnlock();
        return;
    }

    // Update nav button active classes
    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(btn => {
        btn.classList.remove('active');
        // Add active to portfolio button if portfolio, or the blueprint button
        if (tabName === 'portfolio' && btn.onclick.toString().includes('portfolio')) {
            btn.classList.add('active');
        } else if (tabName === 'blueprint' && btn.onclick.toString().includes('blueprint')) {
            btn.classList.add('active');
        }
    });

    // Update tab content visibility
    const tabs = document.querySelectorAll('.tab-content');
    tabs.forEach(tab => tab.classList.remove('active'));

    const activeTab = document.getElementById(`${tabName}-tab`);
    if (activeTab) {
        activeTab.classList.add('active');
    }
}

// Select a Service
function selectService(serviceId, element) {
    // Remove selected state from other cards
    const cards = document.querySelectorAll('.service-card');
    cards.forEach(card => card.classList.remove('selected'));
    
    // Add selected class to current card
    element.classList.add('selected');
    
    // Update state
    state.selectedService = serviceId;
    
    // Update Slider Configuration based on chosen service
    const config = servicesConfig[serviceId];
    const slider = document.getElementById('quantity-slider');
    
    slider.min = config.min;
    slider.max = config.max;
    slider.step = config.step;
    slider.value = config.defaultVal;
    state.quantity = config.defaultVal;
    
    // Update DOM texts
    document.getElementById('unit-label').innerText = config.unitLabel;
    
    // Recalculate
    calculatePrice();
}

// Toggle Add-on checkboxes
function toggleAddon(addonId, element) {
    state.addons[addonId] = !state.addons[addonId];
    
    // Update UI styling
    if (state.addons[addonId]) {
        element.classList.add('checked');
    } else {
        element.classList.remove('checked');
    }
    
    calculatePrice();
}

// Dynamic Price Calculation
function calculatePrice() {
    const serviceId = state.selectedService;
    const config = servicesConfig[serviceId];
    const slider = document.getElementById('quantity-slider');
    
    state.quantity = parseInt(slider.value);
    
    // Update quantity badge
    document.getElementById('slider-val-badge').innerText = `${state.quantity} ${config.unitName}`;
    
    // Base cost based on rate * quantity
    let totalCost = state.quantity * config.ratePerUnit;
    
    // Enforce base price floor
    if (totalCost < config.basePrice) {
        totalCost = config.basePrice;
    }
    
    // Add addon costs
    if (state.addons.express) {
        totalCost += addonPrices.express;
    }
    if (state.addons.sourceFile) {
        totalCost += addonPrices.sourceFile;
    }
    
    // Format to 2 decimal places
    const finalUsd = totalCost.toFixed(2);
    const finalVnd = Math.round(totalCost * EXCHANGE_RATE).toLocaleString('vi-VN');
    
    // Update DOM
    document.getElementById('price-val').innerText = finalUsd;
    document.getElementById('price-vnd-val').innerText = finalVnd;
}

// Send prefilled Telegram message or copy to clipboard
function contactOrder() {
    const serviceId = state.selectedService;
    const serviceName = document.querySelector(`.service-card.selected .service-name`).innerText;
    const config = servicesConfig[serviceId];
    const usd = document.getElementById('price-val').innerText;
    const vnd = document.getElementById('price-vnd-val').innerText;
    
    let addonsText = [];
    if (state.addons.express) addonsText.push("Hoàn thành siêu tốc (24h)");
    if (state.addons.sourceFile) addonsText.push("Nhận file gốc thiết kế");
    const addonsStr = addonsText.length > 0 ? addonsText.join(", ") : "Không";
    
    // Prepare message template
    const message = `✨ ĐƠN ĐẶT HÀNG MỚI ✨\n\n📌 Dịch vụ: ${serviceName}\n📊 Số lượng: ${state.quantity} ${config.unitName}\n🛠 Yêu cầu thêm: ${addonsStr}\n💰 Chi phí dự tính: ${usd} USD (~${vnd} VNĐ)\n\n👉 Vui lòng liên hệ lại em để xác nhận đơn hàng nhé!`;
    
    // Copy to clipboard
    navigator.clipboard.writeText(message).then(() => {
        showToast("success", "Đã sao chép thông tin đơn hàng! Đang mở Telegram để bạn gửi cho chúng tôi.");
        
        // Open Telegram with a mock contact or placeholder
        setTimeout(() => {
            window.open(`https://t.me/freelance_support_bot?text=${encodeURIComponent(message)}`, '_blank');
        }, 1500);
    }).catch(err => {
        showToast("error", "Lỗi sao chép! Bạn hãy thử lại.");
    });
}

// Open Passkey Modal
function openBlueprintUnlock() {
    document.getElementById('unlock-modal').style.display = 'flex';
    document.getElementById('passkey-input').focus();
}

// Close Passkey Modal
function closeBlueprintUnlock() {
    document.getElementById('unlock-modal').style.display = 'none';
    document.getElementById('passkey-input').value = '';
}

// Verify Passkey
function verifyPasskey() {
    const inputVal = document.getElementById('passkey-input').value;
    
    // Default passkey is "123456"
    if (inputVal === '123456') {
        state.isUnlocked = true;
        sessionStorage.setItem('blueprint_unlocked', 'true');
        
        closeBlueprintUnlock();
        showToast("success", "Mở khóa Cẩm nang thành công! Chào mừng bạn.");
        
        // Switch tab to blueprint
        switchTab('blueprint');
    } else {
        showToast("error", "Mã bảo mật không đúng! Thử lại hoặc dùng 123456.");
        document.getElementById('passkey-input').value = '';
        document.getElementById('passkey-input').focus();
    }
}

// Toggle Blueprint Step Visibility
function switchBlueprintStep(stepNum, element) {
    // Update active nav button
    const buttons = document.querySelectorAll('.blueprint-nav-item');
    buttons.forEach(btn => btn.classList.remove('active'));
    element.classList.add('active');
    
    // Update active step content
    const contents = document.querySelectorAll('.step-content');
    contents.forEach(content => content.classList.remove('active'));
    
    document.getElementById(`bp-step-${stepNum}`).classList.add('active');
}

// Toggle checklist item status (Done/Undone)
function toggleChecklist(element) {
    element.classList.toggle('done');
    
    if (element.classList.contains('done')) {
        showToast("success", "Đã đánh dấu hoàn thành bước này!");
    }
}

// Copy Proposal Template to Clipboard
function copyTemplate(templateId) {
    const text = document.getElementById(templateId).innerText;
    
    navigator.clipboard.writeText(text).then(() => {
        showToast("success", "Đã sao chép mẫu thư vào bộ nhớ tạm!");
    }).catch(() => {
        showToast("error", "Không thể sao chép tự động!");
    });
}

// Toast Helper
function showToast(type, text) {
    const toastBox = document.getElementById('toast-box');
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = '<i class="fa-solid fa-circle-check"></i>';
    if (type === 'error') {
        icon = '<i class="fa-solid fa-circle-exclamation"></i>';
    } else if (type === 'info') {
        icon = '<i class="fa-solid fa-circle-info"></i>';
    }
    
    toast.innerHTML = `${icon} <span>${text}</span>`;
    toastBox.appendChild(toast);
    
    // Remove toast after 3.5s
    setTimeout(() => {
        toast.style.animation = 'fadeIn 0.3s ease reverse forwards';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3500);
}
