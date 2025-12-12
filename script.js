// Google Apps Script Web App URL - 請替換為您的實際URL
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxbvz0d-8t3WeFgZ88agPlRMEvf49x6tbyPhO1DzzWp7dlcHLvioDTZfPS5KtoHJx-2/exec';

let currentPage = 1;
const totalPages = 2;

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    updateProgress();
    setupFormValidation();
});

// 更新進度條
function updateProgress() {
    const progressFill = document.getElementById('progressFill');
    const currentPageEl = document.getElementById('currentPage');
    const progress = (currentPage / totalPages) * 100;
    
    progressFill.style.width = progress + '%';
    currentPageEl.textContent = currentPage;
}

// 下一頁
function nextPage() {
    const form1 = document.getElementById('surveyForm');
    
    // 驗證第一頁表單
    if (!form1.checkValidity()) {
        form1.reportValidity();
        return;
    }
    
    currentPage = 2;
    showPage(2);
    updateProgress();
}

// 上一頁
function prevPage() {
    currentPage = 1;
    showPage(1);
    updateProgress();
}

// 顯示指定頁面
function showPage(pageNumber) {
    const pages = document.querySelectorAll('.form-page');
    pages.forEach(page => {
        if (parseInt(page.dataset.page) === pageNumber) {
            page.classList.add('active');
        } else {
            page.classList.remove('active');
        }
    });
}

// 設置表單驗證
function setupFormValidation() {
    const form2 = document.getElementById('surveyForm2');
    
    form2.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // 驗證複選框至少選擇一個
        if (!validateCheckboxes()) {
            alert('請至少選擇一個選項在每個必填欄位中');
            return;
        }
        
        submitForm();
    });
}

// 驗證複選框
function validateCheckboxes() {
    const checkboxGroups = ['food', 'drink', 'stay', 'travel'];
    
    for (let group of checkboxGroups) {
        const checkboxes = document.querySelectorAll(`input[name="${group}"]:checked`);
        if (checkboxes.length === 0) {
            return false;
        }
    }
    
    return true;
}

// 收集表單數據
function collectFormData() {
    const form1 = document.getElementById('surveyForm');
    const form2 = document.getElementById('surveyForm2');
    
    // 收集第一頁數據
    const formData = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        gender: document.getElementById('gender').value,
        age: document.getElementById('age').value,
        transportation: document.getElementById('transportation').value,
        interest: document.getElementById('interest').value.trim(),
        feedback: document.getElementById('feedback').value.trim() || '',
    };
    
    // 收集第二頁複選框數據（轉換為逗號分隔的字串）
    const checkboxGroups = ['food', 'drink', 'stay', 'travel'];
    checkboxGroups.forEach(group => {
        const checked = Array.from(document.querySelectorAll(`input[name="${group}"]:checked`))
            .map(cb => cb.value);
        formData[group] = checked.join(', ');
    });
    
    // 添加時間戳
    formData.timestamp = new Date().toISOString();
    
    return formData;
}

// 提交表單
async function submitForm() {
    const submitBtn = document.querySelector('.btn-submit');
    const form2 = document.getElementById('surveyForm2');
    
    // 檢查 URL 是否已設置
    if (GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
        showErrorMessage('請先在 script.js 中設置 GOOGLE_SCRIPT_URL');
        return;
    }
    
    // 顯示載入狀態
    submitBtn.disabled = true;
    submitBtn.textContent = '提交中...';
    form2.classList.add('loading');
    
    try {
        const formData = collectFormData();
        
        // 使用 fetch API 提交數據到 Google Apps Script
        // 注意：由於 CORS 限制，使用 no-cors 模式
        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors', // Google Apps Script Web App 需要 no-cors 模式
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        // 由於使用 no-cors 模式，無法直接讀取 response
        // 但請求應該已成功發送
        // 等待一小段時間確保請求完成
        await new Promise(resolve => setTimeout(resolve, 500));
        
        showSuccessMessage();
        
        // 重置表單
        setTimeout(() => {
            resetForm();
        }, 3000);
        
    } catch (error) {
        console.error('提交錯誤:', error);
        showErrorMessage('提交失敗，請檢查網路連線或稍後再試。錯誤：' + error.message);
        submitBtn.disabled = false;
        submitBtn.textContent = '提交問卷';
        form2.classList.remove('loading');
    }
}

// 顯示成功訊息
function showSuccessMessage() {
    const formPages = document.querySelectorAll('.form-page');
    const successMessage = document.getElementById('successMessage');
    const errorMessage = document.getElementById('errorMessage');
    
    formPages.forEach(page => page.classList.remove('active'));
    errorMessage.classList.add('hidden');
    successMessage.classList.remove('hidden');
}

// 顯示錯誤訊息
function showErrorMessage(message) {
    const formPages = document.querySelectorAll('.form-page');
    const successMessage = document.getElementById('successMessage');
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    
    formPages.forEach(page => page.classList.remove('active'));
    successMessage.classList.add('hidden');
    errorText.textContent = message;
    errorMessage.classList.remove('hidden');
}

// 重置表單
function resetForm() {
    const form1 = document.getElementById('surveyForm');
    const form2 = document.getElementById('surveyForm2');
    const successMessage = document.getElementById('successMessage');
    const errorMessage = document.getElementById('errorMessage');
    
    // 重置表單
    form1.reset();
    form2.reset();
    
    // 重置頁面
    currentPage = 1;
    showPage(1);
    updateProgress();
    
    // 隱藏訊息
    successMessage.classList.add('hidden');
    errorMessage.classList.add('hidden');
}

