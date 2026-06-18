const express = require('express');
const app = express();
const path = require('path');

const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(__dirname));

// --- API ROUTES (Yahan se error hat jayega) ---
app.get('/api/products', (req, res) => {
    // Agar aapka data kisi file (db.json) mein hai toh yahan se link hoga
    res.json({ message: "Products loaded successfully" });
});

app.post('/api/admin/verify', (req, res) => {
    res.json({ success: true, message: "Admin verified" });
});

// --- FRONTEND ROUTE ---
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});