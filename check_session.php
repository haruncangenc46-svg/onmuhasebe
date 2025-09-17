<?php
session_start();
header("Content-Type: application/json; charset=UTF-8");

// Kullanıcının oturum açıp açmadığını kontrol et
if (isset($_SESSION['user_id']) && isset($_SESSION['username'])) {
    // Oturum aktif, kullanıcı bilgilerini döndür
    http_response_code(200);
    echo json_encode([
        'loggedIn' => true,
        'user' => [
            'username' => $_SESSION['username'],
            'role' => $_SESSION['role']
        ]
    ]);
} else {
    // Oturum aktif değil
    http_response_code(401);
    echo json_encode(['loggedIn' => false]);
}
?>
