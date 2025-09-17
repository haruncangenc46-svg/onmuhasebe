import { fetchData } from './api.js';
import { initAuth } from './auth.js';
import { initEventHandlers, getCurrentState } from './eventHandlers.js';
import * as UI from './ui.js';

// Global state for the application
let state = {
    stocks: [],
    cashTransactions: [],
    caris: [],
    invoices: [],
    cheques: [],
    stockMovements: [],
    productDescriptions: []
};

// --- DATA LOADING FUNCTIONS ---

/**
 * Loads all data from the server and updates the UI.
 */
export async function loadAllData() {
    try {
        const [stocks, cash, caris, invoices, cheques, movements, descriptions, balance] = await Promise.all([
            fetchData('api.php', 'get_stocks'),
            fetchData('api.php', 'get_cash_transactions'),
            fetchData('api.php', 'get_caris'),
            fetchData('api.php', 'get_invoices'),
            fetchData('api.php', 'get_cheques'),
            fetchData('api.php', 'get_stock_movements'),
            fetchData('api.php', 'get_product_descriptions'),
            fetchData('api.php', 'get_cash_balance')
        ]);

        state = { stocks, cashTransactions: cash, caris, invoices, cheques, stockMovements: movements, productDescriptions: descriptions };

        UI.renderStockTable(state.stocks);
        UI.populateStockSelects(state.stocks);
        UI.renderCashTable(state.cashTransactions);
        UI.updateCashBalance(balance.balance);
        UI.renderCariTable(state.caris);
        UI.populateCariSelects(state.caris);
        UI.renderInvoiceTable(state.invoices);
        UI.renderChequeTable(state.cheques);
        UI.renderStockMovementsTable(state.stockMovements);

    } catch (error) {
        showMessage(`Veriler yüklenirken bir hata oluştu: ${error.message}`, true);
    }
}

// Functions to reload specific parts of the data
export async function reloadStocks() {
    state.stocks = await fetchData('api.php', 'get_stocks');
    UI.renderStockTable(state.stocks);
    UI.populateStockSelects(state.stocks);
}

export async function reloadCaris() {
    state.caris = await fetchData('api.php', 'get_caris');
    UI.renderCariTable(state.caris);
    UI.populateCariSelects(state.caris);
}

export async function reloadInvoices() {
    state.invoices = await fetchData('api.php', 'get_invoices');
    UI.renderInvoiceTable(state.invoices);
}

export async function reloadCheques() {
    state.cheques = await fetchData('api.php', 'get_cheques');
    UI.renderChequeTable(state.cheques);
}

export async function reloadCash() {
    state.cashTransactions = await fetchData('api.php', 'get_cash_transactions');
    const balanceData = await fetchData('api.php', 'get_cash_balance');
    UI.renderCashTable(state.cashTransactions);
    UI.updateCashBalance(balanceData.balance);
}

export async function reloadStockMovements() {
    state.stockMovements = await fetchData('api.php', 'get_stock_movements');
    UI.renderStockMovementsTable(state.stockMovements);
}

export function getState() {
    return state;
}

export function showMessage(message, isError = false) {
    UI.showMessage(message, 3000, isError);
}

export function setUIForRole(role) {
    UI.setUIForRole(role);
}

// --- INITIALIZATION ---

document.addEventListener('DOMContentLoaded', () => {
    initAuth();
    initEventHandlers();
});
