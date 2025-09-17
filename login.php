<?php
session_start();
header("Content-Type: application/json; charset=UTF-8");

require 'db.php';

// Gelen JSON verisini al ve işle
$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['username']) || !isset($data['password'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Kullanıcı adı ve şifre gereklidir.']);
    exit;
}

$username = $data['username'];
$password = $data['password'];

try {
    // Kullanıcıyı veritabanında bul
    $stmt = $pdo->prepare("SELECT id, username, password_hash, role FROM users WHERE username = :username");
    $stmt->execute(['username' => $username]);
    $user = $stmt->fetch();

    // Kullanıcı varsa ve şifre doğruysa
    if ($user && password_verify($password, $user['password_hash'])) {
        // Oturum bilgilerini ayarla
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['username'] = $user['username'];
        $_SESSION['role'] = $user['role'];

        // Başarılı yanıt gönder
        http_response_code(200);
        echo json_encode([
            'success' => true,
            'message' => 'Giriş başarılı!',
            'user' => [
                'username' => $user['username'],
                'role' => $user['role']
            ]
        ]);

    } else {
        // Hatalı giriş denemesi
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Hatalı kullanıcı adı veya şifre.']);
    }

} catch (PDOException $e) {
    // Veritabanı hatası
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Sunucu hatası: ' . $e->getMessage()]);
}

?>
