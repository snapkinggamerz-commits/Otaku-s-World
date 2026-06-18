const express = require('express');
const app = express();
const path = require('path');

// Render dynamic port deta hai, hum wahi use karenge
const PORT = process.env.PORT || 3000;

// Yeh line ensure karti hai ki aapka CSS, JS aur Images sahi se load ho
app.use(express.static(path.join(__dirname)));

// Root URL par index.html load karega
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is successfully running on port ${PORT}`);
});