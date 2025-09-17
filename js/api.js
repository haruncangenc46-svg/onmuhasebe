const API_BASE_URL = ''; // api.php, login.php etc. are in the same root directory

/**
 * Sunucudan veri almak için genel bir fonksiyon (GET).
 * @param {string} endpoint - Çağrılacak PHP dosyası (örn: 'api.php').
 * @param {string} action - Gerçekleştirilecek eylem (örn: 'get_stocks').
 * @param {Object} params - URL'ye eklenecek ek parametreler.
 * @returns {Promise<any>} - Sunucudan gelen JSON verisi.
 */
export async function fetchData(endpoint, action, params = {}) {
    const url = new URL(endpoint, window.location.href);
    url.searchParams.append('action', action);
    for (const key in params) {
        url.searchParams.append(key, params[key]);
    }

    try {
        const response = await fetch(url);
        if (!response.ok) {
            // Oturum süresi dolmuşsa veya yetkisiz ise giriş sayfasına yönlendir
            if (response.status === 401 || response.status === 403) {
                window.location.href = 'index.html';
            }
            const err = await response.json();
            throw new Error(err.error || `HTTP hatası! Durum: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Fetch Hatası:', error);
        // showMessage fonksiyonu ui.js'de olduğu için burada doğrudan çağıramayız.
        // Hata yönetimi çağıran fonksiyonda yapılmalı.
        throw error;
    }
}

/**
 * Sunucuya veri göndermek için genel bir fonksiyon (POST).
 * @param {string} endpoint - Çağrılacak PHP dosyası (örn: 'api.php').
 * @param {string} action - Gerçekleştirilecek eylem (örn: 'add_stock').
 * @param {Object} body - Gönderilecek veri.
 * @returns {Promise<any>} - Sunucudan gelen JSON verisi.
 */
export async function postData(endpoint, action, body = {}) {
    const url = new URL(endpoint, window.location.href);
    if (action) {
        url.searchParams.append('action', action);
    }

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        if (!response.ok) {
            if (response.status === 401 || response.status === 403) {
                window.location.href = 'index.html';
            }
            const err = await response.json();
            throw new Error(err.error || `HTTP hatası! Durum: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Post Hatası:', error);
        throw error;
    }
}
