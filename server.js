const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bcrypt = require('bcryptjs');

const app = express();
app.use(cors());
app.use(express.json());

// Подключение к базе данных SQLite (файл создастся автоматически)
const db = new sqlite3.Database('./database.db', (err) => {
    if (err) {
        console.error('Ошибка подключения к БД:', err.message);
    } else {
        console.log('Подключено к базе данных SQLite.');
    }
});

// Создание таблицы пользователей и админа по умолчанию
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        password TEXT,
        provider TEXT DEFAULT 'local',
        role TEXT DEFAULT 'user'
    )`);

    // Автоматическое создание аккаунта админа, если его ещё нет
    const adminEmail = 'Anonimmus136ik@gmail.com';
    const adminPass = 'anonimmus_136_ik';

    db.get(`SELECT * FROM users WHERE email = ?`, [adminEmail], async (err, row) => {
        if (!row) {
            const hashedPassword = await bcrypt.hash(adminPass, 10);
            db.run(`INSERT INTO users (email, password, role) VALUES (?, ?, 'admin')`, 
                [adminEmail, hashedPassword], 
                () => console.log('Администратор успешно создан!')
            );
        }
    });
});

// 1. Эндпоинт для РЕГИСТРАЦИИ
app.post('/api/register', async (req, res) => {
    const { email, password, provider } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Заполните все поля' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const userProvider = provider || 'local';

        db.run(`INSERT INTO users (email, password, provider, role) VALUES (?, ?, ?, 'user')`,
            [email, hashedPassword, userProvider],
            function (err) {
                if (err) {
                    if (err.message.includes('UNIQUE')) {
                        return res.status(400).json({ message: 'Пользователь с таким Email уже существует' });
                    }
                    return res.status(500).json({ message: 'Ошибка базы данных' });
                }
                res.status(201).json({ message: 'Успешная регистрация!', userId: this.lastID });
            }
        );
    } catch (e) {
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

// 2. Эндпоинт для ВХОДА (Login)
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    db.get(`SELECT * FROM users WHERE email = ?`, [email], async (err, user) => {
        if (err || !user) {
            return res.status(400).json({ message: 'Пользователь не найден' });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(400).json({ message: 'Неверный пароль' });
        }

        res.json({
            message: 'Успешный вход!',
            role: user.role,
            email: user.email
        });
    });
});

// 3. Каталог товаров
app.get('/api/products', (req, res) => {
    res.json([]);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});
