let localProducts = [];
let activeOffers = {};

document.addEventListener("DOMContentLoaded", async () => {
    initCartEngine();
    bindFilterEvents();
    await syncDataWithServer();
    setupAdminInteractions();
});

async function syncDataWithServer() {
    try {
        const prodRes = await fetch('/api/products');
        localProducts = await prodRes.json();
        
        const offerRes = await fetch('/api/offers');
        activeOffers = await offerRes.json();

        renderCatalogView(localProducts);
    } catch (err) {
        console.error("Critical API Coordination Synch Breakdown:", err);
    }
}

function renderCatalogView(targetCollection) {
    const showCaseArea = document.getElementById('product-grid');
    showCaseArea.innerHTML = "";

    targetCollection.forEach(item => {
        let displayCategory = item.category === 'clothing' ? 'Streetwear' : item.category;
        let isSoldOut = item.outOfStock ? "out-of-stock-card" : "";
        let btnLabel = item.outOfStock ? "Sold Out" : "Equip Item";

        showCaseArea.innerHTML += `
            <div class="card ${isSoldOut}">
                <div class="img-container">
                    <span class="category-tag">${displayCategory}</span>
                    <img src="${item.img}" alt="${item.name}">
                </div>
                <div class="card-info">
                    <h3>${item.name}</h3>
                    <p class="price">₹${item.price}</p>
                    <button class="buy-btn" onclick="itemToCartTransaction('${item._id}')">${btnLabel}</button>
                </div>
            </div>
        `;
    });
}

function itemToCartTransaction(mongoId) {
    const activeArtifact = localProducts.find(p => p._id === mongoId);
    if (!activeArtifact) return;
    if (activeArtifact.outOfStock) return alert("This item is completely sold out!");
    
    localCart.push(activeArtifact);
    refreshCartUI();
    document.getElementById('cartSidebar').classList.add('open');
}

async function toggleStockState(id) {
    const res = await fetch('/api/products/toggle-stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
    });
    const data = await res.json();
    if(data.success) {
        localProducts = data.database;
        renderCatalogView(localProducts);
        renderAdminStockManager();
    }
}

async function deleteProductFromServer(id) {
    if (!confirm("⚠️ Confirm complete deletion of product catalog data profile from permanent storage fields?")) return;

    const res = await fetch('/api/products/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
    });
    const data = await res.json();
    if(data.success) {
        localProducts = data.database;
        renderCatalogView(localProducts);
        renderAdminStockManager();
        alert("🗑️ Item wiped clean from remote schema clusters.");
    }
}

function renderAdminStockManager() {
    const stockListContainer = document.getElementById('adminStockControlList');
    stockListContainer.innerHTML = "";

    localProducts.forEach(item => {
        let btnClass = item.outOfStock ? 'out-stock-btn' : 'in-stock-btn';
        let btnText = item.outOfStock ? '🔴 Out' : '🟢 In';
        
        stockListContainer.innerHTML += `
            <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(255,255,255,0.02); padding:8px; border-radius:4px; border:1px solid var(--glass-border); font-size:0.85rem; gap:10px;">
                <span style="flex-grow:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${item.name}</span>
                <button class="stock-toggle-btn ${btnClass}" onclick="toggleStockState('${item._id}')" style="width:auto; margin:0; padding:4px 8px;">
                    ${btnText}
                </button>
                <button onclick="deleteProductFromServer('${item._id}')" style="background:rgba(255, 42, 95, 0.1); color:#ff2a5f; border:1px solid #ff2a5f; padding:4px 8px; border-radius:4px; cursor:pointer; font-weight:bold;">
                    🗑️
                </button>
            </div>
        `;
    });
}

async function setupAdminInteractions() {
    const panel = document.getElementById('adminPanel');
    
    document.getElementById('adminPortalBtn').addEventListener('click', async () => {
        let key = prompt("Enter Secret Admin Portal Access Token Key:");
        
        const response = await fetch('/api/admin/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ key })
        });
        const status = await response.json();

        if(status.authorized) { 
            panel.classList.add('active');
            displayCurrentOffers();
            renderAdminStockManager();
            await refreshAdminOrdersView();
        } else {
            alert("Access Denied. Signature mismatch.");
        }
    });

    document.getElementById('closeAdminBtn').addEventListener('click', () => panel.classList.remove('active'));

    document.getElementById('addItemForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            name: document.getElementById('prodName').value,
            price: parseInt(document.getElementById('prodPrice').value),
            category: document.getElementById('prodCategory').value,
            img: document.getElementById('prodImg').value
        };

        const res = await fetch('/api/products', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if(data.success) {
            localProducts = data.database;
            renderCatalogView(localProducts);
            renderAdminStockManager();
            alert("🚀 Catalog expanded. DB committed update successfully.");
            document.getElementById('addItemForm').reset();
        }
    });

    document.getElementById('addOfferForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            code: document.getElementById('couponCode').value,
            discount: document.getElementById('couponDiscount').value
        };
        const res = await fetch('/api/offers', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if(data.success) {
            activeOffers = data.offers;
            displayCurrentOffers();
            alert("⚡ Campaign updated inside running config registers.");
            document.getElementById('addOfferForm').reset();
        }
    });
}

async function refreshAdminOrdersView() {
    const res = await fetch('/api/orders');
    const orders = await res.json();
    const container = document.getElementById('ordersLogContainer');
    container.innerHTML = orders.length === 0 ? '<p style="color: var(--text-secondary);">No orders inside database records.</p>' : '';
    
    orders.forEach(orderData => {
        container.innerHTML += `
            <div class="order-card">
                <div>
                    <strong>📦 Order #${orderData.orderId}</strong><br>
                    <span style="font-size:0.85rem; color:var(--text-secondary);">${orderData.itemsCount} items via ${orderData.payment}</span>
                </div>
                <div style="text-align:right;">
                    <span style="color:var(--neon-green); font-weight:bold;">₹${orderData.totalPaid}</span><br>
                    <span style="font-size:0.75rem; color:var(--text-secondary);">${orderData.timestamp}</span>
                </div>
            </div>
        `;
    });
}

function displayCurrentOffers() {
    const log = document.getElementById('activeOffersLog');
    log.innerHTML = "<strong>Active System Promos:</strong><br>";
    for (let code in activeOffers) {
        log.innerHTML += `• ${code} (${activeOffers[code]}% OFF)<br>`;
    }
}

function bindFilterEvents() {
    const domains = ['all', 'clothing', 'figures', 'manga'];
    domains.forEach(domain => {
        document.getElementById(`btn-${domain}`).addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');
            
            if(domain === 'all') {
                renderCatalogView(localProducts);
            } else {
                const matrixFiltered = localProducts.filter(item => item.category === domain);
                renderCatalogView(matrixFiltered);
            }
        });
    });
}