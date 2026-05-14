// ==========================================================
// Mock Database & Initial Data Setup (LocalStorage)
// ==========================================================
const INITIAL_GAMES = [
  {
    id: 1,
    title: "Cyber Strike 2077",
    category: "RPG",
    price: 59.99,
    stock: 120,
    state: "TOP",
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80",
    description: "El juego de rol de mundo abierto más esperado con gráficos impresionantes. Sumérgete en la ciudad del futuro.",
    offerEnds: null
  },
  {
    id: 2,
    title: "Space Explorers: Horizon",
    category: "Aventura",
    price: 39.99,
    stock: 45,
    state: "OFERTA",
    image: "https://images.unsplash.com/photo-1614294149010-950b698f72c0?auto=format&fit=crop&w=600&q=80",
    description: "Explora la galaxia en esta épica aventura espacial. Descubre nuevos planetas y lucha contra alienígenas.",
    offerEnds: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 3,
    title: "Street Fighter X",
    category: "Acción",
    price: 49.99,
    stock: 0,
    state: "NORMAL",
    image: "https://images.unsplash.com/photo-1552820728-8b83bb6b773f?auto=format&fit=crop&w=600&q=80",
    description: "El mejor juego de lucha competitivo retorna con nuevos personajes y mecánicas.",
    offerEnds: null
  },
  {
    id: 4,
    title: "Fantasy Kingdom 3",
    category: "RPG",
    price: 29.99,
    stock: 12,
    state: "OFERTA",
    image: "https://images.unsplash.com/photo-1605901309584-818e25960b8f?auto=format&fit=crop&w=600&q=80",
    description: "Salva al reino de la oscuridad en esta aventura mágica llena de dragones y hechizos.",
    offerEnds: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 5,
    title: "Pro Soccer 26",
    category: "Deportes",
    price: 69.99,
    stock: 200,
    state: "TOP",
    image: "https://images.unsplash.com/photo-1518605368461-1e129623b1bf?auto=format&fit=crop&w=600&q=80",
    description: "Simulador de fútbol ultra realista con licencias oficiales de todas las grandes ligas.",
    offerEnds: null
  }
];

const INITIAL_USERS = [
  { id: 1, name: "Admin", email: "admin@daergy.com", password: "admin123", role: "admin", avatar: "https://ui-avatars.com/api/?name=Admin&background=ff0055&color=fff", whatsapp: "", history: [] },
  { id: 2, name: "Gamer User", email: "user@daergy.com", password: "user123", role: "user", avatar: "https://ui-avatars.com/api/?name=Gamer&background=00d2ff&color=fff", whatsapp: "", history: [] }
];

// Initialize LocalStorage Data
function initDB() {
  if (!localStorage.getItem('ds_games')) {
    localStorage.setItem('ds_games', JSON.stringify(INITIAL_GAMES));
  }
  if (!localStorage.getItem('ds_users')) {
    localStorage.setItem('ds_users', JSON.stringify(INITIAL_USERS));
  }
  if (!localStorage.getItem('ds_cart')) {
    localStorage.setItem('ds_cart', JSON.stringify([]));
  }
  if (!localStorage.getItem('ds_orders')) {
    localStorage.setItem('ds_orders', JSON.stringify([]));
  }
  if (!localStorage.getItem('ds_payment_config')) {
    localStorage.setItem('ds_payment_config', JSON.stringify({
      qrImage: null, bankAccount: '', bankHolder: '', bankName: '', instructions: ''
    }));
  }

  // Backfill numericId for existing games that don't have one
  const existingGames = JSON.parse(localStorage.getItem('ds_games') || '[]');
  let needsSave = false;
  let counter = parseInt(localStorage.getItem('ds_game_id_counter') || '0');
  existingGames.forEach(g => {
    if (!g.numericId) {
      counter += 1;
      g.numericId = String(counter).padStart(6, '0');
      needsSave = true;
    } else {
      const n = parseInt(g.numericId);
      if (!isNaN(n) && n > counter) counter = n;
    }
  });
  if (needsSave) {
    localStorage.setItem('ds_games', JSON.stringify(existingGames));
    localStorage.setItem('ds_game_id_counter', String(counter));
  }
}

// Data Access Subsystem
const DB = {
  getGames: () => JSON.parse(localStorage.getItem('ds_games')),
  saveGames: (games) => localStorage.setItem('ds_games', JSON.stringify(games)),
  getUsers: () => JSON.parse(localStorage.getItem('ds_users')),
  saveUsers: (users) => localStorage.setItem('ds_users', JSON.stringify(users)),
  getCart: () => JSON.parse(localStorage.getItem('ds_cart')) || [],
  saveCart: (cart) => localStorage.setItem('ds_cart', JSON.stringify(cart)),
  getCurrentUser: () => JSON.parse(localStorage.getItem('ds_currentUser')),
  getOrders: () => JSON.parse(localStorage.getItem('ds_orders')) || [],
  saveOrders: (orders) => localStorage.setItem('ds_orders', JSON.stringify(orders)),
  getPaymentConfig: () => JSON.parse(localStorage.getItem('ds_payment_config')) || {
    qrImage: null, bankAccount: '', bankHolder: '', bankName: '', instructions: ''
  },
  savePaymentConfig: (config) => localStorage.setItem('ds_payment_config', JSON.stringify(config))
};

// ==========================================================
// ID Generator — 6-Digit Zero-Padded Unique Game IDs
// ==========================================================
function generateGameId() {
  const games = DB.getGames();
  // Check if we have a stored counter
  let counter = parseInt(localStorage.getItem('ds_game_id_counter') || '0');
  // Also take max of existing IDs that are 6-digit numeric
  games.forEach(g => {
    const numId = parseInt(String(g.numericId || 0));
    if (!isNaN(numId) && numId > counter) counter = numId;
  });
  counter += 1;
  localStorage.setItem('ds_game_id_counter', String(counter));
  return String(counter).padStart(6, '0');
}

/** Format a numericId (number or string) to 6-digit display string */
function formatGameId(numericId) {
  if (numericId === undefined || numericId === null || numericId === '') return '—';
  return String(parseInt(numericId) || 0).padStart(6, '0');
}

/** Find a game by its 6-digit numericId string */
function findGameByNumericId(numericIdStr) {
  const games = DB.getGames();
  const target = String(parseInt(numericIdStr) || 0).padStart(6, '0');
  return games.find(g => formatGameId(g.numericId) === target) || null;
}

// ==========================================================
// Routing & View Management
// ==========================================================
function navigateTo(targetView) {
  // Hide all views
  document.querySelectorAll('.view').forEach(view => {
    view.classList.remove('active');
  });
  
  // Show target
  const viewElement = document.getElementById(`view-${targetView}`);
  if (viewElement) {
    viewElement.classList.add('active');
    
    // Auth Guard check for protected routes
    const currentUser = DB.getCurrentUser();
    if (targetView === 'profile' && !currentUser) {
      showToast('Debes iniciar sesión para ver tu perfil', 'error');
      navigateTo('home');
      openAuthModal();
      return;
    }
    
    if (targetView === 'admin' && (!currentUser || currentUser.role !== 'admin')) {
      showToast('Acceso denegado', 'error');
      navigateTo('home');
      return;
    }

    // Refresh view specific data
    if (targetView === 'home' || targetView === 'catalog') {
      renderGames();
    } else if (targetView === 'profile') {
      loadProfileData();
    } else if (targetView === 'admin') {
      // Reset to games tab when navigating to admin
      document.querySelectorAll('.admin-tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.remove('active'));
      const gamesBtn = document.querySelector('[data-admin-tab="games"]');
      const gamesContent = document.getElementById('admin-tab-games');
      if (gamesBtn) gamesBtn.classList.add('active');
      if (gamesContent) gamesContent.classList.add('active');
      renderAdminTable();
    }
  }

  // Update Nav links UI
  document.querySelectorAll('.nav-link').forEach(link => {
    if (link.dataset.target === targetView) link.classList.add('active');
    else link.classList.remove('active');
  });
  
  // Close mobile menu if open
  document.querySelector('.nav-links').classList.remove('active');
}

// ==========================================================
// Rendering Games
// ==========================================================
function renderGames() {
  const games = DB.getGames();
  const offersGrid = document.getElementById('offersGrid');
  const topGrid = document.getElementById('topGrid');
  const catalogGrid = document.getElementById('catalogGrid');

  if(offersGrid) offersGrid.innerHTML = '';
  if(topGrid) topGrid.innerHTML = '';
  if(catalogGrid) catalogGrid.innerHTML = '';

  games.forEach(game => {
    const cardHtml = createGameCardHTML(game);
    
    // Add to specific grids
    if (game.state === 'OFERTA' && offersGrid) offersGrid.insertAdjacentHTML('beforeend', cardHtml);
    if (game.state === 'TOP' && topGrid) topGrid.insertAdjacentHTML('beforeend', cardHtml);
    
    // Add to main catalog (all games)
    if (catalogGrid) {
      catalogGrid.insertAdjacentHTML('beforeend', cardHtml);
    }
  });

  // Attach card click events
  document.querySelectorAll('.game-card').forEach(card => {
    card.addEventListener('click', () => openGameDetail(card.dataset.id));
  });

  startCountdowns();
}

function createGameCardHTML(game) {
  let badgeHtml = '';
  if (game.state === 'OFERTA') badgeHtml = `<span class="game-badge badge-oferta">OFERTA</span>`;
  if (game.state === 'TOP') badgeHtml = `<span class="game-badge badge-top">TOP SELLER</span>`;

  let countdownHtml = '';
  if (game.state === 'OFERTA' && game.offerEnds) {
    countdownHtml = `<div class="countdown-timer" data-endtime="${game.offerEnds}">Calculando...</div>`;
  }

  let stockClass = 'stock-ok';
  let stockText = 'Disponible (' + game.stock + ')';
  if (game.stock === 0) {
    stockClass = 'stock-out';
    stockText = 'Agotado';
  } else if (game.stock < 15) {
    stockClass = 'stock-low';
    stockText = 'Pocas unidades (' + game.stock + ')';
  }

  return `
    <div class="game-card glass" data-id="${game.id}">
      ${badgeHtml}
      <div class="card-img-wrapper">
        <img src="${game.image}" alt="${game.title}">
        ${countdownHtml}
      </div>
      <div class="card-content">
        <div class="card-header">
          <h3 class="card-title" title="${game.title}">${game.title}</h3>
        </div>
        <span class="card-category">${game.category}</span>
        <div class="card-price ${game.state === 'OFERTA' ? 'discount' : ''}">$${game.price.toFixed(2)}</div>
        
        <div class="card-stock ${stockClass}">
          <span class="stock-indicator"></span> ${stockText}
        </div>
        
        <div class="card-actions">
          <button class="btn btn-outline full-width" onclick="event.stopPropagation(); buyGame(${game.id})">
             ${game.stock > 0 ? '<i class="fa-solid fa-cart-plus"></i> Añadir' : '<i class="fa-solid fa-ban"></i> No Disponible'}
          </button>
        </div>
      </div>
    </div>
  `;
}

// Countdown functionality
function startCountdowns() {
  const elements = document.querySelectorAll('.countdown-timer');
  setInterval(() => {
    elements.forEach(el => {
      const endtime = new Date(el.dataset.endtime).getTime();
      const now = new Date().getTime();
      const distance = endtime - now;

      if (distance < 0) {
        el.innerHTML = "Oferta Expirada";
      } else {
        const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((distance % (1000 * 60)) / 1000);
        el.innerHTML = `<i class="fa-regular fa-clock"></i> Termina en ${h}h ${m}m ${s}s`;
      }
    });
  }, 1000);
}

// ==========================================================
// User Profile & Authentication
// ==========================================================
function updateAuthUI() {
  const user = DB.getCurrentUser();
  const authSection = document.getElementById('authSection');

  // Update Cart Badge
  updateCartBadge();

  if (user) {
    authSection.innerHTML = `
      <div class="user-menu-btn" style="cursor:pointer; display:flex; align-items:center; gap:0.5rem;" onclick="navigateTo('profile')">
        <img src="${user.avatar}" alt="Avatar" style="width:35px; height:35px; border-radius:50%; border:2px solid var(--primary);">
        <span style="font-weight:600;">${user.name}</span>
      </div>
    `;
    
    // If admin, show admin link in nav
    if(user.role === 'admin' && !document.getElementById('adminNavLink')) {
       const navLinks = document.querySelector('.nav-links');
       const adminLink = document.createElement('a');
       adminLink.href = "#";
       adminLink.className = "nav-link text-primary";
       adminLink.dataset.target = "admin";
       adminLink.id = "adminNavLink";
       adminLink.innerHTML = '<i class="fa-solid fa-lock"></i> Panel Admin';
       adminLink.addEventListener('click', (e) => { e.preventDefault(); navigateTo('admin'); });
       navLinks.insertBefore(adminLink, navLinks.querySelector('.user-actions'));
    }

  } else {
    authSection.innerHTML = `<button id="loginBtn" class="btn btn-outline" onclick="openAuthModal()">Ingresar</button>`;
    const adminLink = document.getElementById('adminNavLink');
    if (adminLink) adminLink.remove();
  }
}

function loadProfileData() {
  const user = DB.getCurrentUser();
  if(!user) return;
  
  document.getElementById('profileName').innerText = user.name;
  document.getElementById('profileEmail').innerText = user.email;
  document.getElementById('profileAvatar').src = user.avatar;
  
  // Render Orders History from ds_orders
  const historyContainer = document.getElementById('purchaseHistory');
  const orders = DB.getOrders().filter(o => o.userId === user.id);
  
  if (orders.length > 0) {
    const statusLabel = { unpaid: 'No Pagado', pending: 'Pendiente', paid: 'Pagado / Enviado' };
    const statusClass = { unpaid: 'status-unpaid', pending: 'status-pending', paid: 'status-paid' };
    const methodLabel = { qr: 'QR', bank: 'Transferencia' };
    
    historyContainer.innerHTML = [...orders].reverse().map(order => `
      <div class="history-item">
        <div class="history-item-details">
          <div>
            <strong>${order.games.map(g => g.title).join(', ')}</strong>
            <div class="text-muted" style="font-size:0.8rem;">
              ${new Date(order.createdAt).toLocaleString()} &middot; ${methodLabel[order.paymentMethod] || order.paymentMethod}
            </div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap;justify-content:flex-end">
          <span class="status-badge ${statusClass[order.status] || 'status-unpaid'}">${statusLabel[order.status] || order.status}</span>
          <span class="text-primary" style="font-weight:700">$${order.total.toFixed(2)}</span>
        </div>
      </div>
    `).join('');
  } else {
    historyContainer.innerHTML = `<p class="empty-msg text-muted">Aún no has realizado compras.</p>`;
  }
}

// Action Handlers
document.getElementById('logoutBtn')?.addEventListener('click', () => {
  localStorage.removeItem('ds_currentUser');
  showToast('Has cerrado sesión', 'success');
  updateAuthUI();
  navigateTo('home');
});

document.getElementById('editProfileBtn')?.addEventListener('click', () => {
  const user = DB.getCurrentUser();
  document.getElementById('editNameInput').value = user.name;
  document.getElementById('editEmailInput').value = user.email;
  document.getElementById('editWhatsappInput').value = user.whatsapp || '';
  document.getElementById('editAvatarInput').value = user.avatar;
  
  // Limpiar input de archivo y ocultar previsualización
  document.getElementById('editAvatarFile').value = '';
  document.getElementById('avatarPreviewContainer').classList.add('hidden');
  
  document.getElementById('editProfileForm').classList.remove('hidden');
});

document.getElementById('cancelEditProfile')?.addEventListener('click', () => {
  document.getElementById('editProfileForm').classList.add('hidden');
});

document.getElementById('editProfileForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const user = DB.getCurrentUser();
  
  const newName = document.getElementById('editNameInput').value;
  const newEmail = document.getElementById('editEmailInput').value;
  const newWhatsapp = document.getElementById('editWhatsappInput').value;
  const newPass = document.getElementById('editPasswordInput').value;
  const newAvatar = document.getElementById('editAvatarInput').value;
  
  // Update in Users DB
  const users = DB.getUsers();
  const dbUserIndex = users.findIndex(u => u.id === user.id);
  
  users[dbUserIndex].name = newName;
  users[dbUserIndex].email = newEmail;
  users[dbUserIndex].whatsapp = newWhatsapp;
  if(newPass) users[dbUserIndex].password = newPass;
  if(newAvatar) users[dbUserIndex].avatar = newAvatar;
  
  DB.saveUsers(users);
  
  // Update Current User
  localStorage.setItem('ds_currentUser', JSON.stringify(users[dbUserIndex]));
  
  showToast('Perfil actualizado correctamente', 'success');
  document.getElementById('editProfileForm').classList.add('hidden');
  loadProfileData();
  updateAuthUI();
});

// Procesar Subida de Imagen Local para Avatar
document.getElementById('editAvatarFile')?.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (event) => {
      // Mostrar la vista previa
      document.getElementById('avatarPreview').src = event.target.result;
      document.getElementById('avatarPreviewContainer').classList.remove('hidden');
      
      // Sobrescribir el campo de la URL para que se guarde esta imagen base64
      document.getElementById('editAvatarInput').value = event.target.result;
    };
    reader.readAsDataURL(file);
  }
});

// ==========================================================
// Admin Panel — Games Logic
// ==========================================================
function renderAdminTable() {
  const games = DB.getGames();
  const tbody = document.getElementById('adminGamesTable');
  if(!tbody) return;
  
  tbody.innerHTML = games.map(game => `
    <tr>
      <td><span style="font-family:monospace;font-weight:700;color:var(--primary);font-size:0.9rem">${formatGameId(game.numericId)}</span></td>
      <td><img src="${game.image}" alt=""></td>
      <td><strong>${game.title}</strong><br><small class="text-muted">${game.category}</small></td>
      <td class="text-primary">$${game.price.toFixed(2)}</td>
      <td>${game.stock}</td>
      <td><span class="game-badge ${game.state === 'OFERTA' ? 'badge-oferta' : (game.state === 'TOP' ? 'badge-top' : '')}" style="position:static;">${game.state}</span></td>
      <td>
        <button class="btn btn-sm btn-outline" onclick="editAdminGame(${game.id})"><i class="fa-solid fa-pen"></i></button>
        <button class="btn btn-sm btn-danger" onclick="deleteAdminGame(${game.id})"><i class="fa-solid fa-trash"></i></button>
      </td>
    </tr>
  `).join('');
}

document.getElementById('addNewGameBtn')?.addEventListener('click', () => {
  openAdminModal();
});

// Local image preview for game form
document.getElementById('inputGameImageFile')?.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (event) => {
      document.getElementById('gameImgPreview').src = event.target.result;
      document.getElementById('gameImgPreviewContainer').classList.remove('hidden');
      document.getElementById('inputGameImage').value = '';
      document.getElementById('inputGameImage').placeholder = 'Imagen local cargada ✓';
    };
    reader.readAsDataURL(file);
  } else {
    document.getElementById('gameImgPreviewContainer').classList.add('hidden');
    document.getElementById('inputGameImage').placeholder = 'https://...';
  }
});

document.getElementById('adminGameForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const idToEdit = document.getElementById('editGameId').value;
  
  const gameData = {
    title: document.getElementById('inputGameName').value,
    category: document.getElementById('inputGameCategory').value,
    price: parseFloat(document.getElementById('inputGamePrice').value),
    stock: parseInt(document.getElementById('inputGameStock').value),
    state: document.getElementById('inputGameState').value,
    image: document.getElementById('inputGameImage').value,
    description: document.getElementById('inputGameDesc').value,
    offerEnds: null
  };
  
  const offerHours = document.getElementById('inputGameOfferTime').value;
  if (gameData.state === 'OFERTA' && offerHours) {
    gameData.offerEnds = new Date(Date.now() + parseInt(offerHours) * 60 * 60 * 1000).toISOString();
  }

  const imageFile = document.getElementById('inputGameImageFile')?.files[0];

  if (imageFile) {
    // Use local image (base64) — has priority
    const reader = new FileReader();
    reader.onload = (event) => {
      gameData.image = event.target.result;
      persistGameData(idToEdit, gameData);
    };
    reader.readAsDataURL(imageFile);
  } else {
    if (!gameData.image && !idToEdit) {
      showToast('Agrega una URL o sube una imagen de portada', 'error');
      return;
    }
    persistGameData(idToEdit, gameData);
  }
});

function persistGameData(idToEdit, gameData) {
  const games = DB.getGames();
  
  if (idToEdit) {
    // Edit existing
    const index = games.findIndex(g => g.id == idToEdit);
    // If no new image provided, keep the existing one
    if (!gameData.image) {
      gameData.image = games[index].image;
    }
    // Preserve numericId on edit
    gameData.numericId = games[index].numericId;
    games[index] = { ...games[index], ...gameData };
    showToast('Juego actualizado exítosamente', 'success');
  } else {
    // Add new — assign 6-digit numeric ID
    gameData.id = Date.now();
    gameData.numericId = generateGameId();
    games.push(gameData);
    showToast(`Juego añadido correctamente (ID: ${gameData.numericId})`, 'success');
  }
  
  DB.saveGames(games);
  closeAllModals();
  renderAdminTable();
  if(document.getElementById('view-home').classList.contains('active')) renderGames();
}

window.editAdminGame = function(id) {
  const games = DB.getGames();
  const game = games.find(g => g.id === id);
  if(!game) return;
  
  document.getElementById('editGameId').value = game.id;
  document.getElementById('inputGameName').value = game.title;
  document.getElementById('inputGameCategory').value = game.category;
  document.getElementById('inputGamePrice').value = game.price;
  document.getElementById('inputGameStock').value = game.stock;
  document.getElementById('inputGameState').value = game.state;
  document.getElementById('inputGameImage').value = game.image;
  document.getElementById('inputGameDesc').value = game.description;
  document.getElementById('inputGameOfferTime').value = '';
  
  // Reset file input and preview
  if(document.getElementById('inputGameImageFile')) document.getElementById('inputGameImageFile').value = '';
  document.getElementById('gameImgPreviewContainer').classList.add('hidden');
  document.getElementById('inputGameImage').placeholder = 'https://...';
  
  document.getElementById('adminFormTitle').innerText = 'Editar Juego #' + formatGameId(game.numericId);
  document.getElementById('adminGameModal').classList.add('active');
}

window.deleteAdminGame = function(id) {
  if(confirm('¿Estás seguro de eliminar este juego?')) {
    let games = DB.getGames();
    games = games.filter(g => g.id !== id);
    DB.saveGames(games);
    renderAdminTable();
    showToast('Juego eliminado', 'success');
  }
}

function openAdminModal() {
  document.getElementById('adminGameForm').reset();
  document.getElementById('editGameId').value = '';
  document.getElementById('adminFormTitle').innerText = 'Agregar Nuevo Juego';
  if(document.getElementById('inputGameImageFile')) document.getElementById('inputGameImageFile').value = '';
  document.getElementById('gameImgPreviewContainer').classList.add('hidden');
  document.getElementById('inputGameImage').placeholder = 'https://...';
  document.getElementById('adminGameModal').classList.add('active');
}

// ==========================================================
// Admin Panel — Orders
// ==========================================================
function getStatusBadge(status) {
  const labels = { unpaid: 'No Pagado', pending: 'Pendiente', paid: 'Pagado / Enviado' };
  const classes = { unpaid: 'status-unpaid', pending: 'status-pending', paid: 'status-paid' };
  return `<span class="status-badge ${classes[status] || 'status-unpaid'}">${labels[status] || status}</span>`;
}

function renderOrderTableRow(order, dateType) {
  const methodLabel = {
    qr: '<i class="fa-solid fa-qrcode"></i> QR',
    bank: '<i class="fa-solid fa-building-columns"></i> Banco'
  };
  const dateStr = dateType === 'time'
    ? new Date(order.createdAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
    : new Date(order.createdAt).toLocaleDateString('es-ES');
  const gamesStr = order.games.map(g => g.title).join(', ');
  const shortGames = gamesStr.length > 30 ? gamesStr.substring(0, 30) + '...' : gamesStr;
  
  return `
    <tr>
      <td>${getStatusBadge(order.status)}</td>
      <td><strong>${order.userName}</strong><br><small class="text-muted">${order.userEmail}</small></td>
      <td title="${gamesStr}">${shortGames}</td>
      <td class="text-primary" style="font-weight:700">$${order.total.toFixed(2)}</td>
      <td>${methodLabel[order.paymentMethod] || order.paymentMethod}</td>
      <td>${dateStr}</td>
      <td style="display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center">
        <button class="btn btn-sm btn-outline" onclick="openOrderDetail(${order.id})" title="Ver detalle"><i class="fa-solid fa-eye"></i></button>
        ${order.status !== 'paid'
          ? `<button class="btn btn-sm" style="background:var(--success);color:#fff;border:none;padding:0.4rem 0.7rem;border-radius:8px;cursor:pointer;font-size:0.8rem;font-weight:600;font-family:inherit" onclick="confirmOrder(${order.id})" title="Confirmar pago"><i class="fa-solid fa-check"></i></button>`
          : ''
        }
      </td>
    </tr>
  `;
}

function renderAdminOrders(filter) {
  const orders = DB.getOrders();
  const today = new Date().toDateString();
  
  if (filter === 'today') {
    const todayOrders = orders.filter(o => new Date(o.createdAt).toDateString() === today);
    const tbody = document.getElementById('adminOrdersTodayTable');
    const dateBadge = document.getElementById('todayDateBadge');
    
    if (dateBadge) {
      dateBadge.innerText = new Date().toLocaleDateString('es-ES', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
      });
    }
    
    if (!tbody) return;
    if (todayOrders.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:2.5rem"><i class="fa-solid fa-inbox" style="font-size:2rem;display:block;margin-bottom:0.8rem;opacity:0.5"></i>Sin ventas hoy</td></tr>`;
      return;
    }
    tbody.innerHTML = [...todayOrders].reverse().map(o => renderOrderTableRow(o, 'time')).join('');
    
  } else {
    const tbody = document.getElementById('adminOrdersHistoryTable');
    if (!tbody) return;
    if (orders.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:2.5rem"><i class="fa-solid fa-inbox" style="font-size:2rem;display:block;margin-bottom:0.8rem;opacity:0.5"></i>Sin pedidos registrados</td></tr>`;
      return;
    }
    tbody.innerHTML = [...orders].reverse().map(o => renderOrderTableRow(o, 'date')).join('');
  }
}

window.confirmOrder = function(orderId) {
  const orders = DB.getOrders();
  const idx = orders.findIndex(o => o.id === orderId);
  if (idx === -1) return;
  
  orders[idx].status = 'paid';
  orders[idx].confirmedAt = new Date().toISOString();
  DB.saveOrders(orders);
  
  showToast('✅ Pedido confirmado y marcado como enviado', 'success');
  
  // Re-render active order tab
  const todayActive = document.getElementById('admin-tab-today')?.classList.contains('active');
  const historyActive = document.getElementById('admin-tab-history')?.classList.contains('active');
  if (todayActive) renderAdminOrders('today');
  if (historyActive) renderAdminOrders('all');
  
  // If detail modal is open, refresh it
  if (document.getElementById('orderDetailModal')?.classList.contains('active')) {
    openOrderDetail(orderId);
  }
};

window.openOrderDetail = function(orderId) {
  const orders = DB.getOrders();
  const order = orders.find(o => o.id === orderId);
  if (!order) return;
  
  const methodLabel = { qr: 'QR', bank: 'Transferencia Bancaria' };
  const whatsappClean = (order.userWhatsapp || '').replace(/\D/g, '');
  
  document.getElementById('orderDetailContent').innerHTML = `
    <h3 style="color:var(--primary);margin-bottom:1.5rem"><i class="fa-solid fa-receipt"></i> Pedido #${order.id}</h3>
    
    <div class="order-detail-section">
      <h4>Estado del Pedido</h4>
      <div style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap">
        ${getStatusBadge(order.status)}
        ${order.status !== 'paid'
          ? `<button class="btn btn-sm" style="background:var(--success);color:#fff;border:none;padding:0.4rem 0.9rem;border-radius:8px;cursor:pointer;font-weight:600;font-family:inherit" onclick="confirmOrder(${order.id})"><i class="fa-solid fa-check"></i> Confirmar Pago</button>`
          : `<span class="text-muted" style="font-size:0.85rem">Confirmado el ${new Date(order.confirmedAt).toLocaleString()}</span>`
        }
      </div>
    </div>
    
    <div class="order-detail-section">
      <h4>Datos del Cliente</h4>
      <div class="client-info-grid">
        <div class="client-info-item">
          <label>Nombre</label>
          <strong>${order.userName}</strong>
        </div>
        <div class="client-info-item">
          <label>Correo</label>
          <strong>${order.userEmail}</strong>
        </div>
        <div class="client-info-item">
          <label>WhatsApp</label>
          ${order.userWhatsapp
            ? `<a href="https://wa.me/${whatsappClean}" target="_blank" style="color:#25D366;font-weight:600">${order.userWhatsapp} <i class="fa-brands fa-whatsapp"></i></a>`
            : '<span class="text-muted">No registrado</span>'
          }
        </div>
        <div class="client-info-item">
          <label>Fecha del Pedido</label>
          <strong>${new Date(order.createdAt).toLocaleString()}</strong>
        </div>
      </div>
    </div>
    
    <div class="order-detail-section">
      <h4>Juegos Comprados</h4>
      <div style="background:var(--bg-secondary);border-radius:var(--radius);padding:1rem;border:1px solid var(--border-color)">
        ${order.games.map(g => `
          <div style="display:flex;justify-content:space-between;padding:0.5rem 0;border-bottom:1px solid var(--border-color)">
            <span>${g.title}</span>
            <span class="text-primary">$${g.price.toFixed(2)}</span>
          </div>
        `).join('')}
        <div style="display:flex;justify-content:space-between;padding:0.5rem 0;font-weight:700">
          <span>Total</span>
          <span class="text-primary">$${order.total.toFixed(2)}</span>
        </div>
      </div>
    </div>
    
    <div class="order-detail-section">
      <h4>Método de Pago</h4>
      <p>${methodLabel[order.paymentMethod] || order.paymentMethod}</p>
    </div>
    
    ${order.voucherImg ? `
    <div class="order-detail-section">
      <h4>Comprobante de Pago</h4>
      <img src="${order.voucherImg}" alt="Comprobante" class="voucher-full-img">
    </div>
    ` : `<p class="text-muted" style="font-size:0.9rem"><i class="fa-solid fa-exclamation-triangle" style="color:var(--warning)"></i> Sin comprobante subido aún</p>`}
  `;
  
  document.getElementById('orderDetailModal').classList.add('active');
};

// ==========================================================
// Admin Panel — Payment Config
// ==========================================================
function loadPaymentConfig() {
  const config = DB.getPaymentConfig();
  
  const bankAccountEl = document.getElementById('adminBankAccount');
  const bankHolderEl = document.getElementById('adminBankHolder');
  const bankNameEl = document.getElementById('adminBankName');
  const instructionsEl = document.getElementById('adminPaymentInstructions');
  
  if (bankAccountEl) bankAccountEl.value = config.bankAccount || '';
  if (bankHolderEl) bankHolderEl.value = config.bankHolder || '';
  if (bankNameEl) bankNameEl.value = config.bankName || '';
  if (instructionsEl) instructionsEl.value = config.instructions || '';
  
  const qrPreview = document.getElementById('adminQrPreview');
  if (qrPreview) {
    if (config.qrImage) {
      qrPreview.innerHTML = `<img src="${config.qrImage}" alt="QR actual">`;
    } else {
      qrPreview.innerHTML = `<p class="text-muted" style="font-size:0.85rem">No hay imagen QR cargada</p>`;
    }
  }
}

document.getElementById('adminQrFile')?.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (event) => {
    const qrPreview = document.getElementById('adminQrPreview');
    if (qrPreview) {
      qrPreview.innerHTML = `<img src="${event.target.result}" alt="QR Preview">`;
    }
  };
  reader.readAsDataURL(file);
});

document.getElementById('savePaymentConfigBtn')?.addEventListener('click', () => {
  const config = DB.getPaymentConfig();
  
  config.bankAccount = document.getElementById('adminBankAccount')?.value || '';
  config.bankHolder = document.getElementById('adminBankHolder')?.value || '';
  config.bankName = document.getElementById('adminBankName')?.value || '';
  config.instructions = document.getElementById('adminPaymentInstructions')?.value || '';
  
  const qrFile = document.getElementById('adminQrFile')?.files[0];
  if (qrFile) {
    const reader = new FileReader();
    reader.onload = (event) => {
      config.qrImage = event.target.result;
      DB.savePaymentConfig(config);
      showToast('✅ Configuración de pagos guardada', 'success');
    };
    reader.readAsDataURL(qrFile);
  } else {
    DB.savePaymentConfig(config);
    showToast('✅ Configuración de pagos guardada', 'success');
  }
});

// ==========================================================
// Admin Panel — Tabs Setup
// ==========================================================
function setupAdminTabs() {
  document.querySelectorAll('.admin-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tabName = btn.dataset.adminTab;
      
      document.querySelectorAll('.admin-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.remove('active'));
      const content = document.getElementById(`admin-tab-${tabName}`);
      if (content) content.classList.add('active');
      
      // Load data for each tab
      if (tabName === 'games') renderAdminTable();
      if (tabName === 'today') renderAdminOrders('today');
      if (tabName === 'history') renderAdminOrders('all');
      if (tabName === 'payments') loadPaymentConfig();
    });
  });
}

// ==========================================================
// Modals & UI Interactions
// ==========================================================
function closeAllModals() {
  document.querySelectorAll('.modal-overlay').forEach(modal => {
    modal.classList.remove('active');
  });
}

document.querySelectorAll('.close-modal').forEach(btn => {
  btn.addEventListener('click', closeAllModals);
});

// Close modal on outside click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', (e) => {
    if(e.target === overlay) closeAllModals();
  });
});

window.openAuthModal = function() {
  document.getElementById('authModal').classList.add('active');
};

window.openGameDetail = function(id) {
  const games = DB.getGames();
  const game = games.find(g => g.id == id);
  if (!game) return;

  const content = document.getElementById('gameDetailContent');
  content.innerHTML = `
    <img src="${game.image}" class="game-detail-img" alt="${game.title}">
    <div class="game-detail-info">
      <span class="card-category">${game.category}</span>
      <h2>${game.title}</h2>
      <p class="game-detail-desc">${game.description}</p>
      
      <div class="game-detail-meta glass">
        <div>
           <div class="text-muted">Stock Disponible</div>
           <div style="font-size:1.2rem; font-weight:bold; color: ${game.stock > 0 ? 'var(--success)' : 'var(--danger)'}">${game.stock} Unidades</div>
        </div>
        <div class="price">$${game.price.toFixed(2)}</div>
      </div>
      
      <button class="btn btn-primary btn-lg full-width mt-3" onclick="buyGame(${game.id})" ${game.stock === 0 ? 'disabled' : ''}>
         ${game.stock > 0 ? '<i class="fa-solid fa-cart-shopping"></i> Añadir al Carrito' : 'Agotado'}
      </button>
    </div>
  `;
  document.getElementById('gameModal').classList.add('active');
}

// Authentication Forms Logic
document.getElementById('loginForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const pass = document.getElementById('loginPassword').value;
  
  const user = DB.getUsers().find(u => u.email === email && u.password === pass);
  if (user) {
    localStorage.setItem('ds_currentUser', JSON.stringify(user));
    showToast(`Bienvenido ${user.name}`, 'success');
    closeAllModals();
    updateAuthUI();
    document.getElementById('loginForm').reset();
  } else {
    showToast('Credenciales incorrectas', 'error');
  }
});

// Register Form Logic
document.getElementById('registerForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const whatsapp = document.getElementById('regWhatsapp').value.trim();
  const password = document.getElementById('regPassword').value;
  
  const users = DB.getUsers();
  if (users.find(u => u.email === email)) {
    showToast('Ya existe una cuenta con ese correo', 'error');
    return;
  }
  
  const newUser = {
    id: Date.now(),
    name,
    email,
    whatsapp,
    password,
    role: 'user',
    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=00d2ff&color=fff`,
    history: []
  };
  
  users.push(newUser);
  DB.saveUsers(users);
  localStorage.setItem('ds_currentUser', JSON.stringify(newUser));
  showToast(`¡Bienvenido ${name}! Cuenta creada exitosamente.`, 'success');
  closeAllModals();
  updateAuthUI();
  document.getElementById('registerForm').reset();
});

// ==========================================================
// Cart Logic
// ==========================================================
function updateCartBadge() {
  const cart = DB.getCart();
  const badge = document.getElementById('cartBadge');
  if (badge) badge.innerText = cart.length;
}

function openCartModal() {
  renderCartModal();
  document.getElementById('cartModal').classList.add('active');
}

function renderCartModal() {
  const cart = DB.getCart();
  const itemsList = document.getElementById('cartItemsList');
  const totalBox = document.getElementById('cartTotalBox');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const totalAmount = document.getElementById('cartTotalAmount');
  
  if (!itemsList) return;
  
  if (cart.length === 0) {
    itemsList.innerHTML = `
      <div class="cart-empty-msg">
        <i class="fa-solid fa-cart-xmark" style="font-size:2.5rem;display:block;margin-bottom:0.8rem;color:var(--text-muted)"></i>
        <p>Tu carrito está vacío</p>
      </div>`;
    if (totalBox) totalBox.style.display = 'none';
    if (checkoutBtn) checkoutBtn.disabled = true;
    return;
  }
  
  if (totalBox) totalBox.style.display = 'flex';
  if (checkoutBtn) checkoutBtn.disabled = false;
  
  let total = 0;
  itemsList.innerHTML = cart.map(item => {
    total += item.price;
    return `
      <div class="cart-item-row">
        <img src="${item.image}" alt="${item.title}">
        <div class="cart-item-info">
          <strong>${item.title}</strong>
          <span>$${item.price.toFixed(2)}</span>
        </div>
        <button class="cart-remove-btn" onclick="removeFromCart(${item.id})" title="Eliminar del carrito">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>
    `;
  }).join('');
  
  if (totalAmount) totalAmount.innerText = `$${total.toFixed(2)}`;
}

window.removeFromCart = function(gameId) {
  let cart = DB.getCart();
  cart = cart.filter(item => item.id != gameId);
  DB.saveCart(cart);
  updateCartBadge();
  renderCartModal();
};

// Cart icon click handler
document.getElementById('cartBtn')?.addEventListener('click', () => {
  const user = DB.getCurrentUser();
  if (!user) {
    showToast('Inicia sesión para ver tu carrito', 'error');
    openAuthModal();
    return;
  }
  openCartModal();
});

// Keep shopping: close modal
document.getElementById('keepShoppingBtn')?.addEventListener('click', () => {
  closeAllModals();
});

// Checkout: go to payment
document.getElementById('checkoutBtn')?.addEventListener('click', () => {
  const cart = DB.getCart();
  if (cart.length === 0) {
    showToast('Tu carrito está vacío', 'error');
    return;
  }
  closeAllModals();
  openPaymentModal();
});

// ==========================================================
// Payment Logic
// ==========================================================
let selectedPaymentMethod = null;
let voucherBase64 = null;

window.buyGame = function(id) {
  const user = DB.getCurrentUser();
  if (!user) {
    showToast('Inicia sesión para comprar', 'error');
    openAuthModal();
    return;
  }
  
  const games = DB.getGames();
  const game = games.find(g => g.id == id);
  
  if (!game || game.stock <= 0) {
    showToast('Este juego no está disponible', 'error');
    return;
  }
  
  // Check if already in cart
  const cart = DB.getCart();
  if (cart.find(item => item.id == id)) {
    showToast('Este juego ya está en tu carrito', 'success');
    closeAllModals();
    openCartModal();
    return;
  }
  
  // Add to cart
  cart.push({ ...game });
  DB.saveCart(cart);
  updateCartBadge();
  
  // Close any open modal (game detail)
  closeAllModals();
  
  // Open cart with 2 options
  openCartModal();
};

function openPaymentModal() {
  selectedPaymentMethod = null;
  voucherBase64 = null;
  renderPaymentModal();
  document.getElementById('paymentModal').classList.add('active');
}

function renderPaymentModal() {
  const cart = DB.getCart();
  const summaryBox = document.getElementById('paymentSummaryBox');
  
  if (!summaryBox) return;
  
  let total = 0;
  let summaryHtml = cart.map(item => {
    total += item.price;
    return `<div class="payment-summary-item"><span>${item.title}</span><span>$${item.price.toFixed(2)}</span></div>`;
  }).join('');
  summaryHtml += `<div class="payment-summary-item"><span><strong>Total</strong></span><span><strong>$${total.toFixed(2)}</strong></span></div>`;
  summaryBox.innerHTML = summaryHtml;
  
  // Reset method selection UI
  document.getElementById('payQrBtn')?.classList.remove('selected');
  document.getElementById('payBankBtn')?.classList.remove('selected');
  
  const infoBox = document.getElementById('paymentInfoBox');
  if (infoBox) infoBox.classList.add('hidden');
  
  const voucherSection = document.getElementById('voucherSection');
  if (voucherSection) voucherSection.style.display = 'none';
  
  const confirmBtn = document.getElementById('confirmOrderBtn');
  if (confirmBtn) confirmBtn.disabled = true;
  
  const voucherInput = document.getElementById('voucherFileInput');
  if (voucherInput) voucherInput.value = '';
  
  const voucherPreview = document.getElementById('voucherPreview');
  if (voucherPreview) {
    voucherPreview.innerHTML = '';
    voucherPreview.classList.add('hidden');
  }
  voucherBase64 = null;
}

window.selectPaymentMethod = function(method) {
  selectedPaymentMethod = method;
  
  document.getElementById('payQrBtn')?.classList.toggle('selected', method === 'qr');
  document.getElementById('payBankBtn')?.classList.toggle('selected', method === 'bank');
  
  const config = DB.getPaymentConfig();
  const infoBox = document.getElementById('paymentInfoBox');
  
  if (!infoBox) return;
  infoBox.classList.remove('hidden');
  
  if (method === 'qr') {
    if (config.qrImage) {
      infoBox.innerHTML = `
        <p style="font-weight:600;margin-bottom:0.8rem;color:var(--text-muted)"><i class="fa-solid fa-qrcode"></i> Escanea el código QR para pagar:</p>
        <img src="${config.qrImage}" alt="QR de pago">
        ${config.instructions ? `<p>${config.instructions}</p>` : ''}
      `;
    } else {
      infoBox.innerHTML = `<p style="text-align:center;color:var(--text-muted)"><i class="fa-solid fa-qrcode" style="font-size:2rem;display:block;margin-bottom:0.5rem;opacity:0.5"></i>El administrador no ha configurado el QR aún.<br>Por favor contacta al soporte.</p>`;
    }
  } else {
    infoBox.innerHTML = `
      <p style="font-weight:600;margin-bottom:0.8rem;color:var(--text-muted)"><i class="fa-solid fa-building-columns"></i> Datos para la transferencia:</p>
      ${config.bankHolder ? `<p><strong>Titular:</strong> ${config.bankHolder}</p>` : ''}
      ${config.bankName ? `<p><strong>Banco:</strong> ${config.bankName}</p>` : ''}
      ${config.bankAccount
        ? `<div class="account-number">${config.bankAccount}</div>`
        : '<p class="text-muted" style="margin:0.5rem 0">Sin número de cuenta configurado. Contacta al admin.</p>'
      }
      ${config.instructions ? `<p style="margin-top:0.5rem;font-size:0.85rem">${config.instructions}</p>` : ''}
    `;
  }
  
  // Show voucher upload section
  const voucherSection = document.getElementById('voucherSection');
  if (voucherSection) voucherSection.style.display = 'block';
  
  checkConfirmReady();
};

function checkConfirmReady() {
  const confirmBtn = document.getElementById('confirmOrderBtn');
  if (!confirmBtn) return;
  // Require both method selected AND voucher uploaded
  confirmBtn.disabled = !(selectedPaymentMethod && voucherBase64);
}

// Voucher file upload
document.getElementById('voucherFileInput')?.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) { voucherBase64 = null; checkConfirmReady(); return; }
  
  const reader = new FileReader();
  reader.onload = (event) => {
    voucherBase64 = event.target.result;
    const preview = document.getElementById('voucherPreview');
    if (preview) {
      preview.innerHTML = `<img src="${voucherBase64}" alt="Comprobante">`;
      preview.classList.remove('hidden');
    }
    checkConfirmReady();
  };
  reader.readAsDataURL(file);
});

// Confirm Order button
document.getElementById('confirmOrderBtn')?.addEventListener('click', () => {
  submitOrder();
});

function submitOrder() {
  const user = DB.getCurrentUser();
  if (!user) { showToast('Sesión expirada. Inicia sesión nuevamente.', 'error'); return; }
  
  const cart = DB.getCart();
  if (cart.length === 0) { showToast('Tu carrito está vacío', 'error'); return; }
  if (!selectedPaymentMethod) { showToast('Elige un método de pago', 'error'); return; }
  
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  
  const order = {
    id: Date.now(),
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    userWhatsapp: user.whatsapp || '',
    games: cart.map(g => ({ id: g.id, title: g.title, price: g.price, image: g.image })),
    total,
    paymentMethod: selectedPaymentMethod,
    voucherImg: voucherBase64,
    status: voucherBase64 ? 'pending' : 'unpaid',
    createdAt: new Date().toISOString(),
    confirmedAt: null
  };
  
  // Save order
  const orders = DB.getOrders();
  orders.push(order);
  DB.saveOrders(orders);
  
  // Decrease stock for each game in cart
  const games = DB.getGames();
  cart.forEach(cartItem => {
    const idx = games.findIndex(g => g.id == cartItem.id);
    if (idx !== -1 && games[idx].stock > 0) {
      games[idx].stock -= 1;
    }
  });
  DB.saveGames(games);
  
  // Clear cart
  DB.saveCart([]);
  updateCartBadge();
  
  closeAllModals();
  showToast('🎮 ¡Pedido enviado! Queda pendiente hasta que el admin confirme el pago.', 'success');
  
  // Refresh views
  renderGames();
  if (document.getElementById('view-profile')?.classList.contains('active')) loadProfileData();
}

// Theme Toggle
document.getElementById('themeToggle')?.addEventListener('click', () => {
    const body = document.body;
    const currentTheme = body.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    body.setAttribute('data-theme', newTheme);
    
    const icon = document.querySelector('#themeToggle i');
    if(newTheme === 'light') {
        icon.classList.replace('fa-moon', 'fa-sun');
    } else {
        icon.classList.replace('fa-sun', 'fa-moon');
    }
});

// Auth Tabs inside modal
document.querySelectorAll('.auth-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    // remove active from all tabs
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
    
    // Set active
    tab.classList.add('active');
    if (tab.dataset.tab === 'login') {
      document.getElementById('loginForm').classList.add('active');
    } else {
      document.getElementById('registerForm').classList.add('active');
    }
  });
});

// Filter Catalog
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    const filter = btn.dataset.filter;
    const cards = document.getElementById('catalogGrid').querySelectorAll('.game-card');
    
    cards.forEach(card => {
      const isMatch = filter === 'all' || card.querySelector('.card-category').innerText === filter;
      card.style.display = isMatch ? 'flex' : 'none';
    });
  });
});

// Mobile menu toggle
document.getElementById('mobileMenuBtn')?.addEventListener('click', () => {
  document.querySelector('.nav-links').classList.toggle('active');
});

// Navigation Links Setup
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = link.dataset.target;
    navigateTo(target);
  });
});

// "View all" links
document.querySelectorAll('.view-all[data-target]').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo(link.dataset.target);
  });
});

// Toast System
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <i class="fa-solid fa-${type === 'success' ? 'circle-check' : 'circle-exclamation'}"></i>
    <span>${message}</span>
  `;
  container.appendChild(toast);
  
  // Cleanup after animation (3s execution + margin)
  setTimeout(() => {
    if(toast.parentNode === container) container.removeChild(toast);
  }, 3500);
}

// ==========================================================
// Initialization
// ==========================================================
document.addEventListener('DOMContentLoaded', () => {
  initDB();
  updateAuthUI();
  renderGames();
  setupAdminTabs();
  loadFeaturedHero(); // Load featured game config on startup
  setupSearchBar();   // Wire up the search bar
  
  // Always start at home
  navigateTo('home');
});

// ==========================================================
// NUEVO #1 — Buscador Funcional
// ==========================================================
function setupSearchBar() {
  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('searchBtn');

  if (!searchInput || !searchBtn) return;

  function performSearch() {
    const query = searchInput.value.trim().toLowerCase();
    if (!query) return;

    // Navigate to catalog view to show filtered results
    navigateTo('catalog');

    // Wait for render then filter
    setTimeout(() => {
      const cards = document.querySelectorAll('#catalogGrid .game-card');
      let visibleCount = 0;

      cards.forEach(card => {
        const title = card.querySelector('.card-title')?.innerText?.toLowerCase() || '';
        const category = card.querySelector('.card-category')?.innerText?.toLowerCase() || '';
        const isMatch = title.includes(query) || category.includes(query);
        card.style.display = isMatch ? 'flex' : 'none';
        if (isMatch) visibleCount++;
      });

      // Reset active filter button (show "all" feel)
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));

      // Show no-results message if needed
      const catalogGrid = document.getElementById('catalogGrid');
      const existingMsg = document.getElementById('searchNoResults');
      if (existingMsg) existingMsg.remove();

      if (visibleCount === 0 && catalogGrid) {
        const msg = document.createElement('p');
        msg.id = 'searchNoResults';
        msg.style.cssText = 'grid-column:1/-1;text-align:center;color:var(--text-muted);padding:3rem;font-size:1.1rem;';
        msg.innerHTML = `<i class="fa-solid fa-magnifying-glass" style="font-size:2rem;display:block;margin-bottom:0.8rem;opacity:0.5"></i>No se encontraron juegos para "<strong>${searchInput.value.trim()}</strong>"`;
        catalogGrid.appendChild(msg);
      }

      if (visibleCount > 0) {
        showToast(`Se encontraron ${visibleCount} juego${visibleCount > 1 ? 's' : ''}`, 'success');
      }
    }, 100);
  }

  // Trigger on Enter key
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') performSearch();
  });

  // Trigger on search button click
  searchBtn.addEventListener('click', performSearch);

  // Clear search results message when user types again
  searchInput.addEventListener('input', () => {
    const existingMsg = document.getElementById('searchNoResults');
    if (existingMsg) existingMsg.remove();
  });
}

// ==========================================================
// NUEVO #2 — Admin Panel: Lista de Usuarios Registrados
// ==========================================================
function renderAdminUsers() {
  const tbody = document.getElementById('adminUsersTable');
  if (!tbody) return;

  const users = DB.getUsers();
  const currentUser = DB.getCurrentUser();

  if (users.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:2.5rem">Sin usuarios registrados</td></tr>`;
    return;
  }

  tbody.innerHTML = users.map(user => {
    const isCurrentAdmin = currentUser && user.id === currentUser.id;
    const roleBadge = user.role === 'admin'
      ? `<span style="background:rgba(255,0,85,0.15);color:var(--accent);border:1px solid rgba(255,0,85,0.3);padding:0.2rem 0.6rem;border-radius:12px;font-size:0.75rem;font-weight:700">ADMIN</span>`
      : `<span style="background:rgba(0,240,255,0.1);color:var(--primary);border:1px solid var(--border-color);padding:0.2rem 0.6rem;border-radius:12px;font-size:0.75rem;font-weight:600">USER</span>`;

    const registeredDate = user.registeredAt
      ? new Date(user.registeredAt).toLocaleDateString('es-ES')
      : '<span class="text-muted">—</span>';

    const whatsappDisplay = user.whatsapp
      ? `<a href="https://wa.me/${user.whatsapp.replace(/\D/g,'')}" target="_blank" style="color:#25D366">${user.whatsapp} <i class="fa-brands fa-whatsapp"></i></a>`
      : `<span class="text-muted">No registrado</span>`;

    return `
      <tr>
        <td><img src="${user.avatar}" alt="${user.name}" style="width:40px;height:40px;border-radius:50%;object-fit:cover;border:2px solid var(--primary)"></td>
        <td><strong>${user.name}</strong>${isCurrentAdmin ? ' <small class="text-muted">(tú)</small>' : ''}</td>
        <td style="font-size:0.9rem">${user.email}</td>
        <td style="font-size:0.9rem">${whatsappDisplay}</td>
        <td>${roleBadge}</td>
        <td style="font-size:0.85rem">${registeredDate}</td>
        <td style="display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center">
          <button class="btn btn-sm btn-outline" onclick="openAdminUserDetail(${user.id})" title="Ver detalle"><i class="fa-solid fa-eye"></i></button>
          ${!isCurrentAdmin && user.role !== 'admin'
            ? `<button class="btn btn-sm btn-danger" onclick="deleteAdminUser(${user.id})" title="Eliminar usuario"><i class="fa-solid fa-trash"></i></button>`
            : `<span class="text-muted" style="font-size:0.75rem">Protegido</span>`
          }
        </td>
      </tr>
    `;
  }).join('');
}

// ==========================================================
// NUEVO #3 — Admin Panel: Ver Detalle de Usuario
// ==========================================================
window.openAdminUserDetail = function(userId) {
  const users = DB.getUsers();
  const user = users.find(u => u.id === userId);
  if (!user) return;

  const orders = DB.getOrders().filter(o => o.userId === userId);
  const statusLabel = { unpaid: 'No Pagado', pending: 'Pendiente', paid: 'Pagado / Enviado' };
  const statusClass = { unpaid: 'status-unpaid', pending: 'status-pending', paid: 'status-paid' };
  const currentUser = DB.getCurrentUser();
  const isSelf = currentUser && user.id === currentUser.id;

  const whatsappClean = (user.whatsapp || '').replace(/\D/g, '');
  const whatsappDisplay = user.whatsapp
    ? `<a href="https://wa.me/${whatsappClean}" target="_blank" style="color:#25D366;font-weight:600">${user.whatsapp} <i class="fa-brands fa-whatsapp"></i></a>`
    : 'No registrado';

  document.getElementById('adminUserDetailContent').innerHTML = `
    <div style="text-align:center;margin-bottom:1.5rem">
      <img src="${user.avatar}" alt="${user.name}" style="width:80px;height:80px;border-radius:50%;object-fit:cover;border:3px solid var(--primary);box-shadow:0 0 20px var(--primary-glow);margin-bottom:0.8rem">
      <h3 style="color:var(--primary)">${user.name}</h3>
      <span style="color:var(--text-muted);font-size:0.9rem">${user.role === 'admin' ? '🔐 Administrador' : '👤 Usuario'}</span>
    </div>

    <div class="client-info-grid" style="margin-bottom:1.5rem">
      <div class="client-info-item">
        <label>Correo Electrónico</label>
        <strong>${user.email}</strong>
      </div>
      <div class="client-info-item">
        <label>WhatsApp</label>
        <strong>${whatsappDisplay}</strong>
      </div>
      <div class="client-info-item">
        <label>Fecha de Registro</label>
        <strong>${user.registeredAt ? new Date(user.registeredAt).toLocaleString('es-ES') : '—'}</strong>
      </div>
      <div class="client-info-item">
        <label>Pedidos Realizados</label>
        <strong>${orders.length}</strong>
      </div>
    </div>

    ${orders.length > 0 ? `
    <div class="order-detail-section">
      <h4>Historial de Pedidos</h4>
      <div style="background:var(--bg-secondary);border-radius:var(--radius);padding:1rem;border:1px solid var(--border-color);max-height:150px;overflow-y:auto">
        ${[...orders].reverse().map(o => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:0.4rem 0;border-bottom:1px solid var(--border-color)">
            <span style="font-size:0.85rem">${o.games.map(g => g.title).join(', ')}</span>
            <div style="display:flex;gap:0.5rem;align-items:center">
              <span class="status-badge ${statusClass[o.status] || 'status-unpaid'}" style="font-size:0.7rem">${statusLabel[o.status] || o.status}</span>
              <span class="text-primary" style="font-weight:700;font-size:0.85rem">$${o.total.toFixed(2)}</span>
            </div>
          </div>
        `).join('')}
      </div>
    </div>` : ''}

    <div id="adminUserNewPassBox" class="hidden" style="background:rgba(0,240,255,0.08);border:1px solid var(--primary);border-radius:var(--radius);padding:1rem;margin-bottom:1rem;text-align:center">
      <p style="color:var(--text-muted);font-size:0.85rem;margin-bottom:0.5rem"><i class="fa-solid fa-key"></i> Nueva contraseña generada:</p>
      <div id="adminUserNewPassValue" style="font-size:1.4rem;font-weight:800;color:var(--primary);letter-spacing:3px;padding:0.5rem;background:var(--bg-secondary);border-radius:8px"></div>
      <p style="color:var(--text-muted);font-size:0.8rem;margin-top:0.5rem">Comparte esta contraseña con el usuario de forma segura.</p>
    </div>

    <div style="display:flex;gap:0.8rem;flex-wrap:wrap;margin-top:1rem">
      <button class="btn btn-outline" style="flex:1" onclick="adminResetPassword(${user.id})">
        <i class="fa-solid fa-key"></i> Resetear Contraseña
      </button>
      ${!isSelf && user.role !== 'admin' ? `
      <button class="btn btn-danger" style="flex:1" onclick="deleteAdminUser(${user.id})">
        <i class="fa-solid fa-trash"></i> Eliminar Usuario
      </button>` : `
      <button class="btn btn-danger" style="flex:1;opacity:0.4;cursor:not-allowed" disabled title="No puedes eliminar admins o tu propia cuenta">
        <i class="fa-solid fa-shield"></i> Cuenta Protegida
      </button>`}
    </div>
  `;

  document.getElementById('adminUserDetailModal').classList.add('active');
};

// ==========================================================
// NUEVO #3 — Admin Panel: Eliminar Usuario
// ==========================================================
window.deleteAdminUser = function(userId) {
  const users = DB.getUsers();
  const user = users.find(u => u.id === userId);
  if (!user) return;

  // Safety: don't delete admin or self
  const currentUser = DB.getCurrentUser();
  if (user.role === 'admin') {
    showToast('No se puede eliminar una cuenta de administrador', 'error');
    return;
  }
  if (currentUser && user.id === currentUser.id) {
    showToast('No puedes eliminar tu propia cuenta', 'error');
    return;
  }

  // Double confirm
  if (!confirm(`⚠️ ¿Eliminar permanentemente al usuario "${user.name}" (${user.email})?\n\nSu correo quedará libre para un nuevo registro.`)) return;

  // Remove from users array
  const updatedUsers = users.filter(u => u.id !== userId);
  DB.saveUsers(updatedUsers);

  // Close modal if open
  closeAllModals();

  showToast(`Usuario "${user.name}" eliminado. El correo ${user.email} queda libre.`, 'success');
  renderAdminUsers();
};

// ==========================================================
// NUEVO #4 — Admin Panel: Reseteo de Contraseña
// ==========================================================
window.adminResetPassword = function(userId) {
  const users = DB.getUsers();
  const idx = users.findIndex(u => u.id === userId);
  if (idx === -1) return;

  // Generate random 8-char password
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let newPass = '';
  for (let i = 0; i < 8; i++) {
    newPass += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  // Save to DB
  users[idx].password = newPass;
  users[idx].passwordResetAt = new Date().toISOString();
  DB.saveUsers(users);

  // Show in modal
  const box = document.getElementById('adminUserNewPassBox');
  const val = document.getElementById('adminUserNewPassValue');
  if (box && val) {
    val.textContent = newPass;
    box.classList.remove('hidden');
  }

  showToast('✅ Contraseña reseteada. Comparte la nueva contraseña con el usuario.', 'success');
};

// Ensure the users tab wires into the setupAdminTabs system by adding to existing handler
// We patch by overriding the custom tab logic for 'users' and 'featured' inside the existing
// DOMContentLoaded flow safely
(function patchAdminTabsForNewTabs() {
  // Wait for DOM
  document.addEventListener('DOMContentLoaded', () => {
    // Re-listen on the two new tab buttons (games/today/history/payments already set up)
    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tabName = btn.dataset.adminTab;
        if (tabName === 'users') renderAdminUsers();
        if (tabName === 'featured') loadFeaturedConfig();
      });
    });

    // Wire save featured button
    document.getElementById('saveFeaturedBtn')?.addEventListener('click', saveFeaturedConfig);

    // Wire close modal for user detail modal
    document.querySelectorAll('#adminUserDetailModal .close-modal').forEach(btn => {
      btn.addEventListener('click', closeAllModals);
    });
    document.getElementById('adminUserDetailModal')?.addEventListener('click', (e) => {
      if (e.target === document.getElementById('adminUserDetailModal')) closeAllModals();
    });
  });
})();

// ==========================================================
// NUEVO #5-8 — Featured / Lanzamiento Destacado
// ==========================================================

// Storage key & default config
const FEATURED_KEY = 'ds_featured';
function getDefaultFeatured() {
  return {
    badge: '¡Lanzamiento Destacado!',
    title: 'CYBER<span class="text-glow">STRIKE</span> 2077',
    titlePlain: 'CYBER STRIKE 2077',
    desc: 'El futuro es ahora. Experimenta el juego de rol más inmersivo con gráficos de nueva generación y una historia que te atrapará de principio a fin.',
    trailerUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    gameId: 1,
    buyLabel: 'Comprar Ahora - $59.99'
  };
}

function getFeaturedConfig() {
  try {
    const stored = localStorage.getItem(FEATURED_KEY);
    if (stored) return { ...getDefaultFeatured(), ...JSON.parse(stored) };
  } catch(e) {}
  return getDefaultFeatured();
}

function saveFeaturedToStorage(config) {
  localStorage.setItem(FEATURED_KEY, JSON.stringify(config));
}

/** Apply featured config to the hero DOM */
function loadFeaturedHero() {
  const config = getFeaturedConfig();

  const badge = document.getElementById('heroBadge');
  const title = document.getElementById('heroTitle');
  const desc = document.getElementById('heroDesc');
  const buyLabel = document.getElementById('heroBuyLabel');

  if (badge) badge.textContent = config.badge || '¡Lanzamiento Destacado!';
  if (title) title.innerHTML = config.title || 'CYBER<span class="text-glow">STRIKE</span> 2077';
  if (desc) desc.textContent = config.desc || '';
  if (buyLabel) buyLabel.textContent = config.buyLabel || 'Comprar Ahora';
}

/** Populate the admin form for featured */
function loadFeaturedConfig() {
  const config = getFeaturedConfig();

  const badgeEl = document.getElementById('featuredBadge');
  const titleEl = document.getElementById('featuredTitle');
  const descEl = document.getElementById('featuredDesc');
  const trailerEl = document.getElementById('featuredTrailerUrl');
  const buyLabelEl = document.getElementById('featuredBuyLabel');
  const gameIdEl = document.getElementById('featuredGameId');
  const feedbackEl = document.getElementById('featuredGameIdFeedback');

  if (badgeEl) badgeEl.value = config.badge || '';
  if (titleEl) titleEl.value = config.titlePlain || (config.title || '').replace(/<[^>]+>/g, '');
  if (descEl) descEl.value = config.desc || '';
  if (trailerEl) trailerEl.value = config.trailerUrl || '';
  if (buyLabelEl) buyLabelEl.value = config.buyLabel || '';

  // Show the numeric ID
  if (gameIdEl) {
    gameIdEl.value = config.numericGameId ? formatGameId(config.numericGameId) : '';
  }
  if (feedbackEl) feedbackEl.style.display = 'none';

  // Wire live validation on the ID field
  if (gameIdEl && !gameIdEl.dataset.hasListener) {
    gameIdEl.dataset.hasListener = 'true';
    gameIdEl.addEventListener('input', () => {
      const raw = gameIdEl.value.replace(/\D/g, '');
      gameIdEl.value = raw.substring(0, 6);
      validateFeaturedGameIdField();
    });
  }
}

/** Validate the numeric ID field visually */
function validateFeaturedGameIdField() {
  const gameIdEl = document.getElementById('featuredGameId');
  const feedbackEl = document.getElementById('featuredGameIdFeedback');
  if (!gameIdEl || !feedbackEl) return null;

  const rawVal = gameIdEl.value.trim();
  feedbackEl.style.display = 'block';

  if (!rawVal) {
    feedbackEl.style.display = 'none';
    gameIdEl.style.borderColor = '';
    return null;
  }

  if (rawVal.length < 6) {
    feedbackEl.innerHTML = '<i class="fa-solid fa-circle-exclamation" style="color:var(--warning)"></i> El ID debe tener 6 dígitos';
    feedbackEl.style.color = 'var(--warning)';
    gameIdEl.style.borderColor = 'var(--warning)';
    return null;
  }

  const foundGame = findGameByNumericId(rawVal);
  if (foundGame) {
    feedbackEl.innerHTML = `<i class="fa-solid fa-circle-check" style="color:var(--success)"></i> Juego encontrado: <strong>${foundGame.title}</strong> — $${foundGame.price.toFixed(2)}`;
    feedbackEl.style.color = 'var(--success)';
    gameIdEl.style.borderColor = 'var(--success)';
    return foundGame;
  } else {
    feedbackEl.innerHTML = '<i class="fa-solid fa-circle-xmark" style="color:var(--danger)"></i> No existe ningún juego con ese ID';
    feedbackEl.style.color = 'var(--danger)';
    gameIdEl.style.borderColor = 'var(--danger)';
    return null;
  }
}

/** Save admin featured form → localStorage → update hero */
function saveFeaturedConfig() {
  const badgeVal = document.getElementById('featuredBadge')?.value.trim() || '¡Lanzamiento Destacado!';
  const titleVal = document.getElementById('featuredTitle')?.value.trim() || 'CYBER STRIKE 2077';
  const descVal = document.getElementById('featuredDesc')?.value.trim() || '';
  const trailerVal = document.getElementById('featuredTrailerUrl')?.value.trim() || '';
  const buyLabelVal = document.getElementById('featuredBuyLabel')?.value.trim() || 'Comprar Ahora';
  const gameIdRaw = (document.getElementById('featuredGameId')?.value || '').trim();

  // Validate game ID if provided
  let numericGameId = null;
  let resolvedGameId = null;
  if (gameIdRaw) {
    if (gameIdRaw.length < 6) {
      showToast('⚠️ El ID del juego debe tener exactamente 6 dígitos', 'error');
      return;
    }
    const foundGame = findGameByNumericId(gameIdRaw);
    if (!foundGame) {
      showToast('❌ No existe ningún juego con el ID ' + gameIdRaw + '. Verifica el ID en la lista de juegos.', 'error');
      return;
    }
    numericGameId = gameIdRaw;
    resolvedGameId = foundGame.id; // internal id for buyGame()
  }

  // Convert plain title to styled HTML (first word gets glow effect)
  const words = titleVal.split(' ');
  let styledTitle = titleVal;
  if (words.length > 1) {
    styledTitle = words[0] + '<span class="text-glow">' + words[1] + '</span>' + (words.slice(2).length ? ' ' + words.slice(2).join(' ') : '');
  }

  const config = {
    badge: badgeVal,
    title: styledTitle,
    titlePlain: titleVal,
    desc: descVal,
    trailerUrl: trailerVal,
    numericGameId: numericGameId,
    gameId: resolvedGameId,
    buyLabel: buyLabelVal
  };

  saveFeaturedToStorage(config);
  loadFeaturedHero(); // Update hero immediately
  showToast('✅ Lanzamiento destacado actualizado en el banner', 'success');
}

/** Hero "Comprar Ahora" button — uses same buyGame() as game cards */
window.heroAddToCart = function() {
  const config = getFeaturedConfig();

  if (!config.gameId) {
    showToast('No hay juego asociado al banner. Configúralo en el Panel Admin → Destacado.', 'error');
    return;
  }

  const user = DB.getCurrentUser();
  if (!user) {
    showToast('Inicia sesión para comprar', 'error');
    openAuthModal();
    return;
  }

  buyGame(config.gameId);
};

/** Hero "Ver Trailer" button */
window.openHeroTrailer = function() {
  const config = getFeaturedConfig();
  const url = config.trailerUrl;

  if (!url || url === 'https://www.youtube.com/watch?v=dQw4w9WgXcQ') {
    showToast('No se ha configurado una URL de trailer. Ve al Panel Admin → Destacado.', 'error');
    return;
  }

  window.open(url, '_blank', 'noopener,noreferrer');
};

// ==========================================================
// Patch: register registeredAt on new user registration
// (Adds date to new users without touching the existing form logic)
// ==========================================================
(function patchRegisterWithDate() {
  document.addEventListener('DOMContentLoaded', () => {
    const regForm = document.getElementById('registerForm');
    if (!regForm) return;

    // We use a capture-phase listener that fires AFTER the existing one
    // to stamp the registeredAt date on the most recently added user
    regForm.addEventListener('submit', () => {
      // Use setTimeout to run after the existing submit handler saves the user
      setTimeout(() => {
        const users = DB.getUsers();
        // Find newest user without registeredAt
        const idx = users.findIndex(u => !u.registeredAt && u.role !== 'admin');
        if (idx !== -1) {
          users[idx].registeredAt = new Date().toISOString();
          DB.saveUsers(users);
          // Also update currentUser if it matches
          const cu = DB.getCurrentUser();
          if (cu && cu.id === users[idx].id) {
            localStorage.setItem('ds_currentUser', JSON.stringify(users[idx]));
          }
        }
      }, 100);
    });
  });
})();

// ==========================================================
// NUEVO — Mostrar / Ocultar Contraseña (Ojito)
// ==========================================================
window.togglePasswordVisibility = function(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const icon = btn.querySelector('i');
  if (input.type === 'password') {
    input.type = 'text';
    if (icon) {
      icon.classList.remove('fa-eye');
      icon.classList.add('fa-eye-slash');
    }
  } else {
    input.type = 'password';
    if (icon) {
      icon.classList.remove('fa-eye-slash');
      icon.classList.add('fa-eye');
    }
  }
};

