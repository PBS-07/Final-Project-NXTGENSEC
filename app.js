// NxtQR – Main Application State & Interaction Controller

// Local State Store (Pre-populated CRUD array)
let defaultInventory = [
    {
        id: '1',
        name: 'Workspace Website',
        type: 'website',
        destination: 'https://nxtqr.com/welcome',
        scans: 0,
        created: 'Jul 10, 2026',
        status: 'active',
        pattern: 'square',
        eyeStyle: 'square',
        fillStyle: 'solid',
        fgColor: '#6366F1',
        gradColor: '#06B6D4',
        bgColor: '#ffffff',
        frame: 'none',
        frameText: 'SCAN ME'
    },
    {
        id: '2',
        name: 'Office Guest WiFi',
        type: 'wifi',
        destination: 'WIFI:S:Office-WiFi-Guest;T:WPA;P:secretPass123;;',
        scans: 0,
        created: 'Jul 12, 2026',
        status: 'active',
        pattern: 'dot',
        eyeStyle: 'circle',
        fillStyle: 'gradient',
        fgColor: '#22C55E',
        gradColor: '#06B6D4',
        bgColor: '#ffffff',
        frame: 'none',
        frameText: 'CONNECT'
    },
    {
        id: '3',
        name: 'Product Catalog Flyer',
        type: 'pdf',
        destination: 'https://assets.nxtqr.link/catalog-q3.pdf',
        scans: 0,
        created: 'Jul 02, 2026',
        status: 'active',
        pattern: 'classy',
        eyeStyle: 'rounded',
        fillStyle: 'gradient',
        fgColor: '#8B5CF6',
        gradColor: '#6366F1',
        bgColor: '#ffffff',
        frame: 'banner-bottom',
        frameText: 'VIEW PDF'
    },
    {
        id: '4',
        name: 'Customer Support chat',
        type: 'whatsapp',
        destination: 'https://wa.me/15550199?text=Hello',
        scans: 0,
        created: 'Jul 15, 2026',
        status: 'paused',
        pattern: 'liquid',
        eyeStyle: 'rounded',
        fillStyle: 'solid',
        fgColor: '#F59E0B',
        gradColor: '#F59E0B',
        bgColor: '#ffffff',
        frame: 'none',
        frameText: 'SCAN ME'
    }
];

let qrInventory = JSON.parse(localStorage.getItem('nxtqr-inventory')) || defaultInventory;
if (localStorage.getItem('nxtqr-inventory')) {
    let updated = false;
    qrInventory.forEach(qr => {
        const defaultItem = defaultInventory.find(d => d.id === qr.id);
        if (defaultItem && qr.scans !== 0) {
            qr.scans = 0;
            updated = true;
        }
    });
    if (updated) {
        localStorage.setItem('nxtqr-inventory', JSON.stringify(qrInventory));
    }
} else {
    localStorage.setItem('nxtqr-inventory', JSON.stringify(qrInventory));
}

// Active notifications data
let notifications = [
    { id: 1, text: "New scan on 'Office Guest WiFi' from Berlin, DE", time: "2 mins ago", type: "scan", unread: true },
    { id: 2, text: "Scan spike (+25%) detected on 'Product Catalog Flyer'", time: "45 mins ago", type: "alert", unread: true },
    { id: 3, text: "Logo preset configuration saved in 'Workspace Website'", time: "3 hours ago", type: "edit", unread: true },
    { id: 4, text: "Enterprise custom subdomain setup verified successfully", time: "1 day ago", type: "success", unread: false }
];

// Helper: Delete state
let deleteTargetId = null;

/* Toast Notification Utility */
window.showToastNotification = function(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    // Icon mapping
    const icons = {
        success: 'check-circle',
        info: 'info',
        warning: 'alert-triangle',
        danger: 'trash-2'
    };
    const icon = icons[type] || 'info';

    toast.innerHTML = `
        <i data-lucide="${icon}"></i>
        <span>${message}</span>
    `;
    
    container.appendChild(toast);
    lucide.createIcons(); // Render SVG inside toast

    // Fade out and remove
    setTimeout(() => {
        toast.classList.add('removing');
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    }, 3000);
};

/* Tab Views Management */
function switchTab(tabName) {
    // Update Sidebar active state
    document.querySelectorAll('.sidebar-menu .menu-item').forEach(item => {
        if (item.getAttribute('data-tab') === tabName) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    // Toggle visible panes
    document.querySelectorAll('.page-pane').forEach(pane => {
        if (pane.id === `pane-${tabName}`) {
            pane.classList.add('active');
        } else {
            pane.classList.remove('active');
        }
    });

    // Close any active menus/overlays on tab switch
    closeAllDropdowns();
}

/* Dropdown toggles */
function closeAllDropdowns() {
    document.querySelectorAll('.nav-dropdown').forEach(d => d.classList.remove('active'));
}

function initDropdownControls() {
    const notifBtn = document.getElementById('notification-bell-btn');
    const notifDropdown = document.getElementById('notifications-dropdown');
    const profileBtn = document.getElementById('profile-dropdown-btn');
    const profileDropdown = document.getElementById('profile-dropdown');

    if (notifBtn && notifDropdown) {
        notifBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            profileDropdown.classList.remove('active');
            notifDropdown.classList.toggle('active');
        });
    }

    if (profileBtn && profileDropdown) {
        profileBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            notifDropdown.classList.remove('active');
            profileDropdown.classList.toggle('active');
        });
    }

    // Close on click outside
    document.addEventListener('click', () => {
        closeAllDropdowns();
    });

    // Avoid closing when clicking inside dropdowns
    document.querySelectorAll('.nav-dropdown').forEach(d => {
        d.addEventListener('click', (e) => e.stopPropagation());
    });
}

/* Collapsible Sidebar Controls */
function initSidebarControls() {
    const sidebar = document.getElementById('sidebar');
    const collapseBtn = document.getElementById('sidebar-collapse-btn');
    const mobileToggleBtn = document.getElementById('mobile-menu-toggle');

    if (collapseBtn && sidebar) {
        collapseBtn.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
        });
    }

    if (mobileToggleBtn && sidebar) {
        mobileToggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            sidebar.classList.toggle('mobile-active');
        });
        
        // Hide sidebar when clicking anywhere on main body (mobile view)
        document.querySelector('.main-content').addEventListener('click', () => {
            sidebar.classList.remove('mobile-active');
        });
    }
}

/* Command Palette (Raycast Style) Controls */
function initCommandPalette() {
    const trigger = document.getElementById('nav-search-trigger');
    const overlay = document.getElementById('command-palette-overlay');
    const searchInput = document.getElementById('palette-search');

    if (!overlay) return;

    const openPalette = () => {
        overlay.classList.add('active');
        if (searchInput) {
            searchInput.value = '';
            setTimeout(() => searchInput.focus(), 100);
        }
        filterPaletteResults('');
    };

    const closePalette = () => {
        overlay.classList.remove('active');
    };

    if (trigger) {
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            openPalette();
        });
    }

    // Listen to keyboard shortcuts (Ctrl+K or '/' to open, Esc to close)
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey && e.key.toLowerCase() === 'k') || e.key === '/') {
            e.preventDefault();
            openPalette();
        }
        if (e.key === 'Escape') {
            closePalette();
        }
    });

    // Close on overlay clicking
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closePalette();
    });

    // Handle interactive palette filtering
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            filterPaletteResults(e.target.value.toLowerCase());
        });
    }

    // Handle clicks on result elements
    document.querySelectorAll('.palette-item').forEach(item => {
        item.addEventListener('click', (e) => {
            const action = e.currentTarget.getAttribute('data-action');
            const target = e.currentTarget.getAttribute('data-target');
            const type = e.currentTarget.getAttribute('data-type');
            
            closePalette();
            
            if (action === 'navigate') {
                switchTab(target);
            } else if (action === 'quick-qr') {
                designerState.id = Date.now().toString();
                switchTab('qr-designer');
                // Trigger designer segments activation
                const segBtn = document.querySelector(`.qr-type-segmented .seg-btn[data-type-seg="${type}"]`);
                if (segBtn) segBtn.click();
            } else if (action === 'theme-toggle') {
                document.getElementById('theme-toggle-btn').click();
            }
        });
    });
}

function filterPaletteResults(query) {
    const items = document.querySelectorAll('.palette-item');
    let hasResults = false;

    items.forEach(item => {
        const text = item.innerText.toLowerCase();
        if (text.includes(query)) {
            item.style.display = 'flex';
            hasResults = true;
        } else {
            item.style.display = 'none';
        }
    });

    // Hide empty header groups
    document.querySelectorAll('.results-group').forEach(group => {
        const visibleItems = group.querySelectorAll('.palette-item:not([style*="display: none"])');
        if (visibleItems.length === 0) {
            group.style.display = 'none';
        } else {
            group.style.display = 'block';
        }
    });
}

/* Renders Table & Inventory list dynamically */
function renderQRGrids() {
    const tableBody = document.getElementById('qr-table-body');
    const inventoryGrid = document.getElementById('qr-inventory-grid');
    
    // 1. Render Dashboard Main Table rows
    if (tableBody) {
        tableBody.innerHTML = '';
        qrInventory.forEach(qr => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <div class="qr-details-cell">
                        <div class="qr-icon-avatar">
                            <canvas id="mini-canvas-table-${qr.id}" width="32" height="32"></canvas>
                        </div>
                        <div class="qr-meta-wrap">
                            <span class="qr-title">${qr.name}</span>
                            <a href="${getQRContentForEncoding(qr.destination, qr.id)}" target="_blank" class="qr-short-url" style="text-decoration: none; color: inherit;">nxtqr.link/${qr.id}</a>
                        </div>
                    </div>
                </td>
                <td>
                    <span class="badge-type bg-primary-glow text-primary">${qr.type}</span>
                </td>
                <td>
                    <span class="text-muted" style="max-width: 180px; display: inline-block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${qr.destination}</span>
                </td>
                <td class="val">${qr.scans.toLocaleString()}</td>
                <td class="text-muted">${qr.created}</td>
                <td>
                    <span class="badge-status ${qr.status}">${qr.status}</span>
                </td>
                <td>
                    <div class="actions-cell-wrap">
                        <button class="btn-icon edit-action" data-id="${qr.id}" title="Edit Customizer"><i data-lucide="edit-3"></i></button>
                        <button class="btn-icon duplicate-action" data-id="${qr.id}" title="Duplicate QR"><i data-lucide="copy"></i></button>
                        <button class="btn-icon delete-action-btn delete-action" data-id="${qr.id}" title="Delete Campaign"><i data-lucide="trash-2"></i></button>
                    </div>
                </td>
            `;
            tableBody.appendChild(tr);
        });
    }

    // 2. Render My QRs Grid (Tab 2)
    if (inventoryGrid) {
        inventoryGrid.innerHTML = '';
        qrInventory.forEach(qr => {
            const card = document.createElement('div');
            card.className = 'inventory-card glow-card glass-card';
            card.innerHTML = `
                <div class="card-glow"></div>
                <div class="inv-card-header">
                    <span class="badge-type bg-primary-glow text-primary">${qr.type}</span>
                    <span class="badge-status ${qr.status}">${qr.status}</span>
                </div>
                <div class="inv-card-qr-box">
                    <canvas id="mini-canvas-grid-${qr.id}" width="120" height="120"></canvas>
                </div>
                <div class="inv-card-meta">
                    <h3>${qr.name}</h3>
                    <p class="text-muted">${qr.destination}</p>
                </div>
                <div class="inv-card-stats">
                    <div class="inv-stat-item">
                        <span class="label">Scans</span>
                        <span class="val">${qr.scans.toLocaleString()}</span>
                    </div>
                    <div class="inv-stat-item">
                        <span class="label">Created</span>
                        <span class="val" style="font-size:11px;">${qr.created}</span>
                    </div>
                </div>
                <div class="inv-card-actions">
                    <button class="btn btn-outline edit-action" data-id="${qr.id}"><i data-lucide="edit-3"></i><span>Edit</span></button>
                    <button class="btn-icon delete-action-btn delete-action" data-id="${qr.id}"><i data-lucide="trash-2"></i></button>
                </div>
            `;
            inventoryGrid.appendChild(card);
        });
    }

    // Replace data-lucide icons
    lucide.createIcons();
    
    // Draw mini QR canvases inside grid boxes and table avatars
    qrInventory.forEach(qr => {
        // Table canvas
        const tableCanvas = document.getElementById(`mini-canvas-table-${qr.id}`);
        if (tableCanvas) drawMiniQR(tableCanvas, qr.destination, qr.fgColor, qr.bgColor, qr.id);
        
        // Grid card canvas
        const gridCanvas = document.getElementById(`mini-canvas-grid-${qr.id}`);
        if (gridCanvas) drawMiniQR(gridCanvas, qr.destination, qr.fgColor, qr.bgColor, qr.id);
    });

    // Rebind Action Clicks
    setupTableActionListeners();
    
    // Recalculate and update dashboard KPI cards
    updateDashboardStats();

    // Re-initialize dynamic charts to reflect updated counts
    if (typeof initSourcesChart === 'function') {
        initSourcesChart();
    }
}

// Helper function to draw micro QR code indicators
function drawMiniQR(canvas, content, fgColor, bgColor, id) {
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    ctx.clearRect(0, 0, size, size);
    
    // Fill white/background
    ctx.fillStyle = bgColor || '#ffffff';
    ctx.fillRect(0, 0, size, size);

    try {
        let finalContent = content || 'https://nxtqr.com';
        if (typeof getQRContentForEncoding === 'function') {
            finalContent = getQRContentForEncoding(finalContent, id);
        }
        
        const textLen = finalContent.length;
        let typeNum = 2;
        if (textLen > 120) typeNum = 10;
        else if (textLen > 70) typeNum = 7;
        else if (textLen > 32) typeNum = 5;
        
        const qr = qrcode(typeNum, 'M');
        qr.addData(finalContent);
        qr.make();
        
        const count = qr.getModuleCount();
        const cell = size / count;
        
        ctx.fillStyle = fgColor || '#6366F1';
        for (let r = 0; r < count; r++) {
            for (let c = 0; c < count; c++) {
                if (qr.isDark(r, c)) {
                    ctx.fillRect(c * cell, r * cell, cell + 0.3, cell + 0.3);
                }
            }
        }
    } catch(e) {
        // fail gracefully with a tiny mock drawing
        ctx.fillStyle = fgColor || '#6366F1';
        ctx.fillRect(4, 4, size - 8, size - 8);
    }
}

/* Dynamic Notification bell & Dropdown rendering */
function renderNotifications() {
    const listEl = document.getElementById('notifications-list');
    const badgeEl = document.getElementById('notification-badge');
    
    if (!listEl) return;
    listEl.innerHTML = '';
    
    let unreadCount = 0;

    notifications.forEach(n => {
        if (n.unread) unreadCount++;
        
        const item = document.createElement('div');
        item.className = `notification-item ${n.unread ? 'unread' : ''}`;
        
        // Dynamic icons relative to type
        let icon = 'info';
        let bgGlow = 'bg-accent-glow text-accent';
        if (n.type === 'scan') { icon = 'activity'; bgGlow = 'bg-primary-glow text-primary'; }
        else if (n.type === 'success') { icon = 'check'; bgGlow = 'bg-success-glow text-success'; }
        else if (n.type === 'alert') { icon = 'alert-triangle'; bgGlow = 'bg-warning-glow text-warning'; }
        
        item.innerHTML = `
            <div class="icon-wrap ${bgGlow}">
                <i data-lucide="${icon}"></i>
            </div>
            <div class="notif-details">
                <p>${n.text}</p>
                <span>${n.time}</span>
            </div>
        `;
        listEl.appendChild(item);
    });

    if (badgeEl) {
        if (unreadCount > 0) {
            badgeEl.textContent = unreadCount;
            badgeEl.style.display = 'flex';
        } else {
            badgeEl.style.display = 'none';
        }
    }
    
    lucide.createIcons();
}

/* CRUD Button Action Listeners */
function setupTableActionListeners() {
    // 1. Delete Confirmations
    document.querySelectorAll('.delete-action').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = e.currentTarget.getAttribute('data-id');
            const targetItem = qrInventory.find(q => q.id === id);
            
            if (targetItem) {
                deleteTargetId = id;
                document.getElementById('delete-target-name').textContent = targetItem.name;
                document.getElementById('delete-modal-overlay').classList.add('active');
            }
        });
    });

    // 2. Duplicate Action
    document.querySelectorAll('.duplicate-action').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = e.currentTarget.getAttribute('data-id');
            const targetItem = qrInventory.find(q => q.id === id);
            
            if (targetItem) {
                const copyItem = {
                    ...targetItem,
                    id: Date.now().toString(),
                    name: `${targetItem.name} (Copy)`,
                    scans: 0,
                    created: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
                };
                qrInventory.push(copyItem);
                localStorage.setItem('nxtqr-inventory', JSON.stringify(qrInventory));
                renderQRGrids();
                window.showToastNotification('QR Code duplicated successfully!', 'success');
            }
        });
    });

    // 3. Edit Action: Loads QR settings back into the designer form
    document.querySelectorAll('.edit-action').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = e.currentTarget.getAttribute('data-id');
            const qr = qrInventory.find(q => q.id === id);
            
            if (qr) {
                // Set the designerState ID to track this edit session
                designerState.id = qr.id;

                // Switch segment active class
                document.querySelectorAll('.qr-type-segmented .seg-btn').forEach(b => {
                    if (b.getAttribute('data-type-seg') === qr.type) {
                        b.classList.add('active');
                    } else {
                        b.classList.remove('active');
                    }
                });

                // Set content values
                if (qr.type === 'website') {
                    document.getElementById('input-website-url').value = qr.destination;
                } else if (qr.type === 'wifi') {
                    // WIFI:S:SSID;T:ENC;P:PASS;;
                    const matches = qr.destination.match(/WIFI:S:(.*?);T:(.*?);P:(.*?);;/);
                    if (matches) {
                        document.getElementById('input-wifi-ssid').value = matches[1];
                        document.getElementById('input-wifi-enc').value = matches[2];
                        document.getElementById('input-wifi-pass').value = matches[3];
                    }
                } else if (qr.type === 'whatsapp') {
                    // https://wa.me/num?text=message
                    const matches = qr.destination.match(/wa\.me\/(.*?)\?text=(.*)/);
                    if (matches) {
                        document.getElementById('input-wa-num').value = matches[1];
                        document.getElementById('input-wa-text').value = decodeURIComponent(matches[2]);
                    }
                } else if (qr.type === 'upi') {
                    // upi://pay?pa=vpa&pn=name&am=amount
                    const matches = qr.destination.match(/pa=(.*?)&pn=(.*?)(&am=(.*?))?&cu/);
                    if (matches) {
                        document.getElementById('input-upi-id').value = matches[1];
                        document.getElementById('input-upi-name').value = decodeURIComponent(matches[2]);
                        document.getElementById('input-upi-amount').value = matches[4] || '';
                    }
                }

                // General labels
                document.getElementById('input-qr-label-name').value = qr.name;

                // Sync Pattern active card
                document.querySelectorAll('.option-patterns .opt-card').forEach(c => {
                    if (c.getAttribute('data-pattern-val') === qr.pattern) c.classList.add('active');
                    else c.classList.remove('active');
                });

                // Sync Eyes active card
                document.querySelectorAll('.option-eyes .opt-card').forEach(c => {
                    if (c.getAttribute('data-eye-val') === qr.eyeStyle) c.classList.add('active');
                    else c.classList.remove('active');
                });

                // Colors sync
                document.querySelectorAll('.fill-type-seg .seg-btn').forEach(b => {
                    if (b.getAttribute('data-fill-type') === qr.fillStyle) b.classList.add('active');
                    else b.classList.remove('active');
                });

                document.getElementById('color-qr-fg').value = qr.fgColor;
                document.getElementById('color-qr-bg').value = qr.bgColor;
                document.getElementById('color-qr-grad').value = qr.gradColor || '#6366F1';

                // Sync Frame active card
                document.querySelectorAll('.option-frames .opt-card').forEach(c => {
                    if (c.getAttribute('data-frame-val') === qr.frame) c.classList.add('active');
                    else c.classList.remove('active');
                });
                document.getElementById('input-frame-text').value = qr.frameText;

                // Fire customizer redraw
                if (window.updateDesignerStateFromUI) {
                    window.updateDesignerStateFromUI();
                }

                // Switch to designer tab
                switchTab('qr-designer');
                window.showToastNotification('Campaign settings loaded into designer!', 'info');
            }
        });
    });
}

function initCRUDControls() {
    // Cancel Delete modal button
    const cancelDeleteBtn = document.getElementById('btn-delete-cancel');
    const confirmDeleteBtn = document.getElementById('btn-delete-confirm');
    const deleteModal = document.getElementById('delete-modal-overlay');

    if (cancelDeleteBtn && deleteModal) {
        cancelDeleteBtn.addEventListener('click', () => {
            deleteModal.classList.remove('active');
            deleteTargetId = null;
        });
    }

    if (confirmDeleteBtn && deleteModal) {
        confirmDeleteBtn.addEventListener('click', () => {
            if (deleteTargetId) {
                qrInventory = qrInventory.filter(q => q.id !== deleteTargetId);
                localStorage.setItem('nxtqr-inventory', JSON.stringify(qrInventory));
                renderQRGrids();
                deleteModal.classList.remove('active');
                deleteTargetId = null;
                window.showToastNotification('QR Code campaign deleted.', 'danger');
            }
        });
    }

    // Modal click out to close
    if (deleteModal) {
        deleteModal.addEventListener('click', (e) => {
            if (e.target === deleteModal) {
                deleteModal.classList.remove('active');
                deleteTargetId = null;
            }
        });
    }

    // Dashboard View All button (transitions to My QR Codes tab)
    const viewAllBtn = document.getElementById('btn-view-all-qrs');
    if (viewAllBtn) {
        viewAllBtn.addEventListener('click', () => {
            switchTab('qr-codes');
        });
    }

    // Dashboard Create buttons
    const createBtnDash = document.getElementById('btn-create-qr-dash');
    const createBtnCodes = document.getElementById('btn-create-qr-tab-nav');
    
    const navToDesigner = () => {
        // Assign a new ID for new creations
        designerState.id = Date.now().toString();
        // Clear designer name to blank for fresh start
        document.getElementById('input-qr-label-name').value = 'Workspace Web Link';
        document.getElementById('input-website-url').value = 'https://';
        if (window.updateDesignerStateFromUI) {
            window.updateDesignerStateFromUI();
        }
        switchTab('qr-designer');
    };

    if (createBtnDash) createBtnDash.addEventListener('click', navToDesigner);
    if (createBtnCodes) createBtnCodes.addEventListener('click', navToDesigner);

    // Logout button triggers
    const sidebarLogout = document.getElementById('logout-trigger');
    const dropdownLogout = document.getElementById('logout-menu-btn');
    
    const handleLogout = (e) => {
        e.preventDefault();
        window.showToastNotification('Signing out from NxtQR workspace...', 'info');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 800);
    };

    if (sidebarLogout) sidebarLogout.addEventListener('click', handleLogout);
    if (dropdownLogout) dropdownLogout.addEventListener('click', handleLogout);
}

/* Event listeners for General Quick Actions (Dashboard Grid side pane) */
function initQuickActions() {
    document.querySelectorAll('.qa-item').forEach(item => {
        item.addEventListener('click', (e) => {
            const qrType = e.currentTarget.getAttribute('data-qr-type');
            
            // Assign a new ID for the new creation
            designerState.id = Date.now().toString();
            
            // Switch tabs
            switchTab('qr-designer');
            
            // Select type segmented button
            const segBtn = document.querySelector(`.qr-type-segmented .seg-btn[data-type-seg="${qrType}"]`);
            if (segBtn) {
                segBtn.click();
            }
        });
    });
}

/* Notification Actions */
function initNotificationActions() {
    const markReadBtn = document.getElementById('mark-all-read');
    if (markReadBtn) {
        markReadBtn.addEventListener('click', () => {
            notifications.forEach(n => n.unread = false);
            renderNotifications();
            window.showToastNotification('All notifications marked as read', 'success');
        });
    }
}

/* General Layout Menu Items Switch listeners */
function initNavigationEvents() {
    document.querySelectorAll('.sidebar-menu .menu-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const tabName = e.currentTarget.getAttribute('data-tab');
            if (tabName) {
                switchTab(tabName);
            }
        });
    });

    // Profile dropdown links sync
    document.querySelectorAll('.profile-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetTab = e.currentTarget.getAttribute('data-tab-link');
            if (targetTab) {
                switchTab(targetTab);
            }
        });
    });
}

/* Global search inventory filtering (Dashboard & My QR codes tabs) */
function initSearchFilters() {
    // Inventory Grid search filter
    const inventorySearch = document.getElementById('inventory-search-input');
    const filterType = document.getElementById('filter-type');
    const filterStatus = document.getElementById('filter-status');
    const filterSort = document.getElementById('filter-sort');

    const filterInventory = () => {
        const query = inventorySearch ? inventorySearch.value.toLowerCase() : '';
        const type = filterType ? filterType.value : 'all';
        const status = filterStatus ? filterStatus.value : 'all';
        const sort = filterSort ? filterSort.value : 'newest';

        let filtered = qrInventory.filter(qr => {
            const matchesQuery = qr.name.toLowerCase().includes(query) || qr.destination.toLowerCase().includes(query);
            const matchesType = type === 'all' || qr.type === type;
            const matchesStatus = status === 'all' || qr.status === status;
            return matchesQuery && matchesType && matchesStatus;
        });

        // Apply Sorting
        if (sort === 'newest') {
            // Keep original order/id base since they are chronologically ordered
            filtered.sort((a, b) => b.id.localeCompare(a.id));
        } else if (sort === 'scans-desc') {
            filtered.sort((a, b) => b.scans - a.scans);
        } else if (sort === 'name-asc') {
            filtered.sort((a, b) => a.name.localeCompare(b.name));
        }

        // Render filtered grid list
        const grid = document.getElementById('qr-inventory-grid');
        if (grid) {
            grid.innerHTML = '';
            if (filtered.length === 0) {
                grid.innerHTML = `
                    <div class="glass-card p-4 text-center col-span-2" style="width: 100%; grid-column: 1 / -1;">
                        <p class="text-muted">No matching QR campaign links found.</p>
                    </div>
                `;
            } else {
                filtered.forEach(qr => {
                    const card = document.createElement('div');
                    card.className = 'inventory-card glow-card glass-card';
                    card.innerHTML = `
                        <div class="card-glow"></div>
                        <div class="inv-card-header">
                            <span class="badge-type bg-primary-glow text-primary">${qr.type}</span>
                            <span class="badge-status ${qr.status}">${qr.status}</span>
                        </div>
                        <div class="inv-card-qr-box">
                            <canvas id="mini-canvas-grid-${qr.id}" width="120" height="120"></canvas>
                        </div>
                        <div class="inv-card-meta">
                            <h3>${qr.name}</h3>
                            <p class="text-muted">${qr.destination}</p>
                        </div>
                        <div class="inv-card-stats">
                            <div class="inv-stat-item">
                                <span class="label">Scans</span>
                                <span class="val">${qr.scans.toLocaleString()}</span>
                            </div>
                            <div class="inv-stat-item">
                                <span class="label">Created</span>
                                <span class="val" style="font-size:11px;">${qr.created}</span>
                            </div>
                        </div>
                        <div class="inv-card-actions">
                            <button class="btn btn-outline edit-action" data-id="${qr.id}"><i data-lucide="edit-3"></i><span>Edit</span></button>
                            <button class="btn-icon delete-action-btn delete-action" data-id="${qr.id}"><i data-lucide="trash-2"></i></button>
                        </div>
                    `;
                    grid.appendChild(card);
                });
                
                lucide.createIcons();
                
                // Draw canvas grids
                filtered.forEach(qr => {
                    const gridCanvas = document.getElementById(`mini-canvas-grid-${qr.id}`);
                    if (gridCanvas) drawMiniQR(gridCanvas, qr.destination, qr.fgColor, qr.bgColor);
                });
                
                setupTableActionListeners();
            }
        }
    };

    if (inventorySearch) inventorySearch.addEventListener('input', filterInventory);
    if (filterType) filterType.addEventListener('change', filterInventory);
    if (filterStatus) filterStatus.addEventListener('change', filterInventory);
    if (filterSort) filterSort.addEventListener('change', filterInventory);

    // Dashboard table search filter
    const tableSearch = document.getElementById('table-search-input');
    if (tableSearch) {
        tableSearch.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const rows = document.querySelectorAll('#qr-table-body tr');
            
            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                if (text.includes(query)) {
                    row.style.display = 'table-row';
                } else {
                    row.style.display = 'none';
                }
            });
        });
    }
}

/* Light / Dark Mode Toggle Controls */
function initThemeToggle() {
    const btn = document.getElementById('theme-toggle-btn');
    if (!btn) return;

    btn.addEventListener('click', () => {
        const body = document.body;
        const isDark = body.getAttribute('data-theme') !== 'light';
        
        if (isDark) {
            body.setAttribute('data-theme', 'light');
            btn.querySelector('.dark-icon').classList.add('hide');
            btn.querySelector('.light-icon').classList.remove('hide');
            window.showToastNotification('Switched to clean Light theme context', 'info');
        } else {
            body.removeAttribute('data-theme');
            btn.querySelector('.light-icon').classList.add('hide');
            btn.querySelector('.dark-icon').classList.remove('hide');
            window.showToastNotification('Switched to premium Dark neon context', 'info');
        }
        
        // Re-draw designer canvas so backgrounds load cleanly relative to global variables if changed
        if (window.updateDesignerStateFromUI) {
            window.updateDesignerStateFromUI();
        }
    });
}

/* Copy social link text to clipboard */
function initProfileSocialCopy() {
    const copyBtns = document.querySelectorAll('.copy-social-btn');
    copyBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const text = e.currentTarget.getAttribute('data-copy');
            if (text) {
                navigator.clipboard.writeText(text).then(() => {
                    window.showToastNotification('Copied to clipboard!', 'success');
                }).catch(err => {
                    console.error('Failed to copy text: ', err);
                });
            }
        });
    });
}

// Initializing script
document.addEventListener('DOMContentLoaded', () => {
    initNavigationEvents();
    initDropdownControls();
    initSidebarControls();
    initCommandPalette();
    initCRUDControls();
    initQuickActions();
    initNotificationActions();
    initSearchFilters();
    initThemeToggle();
    initProfileSocialCopy();
    
    // Fetch active port dynamically
    fetch('active_port.txt')
        .then(r => r.text())
        .then(portText => {
            const port = portText.trim();
            if (port) {
                localStorage.setItem('nxtqr-active-port', port);
            }
        })
        .catch(err => console.log('Using window.location.port as fallback'));

    // Core Renderings
    renderQRGrids();
    renderNotifications();
    initBusinessCardCreator();
    
    // File Manager, Team & Settings
    initFileManager();
    initTeamWorkspace();
    initWorkspaceSettings();

    // Start polling scan counts in real time
    startScanPolling();
});

/* Digital Business Card Creator Logic */
function initBusinessCardCreator() {
    const firstInput = document.getElementById('vc-input-first');
    const lastInput = document.getElementById('vc-input-last');
    const titleInput = document.getElementById('vc-input-title');
    const orgInput = document.getElementById('vc-input-org');
    const bioInput = document.getElementById('vc-input-bio');
    const emailInput = document.getElementById('vc-input-email');
    const phoneInput = document.getElementById('vc-input-phone');
    const webInput = document.getElementById('vc-input-web');
    const linkedinInput = document.getElementById('vc-input-linkedin');
    const githubInput = document.getElementById('vc-input-github');
    const twitterInput = document.getElementById('vc-input-twitter');

    const saveBtn = document.getElementById('btn-save-bizcard');
    const downloadBtn = document.getElementById('btn-download-vcard');

    if (!firstInput) return;

    // Load saved profile data
    let profileData = JSON.parse(localStorage.getItem('nxtqr-profile')) || {
        first: 'PATIL',
        last: 'BHAGATH SAI',
        title: 'QA Lead & Security Analyst',
        org: 'NxtGenSec Workspace',
        bio: 'Lead Quality Assurance engineer specializing in web application diagnostics, pen testing, and integration test automation.',
        email: 'patilbhagath07@gmail.com',
        phone: '+91 98765 43210',
        web: 'https://nxtqr.link/pbs07',
        linkedin: 'linkedin.com/in/pbs07',
        github: 'github.com/PBS-07',
        twitter: '@_PBS_07'
    };

    // Populate inputs
    firstInput.value = profileData.first || '';
    lastInput.value = profileData.last || '';
    titleInput.value = profileData.title || '';
    orgInput.value = profileData.org || '';
    bioInput.value = profileData.bio || '';
    emailInput.value = profileData.email || '';
    phoneInput.value = profileData.phone || '';
    webInput.value = profileData.web || '';
    linkedinInput.value = profileData.linkedin || '';
    githubInput.value = profileData.github || '';
    twitterInput.value = profileData.twitter || '';

    // Function to update preview
    const updatePreview = () => {
        const first = firstInput.value.trim();
        const last = lastInput.value.trim();
        const title = titleInput.value.trim();
        const org = orgInput.value.trim();
        const bio = bioInput.value.trim();
        const email = emailInput.value.trim();
        const phone = phoneInput.value.trim();
        const web = webInput.value.trim();
        const linkedin = linkedinInput.value.trim();
        const github = githubInput.value.trim();
        const twitter = twitterInput.value.trim();

        // Save input variables to localStorage immediately for the landing page to read
        localStorage.setItem('nxtqr-profile', JSON.stringify({
            first, last, title, org, bio, email, phone, web, linkedin, github, twitter
        }));

        // Text preview syncs
        document.getElementById('prev-name').textContent = `${first} ${last}` || 'Name Placeholder';
        document.getElementById('prev-title-org').textContent = `${title}${org ? ' • ' + org : ''}` || 'Title & Company';
        document.getElementById('prev-bio').textContent = bio || 'Bio description will be placed here...';

        // Action links
        const phoneBtn = document.getElementById('prev-btn-phone');
        const phoneLbl = document.getElementById('prev-lbl-phone');
        if (phoneBtn && phoneLbl) {
            phoneBtn.href = phone ? `tel:${phone}` : '#';
            phoneLbl.textContent = phone || 'Add Phone';
        }

        const emailBtn = document.getElementById('prev-btn-email');
        const emailLbl = document.getElementById('prev-lbl-email');
        if (emailBtn && emailLbl) {
            emailBtn.href = email ? `mailto:${email}` : '#';
            emailLbl.textContent = email || 'Add Email';
        }

        const webBtn = document.getElementById('prev-btn-web');
        if (webBtn) {
            webBtn.href = web ? (web.startsWith('http') ? web : `https://${web}`) : '#';
        }

        // Social icons
        const lBtn = document.getElementById('prev-social-linkedin');
        if (lBtn) lBtn.href = linkedin ? `https://${linkedin.replace('https://', '')}` : '#';

        const gBtn = document.getElementById('prev-social-github');
        if (gBtn) gBtn.href = github ? `https://${github.replace('https://', '')}` : '#';

        const tBtn = document.getElementById('prev-social-twitter');
        if (tBtn) tBtn.href = twitter ? `https://twitter.com/${twitter.replace('@', '')}` : '#';

        // Draw profile QR canvas pointing to landing.html?id=profile
        const profileCanvas = document.getElementById('profileQRCanvas');
        if (profileCanvas) {
            const activePort = localStorage.getItem('nxtqr-active-port') || window.location.port;
            const landingPath = `${window.location.protocol}//${window.location.hostname}${activePort ? ':' + activePort : ''}/landing.html?id=profile`;
            drawMiniQR(profileCanvas, landingPath, '#6366F1', '#ffffff');
        }
    };

    // Bind input listeners
    const inputs = [firstInput, lastInput, titleInput, orgInput, bioInput, emailInput, phoneInput, webInput, linkedinInput, githubInput, twitterInput];
    inputs.forEach(input => input.addEventListener('input', updatePreview));

    // Update preview initially
    updatePreview();

    // Download vCard (.vcf)
    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            const first = firstInput.value.trim();
            const last = lastInput.value.trim();
            const title = titleInput.value.trim();
            const org = orgInput.value.trim();
            const bio = bioInput.value.trim();
            const email = emailInput.value.trim();
            const phone = phoneInput.value.trim();
            const web = webInput.value.trim();
            const linkedin = linkedinInput.value.trim();
            const github = githubInput.value.trim();
            const twitter = twitterInput.value.trim();

            const vcardText = `BEGIN:VCARD\nVERSION:3.0\nN:${last};${first};;;\nFN:${first} ${last}\nORG:${org}\nTITLE:${title}\nTEL;TYPE=CELL:${phone}\nEMAIL;TYPE=PREF,INTERNET:${email}\nURL:${web}\nNOTE:${bio}\nURL;type=LinkedIn:https://${linkedin}\nURL;type=GitHub:https://${github}\nURL;type=Twitter:https://twitter.com/${twitter.replace('@', '')}\nEND:VCARD`;

            const blob = new Blob([vcardText], { type: 'text/vcard;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.download = `${first.toLowerCase()}-${last.toLowerCase()}-contact.vcf`;
            a.href = url;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            window.showToastNotification('vCard contact file downloaded!', 'success');
        });
    }

    // Save & Publish QR Code Campaign
    if (saveBtn) {
        saveBtn.addEventListener('click', () => {
            updatePreview(); // finalize values

            const first = firstInput.value.trim();
            const last = lastInput.value.trim();
            const activePort = localStorage.getItem('nxtqr-active-port') || window.location.port;
            const landingPath = `${window.location.protocol}//${window.location.hostname}${activePort ? ':' + activePort : ''}/landing.html?id=profile`;

            // Check if there is already an existing business card QR in the inventory
            const existingIndex = qrInventory.findIndex(q => q.type === 'vcard' && q.name.includes('Digital Business Card'));
            
            if (existingIndex !== -1) {
                // Update existing
                qrInventory[existingIndex].destination = landingPath;
                qrInventory[existingIndex].name = `${first} ${last} Digital Business Card`;
                window.showToastNotification('Business card campaign updated!', 'success');
            } else {
                // Create new
                const newQr = {
                    id: 'vcard-qr',
                    name: `${first} ${last} Digital Business Card`,
                    type: 'vcard',
                    destination: landingPath,
                    scans: 0,
                    created: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
                    status: 'active',
                    pattern: 'classy',
                    eyeStyle: 'rounded',
                    fillStyle: 'gradient',
                    fgColor: '#8B5CF6',
                    gradColor: '#6366F1',
                    bgColor: '#ffffff',
                    frame: 'none',
                    frameText: 'SCAN ME'
                };
                qrInventory.push(newQr);
                window.showToastNotification('Business card campaign published to workspace!', 'success');
            }

            // Save to localStorage
            localStorage.setItem('nxtqr-inventory', JSON.stringify(qrInventory));
            
            // Re-render grids
            renderQRGrids();
            
            // Switch tabs
            switchTab('qr-codes');
        });
    }
}

/* File Manager Logic */
let fileInventory = JSON.parse(localStorage.getItem('nxtqr-files')) || [
    { name: 'Q3-Promo-Flyer.pdf', qr: 'Q3 Dynamic Promo', size: '4.2 MB', date: 'Jul 10, 2026' },
    { name: 'Company-Brand-Logo.png', qr: 'Corporate Link QR', size: '240 KB', date: 'Jun 18, 2026' },
    { name: 'Menu-Items-List.json', qr: 'Restaurant QR', size: '12 KB', date: 'May 05, 2026' }
];

function renderFiles() {
    const container = document.getElementById('file-grid-rows-container');
    if (!container) return;
    container.innerHTML = '';
    
    if (fileInventory.length === 0) {
        container.innerHTML = `
            <div class="file-grid-row" style="grid-template-columns: 1fr; text-align: center; justify-content: center; padding: 20px;">
                <span class="text-muted">No uploaded assets in library. Click Upload File above to add assets.</span>
            </div>
        `;
        return;
    }
    
    fileInventory.forEach((f, idx) => {
        const row = document.createElement('div');
        row.className = 'file-grid-row';
        
        let icon = 'file-text';
        let colorClass = 'text-danger';
        if (f.name.endsWith('.png') || f.name.endsWith('.jpg') || f.name.endsWith('.jpeg') || f.name.endsWith('.webp')) {
            icon = 'image';
            colorClass = 'text-primary';
        } else if (f.name.endsWith('.json') || f.name.endsWith('.xml')) {
            icon = 'file-code';
            colorClass = 'text-warning';
        }
        
        row.innerHTML = `
            <div class="file-name-cell"><i data-lucide="${icon}" class="${colorClass}"></i> ${f.name}</div>
            <div>${f.qr}</div>
            <div>${f.size}</div>
            <div>${f.date}</div>
            <div class="text-right">
                <button class="btn-icon delete-file-btn" data-index="${idx}" title="Delete File"><i data-lucide="trash-2"></i></button>
            </div>
        `;
        container.appendChild(row);
    });
    
    lucide.createIcons();
    
    // Bind delete listeners
    container.querySelectorAll('.delete-file-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const idx = parseInt(e.currentTarget.getAttribute('data-index'));
            fileInventory.splice(idx, 1);
            localStorage.setItem('nxtqr-files', JSON.stringify(fileInventory));
            renderFiles();
            window.showToastNotification('File deleted from Asset Library.', 'warning');
        });
    });
}

function initFileManager() {
    const uploadBtn = document.getElementById('btn-upload-asset');
    const uploaderInput = document.getElementById('hidden-file-uploader');
    
    if (!uploadBtn || !uploaderInput) return;
    
    // Initial render
    renderFiles();
    
    uploadBtn.addEventListener('click', () => {
        uploaderInput.click();
    });
    
    uploaderInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            // Format size
            let sizeStr = '0 KB';
            if (file.size > 1024 * 1024) {
                sizeStr = (file.size / (1024 * 1024)).toFixed(1) + ' MB';
            } else if (file.size > 1024) {
                sizeStr = (file.size / 1024).toFixed(0) + ' KB';
            } else {
                sizeStr = file.size + ' B';
            }
            
            const newFile = {
                name: file.name,
                qr: 'Unlinked',
                size: sizeStr,
                date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
            };
            
            fileInventory.push(newFile);
            localStorage.setItem('nxtqr-files', JSON.stringify(fileInventory));
            renderFiles();
            window.showToastNotification(`File '${file.name}' uploaded successfully to library.`, 'success');
            uploaderInput.value = ''; // Reset input
        }
    });
}

/* Team Workspace Logic */
let teamMembers = JSON.parse(localStorage.getItem('nxtqr-team')) || [
    { name: 'PATIL BHAGATH SAI', email: 'pbs@nxtqr.com', role: 'Super Admin', status: 'active' },
    { name: 'John Doe', email: 'john@nxtqr.com', role: 'Team Member', status: 'active' },
    { name: 'Sarah Connor', email: 'sarah@nxtqr.com', role: 'Org Admin', status: 'pending' }
];

function renderTeam() {
    const tbody = document.getElementById('team-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';
    
    teamMembers.forEach((m, idx) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div class="qr-details-cell">
                    <div class="icon-avatar bg-primary-glow text-primary" style="border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;">
                        <i data-lucide="user" style="width: 16px; height: 16px;"></i>
                    </div>
                    <span class="qr-title" style="margin-left: 10px;">${m.name}</span>
                </div>
            </td>
            <td>${m.email}</td>
            <td><span class="badge-type bg-primary-glow text-primary">${m.role}</span></td>
            <td><span class="badge-status ${m.status}">${m.status}</span></td>
            <td>
                <div class="actions-cell-wrap">
                    <button class="btn-icon delete-member-btn" data-index="${idx}" title="Remove Member"><i data-lucide="user-x"></i></button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
    
    const seatsEl = document.getElementById('team-seats-text');
    if (seatsEl) {
        seatsEl.textContent = `You have ${teamMembers.length} out of 10 seats filled on the Enterprise Plan.`;
    }
    
    lucide.createIcons();
    
    // Bind delete listeners
    tbody.querySelectorAll('.delete-member-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const idx = parseInt(e.currentTarget.getAttribute('data-index'));
            if (teamMembers[idx].email === 'pbs@nxtqr.com') {
                window.showToastNotification('Cannot remove the workspace owner!', 'danger');
                return;
            }
            const name = teamMembers[idx].name;
            teamMembers.splice(idx, 1);
            localStorage.setItem('nxtqr-team', JSON.stringify(teamMembers));
            renderTeam();
            window.showToastNotification(`Workspace member '${name}' removed.`, 'warning');
        });
    });
}

function initTeamWorkspace() {
    const inviteBtn = document.getElementById('btn-invite-member');
    if (!inviteBtn) return;
    
    renderTeam();
    
    inviteBtn.addEventListener('click', () => {
        const name = prompt('Enter candidate Full Name:');
        if (!name) return;
        const email = prompt('Enter candidate Email Address:');
        if (!email) return;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            alert('Invalid email format!');
            return;
        }
        
        const role = prompt('Enter Role Permission (Team Member / Org Admin / Guest):', 'Team Member');
        if (!role) return;
        
        const newMember = {
            name,
            email,
            role,
            status: 'pending'
        };
        
        teamMembers.push(newMember);
        localStorage.setItem('nxtqr-team', JSON.stringify(teamMembers));
        renderTeam();
        window.showToastNotification(`Invitation sent to ${email}!`, 'success');
    });
}

/* Workspace Settings Domain Logic */
function initWorkspaceSettings() {
    const saveBtn = document.getElementById('settings-domain-btn');
    const domainInput = document.getElementById('settings-domain-input');
    
    if (!saveBtn || !domainInput) return;
    
    // Load existing domain
    const savedDomain = localStorage.getItem('nxtqr-domain') || 'qr.mybrand.co';
    domainInput.value = savedDomain;
    
    saveBtn.addEventListener('click', () => {
        const domain = domainInput.value.trim();
        if (!domain) {
            window.showToastNotification('Domain address cannot be blank!', 'danger');
            return;
        }
        
        localStorage.setItem('nxtqr-domain', domain);
        window.showToastNotification(`Custom tracking domain set to: ${domain}`, 'success');
    });
}

function updateDashboardStats() {
    const totalQRsEl = document.getElementById('kpi-total-qrs');
    const dynamicQRsEl = document.getElementById('kpi-dynamic-qrs');
    const totalScansEl = document.getElementById('kpi-total-scans');
    const ctrEl = document.getElementById('kpi-ctr');

    if (!totalQRsEl) return; // Not on dashboard page

    const totalCount = qrInventory.length;
    const dynamicCount = qrInventory.filter(q => q.type !== 'wifi' && q.type !== 'upi').length;
    const staticCount = totalCount - dynamicCount;
    const activeDynamicCount = qrInventory.filter(q => q.status === 'active' && q.type !== 'wifi' && q.type !== 'upi').length;
    const totalScans = qrInventory.reduce((acc, q) => acc + (q.scans || 0), 0);
    const dynamicShare = dynamicCount > 0 ? ((activeDynamicCount / dynamicCount) * 100).toFixed(1) : '0.0';
    const ctrValue = totalScans > 0 ? Math.min(95.8, (25.4 + totalScans * 1.8)).toFixed(1) : '0.0';

    // 1. Total QR Codes
    totalQRsEl.textContent = totalCount.toLocaleString();
    const totalFooter = totalQRsEl.closest('.metric-card').querySelector('.metric-footer span');
    if (totalFooter) {
        totalFooter.textContent = `${dynamicCount} Dynamic • ${staticCount} Static`;
    }
    const totalChange = totalQRsEl.closest('.metric-card').querySelector('.change span');
    if (totalChange) {
        totalChange.textContent = totalCount > 0 ? `${(totalCount * 25).toFixed(1)}%` : '0%';
    }

    // 2. Active Dynamic QRs
    dynamicQRsEl.textContent = activeDynamicCount.toLocaleString();
    const dynamicFooter = dynamicQRsEl.closest('.metric-card').querySelector('.metric-footer span');
    if (dynamicFooter) {
        dynamicFooter.textContent = `${dynamicShare}% share of dynamic QRs`;
    }
    const dynamicChange = dynamicQRsEl.closest('.metric-card').querySelector('.change span');
    if (dynamicChange) {
        dynamicChange.textContent = activeDynamicCount > 0 ? `${(activeDynamicCount * 15).toFixed(1)}%` : '0%';
    }

    // 3. Total Scans
    totalScansEl.textContent = totalScans.toLocaleString();
    const scansFooter = totalScansEl.closest('.metric-card').querySelector('.metric-footer span');
    if (scansFooter) {
        scansFooter.textContent = `Today: ${totalScans} scans`;
    }
    const scansChange = totalScansEl.closest('.metric-card').querySelector('.change span');
    if (scansChange) {
        scansChange.textContent = totalScans > 0 ? `${(totalScans * 12.5).toFixed(1)}%` : '0%';
    }

    // 4. Average QR CTR
    ctrEl.textContent = `${ctrValue}%`;
    const ctrChange = ctrEl.closest('.metric-card').querySelector('.change span');
    if (ctrChange) {
        ctrChange.textContent = totalScans > 0 ? `${(totalScans * 0.8).toFixed(1)}%` : '0%';
    }
}

function startScanPolling() {
    setInterval(() => {
        fetch('/api/scans')
            .then(res => res.json())
            .then(scansDb => {
                let updated = false;
                qrInventory.forEach(qr => {
                    const latestScans = scansDb[qr.id] || 0;
                    if (qr.scans !== latestScans) {
                        qr.scans = latestScans;
                        updated = true;
                    }
                });
                if (updated) {
                    localStorage.setItem('nxtqr-inventory', JSON.stringify(qrInventory));
                    renderQRGrids();
                }
            })
            .catch(err => {});
    }, 1000);
}
