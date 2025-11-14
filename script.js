// Minimal client-side e-commerce demo behaviour
(function() {
    // Utilities
    const $ = sel => document.querySelector(sel);
    const $$ = sel => Array.from(document.querySelectorAll(sel));

    // Navigation
    $$('.main-nav a').forEach(a => a.addEventListener('click', e => {
        e.preventDefault();
        const target = a.dataset.target;
        showSection(target);
    }));

    function showSection(id) {
        $$('.page').forEach(p => p.style.display = (p.id === id ? 'block' : 'none'));
        location.hash = id;
    }

    // Initial section
    const initial = (location.hash && location.hash.slice(1)) || 'home';
    showSection(initial);

    // Modal toggles
    const modal = $('#modal');
    $('#btn-register').addEventListener('click', () => openModal('register'));
    $('#btn-login').addEventListener('click', () => openModal('login'));
    modal.querySelector('.close').addEventListener('click', closeModal);

    function openModal(which) {
        modal.classList.remove('hidden');
        if (which === 'register') {
            $('#register-form').classList.remove('hidden');
            $('#login-form').classList.add('hidden');
        } else {
            $('#login-form').classList.remove('hidden');
            $('#register-form').classList.add('hidden');
        }
    }

    function closeModal() { modal.classList.add('hidden'); }
    $('#show-login').addEventListener('click', () => openModal('login'));
    $('#show-register').addEventListener('click', () => openModal('register'));

    // Local storage helpers
    function load(key, def) { try { return JSON.parse(localStorage.getItem(key)) || def } catch (e) { return def } }

    function save(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

    // Registration and Login
    const usersKey = 'mini_users';
    $('#register-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const name = $('#reg-name').value.trim();
        const email = $('#reg-email').value.trim().toLowerCase();
        const pw = $('#reg-password').value;
        const pw2 = $('#reg-password2').value;
        const phone = $('#reg-phone').value.trim();
        const msg = $('#reg-msg');
        msg.textContent = '';
        if (!name || !email || !pw) { msg.textContent = 'Please fill required fields'; return; }
        if (pw.length < 6) { msg.textContent = 'Password must be at least 6 characters'; return; }
        if (pw !== pw2) { msg.textContent = 'Passwords do not match'; return; }
        const users = load(usersKey, []);
        if (users.some(u => u.email === email)) { msg.textContent = 'Email already registered'; return; }
        users.push({ name, email, password: pw, phone });
        save(usersKey, users);
        msg.style.color = 'green';
        msg.textContent = 'Registration successful. You can now login.';
        setTimeout(() => { openModal('login'); }, 800);
    });

    $('#login-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const email = $('#login-email').value.trim().toLowerCase();
        const pw = $('#login-password').value;
        const msg = $('#login-msg');
        msg.textContent = '';
        const users = load(usersKey, []);
        const u = users.find(x => x.email === email && x.password === pw);
        if (!u) { msg.textContent = 'Invalid credentials'; return; }
        save('mini_session', { email: u.email, name: u.name });
        msg.style.color = 'green';
        msg.textContent = 'Login successful';
        setTimeout(() => {
            closeModal();
            updateAuthState();
        }, 500);
    });

    function updateAuthState() {
        const s = load('mini_session', null);
        if (s) {
            document.querySelector('.nav-actions').innerHTML = `<span class="muted">${s.name}</span> <button id="logout">Logout</button>`;
            document.getElementById('logout').addEventListener('click', () => {
                localStorage.removeItem('mini_session');
                location.reload();
            });
        }
    }
    updateAuthState();

    // Sample product data
    const products = [
        { id: 1, title: 'Wireless Headphones', price: 129.99, img: 'https://media.istockphoto.com/id/1372906882/photo/modern-blue-wireless-headphones-isolated-on-white-background-with-clipping-path.jpg?s=612x612&w=0&k=20&c=0k-2JFElEQ0QTvXsgtLx3i2JotQo_Eb8aEwyN-BOZjA=' },
        { id: 2, title: 'Smart Watch', price: 79.50, img: 'data:image/jpeg;base64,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' },
        { id: 3, title: 'Sport Shoes', price: 59.00, img: 'data:image/jpeg;base64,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' },
        { id: 4, title: 'Sun Glasses', price: 19.99, img: 'data:image/jpeg;base64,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' }
    ];

    function renderProducts() {
        const el = $('#product-list');
        el.innerHTML = '';
        products.forEach(p => {
            const card = document.createElement('div');
            card.className = 'card product';
            card.innerHTML = `
        <img src="${p.img}" alt="${p.title}">
        <h4>${p.title}</h4>
        <div class="price">$${p.price.toFixed(2)}</div>
        <div class="btns">
          <button data-action="order" data-id="${p.id}">Buy</button>
          <button data-action="wishlist" data-id="${p.id}">Wishlist</button>
          <button data-action="review" data-id="${p.id}">Review</button>
        </div>`;
            el.appendChild(card);
        });
    }
    renderProducts();

    // Orders & Wishlist logic
    function addOrder(productId) {
        const orders = load('mini_orders', []);
        const p = products.find(x => x.id == productId);
        orders.unshift({ id: Date.now(), product: p, quantity: 1, date: new Date().toISOString() });
        save('mini_orders', orders);
        renderOrders();
        alert('Order placed');
    }

    function addWishlist(productId) {
        const w = load('mini_wishlist', []);
        if (w.some(x => x.id == productId)) { alert('Already in wishlist'); return; }
        const p = products.find(x => x.id == productId);
        w.push(p);
        save('mini_wishlist', w);
        renderWishlist();
        alert('Added to wishlist');
    }

    $('#product-list').addEventListener('click', function(e) {
        const btn = e.target.closest('button');
        if (!btn) return;
        const action = btn.dataset.action;
        const id = btn.dataset.id;
        if (action === 'order') addOrder(id);
        if (action === 'wishlist') addWishlist(id);
        if (action === 'review') openReviewForm(id);
    });

    function renderOrders() {
        const list = load('mini_orders', []);
        const el = $('#orders-list');
        if (!list.length) { el.textContent = 'No orders yet.'; return; }
        el.innerHTML = list.map(o => `<div class="card"><strong>${o.product.title}</strong> — $${o.product.price.toFixed(2)} <div class="muted">${new Date(o.date).toLocaleString()}</div></div>`).join('');
    }

    function renderWishlist() {
        const list = load('mini_wishlist', []);
        const el = $('#wishlist-list');
        if (!list.length) { el.textContent = 'Your wishlist is empty.'; return; }
        el.innerHTML = list.map(p => `<div class="card"><strong>${p.title}</strong> — $${p.price.toFixed(2)}</div>`).join('');
    }
    renderOrders();
    renderWishlist();

    // Reviews & Comments
    function openReviewForm(productId) {
        const pname = products.find(p => p.id == productId).title;
        const text = prompt(`Leave a review for ${pname} (max 300 chars):`);
        if (!text) return;
        if (text.length > 300) { alert('Review too long'); return; }
        const reviews = load('mini_reviews', {});
        reviews[productId] = reviews[productId] || [];
        reviews[productId].push({ id: Date.now(), text, date: new Date().toISOString() });
        save('mini_reviews', reviews);
        renderReviews();
    }

    function renderReviews() {
        const el = $('#reviews-list');
        const reviews = load('mini_reviews', {});
        const rows = [];
        for (const pid in reviews) {
            const p = products.find(x => x.id == pid) || { title: 'Product' };
            reviews[pid].forEach(r => rows.push(`<div class="card"><strong>${p.title}</strong><p>${escapeHTML(r.text)}</p><div class="muted">${new Date(r.date).toLocaleString()}</div></div>`));
        }
        el.innerHTML = rows.length ? rows.join('') : 'No reviews yet.';
    }

    function escapeHTML(s) { return s.replace(/[&<>\"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c])); }
    renderReviews();

    // Reporting form
    $('#report-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const f = e.target;
        const name = f.name.value.trim();
        const email = f.email.value.trim();
        const issue = f.issue.value.trim();
        if (!name || !email || !issue) { alert('Fill all fields'); return; }
        const reports = load('mini_reports', []);
        reports.unshift({ id: Date.now(), name, email, issue, date: new Date().toISOString() });
        save('mini_reports', reports);
        f.reset();
        renderReports();
        alert('Report submitted');
    });

    function renderReports() {
        const el = $('#reports-list');
        const reports = load('mini_reports', []);
        if (!reports.length) { el.textContent = 'No reports yet.'; return; }
        el.innerHTML = reports.map(r => `<div class="card"><strong>${r.name}</strong> (${r.email})<p>${escapeHTML(r.issue)}</p><div class="muted">${new Date(r.date).toLocaleString()}</div></div>`).join('');
    }
    renderReports();

})();