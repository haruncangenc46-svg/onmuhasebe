// Bu dosya, DOM manipülasyonu ve arayüz güncellemeleri ile ilgili tüm fonksiyonları içerir.

let cashChart;
let appState = {}; // Global state'i tutmak için

/**
 * Uygulama state'ini günceller ve UI'ı yeniden çizer.
 * @param {Object} newState - Yeni state nesnesi.
 */
export function updateState(newState) {
    appState = { ...appState, ...newState };
}

export function showMessage(message, duration = 3000, isError = false) {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = 'hidden'; // Önceki sınıfları temizle
    notification.classList.add('notification-base'); // Temel stil için (isteğe bağlı)
    if (isError) {
        notification.classList.add('bg-red-500', 'text-white', 'p-4', 'rounded-md', 'fixed', 'top-4', 'right-4', 'z-50', 'shadow-lg');
    } else {
        notification.classList.add('bg-green-500', 'text-white', 'p-4', 'rounded-md', 'fixed', 'top-4', 'right-4', 'z-50', 'shadow-lg');
    }
    notification.classList.remove('hidden');
    setTimeout(() => {
        notification.classList.add('hidden');
    }, duration);
}

export function setUIForRole(role) {
    const allTabs = ['stock-tab', 'stock-out-tab', 'cash-tab', 'cari-tab', 'invoice-tab', 'cheque-tab', 'reports-tab'];
    const permissions = {
        'admin': allTabs,
        'muhasebe': ['cash-tab', 'cari-tab', 'invoice-tab', 'cheque-tab', 'reports-tab'],
        'stok': ['stock-tab', 'stock-out-tab']
    };

    const allowedTabs = permissions[role] || [];

    document.querySelectorAll('.tab-btn').forEach(btn => {
        if (allowedTabs.includes(btn.dataset.tab)) {
            btn.style.display = 'flex';
        } else {
            btn.style.display = 'none';
        }
    });

    // Aktif olan sekme yetkili değilse, ilk yetkili sekmeyi aç
    const activeTab = document.querySelector('.tab-btn.active');
    if (!allowedTabs.includes(activeTab.dataset.tab)) {
        const firstAllowedTab = document.querySelector(`.tab-btn[data-tab="${allowedTabs[0]}"]`);
        if (firstAllowedTab) {
            firstAllowedTab.click();
        }
    }
}


export function renderStockTable(stocks) {
    const stockTableBody = document.getElementById('stock-table-body');
    const filterText = document.getElementById('stock-filter-input').value.toLowerCase();

    stockTableBody.innerHTML = '';
    const filteredData = stocks.filter(item =>
        (item.name && item.name.toLowerCase().includes(filterText)) ||
        (item.ubb && item.ubb.toLowerCase().includes(filterText))
    );

    filteredData.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${product.name || 'Tanımsız'}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${product.quantity}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${product.ubb || 'Yok'}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${product.lot || 'Yok'}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${product.skt || 'Yok'}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button class="text-indigo-600 hover:text-indigo-900 mr-2 edit-btn" data-type="stock" data-id="${product.id}">Düzenle</button>
                <button class="text-red-600 hover:text-red-900 delete-btn" data-type="stock" data-id="${product.id}">Sil</button>
            </td>
        `;
        stockTableBody.appendChild(row);
    });
}

export function renderCashTable(transactions) {
    const cashTableBody = document.getElementById('cash-table-body');
    const filterText = document.getElementById('cash-filter-input').value.toLowerCase();

    cashTableBody.innerHTML = '';
    const filteredData = transactions.filter(item => item.description.toLowerCase().includes(filterText));

    filteredData.forEach(transaction => {
        const row = document.createElement('tr');
        const amountClass = transaction.type === 'income' ? 'text-green-600' : 'text-red-600';
        const typeText = transaction.type === 'income' ? 'Giriş' : 'Çıkış';
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${transaction.description}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${transaction.date}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium ${amountClass}">${parseFloat(transaction.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${typeText}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button class="text-indigo-600 hover:text-indigo-900 mr-2 edit-btn" data-type="cash_transaction" data-id="${transaction.id}">Düzenle</button>
                <button class="text-red-600 hover:text-red-900 delete-btn" data-type="cash_transaction" data-id="${transaction.id}">Sil</button>
            </td>
        `;
        cashTableBody.appendChild(row);
    });
}

export function renderCariTable(caris) {
    const cariTableBody = document.getElementById('cari-table-body');
    const filterText = document.getElementById('cari-filter-input').value.toLowerCase();

    cariTableBody.innerHTML = '';
    const filteredCaris = caris.filter(cari => cari.name.toLowerCase().includes(filterText));

    filteredCaris.forEach(cari => {
        const row = document.createElement('tr');
        const balance = parseFloat(cari.balance) || 0;
        let balanceColor = 'text-gray-900';
        if (balance > 0) balanceColor = 'text-green-600';
        else if (balance < 0) balanceColor = 'text-red-600';

        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${cari.name}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${cari.type}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${cari.taxNumber || 'Yok'}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium ${balanceColor}">${balance.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button class="text-indigo-600 hover:text-indigo-900 mr-2 edit-btn" data-type="cari" data-id="${cari.id}">Düzenle</button>
                <button class="text-red-600 hover:text-red-900 delete-btn" data-type="cari" data-id="${cari.id}">Sil</button>
                <button class="text-blue-600 hover:text-blue-900 ekstre-btn" data-id="${cari.id}">Ekstre</button>
            </td>
        `;
        cariTableBody.appendChild(row);
    });
}

export function renderInvoiceTable(invoices) {
    const invoiceTableBody = document.getElementById('invoice-table-body');
    const filterText = document.getElementById('invoice-filter-input').value.toLowerCase();

    invoiceTableBody.innerHTML = '';
    const filteredData = invoices.filter(item =>
        item.number.toLowerCase().includes(filterText) ||
        item.cari_name.toLowerCase().includes(filterText)
    );

    filteredData.forEach(invoice => {
        const row = document.createElement('tr');
        let typeText = '';
        switch(invoice.type) {
            case 'sale': typeText = 'Satış'; break;
            case 'purchase': typeText = 'Alış'; break;
            case 'return': typeText = 'İade'; break;
        }
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${invoice.number}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${invoice.date}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${invoice.cari_name}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${parseFloat(invoice.total).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${typeText}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button class="text-indigo-600 hover:text-indigo-900 mr-2 edit-btn" data-type="invoice" data-id="${invoice.id}">Düzenle</button>
                <button class="text-red-600 hover:text-red-900 delete-btn" data-type="invoice" data-id="${invoice.id}">Sil</button>
            </td>
        `;
        invoiceTableBody.appendChild(row);
    });
}

export function renderChequeTable(cheques) {
    const chequeTableBody = document.getElementById('cheque-table-body');
    const filterText = document.getElementById('cheque-filter-input').value.toLowerCase();

    chequeTableBody.innerHTML = '';
    const filteredData = cheques.filter(item =>
        item.number.toLowerCase().includes(filterText) ||
        item.cari_name.toLowerCase().includes(filterText)
    );

    filteredData.forEach(cheque => {
        const row = document.createElement('tr');
        let statusText = '';
        switch(cheque.status) {
            case 'portfolio': statusText = 'Portföyde'; break;
            case 'collected': statusText = 'Tahsil Edildi'; break;
            case 'bounced': statusText = 'Karşılıksız'; break;
        }
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${cheque.number}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${cheque.date}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${cheque.cari_name || 'Yok'}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${parseFloat(cheque.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${statusText}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button class="text-indigo-600 hover:text-indigo-900 mr-2 edit-btn" data-type="cheque" data-id="${cheque.id}">Düzenle</button>
                <button class="text-red-600 hover:text-red-900 delete-btn" data-type="cheque" data-id="${cheque.id}">Sil</button>
            </td>
        `;
        chequeTableBody.appendChild(row);
    });
}

export function renderStockMovementsTable(movements) {
    const stockMovementsTableBody = document.getElementById('stock-movements-table-body');
    stockMovementsTableBody.innerHTML = '';

    movements.forEach(move => {
        const row = document.createElement('tr');
        const typeText = move.type === 'out' ? 'Çıkış' : (move.type === 'return' ? 'İade' : 'Giriş');
        const typeClass = move.type === 'out' ? 'text-red-600' : 'text-green-600';
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${new Date(move.date).toLocaleString('tr-TR')}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold ${typeClass}">${typeText}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${move.productName}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${move.quantity}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${move.cariName || 'Yok'}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${move.description || 'Yok'}</td>
        `;
        stockMovementsTableBody.appendChild(row);
    });
}

export function populateCariSelects(caris) {
    const cariSelects = document.querySelectorAll('select[id*="cari"]');
    cariSelects.forEach(select => {
        const selectedValue = select.value;
        select.innerHTML = '<option value="">Cari Hesap Seçiniz</option>';
        caris.forEach(cari => {
            select.innerHTML += `<option value="${cari.name}">${cari.name}</option>`;
        });
        select.value = selectedValue;
    });
}

export function populateStockSelects(stocks) {
    const stockSelects = [document.getElementById('stock-out-product'), document.getElementById('stock-return-product')];
    stockSelects.forEach(select => {
        const selectedValue = select.value;
        select.innerHTML = '<option value="">Ürün Seçiniz</option>';
        stocks.forEach(product => {
            const text = select.id === 'stock-out-product' ? `${product.name} (${product.quantity} adet)` : product.name;
            select.innerHTML += `<option value="${product.id}">${text}</option>`;
        });
        select.value = selectedValue;
    });
}

export function updateCashBalance(balance) {
    const cashBalanceSpan = document.getElementById('cash-balance');
    const bakiye = parseFloat(balance) || 0;
    cashBalanceSpan.textContent = `${bakiye.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL`;
    cashBalanceSpan.className = bakiye >= 0 ? 'text-2xl font-bold text-green-600' : 'text-2xl font-bold text-red-600';
}

export function renderCashChart(transactions) {
    const ctx = document.getElementById('cash-chart').getContext('2d');
    const dates = transactions.map(t => t.date);
    const amounts = transactions.map(t => t.type === 'income' ? parseFloat(t.amount) : -parseFloat(t.amount));

    if (cashChart) {
        cashChart.destroy();
    }

    cashChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: dates,
            datasets: [{
                label: 'Kasa Hareketleri',
                data: amounts,
                backgroundColor: amounts.map(amount => amount >= 0 ? 'rgba(75, 192, 192, 0.6)' : 'rgba(255, 99, 132, 0.6)'),
                borderColor: amounts.map(amount => amount >= 0 ? 'rgba(75, 192, 192, 1)' : 'rgba(255, 99, 132, 1)'),
                borderWidth: 1
            }]
        },
        options: { responsive: true, scales: { y: { beginAtZero: true } } }
    });
}

export function renderCariReport(cari, transactions) {
    const cariReportDetails = document.getElementById('cari-report-details');
    const cariReportBalance = document.getElementById('cari-report-balance');
    const cariReportBody = document.getElementById('cari-report-body');

    cariReportDetails.classList.remove('hidden');
    const balance = parseFloat(cari.balance) || 0;
    let balanceColor = 'text-gray-800';
    if (balance > 0) balanceColor = 'text-green-600';
    else if (balance < 0) balanceColor = 'text-red-600';

    cariReportBalance.innerHTML = `Güncel Bakiye: <span class="${balanceColor}">${balance.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL</span>`;
    cariReportBody.innerHTML = '';

    transactions.forEach(tx => {
        const row = document.createElement('tr');
        let amountColor = 'text-gray-900';
        let sign = '';
        if (tx.type === 'sale' || tx.type === 'bounced') {
            amountColor = 'text-green-600';
            sign = '+';
        } else if (tx.type === 'purchase' || tx.type === 'collected' || tx.type === 'return') {
            amountColor = 'text-red-600';
            sign = '-';
        }

        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${tx.date}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${tx.description}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium ${amountColor}">${sign}${parseFloat(tx.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL</td>
        `;
        cariReportBody.appendChild(row);
    });
}
