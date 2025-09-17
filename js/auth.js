import { postData, fetchData } from './api.js';
import { loadAllData, showMessage, setUIForRole } from './main.js';

const loginWrapper = document.getElementById('login-wrapper');
const mainApp = document.getElementById('main-app');
const loginForm = document.getElementById('login-form');
const logoutBtn = document.getElementById('logout-btn');

/**
 * Kimlik doğrulama ile ilgili olay dinleyicilerini ve başlangıç kontrollerini ayarlar.
 */
export function initAuth() {
    loginForm.addEventListener('submit', handleLogin);
    logoutBtn.addEventListener('click', handleLogout);
    checkSession();
}

/**
 * Sayfa yüklendiğinde aktif bir oturum olup olmadığını kontrol eder.
 */
async function checkSession() {
    try {
        const data = await fetchData('check_session.php');
        if (data && data.loggedIn) {
            showApp(data.user.role);
        } else {
            showLogin();
        }
    } catch (error) {
        showLogin();
    }
}

/**
 * Giriş formu gönderildiğinde çalışır.
 * @param {Event} e - Form gönderim olayı.
 */
async function handleLogin(e) {
    e.preventDefault();
    const username = loginForm.username.value;
    const password = loginForm.password.value;

    try {
        const result = await postData('login.php', null, { username, password });
        if (result && result.success) {
            showApp(result.user.role);
        } else {
            showMessage(result.message || 'Giriş başarısız.');
        }
    } catch (error) {
        showMessage(error.message);
    }
}

/**
 * Çıkış butonu tıklandığında çalışır.
 */
async function handleLogout() {
    try {
        await fetchData('logout.php');
    } finally {
        // Hata olsa bile kullanıcıyı giriş ekranına yönlendir.
        showLogin();
        // Sayfayı yeniden yükleyerek tüm state'i temizle
        window.location.reload();
    }
}

/**
 * Ana uygulama arayüzünü gösterir ve verileri yükler.
 * @param {string} role - Giriş yapan kullanıcının rolü.
 */
function showApp(role) {
    loginWrapper.classList.add('hidden');
    mainApp.classList.remove('hidden');
    setUIForRole(role);
    loadAllData();
}

/**
 * Giriş ekranını gösterir.
 */
function showLogin() {
    loginWrapper.classList.remove('hidden');
    mainApp.classList.add('hidden');
}
