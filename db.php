<?php
// NATRO PANELİNİZDEN ALDIĞINIZ BİLGİLERİ BURAYA GİRİN
$host = 'localhost'; // Genellikle localhost kalır
$dbname = 'plusgrupmedikal_com_stok';
$username = 'plusgrupmedikal_com_admin';
$password = 'J7R&7cTvp?qnqiz6';
$charset = 'utf8mb4';

// Veritabanı Bağlantısı (PDO)
try {
    $dsn = "mysql:host=$host;dbname=$dbname;charset=$charset";
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];
    $pdo = new PDO($dsn, $username, $password, $options);
} catch (\PDOException $e) {
    // Uygulamanın çalışması için veritabanı bağlantısı kritik olduğundan,
    // bir hata durumunda işlemi durdurup hata mesajı gösteriyoruz.
    http_response_code(500);
    echo json_encode(['error' => "Veritabanı bağlantı hatası: " . $e->getMessage()]);
    exit;
}
?>
