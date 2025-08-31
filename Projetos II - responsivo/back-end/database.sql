CREATE DATABASE IF NOT EXISTS ecoclean_db;
USE ecoclean_db;

-- Tabela de usuários
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL
);

-- Tabela de serviços
CREATE TABLE services (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2),
    estimated_duration INT,
    category VARCHAR(50),
    active BOOLEAN DEFAULT TRUE
);

-- Tabela de agendamentos
CREATE TABLE appointments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    service_id INT,
    appointment_date DATETIME NOT NULL,
    status ENUM('pendente', 'confirmado', 'concluido', 'cancelado') DEFAULT 'pendente',
    observations TEXT,
    service_address VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (service_id) REFERENCES services(id)
);

-- Inserir usuário admin padrão
INSERT INTO users (name, email, password, phone, is_admin) VALUES
('Administrador', 'admin@ecoclean.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '(31)00000-0000', TRUE);

-- Inserir serviços padrão
INSERT INTO services (name, description, price, estimated_duration, category) VALUES
('Limpeza com produtos biodegradáveis', 'Limpeza residencial utilizando apenas produtos biodegradáveis e ecologicamente corretos.', 150.00, 120, 'Limpeza Residencial'),
('Consultoria para práticas de limpeza ambientalmente responsáveis', 'Orientação profissional para implementar práticas de limpeza sustentáveis em sua casa ou empresa.', 200.00, 90, 'Consultoria'),
('Dedetização ecológica', 'Serviços de dedetização para eliminar pragas de forma ecológica e não tóxica.', 180.00, 120, 'Dedetização');