<?php
session_start();
header("Content-Type: application/json; charset=UTF-8");
require 'db.php';

// --- GÜVENLİK KONTROLLERİ ---

// 1. Oturum Kontrolü: Kullanıcı giriş yapmış mı?
if (!isset($_SESSION['user_id'])) {
    http_response_code(401); // Unauthorized
    echo json_encode(['error' => 'Bu işlemi yapmak için giriş yapmalısınız.']);
    exit;
}

// 2. Yetki Kontrolü (Role-Based Access Control)
$role = $_SESSION['role'];
$action = $_REQUEST['action'] ?? '';

// Hangi rolün hangi işlemleri yapabileceğini tanımla
$permissions = [
    'admin' => ['*'], // Admin her şeyi yapabilir
    'muhasebe' => [
        'get_stocks', 'get_stock_movements',
        'get_cash_transactions', 'add_cash_transaction', 'update_cash_transaction', 'delete_cash_transaction', 'get_cash_balance',
        'get_caris', 'add_cari', 'update_cari', 'delete_cari', 'get_cari_transactions',
        'get_invoices', 'add_invoice', 'update_invoice', 'delete_invoice',
        'get_cheques', 'add_cheque', 'update_cheque', 'delete_cheque',
        'get_product_descriptions'
    ],
    'stok' => [
        'get_stocks', 'add_stock', 'update_stock', 'delete_stock', 'add_stock_from_barcode',
        'get_stock_movements', 'add_stock_movement',
        'get_product_descriptions', 'batch_add_product_descriptions',
        'get_caris' // Stok çıkışı için cari listesi gerekli
    ]
];

// Kullanıcının bu işlemi yapma yetkisi var mı?
if (!in_array('*', $permissions[$role]) && !in_array($action, $permissions[$role])) {
    http_response_code(403); // Forbidden
    echo json_encode(['error' => 'Bu işlemi yapmak için yetkiniz bulunmamaktadır.']);
    exit;
}


// --- ANA YÖNLENDİRİCİ ---

$method = $_SERVER['REQUEST_METHOD'];
$data = json_decode(file_get_contents("php://input"), true);

switch ($action) {
    // STOK İŞLEMLERİ
    case 'get_stocks':
        handle_get_all($pdo, 'stocks');
        break;
    case 'add_stock':
        handle_add_stock($pdo, $data);
        break;
    case 'update_stock':
        handle_update($pdo, 'stocks', $data);
        break;
    case 'delete_stock':
        handle_delete($pdo, 'stocks', $data);
        break;
    case 'add_stock_from_barcode':
        handle_add_stock_from_barcode($pdo, $data);
        break;

    // STOK HAREKETLERİ
    case 'get_stock_movements':
        $sql = "SELECT sm.*, s.name as productName, c.name as cariName
                FROM stock_movements sm
                LEFT JOIN stocks s ON sm.product_id = s.id
                LEFT JOIN caris c ON sm.cari_id = c.id
                ORDER BY sm.date DESC";
        handle_get_all($pdo, null, $sql);
        break;
    case 'add_stock_movement':
        handle_add_stock_movement($pdo, $data);
        break;

    // KASA İŞLEMLERİ
    case 'get_cash_transactions':
        handle_get_all($pdo, 'cash_transactions', 'SELECT * FROM cash_transactions ORDER BY date DESC');
        break;
    case 'get_cash_balance':
        handle_get_cash_balance($pdo);
        break;
    case 'add_cash_transaction':
        handle_add($pdo, 'cash_transactions', $data);
        break;
    case 'update_cash_transaction':
        handle_update($pdo, 'cash_transactions', $data);
        break;
    case 'delete_cash_transaction':
        handle_delete($pdo, 'cash_transactions', $data);
        break;

    // CARİ İŞLEMLERİ
    case 'get_caris':
        handle_get_caris($pdo);
        break;
    case 'add_cari':
        handle_add($pdo, 'caris', $data);
        break;
    case 'update_cari':
        handle_update($pdo, 'caris', $data);
        break;
    case 'delete_cari':
        handle_delete($pdo, 'caris', $data);
        break;
    case 'get_cari_transactions':
        handle_get_cari_transactions($pdo, $_GET['id']); // GET parametresi olarak al
        break;


    // FATURA İŞLEMLERİ
    case 'get_invoices':
        $sql = "SELECT i.*, c.name as cari_name FROM invoices i JOIN caris c ON i.cari_id = c.id ORDER BY i.date DESC";
        handle_get_all($pdo, null, $sql);
        break;
    case 'add_invoice':
        handle_add_invoice($pdo, $data);
        break;
    case 'update_invoice':
        handle_update_invoice($pdo, $data);
        break;
    case 'delete_invoice':
        handle_delete($pdo, 'invoices', $data);
        break;

    // ÇEK/SENET İŞLEMLERİ
    case 'get_cheques':
        $sql = "SELECT ch.*, c.name as cari_name FROM cheques ch JOIN caris c ON ch.cari_id = c.id ORDER BY ch.date DESC";
        handle_get_all($pdo, null, $sql);
        break;
    case 'add_cheque':
        handle_add_cheque($pdo, $data);
        break;
    case 'update_cheque':
        handle_update_cheque($pdo, $data);
        break;
    case 'delete_cheque':
        handle_delete($pdo, 'cheques', $data);
        break;

    // ÜRÜN TANIMLARI
    case 'get_product_descriptions':
        handle_get_all($pdo, 'product_descriptions');
        break;
    case 'batch_add_product_descriptions':
        handle_batch_add_product_descriptions($pdo, $data);
        break;

    default:
        http_response_code(404);
        echo json_encode(['error' => 'Action not found']);
        break;
}

// --- GENEL FONKSİYONLAR ---

function handle_get_all($pdo, $table, $custom_sql = null) {
    try {
        $sql = $custom_sql ?? "SELECT * FROM `$table`";
        $stmt = $pdo->query($sql);
        echo json_encode($stmt->fetchAll());
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

function handle_add($pdo, $table, $data) {
    if (empty($data)) {
        http_response_code(400);
        echo json_encode(['error' => 'No data provided']);
        return;
    }
    try {
        $columns = implode(', ', array_keys($data));
        $placeholders = ':' . implode(', :', array_keys($data));
        $sql = "INSERT INTO `$table` ($columns) VALUES ($placeholders)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($data);
        $lastId = $pdo->lastInsertId();
        echo json_encode(['success' => true, 'id' => $lastId, 'data' => $data]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

function handle_update($pdo, $table, $data) {
    if (empty($data) || !isset($data['id'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid data']);
        return;
    }
    try {
        $id = $data['id'];
        unset($data['id']);
        $set_parts = [];
        foreach ($data as $key => $value) {
            $set_parts[] = "`$key` = :$key";
        }
        $set_clause = implode(', ', $set_parts);
        $sql = "UPDATE `$table` SET $set_clause WHERE id = :id";
        $data['id'] = $id;
        $stmt = $pdo->prepare($sql);
        $stmt->execute($data);
        echo json_encode(['success' => true]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

function handle_delete($pdo, $table, $data) {
    if (!isset($data['id'])) {
        http_response_code(400);
        echo json_encode(['error' => 'ID not provided']);
        return;
    }
    try {
        $sql = "DELETE FROM `$table` WHERE id = :id";
        $stmt = $pdo->prepare($sql);
        $stmt->execute(['id' => $data['id']]);
        echo json_encode(['success' => true]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

// --- ÖZEL FONKSİYONLAR ---

function handle_add_stock($pdo, $data) {
    // Gelen veride ubb varsa ve stokta mevcutsa güncelle, yoksa ekle
    if (!empty($data['ubb'])) {
        $stmt = $pdo->prepare("SELECT id, quantity FROM stocks WHERE ubb = :ubb");
        $stmt->execute(['ubb' => $data['ubb']]);
        $existing = $stmt->fetch();

        if ($existing) {
            // Stok mevcut, miktarını güncelle
            $newQuantity = $existing['quantity'] + $data['quantity'];
            $updateStmt = $pdo->prepare("UPDATE stocks SET quantity = :quantity WHERE id = :id");
            $updateStmt->execute(['quantity' => $newQuantity, 'id' => $existing['id']]);
            echo json_encode(['success' => true, 'id' => $existing['id'], 'updated' => true, 'newQuantity' => $newQuantity]);
            return;
        }
    }
    // Stok yok, yeni ekle
    handle_add($pdo, 'stocks', $data);
}


function handle_add_stock_from_barcode($pdo, $data) {
    $stmt = $pdo->prepare("SELECT id, quantity, name FROM stocks WHERE ubb = :ubb");
    $stmt->execute(['ubb' => $data['ubb']]);
    $existingProduct = $stmt->fetch();

    if ($existingProduct) {
        $newQuantity = $existingProduct['quantity'] + 1;
        $updateStmt = $pdo->prepare("UPDATE stocks SET quantity = :quantity WHERE id = :id");
        $updateStmt->execute(['quantity' => $newQuantity, 'id' => $existingProduct['id']]);
        echo json_encode(['success' => true, 'id' => $existingProduct['id'], 'updated' => true, 'name' => $existingProduct['name'], 'newQuantity' => $newQuantity]);
    } else {
        $insertData = [
            'name' => $data['name'],
            'quantity' => 1,
            'ubb' => $data['ubb'],
            'lot' => $data['lot'] ?? null,
            'skt' => $data['skt'] ?? null
        ];
        $columns = implode(', ', array_keys($insertData));
        $placeholders = ':' . implode(', :', array_keys($insertData));
        $sql = "INSERT INTO `stocks` ($columns) VALUES ($placeholders)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($insertData);
        $lastId = $pdo->lastInsertId();
        echo json_encode(['success' => true, 'id' => $lastId, 'created' => true, 'data' => $insertData]);
    }
}


function handle_add_stock_movement($pdo, $data) {
    $pdo->beginTransaction();
    try {
        // 1. Stok hareketini ekle
        $stmt = $pdo->prepare("SELECT id FROM caris WHERE name = :cari_name");
        $stmt->execute(['cari_name' => $data['cari']]);
        $cari = $stmt->fetch();
        $cari_id = $cari ? $cari['id'] : null;

        $movData = [
            'date' => date("Y-m-d H:i:s"),
            'type' => $data['type'],
            'product_id' => $data['productId'],
            'quantity' => $data['quantity'],
            'cari_id' => $cari_id,
            'description' => $data['description']
        ];
        $sql = "INSERT INTO stock_movements (date, type, product_id, quantity, cari_id, description) VALUES (:date, :type, :product_id, :quantity, :cari_id, :description)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($movData);

        // 2. Stok miktarını güncelle
        $quantityChange = ($data['type'] === 'out') ? -$data['quantity'] : +$data['quantity'];
        $sql = "UPDATE stocks SET quantity = quantity + :quantityChange WHERE id = :product_id";
        $stmt = $pdo->prepare($sql);
        $stmt->execute(['quantityChange' => $quantityChange, 'product_id' => $data['productId']]);

        $pdo->commit();
        echo json_encode(['success' => true]);
    } catch (Exception $e) {
        $pdo->rollBack();
        http_response_code(500);
        echo json_encode(['error' => 'Transaction failed: ' . $e->getMessage()]);
    }
}

function handle_get_cash_balance($pdo) {
    try {
        // Bu fonksiyon, orijinal JS kodundaki gibi detaylı bir bakiye hesaplaması yapar.
        // 1. Nakit işlemleri
        $stmt = $pdo->query("SELECT SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END) as total FROM cash_transactions");
        $cash_total = $stmt->fetchColumn() ?: 0;

        // 2. Tahsil edilmiş çekler
        $stmt = $pdo->query("SELECT SUM(amount) as total FROM cheques WHERE status = 'collected'");
        $cheque_total = $stmt->fetchColumn() ?: 0;

        // 3. Fatura ödemeleri/tahsilatları (Nakit varsayımı)
        $stmt = $pdo->query("SELECT SUM(CASE WHEN type = 'sale' THEN total WHEN type = 'purchase' THEN -total ELSE 0 END) as total FROM invoices");
        $invoice_total = $stmt->fetchColumn() ?: 0;

        $balance = $cash_total + $cheque_total + $invoice_total;
        echo json_encode(['balance' => $balance]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

function handle_get_caris($pdo) {
    try {
        $sql = "
            SELECT
                c.id, c.name, c.type, c.taxNumber, c.taxOffice,
                COALESCE(inv.total_balance, 0) + COALESCE(chq.total_balance, 0) as balance
            FROM caris c
            LEFT JOIN (
                SELECT
                    cari_id,
                    SUM(CASE
                        WHEN type = 'sale' THEN total
                        WHEN type = 'purchase' THEN -total
                        WHEN type = 'return' THEN -total
                        ELSE 0
                    END) as total_balance
                FROM invoices
                GROUP BY cari_id
            ) inv ON c.id = inv.cari_id
            LEFT JOIN (
                SELECT
                    cari_id,
                    SUM(CASE
                        WHEN status = 'collected' THEN -amount
                        WHEN status = 'bounced' THEN amount
                        ELSE 0
                    END) as total_balance
                FROM cheques
                GROUP BY cari_id
            ) chq ON c.id = chq.cari_id
        ";
        $stmt = $pdo->query($sql);
        echo json_encode($stmt->fetchAll());
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

function handle_get_cari_transactions($pdo, $cari_id) {
    try {
        $sql = "
            (SELECT date, CONCAT(
                CASE type
                    WHEN 'sale' THEN 'Satış Faturası'
                    WHEN 'purchase' THEN 'Alış Faturası'
                    ELSE 'İade Faturası'
                END, ' No: ', number) as description,
                total as amount,
                type FROM invoices WHERE cari_id = :cari_id1)
            UNION ALL
            (SELECT date, CONCAT('Çek/Senet No: ', number, ' (',
                CASE status
                    WHEN 'collected' THEN 'Tahsilat'
                    WHEN 'portfolio' THEN 'Portföy'
                    ELSE 'Karşılıksız'
                END, ')') as description,
                amount,
                status as type FROM cheques WHERE cari_id = :cari_id2)
            ORDER BY date ASC
        ";
        $stmt = $pdo->prepare($sql);
        $stmt->execute(['cari_id1' => $cari_id, 'cari_id2' => $cari_id]);
        echo json_encode($stmt->fetchAll());
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}


function resolve_cari_id($pdo, $cari_name) {
    $stmt = $pdo->prepare("SELECT id FROM caris WHERE name = :name");
    $stmt->execute(['name' => $cari_name]);
    $cari = $stmt->fetch();
    if (!$cari) {
        throw new Exception("Cari hesap bulunamadı: $cari_name");
    }
    return $cari['id'];
}

function handle_add_invoice($pdo, $data) {
    try {
        $data['cari_id'] = resolve_cari_id($pdo, $data['cari']);
        unset($data['cari']);
        handle_add($pdo, 'invoices', $data);
    } catch (Exception $e) {
        http_response_code(400);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

function handle_update_invoice($pdo, $data) {
    try {
        $data['cari_id'] = resolve_cari_id($pdo, $data['cari']);
        unset($data['cari']);
        handle_update($pdo, 'invoices', $data);
    } catch (Exception $e) {
        http_response_code(400);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

function handle_add_cheque($pdo, $data) {
    try {
        $data['cari_id'] = resolve_cari_id($pdo, $data['cari']);
        unset($data['cari']);
        handle_add($pdo, 'cheques', $data);
    } catch (Exception $e) {
        http_response_code(400);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

function handle_update_cheque($pdo, $data) {
     try {
        $data['cari_id'] = resolve_cari_id($pdo, $data['cari']);
        unset($data['cari']);
        handle_update($pdo, 'cheques', $data);
    } catch (Exception $e) {
        http_response_code(400);
        echo json_encode(['error' => $e->getMessage()]);
    }
}


function handle_batch_add_product_descriptions($pdo, $data) {
    if (!isset($data['products']) || !is_array($data['products'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid product data']);
        return;
    }

    $pdo->beginTransaction();
    try {
        // Eski kayıtları sil
        $pdo->exec("DELETE FROM product_descriptions");

        // Yeni kayıtları ekle
        $sql = "INSERT INTO product_descriptions (ubb, name) VALUES (:ubb, :name)";
        $stmt = $pdo->prepare($sql);
        foreach ($data['products'] as $product) {
            if (!empty($product['ubb']) && !empty($product['name'])) {
                $stmt->execute([
                    'ubb' => $product['ubb'],
                    'name' => $product['name']
                ]);
            }
        }
        $pdo->commit();
        echo json_encode(['success' => true, 'count' => count($data['products'])]);
    } catch (Exception $e) {
        $pdo->rollBack();
        http_response_code(500);
        echo json_encode(['error' => 'Batch operation failed: ' . $e->getMessage()]);
    }
}

?>
