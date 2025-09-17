import * as api from './api.js';
import * as main from './main.js';
import * as UI from './ui.js';

let currentEditItem = null;

export function initEventHandlers() {
    // Tab switching
    document.getElementById('tab-menu').addEventListener('click', (e) => {
        if (e.target.classList.contains('tab-btn')) {
            document.querySelector('.tab-btn.active').classList.remove('active');
            document.querySelector('.tab-content.active').classList.remove('active');
            e.target.classList.add('active');
            document.getElementById(e.target.dataset.tab).classList.add('active');
        }
    });

    // Filters
    document.getElementById('stock-filter-input').addEventListener('input', () => UI.renderStockTable(main.getState().stocks));
    document.getElementById('cash-filter-input').addEventListener('input', () => UI.renderCashTable(main.getState().cashTransactions));
    document.getElementById('cari-filter-input').addEventListener('input', () => UI.renderCariTable(main.getState().caris));
    document.getElementById('invoice-filter-input').addEventListener('input', () => UI.renderInvoiceTable(main.getState().invoices));
    document.getElementById('cheque-filter-input').addEventListener('input', () => UI.renderChequeTable(main.getState().cheques));

    // Add buttons
    document.getElementById('add-product-btn').addEventListener('click', handleAddProduct);
    document.getElementById('add-cash-btn').addEventListener('click', handleAddCash);
    document.getElementById('add-cari-btn').addEventListener('click', handleAddCari);
    document.getElementById('add-invoice-btn').addEventListener('click', handleAddInvoice);
    document.getElementById('add-cheque-btn').addEventListener('click', handleAddCheque);
    document.getElementById('send-stock-btn').addEventListener('click', handleStockOut);
    document.getElementById('accept-return-btn').addEventListener('click', handleStockReturn);

    // Modal Edit Form Submission
    document.getElementById('edit-form').addEventListener('submit', handleEditFormSubmit);

    // Main table event delegation for edit/delete/ekstre buttons
    document.getElementById('main-app').addEventListener('click', (e) => {
        if (e.target.classList.contains('edit-btn')) {
            const type = e.target.dataset.type;
            const id = e.target.dataset.id;
            openEditModal(type, id);
        }
        if (e.target.classList.contains('delete-btn')) {
            const type = e.target.dataset.type;
            const id = e.target.dataset.id;
            handleDeleteItem(type, id);
        }
        if (e.target.classList.contains('ekstre-btn')) {
            const id = e.target.dataset.id;
            // showCariEkstre(id);
        }
    });

    // Close buttons for modals
    document.getElementById('edit-modal-close-btn').addEventListener('click', () => {
        document.getElementById('edit-modal').style.display = 'none';
    });
    document.getElementById('confirm-cancel-btn').addEventListener('click', () => {
        document.getElementById('confirm-modal').style.display = 'none';
    });
    document.getElementById('confirm-ok-btn').addEventListener('click', () => {
         document.getElementById('confirm-modal').style.display = 'none';
    });
}

// --- ADD HANDLERS ---

async function handleAddProduct() {
    const name = document.getElementById('product-name').value;
    const quantity = parseInt(document.getElementById('product-stock').value);
    if (!name || isNaN(quantity)) {
        main.showMessage('Lütfen geçerli ürün adı ve stok miktarı girin.', true);
        return;
    }
    try {
        await api.postData('api.php', 'add_stock', { name, quantity });
        main.showMessage('Ürün başarıyla eklendi.');
        document.getElementById('product-name').value = '';
        document.getElementById('product-stock').value = '';
        await main.reloadStocks();
    } catch (error) {
        main.showMessage(error.message, true);
    }
}

async function handleAddCash() {
    const description = document.getElementById('cash-description').value;
    const date = document.getElementById('cash-date').value;
    const amount = parseFloat(document.getElementById('cash-amount').value);
    const type = document.getElementById('cash-type').value;

    if (!description || !date || isNaN(amount)) {
        main.showMessage('Lütfen tüm alanları doğru doldurun.', true);
        return;
    }
    try {
        await api.postData('api.php', 'add_cash_transaction', { description, date, amount, type });
        main.showMessage('Nakit işlemi başarıyla eklendi.');
        document.getElementById('cash-description').value = '';
        document.getElementById('cash-amount').value = '';
        await main.reloadCash();
    } catch (error) {
        main.showMessage(error.message, true);
    }
}

async function handleAddCari() {
     const name = document.getElementById('cari-name').value;
     const type = document.getElementById('cari-type').value;
     if (!name || !type) {
        main.showMessage('Lütfen cari adı ve tipi girin.', true);
        return;
     }
     try {
        await api.postData('api.php', 'add_cari', { name, type, taxNumber: '', taxOffice: ''});
        main.showMessage('Cari başarıyla eklendi.');
        document.getElementById('cari-name').value = '';
        document.getElementById('cari-type').value = '';
        await main.reloadCaris();
     } catch (error) {
        main.showMessage(error.message, true);
     }
}

async function handleAddInvoice() {
    const number = document.getElementById('invoice-number').value;
    const date = document.getElementById('invoice-date').value;
    const cari = document.getElementById('invoice-cari').value;
    const total = parseFloat(document.getElementById('invoice-total').value);
    const type = document.getElementById('invoice-type').value;

    if(!number || !date || !cari || isNaN(total)) {
        main.showMessage('Lütfen tüm fatura alanlarını doldurun.', true);
        return;
    }
    try {
        await api.postData('api.php', 'add_invoice', {number, date, cari, total, type});
        main.showMessage('Fatura başarıyla eklendi.');
        // reset form
        document.getElementById('invoice-number').value = '';
        document.getElementById('invoice-cari').value = '';
        document.getElementById('invoice-total').value = '';

        await main.reloadInvoices();
        await main.reloadCaris();
        await main.reloadCash();
    } catch (error) {
        main.showMessage(error.message, true);
    }
}

async function handleAddCheque() {
    const number = document.getElementById('cheque-number').value;
    const date = document.getElementById('cheque-date').value;
    const cari = document.getElementById('cheque-cari').value;
    const amount = parseFloat(document.getElementById('cheque-amount').value);
    const status = document.getElementById('cheque-status').value;

    if(!number || !date || !cari || isNaN(amount)) {
        main.showMessage('Lütfen tüm çek/senet alanlarını doldurun.', true);
        return;
    }
    try {
        await api.postData('api.php', 'add_cheque', {number, date, cari, amount, status});
        main.showMessage('Çek/Senet başarıyla eklendi.');
        // reset form
        document.getElementById('cheque-number').value = '';
        document.getElementById('cheque-cari').value = '';
        document.getElementById('cheque-amount').value = '';
        await main.reloadCheques();
        await main.reloadCaris();
        await main.reloadCash();
    } catch(error) {
        main.showMessage(error.message, true);
    }
}

async function handleStockOut() {
    const productId = document.getElementById('stock-out-product').value;
    const cari = document.getElementById('stock-out-cari').value;
    const quantity = parseInt(document.getElementById('stock-out-quantity').value);
    const description = document.getElementById('stock-out-note').value;

    if (!productId || !cari || isNaN(quantity) || quantity <= 0) {
        main.showMessage('Lütfen tüm alanları doğru doldurun.', true);
        return;
    }

    const product = main.getState().stocks.find(p => p.id == productId);
    if (parseInt(product.quantity) < quantity) {
        main.showMessage('Yetersiz stok!', true);
        return;
    }

    try {
        await api.postData('api.php', 'add_stock_movement', { type: 'out', productId, quantity, cari, description });
        main.showMessage('Stok çıkışı başarılı.');
        await main.reloadStocks();
        await main.reloadStockMovements();
    } catch (error) {
        main.showMessage(error.message, true);
    }
}

async function handleStockReturn() {
    const productId = document.getElementById('stock-return-product').value;
    const cari = document.getElementById('stock-return-cari').value;
    const quantity = parseInt(document.getElementById('stock-return-quantity').value);
    const description = document.getElementById('stock-return-description').value;

    if (!productId || !cari || isNaN(quantity) || quantity <= 0) {
        main.showMessage('Lütfen tüm alanları doğru doldurun.', true);
        return;
    }

    try {
        await api.postData('api.php', 'add_stock_movement', { type: 'return', productId, quantity, cari, description });
        main.showMessage('Stok iadesi başarılı.');
        await main.reloadStocks();
        await main.reloadStockMovements();
        await main.reloadCaris();
    } catch (error) {
        main.showMessage(error.message, true);
    }
}


// --- DELETE HANDLER ---
function handleDeleteItem(type, id) {
    const confirmModal = document.getElementById('confirm-modal');
    const confirmText = document.getElementById('confirm-text');
    const confirmOkBtn = document.getElementById('confirm-ok-btn');

    confirmText.textContent = 'Bu kaydı silmek istediğinizden emin misiniz?';
    confirmModal.style.display = 'flex';

    // Clone and replace the button to remove old event listeners
    const newOkBtn = confirmOkBtn.cloneNode(true);
    confirmOkBtn.parentNode.replaceChild(newOkBtn, confirmOkBtn);

    newOkBtn.addEventListener('click', async () => {
        try {
            await api.postData('api.php', `delete_${type}`, { id });
            main.showMessage('Kayıt başarıyla silindi.');
            confirmModal.style.display = 'none';
            await main.loadAllData(); // Refresh all data as deletion can have cascading effects
        } catch (error) {
            main.showMessage(error.message, true);
        }
    });
}


// --- EDIT HANDLERS ---
function openEditModal(type, id) {
    const editModal = document.getElementById('edit-modal');
    const editForm = document.getElementById('edit-form');
    editForm.innerHTML = '';
    const state = main.getState();

    let item;
    switch(type) {
        case 'stock': item = state.stocks.find(i => i.id == id); break;
        case 'cash_transaction': item = state.cashTransactions.find(i => i.id == id); break;
        case 'cari': item = state.caris.find(i => i.id == id); break;
        case 'invoice': item = state.invoices.find(i => i.id == id); break;
        case 'cheque': item = state.cheques.find(i => i.id == id); break;
    }

    if(!item) {
        main.showMessage('Düzenlenecek öğe bulunamadı.', true);
        return;
    }

    currentEditItem = { type, id };

    // Build form based on type
    buildEditForm(type, item, state);

    editModal.style.display = 'flex';
}

function buildEditForm(type, item, state) {
    const editForm = document.getElementById('edit-form');
    let formContent = '';
    switch(type) {
        case 'stock':
            formContent = `
                <div><label>Ürün Adı</label><input type="text" id="edit-name" value="${item.name}" class="mt-1 block w-full border rounded-md p-2"></div>
                <div><label>Stok Miktarı</label><input type="number" id="edit-quantity" value="${item.quantity}" class="mt-1 block w-full border rounded-md p-2"></div>
                <div><label>UBB</label><input type="text" id="edit-ubb" value="${item.ubb || ''}" class="mt-1 block w-full border rounded-md p-2"></div>
            `;
            break;
        case 'cari':
             formContent = `
                <div><label>Adı / Ünvanı</label><input type="text" id="edit-name" value="${item.name}" class="mt-1 block w-full border rounded-md p-2"></div>
                <div><label>Tipi</label><input type="text" id="edit-type" value="${item.type}" class="mt-1 block w-full border rounded-md p-2"></div>
                <div><label>VKN</label><input type="text" id="edit-taxNumber" value="${item.taxNumber || ''}" class="mt-1 block w-full border rounded-md p-2"></div>
                <div><label>Vergi Dairesi</label><input type="text" id="edit-taxOffice" value="${item.taxOffice || ''}" class="mt-1 block w-full border rounded-md p-2"></div>
            `;
            break;
        // Add other cases for invoice, cheque, etc.
    }
    editForm.innerHTML = formContent + `<button type="submit" class="w-full mt-4 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">Kaydet</button>`;
}

async function handleEditFormSubmit(e) {
    e.preventDefault();
    if (!currentEditItem) return;

    const { type, id } = currentEditItem;
    let payload = { id };

    try {
        switch(type) {
            case 'stock':
                payload.name = document.getElementById('edit-name').value;
                payload.quantity = parseInt(document.getElementById('edit-quantity').value);
                payload.ubb = document.getElementById('edit-ubb').value;
                break;
            case 'cari':
                payload.name = document.getElementById('edit-name').value;
                payload.type = document.getElementById('edit-type').value;
                payload.taxNumber = document.getElementById('edit-taxNumber').value;
                payload.taxOffice = document.getElementById('edit-taxOffice').value;
                break;
        }

        await api.postData('api.php', `update_${type}`, payload);
        main.showMessage('Kayıt başarıyla güncellendi.');
        document.getElementById('edit-modal').style.display = 'none';
        await main.loadAllData(); // Refresh all data
    } catch (error) {
        main.showMessage(error.message, true);
    }
}
