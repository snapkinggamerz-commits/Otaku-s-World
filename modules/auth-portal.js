// ACCESS PORTAL MODAL CONTROLLER MODULE
function initAuthPortal() {
    const modalWrapper = document.getElementById('authModal');
    
    document.getElementById('loginBtn').addEventListener('click', () => {
        modalWrapper.style.display = 'flex';
    });
    
    document.getElementById('closeModalBtn').addEventListener('click', () => {
        modalWrapper.style.display = 'none';
    });
    
    window.addEventListener('click', (e) => {
        if(e.target === modalWrapper) modalWrapper.style.display = 'none';
    });
}