-- Bu SQL betiği, Ön Muhasebe Uygulaması için gerekli tüm veritabanı tablolarını oluşturur.
-- Önce veritabanını oluşturun, sonra bu betiği içe aktarın.

SET NAMES utf8mb4;
SET time_zone = '+03:00';
SET foreign_key_checks = 0;

--
-- Tablo yapısı: `users` (Kullanıcılar)
--
CREATE TABLE IF NOT EXISTS `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('admin','muhasebe','stok') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Örnek Kullanıcılar (Şifreler: admin123, muhasebe123, stok123)
-- Güvenlik için bu şifreleri canlı ortamda mutlaka değiştirin!
--
INSERT INTO `users` (`username`, `password_hash`, `role`) VALUES
('admin', '$2y$10$9yD4J.gG5aC2k1Z.p8xS2.XMzQ3EaN/g8.b2.u3eI4C.zG2.w4w3a', 'admin'),
('muhasebe', '$2y$10$xHuZ02E8a/a5qJ1qI5A6/u2n3Sj/T.BvG5g2m.H5eI5c.w6o4q5eI', 'muhasebe'),
('stok', '$2y$10$r/A.g4d3C.k1o3l/g8.a2.Q3b4c5d6e7f8g9h0i1j2k3l4m5n6o7p', 'stok')
ON DUPLICATE KEY UPDATE `password_hash`=VALUES(`password_hash`), `role`=VALUES(`role`);


--
-- Tablo yapısı: `caris` (Cari Hesaplar)
--
CREATE TABLE IF NOT EXISTS `caris` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `type` varchar(100) DEFAULT NULL,
  `taxNumber` varchar(50) DEFAULT NULL,
  `taxOffice` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  KEY `taxNumber` (`taxNumber`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Tablo yapısı: `cash_transactions` (Kasa Hareketleri)
--
CREATE TABLE IF NOT EXISTS `cash_transactions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `date` date NOT NULL,
  `description` text NOT NULL,
  `amount` decimal(15,2) NOT NULL,
  `type` enum('income','expense') NOT NULL COMMENT 'income:Giriş, expense:Çıkış',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Tablo yapısı: `cheques` (Çek ve Senetler)
--
CREATE TABLE IF NOT EXISTS `cheques` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `number` varchar(100) NOT NULL,
  `date` date NOT NULL,
  `amount` decimal(15,2) NOT NULL,
  `status` enum('portfolio','collected','bounced') NOT NULL,
  `cari_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `cari_id` (`cari_id`),
  CONSTRAINT `cheques_ibfk_1` FOREIGN KEY (`cari_id`) REFERENCES `caris` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Tablo yapısı: `invoices` (Faturalar)
--
CREATE TABLE IF NOT EXISTS `invoices` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `number` varchar(100) NOT NULL,
  `date` date NOT NULL,
  `total` decimal(15,2) NOT NULL,
  `type` enum('sale','purchase','return') NOT NULL,
  `cari_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `cari_id` (`cari_id`),
  CONSTRAINT `invoices_ibfk_1` FOREIGN KEY (`cari_id`) REFERENCES `caris` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Tablo yapısı: `product_descriptions` (Ürün Tanımları)
--
CREATE TABLE IF NOT EXISTS `product_descriptions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `ubb` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ubb` (`ubb`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Tablo yapısı: `stocks` (Stoklar)
--
CREATE TABLE IF NOT EXISTS `stocks` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 0,
  `ubb` varchar(255) DEFAULT NULL,
  `lot` varchar(100) DEFAULT NULL,
  `skt` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ubb` (`ubb`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Tablo yapısı: `stock_movements` (Stok Hareketleri)
--
CREATE TABLE IF NOT EXISTS `stock_movements` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `date` datetime NOT NULL DEFAULT current_timestamp(),
  `type` enum('in','out','return') NOT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL,
  `cari_id` int(11) DEFAULT NULL,
  `description` text DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `product_id` (`product_id`),
  KEY `cari_id` (`cari_id`),
  CONSTRAINT `stock_movements_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `stocks` (`id`) ON DELETE CASCADE,
  CONSTRAINT `stock_movements_ibfk_2` FOREIGN KEY (`cari_id`) REFERENCES `caris` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

SET foreign_key_checks = 1;
