const mysql = require('mysql2');
require('dotenv').config();

const connection = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ecoclean_db'
});

connection.connect((error) => {
    if (error) {
        console.error('Erro ao conectar com MySQL:', error);
        return;
    }
    console.log('Conectado ao MySQL com sucesso!');
});

module.exports = connection;