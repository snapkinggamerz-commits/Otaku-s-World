const express = require('express');
const app = express();
const path = require('path');

// Port setup
const PORT = process.env.PORT || 3000;

// Middleware (Important: Yeh data read karne ke liye zaruri hai)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// --- API ROUTES ---

// 1. Products API
app.get('/api/products', (req, res) => {
    res.json({ message: "Products loaded" });
});

// 2. Admin Login Fix (Bypass & Hardcoded)
app.post('/api/admin/verify', (req, res) => {
    const { username, password } = req.body;
    
    console.log("Login Attempt:", username, password); // Logs mein check karne ke liye

    // Yahan hum hardcode kar rahe hain taaki login fail na ho
    if (username === "admin" && password === "admin123") {
        return res.json({ 
            success: true, 
            message: "Verified", 
            token: "hardcoded-token-12345" 
        });
    } else {
        return res.status(401).json({ 
            success: false, 
            message: "Invalid credentials" 
        });
    }
});

// --- FRONTEND ROUTE ---
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});