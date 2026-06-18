let localCart = [];
let appliedDiscount = 0;

function initCartEngine() {
    document.getElementById('cartToggleBtn').addEventListener('click', () => {
        document.getElementById('cartSidebar').classList.add('open');
    });
    document.getElementById('closeCartBtn').addEventListener('click', () => {
        document.getElementById('cartSidebar').classList.remove('open');
    });
    document.getElementById('checkoutBtn').addEventListener('click', executeOrderProtocol);
}

function dropCartItem(index) {
    localCart.splice(index, 1);
    refreshCartUI();
}

function applyPromoCode() {
    const entered = document.getElementById('promoInput').value.trim().toUpperCase();
    if(activeOffers[entered]) {
        appliedDiscount = activeOffers[entered];
        alert(`🎉 Promo code recognized! ${appliedDiscount}% Discount loaded.`);
        refreshCartUI();
    } else {
        alert("Invalid system registration sequence key.");
    }
}

function refreshCartUI() {
    document.getElementById('cart-count').innerText = localCart.length;
    const targetBox = document.getElementById('cartItemsContainer');
    targetBox.innerHTML = "";
    
    let subTotal = 0;
    localCart.forEach((item, index) => {
        subTotal += item.price;
        targetBox.innerHTML += `
            <div class="cart-item">
                <div>
                    <h4>${item.name}</h4>
                    <p>₹${item.price}</p>
                </div>
                <button onclick="dropCartItem(${index})" style="background:none; border:none; color:#ff2a5f; font-size:1.3rem; cursor:pointer;">&times;</button>
            </div>
        `;
    });

    if(appliedDiscount > 0) {
        subTotal = subTotal - (subTotal * (appliedDiscount / 100));
    }
    document.getElementById('cart-total-amount').innerText = Math.round(subTotal);
}

async function executeOrderProtocol() {
    if(localCart.length === 0) return alert("Your inventory is currently empty!");
    const gatewayInput = prompt("Select payment channel number:\n1. Cash On Delivery (COD)\n2. Instant Digital UPI Payment");
    
    if(gatewayInput === "1" || gatewayInput === "2") {
        let paymentType = gatewayInput === "1" ? "COD" : "UPI Digital";
        
        const payload = {
            orderId: "ORDER-" + (Math.floor(Math.random() * 90000) + 10000),
            itemsCount: localCart.length,
            totalPaid: parseInt(document.getElementById('cart-total-amount').innerText),
            payment: paymentType
        };

        const res = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        const serverStatus = await res.json();
        if(serverStatus.success) {
            alert("🎉 Transaction processed and finalized in database!");
            localCart = [];
            appliedDiscount = 0;
            document.getElementById('promoInput').value = "";
            refreshCartUI();
            document.getElementById('cartSidebar').classList.remove('open');
        }
    }
}