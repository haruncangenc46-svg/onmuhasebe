<?php
session_start();

// Tüm session değişkenlerini temizle
$_SESSION = array();

// Session cookie'sini sil
if (ini_get("session.use_cookies")) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000,
        $params["path"], $params["domain"],
        $params["secure"], $params["httponly"]
    );
}

// Session'ı yok et
session_destroy();

header("Content-Type: application/json; charset=UTF-8");
http_response_code(200);
echo json_encode(['success' => true, 'message' => 'Başarıyla çıkış yapıldı.']);
?>
