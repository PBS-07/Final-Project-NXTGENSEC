// NxtQR – Canvas-based Custom QR Rendering Engine

// Global variables for QR Customizer state
let qrCodeInstance = null;
let uploadedLogoImage = null; // Stores Image object for user file uploads
function getQRContentForEncoding(content, id) {
    if (content && (content.startsWith('http://') || content.startsWith('https://')) && id) {
        return `${window.location.protocol}//${window.location.host}/scan.html?id=${id}&dest=${encodeURIComponent(content)}`;
    }
    return content;
}

let designerState = {
    id: Date.now().toString(), // Pre-assign a fresh ID
    type: 'website',
    content: 'https://nxtqr.com/welcome',
    labelName: 'Workspace Web Link',
    pattern: 'square',
    eyeStyle: 'square',
    fillStyle: 'solid', // solid, gradient
    fgColor: '#6366F1',
    gradColor: '#06B6D4',
    gradDirection: 'linear-lr',
    bgColor: '#ffffff',
    glowSpread: 0,
    glowColor: '#6366F1',
    frame: 'none',
    frameText: 'SCAN ME',
    logoType: 'presets', // presets, upload
    presetLogo: 'none', // none, nxtqr, globe, wifi, lock
    logoScale: 22,
    logoBacking: true
};

// SVG Preset Path Definitions (for drawing vector logos on canvas)
const logoPresetsSVG = {
    nxtqr: (ctx, x, y, size) => {
        ctx.fillStyle = '#6366F1';
        // Draw a custom QR-like core pattern
        const pad = size * 0.15;
        const innerSize = size - 2 * pad;
        ctx.fillRect(x + pad, y + pad, innerSize, innerSize);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + pad + innerSize*0.25, y + pad + innerSize*0.25, innerSize*0.5, innerSize*0.5);
    },
    globe: (ctx, x, y, size) => {
        ctx.strokeStyle = '#06B6D4';
        ctx.lineWidth = size * 0.08;
        ctx.beginPath();
        const cx = x + size/2;
        const cy = y + size/2;
        const r = size/2.3;
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        // Cross lines
        ctx.beginPath();
        ctx.ellipse(cx, cy, r*0.4, r, 0, 0, Math.PI*2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + size*0.1, cy);
        ctx.lineTo(x + size*0.9, cy);
        ctx.stroke();
    },
    wifi: (ctx, x, y, size) => {
        ctx.fillStyle = '#22C55E';
        const cx = x + size/2;
        const cy = y + size*0.8;
        // Dot
        ctx.beginPath();
        ctx.arc(cx, cy, size*0.08, 0, Math.PI*2);
        ctx.fill();
        // Waves
        ctx.strokeStyle = '#22C55E';
        ctx.lineWidth = size*0.08;
        ctx.lineCap = 'round';
        for (let i = 1; i <= 3; i++) {
            ctx.beginPath();
            const r = size * 0.25 * i;
            ctx.arc(cx, cy, r, Math.PI * 1.2, Math.PI * 1.8);
            ctx.stroke();
        }
    },
    lock: (ctx, x, y, size) => {
        ctx.fillStyle = '#F59E0B';
        const w = size * 0.65;
        const h = size * 0.5;
        const padX = (size - w) / 2;
        const padY = size * 0.4;
        
        // Draw lock body
        ctx.beginPath();
        ctx.roundRect(x + padX, y + padY, w, h, size*0.08);
        ctx.fill();
        
        // Draw shackle
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = size * 0.08;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(x + size/2, y + padY, w*0.35, Math.PI, 0);
        ctx.stroke();
    }
};

// Helper: draws a rounded rectangle path on canvas context
CanvasRenderingContext2D.prototype.roundRect = CanvasRenderingContext2D.prototype.roundRect || function (x, y, w, h, r) {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    this.beginPath();
    this.moveTo(x+r, y);
    this.arcTo(x+w, y, x+w, y+h, r);
    this.arcTo(x+w, y+h, x, y+h, r);
    this.arcTo(x, y+h, x, y, r);
    this.arcTo(x, y, x+w, y, r);
    this.closePath();
    return this;
};

// Function: Renders QR settings on screen or high-resolution canvas
function drawQRToCanvas(targetCanvas, exportScale = 1) {
    const ctx = targetCanvas.getContext('2d');
    const width = targetCanvas.width;
    const height = targetCanvas.height;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Apply Background Fill
    ctx.fillStyle = designerState.bgColor;
    ctx.fillRect(0, 0, width, height);
    
    // Calculate sizing depending on frame styles
    let qrX = 0;
    let qrY = 0;
    let qrWidth = width;
    let qrHeight = height;
    
    if (designerState.frame === 'banner-bottom') {
        const padding = width * 0.08;
        qrX = padding;
        qrY = padding;
        qrWidth = width - 2 * padding;
        qrHeight = width - 2 * padding - (height * 0.08);
    } else if (designerState.frame === 'phone-outline') {
        const paddingX = width * 0.16;
        const paddingY = height * 0.18;
        qrX = paddingX;
        qrY = paddingY;
        qrWidth = width - 2 * paddingX;
        qrHeight = width - 2 * paddingX;
    } else if (designerState.frame === 'ring-border') {
        const padding = width * 0.12;
        qrX = padding;
        qrY = padding;
        qrWidth = width - 2 * padding;
        qrHeight = height - 2 * padding;
    }

    // Generate Raw QR Matrix
    // Error correction level standard is 'Q' (25% restoration) to allow logo overlays without readability failure
    const errorLevel = (designerState.presetLogo !== 'none' || (designerState.logoType === 'upload' && uploadedLogoImage)) ? 'Q' : 'M';
    
    const finalContent = getQRContentForEncoding(designerState.content, designerState.id);
    // Choose appropriate typeNumber depending on text length
    const textLen = finalContent.length;
    let typeNum = 4;
    if (textLen > 120) typeNum = 10;
    else if (textLen > 70) typeNum = 7;
    else if (textLen > 32) typeNum = 5;
    
    let qr;
    try {
        qr = qrcode(typeNum, errorLevel);
        qr.addData(finalContent);
        qr.make();
    } catch (e) {
        console.error("QR Code generation failure", e);
        return;
    }
    
    const moduleCount = qr.getModuleCount();
    const cellSize = qrWidth / moduleCount;

    // Helper: check if cell is within a position detection eye (outer/inner corners)
    const isEyeCell = (row, col) => {
        // Top-Left Eye
        if (row < 7 && col < 7) return true;
        // Top-Right Eye
        if (row < 7 && col >= moduleCount - 7) return true;
        // Bottom-Left Eye
        if (row >= moduleCount - 7 && col < 7) return true;
        return false;
    };

    // Helper: check if cell is within the mask/boundary of central logo to avoid drawing pixels underneath it
    const isLogoCell = (row, col) => {
        if (!designerState.logoBacking) return false;
        if (designerState.presetLogo === 'none' && !(designerState.logoType === 'upload' && uploadedLogoImage)) return false;
        
        const logoModules = Math.ceil(moduleCount * (designerState.logoScale / 100));
        const center = Math.floor(moduleCount / 2);
        const radius = Math.floor(logoModules / 2) + 1; // added margin
        
        if (row >= center - radius && row <= center + radius &&
            col >= center - radius && col <= center + radius) {
            return true;
        }
        return false;
    };

    // Prepare Fill Style (Solid vs Gradient)
    let qrFill;
    if (designerState.fillStyle === 'solid') {
        qrFill = designerState.fgColor;
    } else {
        // Create Canvas Gradient relative to the QR drawing boundary
        const gx1 = qrX;
        const gy1 = qrY;
        const gx2 = qrX + qrWidth;
        const gy2 = qrY + qrHeight;
        
        switch (designerState.gradDirection) {
            case 'linear-lr':
                qrFill = ctx.createLinearGradient(gx1, gy1, gx2, gy1);
                break;
            case 'linear-tb':
                qrFill = ctx.createLinearGradient(gx1, gy1, gx1, gy2);
                break;
            case 'diagonal':
                qrFill = ctx.createLinearGradient(gx1, gy1, gx2, gy2);
                break;
            case 'radial':
                qrFill = ctx.createRadialGradient(gx1 + qrWidth/2, gy1 + qrHeight/2, qrWidth * 0.05, gx1 + qrWidth/2, gy1 + qrHeight/2, qrWidth * 0.7);
                break;
            default:
                qrFill = designerState.fgColor;
        }
        qrFill.addColorStop(0, designerState.fgColor);
        qrFill.addColorStop(1, designerState.gradColor);
    }

    // Set shadow/glow effect on QR canvas context
    if (designerState.glowSpread > 0) {
        ctx.shadowColor = designerState.glowColor;
        ctx.shadowBlur = designerState.glowSpread * exportScale;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
    } else {
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
    }

    ctx.fillStyle = qrFill;

    // Draw Grid Blocks (Skip eyes and center logo area)
    for (let r = 0; r < moduleCount; r++) {
        for (let c = 0; c < moduleCount; c++) {
            if (qr.isDark(r, c) && !isEyeCell(r, c) && !isLogoCell(r, c)) {
                const cellX = qrX + c * cellSize;
                const cellY = qrY + r * cellSize;
                
                ctx.beginPath();
                if (designerState.pattern === 'square') {
                    // Standard Square blocks
                    ctx.rect(cellX, cellY, cellSize + 0.5, cellSize + 0.5); // 0.5 added to prevent gaps in rasterizing
                    ctx.fill();
                } else if (designerState.pattern === 'dot') {
                    // Circular Dots pattern
                    const r_dot = cellSize * 0.42;
                    ctx.arc(cellX + cellSize/2, cellY + cellSize/2, r_dot, 0, Math.PI*2);
                    ctx.fill();
                } else if (designerState.pattern === 'classy') {
                    // Soft rounded blocks
                    ctx.roundRect(cellX + cellSize*0.05, cellY + cellSize*0.05, cellSize * 0.9, cellSize * 0.9, cellSize * 0.25);
                    ctx.fill();
                } else if (designerState.pattern === 'liquid') {
                    // Flowing blobs: border radius = half module size, causes adjacent cells to blend
                    ctx.roundRect(cellX, cellY, cellSize, cellSize, cellSize * 0.4);
                    ctx.fill();
                }
            }
        }
    }

    // Reset shadow parameters for drawing eye lines and logos to prevent double shadowing blur
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';

    // Draw Custom Position Corners (The Eyes)
    const drawEye = (x, y) => {
        ctx.fillStyle = qrFill;
        const outerSize = cellSize * 7;
        const midSize = cellSize * 5;
        const innerSize = cellSize * 3;

        // Custom shape for position outer eye border
        ctx.beginPath();
        if (designerState.eyeStyle === 'square') {
            ctx.rect(x, y, outerSize, outerSize);
            ctx.rect(x + cellSize, y + cellSize, midSize, midSize);
            ctx.fill('evenodd'); // Hollows out center

            ctx.fillRect(x + 2*cellSize, y + 2*cellSize, innerSize, innerSize);
        } else if (designerState.eyeStyle === 'rounded') {
            const rad = outerSize * 0.25;
            ctx.roundRect(x, y, outerSize, outerSize, rad);
            ctx.roundRect(x + cellSize, y + cellSize, midSize, midSize, rad * 0.7);
            ctx.fill('evenodd');

            ctx.beginPath();
            ctx.roundRect(x + 2*cellSize, y + 2*cellSize, innerSize, innerSize, rad * 0.5);
            ctx.fill();
        } else if (designerState.eyeStyle === 'circle') {
            const cx = x + outerSize/2;
            const cy = y + outerSize/2;
            ctx.arc(cx, cy, outerSize/2, 0, Math.PI * 2);
            ctx.arc(cx, cy, midSize/2, 0, Math.PI * 2);
            ctx.fill('evenodd');

            ctx.beginPath();
            ctx.arc(cx, cy, innerSize/2, 0, Math.PI * 2);
            ctx.fill();
        }
    };

    // Draw the 3 Position Eyes
    drawEye(qrX, qrY); // Top Left
    drawEye(qrX + (moduleCount - 7) * cellSize, qrY); // Top Right
    drawEye(qrX, qrY + (moduleCount - 7) * cellSize); // Bottom Left

    // Draw Smart Transparent/Color Backing for Central Logo
    const centerPointX = qrX + qrWidth / 2;
    const centerPointY = qrY + qrHeight / 2;
    const logoAreaSize = qrWidth * (designerState.logoScale / 100);

    if (designerState.logoBacking && (designerState.presetLogo !== 'none' || (designerState.logoType === 'upload' && uploadedLogoImage))) {
        ctx.fillStyle = designerState.bgColor;
        ctx.beginPath();
        ctx.roundRect(centerPointX - logoAreaSize/2 - 4*exportScale, centerPointY - logoAreaSize/2 - 4*exportScale, logoAreaSize + 8*exportScale, logoAreaSize + 8*exportScale, 6*exportScale);
        ctx.fill();
    }

    // Draw Logo Overlay
    if (designerState.logoType === 'presets' && designerState.presetLogo !== 'none') {
        const logoFn = logoPresetsSVG[designerState.presetLogo];
        if (logoFn) {
            logoFn(ctx, centerPointX - logoAreaSize/2, centerPointY - logoAreaSize/2, logoAreaSize);
        }
    } else if (designerState.logoType === 'upload' && uploadedLogoImage) {
        try {
            ctx.drawImage(
                uploadedLogoImage,
                centerPointX - logoAreaSize/2,
                centerPointY - logoAreaSize/2,
                logoAreaSize,
                logoAreaSize
            );
        } catch (e) {
            console.error("Failed to render uploaded logo image onto canvas", e);
        }
    }

    // Draw Outer Bounding Frames & Call To Actions
    if (designerState.frame !== 'none') {
        ctx.strokeStyle = designerState.fgColor;
        ctx.lineWidth = 4 * exportScale;
        
        if (designerState.frame === 'banner-bottom') {
            // Draw enclosing border line
            ctx.beginPath();
            ctx.roundRect(qrX - 10*exportScale, qrY - 10*exportScale, qrWidth + 20*exportScale, qrHeight + 20*exportScale + 40*exportScale, 16*exportScale);
            ctx.stroke();

            // Bottom banner backing card
            ctx.fillStyle = designerState.fgColor;
            ctx.beginPath();
            ctx.roundRect(qrX - 8*exportScale, qrY + qrHeight + 6*exportScale, qrWidth + 16*exportScale, 36*exportScale, 8*exportScale);
            ctx.fill();

            // Text on banner
            ctx.fillStyle = '#ffffff';
            ctx.font = `800 ${12*exportScale}px 'Plus Jakarta Sans', sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(
                designerState.frameText, 
                centerPointX, 
                qrY + qrHeight + 24*exportScale
            );
        } 
        else if (designerState.frame === 'phone-outline') {
            // Draw a rounded phone outer container
            ctx.lineWidth = 5 * exportScale;
            ctx.beginPath();
            const phW = width * 0.8;
            const phH = height * 0.9;
            const phX = (width - phW) / 2;
            const phY = (height - phH) / 2;
            ctx.roundRect(phX, phY, phW, phH, 32*exportScale);
            ctx.stroke();

            // Speaker notch
            ctx.fillStyle = designerState.fgColor;
            ctx.beginPath();
            ctx.roundRect(width/2 - 30*exportScale, phY + 12*exportScale, 60*exportScale, 6*exportScale, 3*exportScale);
            ctx.fill();

            // Frame label at bottom
            ctx.font = `700 ${11*exportScale}px 'Plus Jakarta Sans', sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(
                designerState.frameText,
                width/2,
                phY + phH - 24*exportScale
            );
        }
        else if (designerState.frame === 'ring-border') {
            // Draw clean circle around the QR
            ctx.beginPath();
            ctx.arc(centerPointX, centerPointY, qrWidth/1.32, 0, Math.PI*2);
            ctx.stroke();
            
            // Sub-decor ticks
            ctx.lineWidth = 2 * exportScale;
            ctx.beginPath();
            ctx.arc(centerPointX, centerPointY, qrWidth/1.24, 0, Math.PI*2);
            ctx.setLineDash([4*exportScale, 8*exportScale]);
            ctx.stroke();
            ctx.setLineDash([]); // Reset dash
        }
    }
}

// Function: Reads customizer form parameters and triggers canvas updates
function updateDesignerStateFromUI() {
    // 1. Content Inputs
    const activeSegType = document.querySelector('.qr-type-segmented .seg-btn.active').getAttribute('data-type-seg');
    designerState.type = activeSegType;
    
    if (activeSegType === 'website') {
        designerState.content = document.getElementById('input-website-url').value.trim() || 'https://nxtqr.com';
    } else if (activeSegType === 'wifi') {
        const ssid = document.getElementById('input-wifi-ssid').value.trim() || 'Office';
        const pass = document.getElementById('input-wifi-pass').value.trim();
        const enc = document.getElementById('input-wifi-enc').value;
        designerState.content = `WIFI:S:${ssid};T:${enc};P:${pass};;`;
    } else if (activeSegType === 'whatsapp') {
        const num = document.getElementById('input-wa-num').value.trim() || '1234567890';
        const text = encodeURIComponent(document.getElementById('input-wa-text').value.trim());
        designerState.content = `https://wa.me/${num}?text=${text}`;
    } else if (activeSegType === 'upi') {
        const vpa = document.getElementById('input-upi-id').value.trim() || 'payee@upi';
        const name = encodeURIComponent(document.getElementById('input-upi-name').value.trim() || 'NxtQR Payee');
        const amt = document.getElementById('input-upi-amount').value.trim();
        designerState.content = `upi://pay?pa=${vpa}&pn=${name}${amt ? '&am=' + amt : ''}&cu=INR`;
    } else if (activeSegType === 'vcard') {
        const fn = document.getElementById('input-vc-first').value.trim() || 'John';
        const ln = document.getElementById('input-vc-last').value.trim();
        const org = document.getElementById('input-vc-org').value.trim();
        const title = document.getElementById('input-vc-title').value.trim();
        const phone = document.getElementById('input-vc-phone').value.trim();
        const email = document.getElementById('input-vc-email').value.trim();
        const url = document.getElementById('input-vc-url').value.trim();
        
        designerState.content = `BEGIN:VCARD\nVERSION:3.0\nN:${ln};${fn};;;\nFN:${fn} ${ln}\nORG:${org}\nTITLE:${title}\nTEL;TYPE=CELL:${phone}\nEMAIL:${email}\nURL:${url}\nEND:VCARD`;
    }

    designerState.labelName = document.getElementById('input-qr-label-name').value.trim() || 'Workspace Web Link';

    // 2. Patterns
    const activePatCard = document.querySelector('.option-patterns .opt-card.active');
    designerState.pattern = activePatCard ? activePatCard.getAttribute('data-pattern-val') : 'square';

    // 3. Eyes Style
    const activeEyeCard = document.querySelector('.option-eyes .opt-card.active');
    designerState.eyeStyle = activeEyeCard ? activeEyeCard.getAttribute('data-eye-val') : 'square';

    // 4. Fill & Colors
    designerState.fillStyle = document.querySelector('.fill-type-seg .seg-btn.active').getAttribute('data-fill-type');
    designerState.fgColor = document.getElementById('color-qr-fg').value;
    designerState.gradColor = document.getElementById('color-qr-grad').value;
    designerState.gradDirection = document.getElementById('select-gradient-dir').value;
    designerState.bgColor = document.getElementById('color-qr-bg').value;
    
    // Glow Highlight values
    designerState.glowSpread = parseInt(document.getElementById('range-qr-glow').value);
    designerState.glowColor = document.getElementById('color-qr-glow').value;

    // Show/hide gradient endpoints relative to segments
    const gradContainer = document.getElementById('grad-color-container');
    const gradDirContainer = document.getElementById('gradient-direction-container');
    if (designerState.fillStyle === 'gradient') {
        gradContainer.style.display = 'block';
        gradDirContainer.style.display = 'block';
    } else {
        gradContainer.style.display = 'none';
        gradDirContainer.style.display = 'none';
    }

    // Sync input type text values with picking controls
    document.getElementById('color-text-fg').value = designerState.fgColor;
    document.getElementById('color-text-grad').value = designerState.gradColor;
    document.getElementById('color-text-bg').value = designerState.bgColor;
    document.getElementById('color-text-glow').value = designerState.glowColor;

    // 5. Bounding Frames
    const activeFrameCard = document.querySelector('.option-frames .opt-card.active');
    designerState.frame = activeFrameCard ? activeFrameCard.getAttribute('data-frame-val') : 'none';
    designerState.frameText = document.getElementById('input-frame-text').value.trim() || 'SCAN ME';

    const frameTextContainer = document.getElementById('frame-text-container');
    if (designerState.frame !== 'none') {
        frameTextContainer.style.display = 'block';
    } else {
        frameTextContainer.style.display = 'none';
    }

    // 6. Logo Settings
    designerState.presetLogo = document.querySelector('.preset-logos-container .logo-preset.active').getAttribute('data-preset-val');
    designerState.logoScale = parseInt(document.getElementById('range-logo-size').value);
    designerState.logoBacking = document.getElementById('check-logo-backing').checked;
    
    const logoSettingsRow = document.getElementById('logo-settings-row');
    if (designerState.presetLogo !== 'none' || (designerState.logoType === 'upload' && uploadedLogoImage)) {
        logoSettingsRow.style.display = 'flex';
    } else {
        logoSettingsRow.style.display = 'none';
    }

    // Perform actual drawing on canvas
    const screenCanvas = document.getElementById('qrCanvas');
    if (screenCanvas) {
        drawQRToCanvas(screenCanvas);
    }
    
    // Update live neon glow preview shadow surrounding wrapper
    const previewGlowEl = document.getElementById('qr-preview-glow');
    if (previewGlowEl) {
        if (designerState.glowSpread > 0) {
            previewGlowEl.style.opacity = '1';
            previewGlowEl.style.boxShadow = `0 0 ${designerState.glowSpread + 10}px 2px ${designerState.glowColor}`;
        } else {
            previewGlowEl.style.opacity = '0';
            previewGlowEl.style.boxShadow = 'none';
        }
    }
}

// Setup Event Listeners for UI Form controls
function initDesignerEventListeners() {
    const inputElements = [
        'input-website-url', 'input-wifi-ssid', 'input-wifi-pass', 'input-wifi-enc',
        'input-wa-num', 'input-wa-text', 'input-upi-id', 'input-upi-name', 'input-upi-amount',
        'input-vc-first', 'input-vc-last', 'input-vc-org', 'input-vc-title', 'input-vc-phone', 'input-vc-email', 'input-vc-url',
        'input-qr-label-name', 'color-qr-fg', 'color-qr-grad', 'select-gradient-dir', 'color-qr-bg',
        'range-qr-glow', 'color-qr-glow', 'input-frame-text', 'range-logo-size', 'check-logo-backing'
    ];

    inputElements.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('input', updateDesignerStateFromUI);
    });

    // Listeners for Color picker hex code inputs
    const colorTextInputSync = [
        { textId: 'color-text-fg', colorId: 'color-qr-fg' },
        { textId: 'color-text-grad', colorId: 'color-qr-grad' },
        { textId: 'color-text-bg', colorId: 'color-qr-bg' },
        { textId: 'color-text-glow', colorId: 'color-qr-glow' }
    ];

    colorTextInputSync.forEach(pair => {
        const textEl = document.getElementById(pair.textId);
        const colorEl = document.getElementById(pair.colorId);
        if (textEl && colorEl) {
            textEl.addEventListener('change', () => {
                let val = textEl.value.trim();
                // Basic hash check
                if (!val.startsWith('#')) val = '#' + val;
                if (/^#[0-9A-F]{6}$/i.test(val)) {
                    colorEl.value = val;
                    updateDesignerStateFromUI();
                } else {
                    // Revert text to matching value
                    textEl.value = colorEl.value;
                }
            });
        }
    });

    // Segmented Buttons Toggles
    const setupSegmentedToggle = (selector, callback) => {
        const buttons = document.querySelectorAll(selector + ' .seg-btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                buttons.forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
                if (callback) callback(e.currentTarget);
                updateDesignerStateFromUI();
            });
        });
    };

    // QR Type segmented toggle
    setupSegmentedToggle('.qr-type-segmented', (activeBtn) => {
        const selectedType = activeBtn.getAttribute('data-type-seg');
        // Hide all fields first
        document.querySelectorAll('.type-fields-group').forEach(f => f.classList.remove('active'));
        // Show selected type fields
        const fieldsEl = document.getElementById(`fields-${selectedType}`);
        if (fieldsEl) fieldsEl.classList.add('active');
        
        // Auto-populate reference label name
        const labelsMap = {
            website: 'Campaign Link QR',
            wifi: 'WiFi Connection QR',
            whatsapp: 'WhatsApp Quick Contact',
            upi: 'Payment Transfer QR',
            vcard: 'Digital Business Card'
        };
        const labelInput = document.getElementById('input-qr-label-name');
        if (labelInput) labelInput.value = labelsMap[selectedType];
    });

    // Fill Style segmented toggle (Solid / Gradient)
    setupSegmentedToggle('.fill-type-seg');

    // Option cards selection lists (Patterns, Corner Eyes, Frames)
    const setupOptionCardGroup = (selector) => {
        const cards = document.querySelectorAll(selector + ' .opt-card');
        cards.forEach(card => {
            card.addEventListener('click', (e) => {
                cards.forEach(c => c.classList.remove('active'));
                e.currentTarget.classList.add('active');
                updateDesignerStateFromUI();
            });
        });
    };

    setupOptionCardGroup('.option-patterns');
    setupOptionCardGroup('.option-eyes');
    setupOptionCardGroup('.option-frames');

    // Preset logo clicks
    const presetLogos = document.querySelectorAll('.preset-logos-container .logo-preset');
    presetLogos.forEach(logo => {
        logo.addEventListener('click', (e) => {
            presetLogos.forEach(l => l.classList.remove('active'));
            e.currentTarget.classList.add('active');
            updateDesignerStateFromUI();
        });
    });

    // Logo Source Toggle (Presets vs Upload)
    const logoPresetsContainer = document.getElementById('logo-presets-grid');
    const logoUploadContainer = document.getElementById('logo-upload-container');
    setupSegmentedToggle('.logo-source-toggle', (activeBtn) => {
        const src = activeBtn.getAttribute('data-logo-src');
        designerState.logoType = src;
        if (src === 'presets') {
            logoPresetsContainer.style.display = 'block';
            logoUploadContainer.style.display = 'none';
        } else {
            logoPresetsContainer.style.display = 'none';
            logoUploadContainer.style.display = 'block';
        }
    });

    // Handle Custom File Upload for logo overlay
    const logoFileInput = document.getElementById('input-logo-file');
    const logoPreviewWrap = document.getElementById('uploaded-logo-preview');
    if (logoFileInput) {
        logoFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    uploadedLogoImage = new Image();
                    uploadedLogoImage.onload = () => {
                        // Display preview filename and show removal action button
                        if (logoPreviewWrap) {
                            logoPreviewWrap.style.display = 'flex';
                            logoPreviewWrap.querySelector('.file-name').textContent = file.name;
                        }
                        updateDesignerStateFromUI();
                    };
                    uploadedLogoImage.src = event.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Remove uploaded custom file logo
    const removeLogoBtn = document.getElementById('remove-uploaded-logo');
    if (removeLogoBtn) {
        removeLogoBtn.addEventListener('click', () => {
            uploadedLogoImage = null;
            if (logoFileInput) logoFileInput.value = '';
            if (logoPreviewWrap) logoPreviewWrap.style.display = 'none';
            updateDesignerStateFromUI();
        });
    }

    // Canvas Background Theme Toggle buttons
    const bgSwitches = document.querySelectorAll('.canvas-bg-switches .bg-switch-btn');
    const previewWrapper = document.getElementById('qr-preview-wrapper');
    bgSwitches.forEach(btn => {
        btn.addEventListener('click', (e) => {
            bgSwitches.forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            
            const theme = e.currentTarget.getAttribute('data-bg-theme');
            if (previewWrapper) {
                previewWrapper.className = 'qr-canvas-outer-wrapper'; // reset
                previewWrapper.classList.add(`theme-${theme}`);
            }
        });
    });

    // High resolution PNG download trigger
    const exportPngBtn = document.getElementById('btn-export-png');
    if (exportPngBtn) {
        exportPngBtn.addEventListener('click', () => {
            // Read target scaling resolution
            const scaleFactor = parseInt(document.getElementById('select-export-res').value) || 2;
            const targetDim = 512 * scaleFactor;
            
            // Create in-memory canvas
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = targetDim;
            tempCanvas.height = targetDim;
            
            // Draw matching configuration onto temporary canvas
            drawQRToCanvas(tempCanvas, scaleFactor);
            
            // Trigger download link save
            const imageURL = tempCanvas.toDataURL('image/png');
            const downloadLink = document.createElement('a');
            downloadLink.download = `${designerState.labelName.toLowerCase().replace(/\s+/g, '-')}-qr.png`;
            downloadLink.href = imageURL;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
            
            // Dispatch a successful toast notification alert
            if (window.showToastNotification) {
                window.showToastNotification('PNG QR Code saved successfully!', 'success');
            }
        });
    }

    // Export SVG Vector trigger
    const exportSvgBtn = document.getElementById('btn-export-svg');
    if (exportSvgBtn) {
        exportSvgBtn.addEventListener('click', () => {
            // Construct a vector SVG content representation string
            const errorLevel = (designerState.presetLogo !== 'none' || (designerState.logoType === 'upload' && uploadedLogoImage)) ? 'Q' : 'M';
            
            const finalContent = getQRContentForEncoding(designerState.content, designerState.id);
            // Choose appropriate typeNumber depending on text length
            const textLen = finalContent.length;
            let typeNum = 4;
            if (textLen > 120) typeNum = 10;
            else if (textLen > 70) typeNum = 7;
            else if (textLen > 32) typeNum = 5;
            
            const qrObj = qrcode(typeNum, errorLevel);
            qrObj.addData(finalContent);
            qrObj.make();
            
            const count = qrObj.getModuleCount();
            const svgSize = 512;
            const cell = svgSize / count;
            
            let svgPaths = '';
            
            // Helper checks
            const isEyeCell = (row, col) => {
                if (row < 7 && col < 7) return true;
                if (row < 7 && col >= count - 7) return true;
                if (row >= count - 7 && col < 7) return true;
                return false;
            };
            
            const isLogoCell = (row, col) => {
                if (!designerState.logoBacking) return false;
                if (designerState.presetLogo === 'none' && !(designerState.logoType === 'upload' && uploadedLogoImage)) return false;
                
                const logoModules = Math.ceil(count * (designerState.logoScale / 100));
                const center = Math.floor(count / 2);
                const radius = Math.floor(logoModules / 2) + 1;
                
                return (row >= center - radius && row <= center + radius &&
                        col >= center - radius && col <= center + radius);
            };

            // Vector fill definitions
            let fillAttr = `fill="${designerState.fgColor}"`;
            let defs = '';
            
            if (designerState.fillStyle === 'gradient') {
                fillAttr = 'fill="url(#qr-gradient)"';
                defs = `
                <defs>
                    <linearGradient id="qr-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stop-color="${designerState.fgColor}" />
                        <stop offset="100%" stop-color="${designerState.gradColor}" />
                    </linearGradient>
                </defs>`;
            }

            // Loop and draw path tags
            for (let r = 0; r < count; r++) {
                for (let c = 0; c < count; c++) {
                    if (qrObj.isDark(r, c) && !isEyeCell(r, c) && !isLogoCell(r, c)) {
                        const x = c * cell;
                        const y = r * cell;
                        
                        if (designerState.pattern === 'square') {
                            svgPaths += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" ${fillAttr} />\n`;
                        } else if (designerState.pattern === 'dot') {
                            svgPaths += `<circle cx="${x + cell/2}" cy="${y + cell/2}" r="${cell * 0.42}" ${fillAttr} />\n`;
                        } else {
                            // Rounded / Liquid cards represent block boxes in SVG
                            svgPaths += `<rect x="${x + cell*0.05}" y="${y + cell*0.05}" width="${cell*0.9}" height="${cell*0.9}" rx="${cell*0.25}" ry="${cell*0.25}" ${fillAttr} />\n`;
                        }
                    }
                }
            }

            // Vector Position eyes helper draw path
            const drawEyeSvg = (x, y) => {
                const outer = cell * 7;
                const inner = cell * 3;
                let eyeSvg = '';
                
                if (designerState.eyeStyle === 'circle') {
                    const cx = x + outer/2;
                    const cy = y + outer/2;
                    eyeSvg += `<circle cx="${cx}" cy="${cy}" r="${outer/2}" ${fillAttr} />\n`;
                    eyeSvg += `<circle cx="${cx}" cy="${cy}" r="${(cell * 5)/2}" fill="${designerState.bgColor}" />\n`;
                    eyeSvg += `<circle cx="${cx}" cy="${cy}" r="${inner/2}" ${fillAttr} />\n`;
                } else {
                    const rx = designerState.eyeStyle === 'rounded' ? cell : 0;
                    eyeSvg += `<rect x="${x}" y="${y}" width="${outer}" height="${outer}" rx="${rx}" ry="${rx}" ${fillAttr} />\n`;
                    eyeSvg += `<rect x="${x + cell}" y="${y + cell}" width="${cell * 5}" height="${cell * 5}" rx="${rx * 0.7}" ry="${rx * 0.7}" fill="${designerState.bgColor}" />\n`;
                    eyeSvg += `<rect x="${x + cell*2}" y="${y + cell*2}" width="${inner}" height="${inner}" rx="${rx * 0.5}" ry="${rx * 0.5}" ${fillAttr} />\n`;
                }
                return eyeSvg;
            };

            // Draw three corner eyes in SVG
            svgPaths += drawEyeSvg(0, 0);
            svgPaths += drawEyeSvg((count - 7) * cell, 0);
            svgPaths += drawEyeSvg(0, (count - 7) * cell);

            // Construct final document contents
            const svgContent = `<?xml version="1.0" encoding="utf-8"?>
            <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgSize} ${svgSize}" width="${svgSize}" height="${svgSize}">
                ${defs}
                <rect width="100%" height="100%" fill="${designerState.bgColor}" />
                ${svgPaths}
            </svg>`;

            // Save and download file
            const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
            const blobURL = URL.createObjectURL(blob);
            const downloadLink = document.createElement('a');
            downloadLink.download = `${designerState.labelName.toLowerCase().replace(/\s+/g, '-')}-qr.svg`;
            downloadLink.href = blobURL;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
            URL.revokeObjectURL(blobURL);

            if (window.showToastNotification) {
                window.showToastNotification('Vector SVG QR saved successfully!', 'success');
            }
        });
    }

    // Save Campaign to Workspace trigger
    const saveToWorkspaceBtn = document.getElementById('btn-save-to-workspace');
    if (saveToWorkspaceBtn) {
        saveToWorkspaceBtn.addEventListener('click', () => {
            // Read all fields from UI
            updateDesignerStateFromUI();
            
            const currentId = designerState.id;
            
            // Check if edit mode or create mode
            if (currentId) {
                const existingIndex = qrInventory.findIndex(q => q.id === currentId);
                if (existingIndex !== -1) {
                    qrInventory[existingIndex] = {
                        ...qrInventory[existingIndex],
                        name: designerState.labelName,
                        type: designerState.type,
                        destination: designerState.content,
                        pattern: designerState.pattern,
                        eyeStyle: designerState.eyeStyle,
                        fillStyle: designerState.fillStyle,
                        fgColor: designerState.fgColor,
                        gradColor: designerState.gradColor,
                        bgColor: designerState.bgColor,
                        frame: designerState.frame,
                        frameText: designerState.frameText
                    };
                    window.showToastNotification('QR campaign updated successfully!', 'success');
                }
            } else {
                // Create Mode: push new item
                const newQr = {
                    id: Date.now().toString(),
                    name: designerState.labelName,
                    type: designerState.type,
                    destination: designerState.content,
                    scans: 0,
                    created: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
                    status: 'active',
                    pattern: designerState.pattern,
                    eyeStyle: designerState.eyeStyle,
                    fillStyle: designerState.fillStyle,
                    fgColor: designerState.fgColor,
                    gradColor: designerState.gradColor,
                    bgColor: designerState.bgColor,
                    frame: designerState.frame,
                    frameText: designerState.frameText
                };
                qrInventory.push(newQr);
                window.showToastNotification('New QR campaign saved to workspace!', 'success');
            }
            
            // Persist to localStorage
            localStorage.setItem('nxtqr-inventory', JSON.stringify(qrInventory));
            
            // Reset designer id
            designerState.id = Date.now().toString();
            
            // Redraw grid lists and switch tab
            if (window.renderQRGrids) {
                window.renderQRGrids();
            }
            if (window.switchTab) {
                window.switchTab('qr-codes');
            }
        });
    }

    // Setup accordion header expand/collapse clicks
    const accordions = document.querySelectorAll('.settings-accordion');
    accordions.forEach(acc => {
        const header = acc.querySelector('.accordion-header');
        if (header) {
            header.addEventListener('click', () => {
                const isActive = acc.classList.contains('active');
                
                // Collapse all
                accordions.forEach(a => a.classList.remove('active'));
                
                // Toggle clicked
                if (!isActive) {
                    acc.classList.add('active');
                }
            });
        }
    });
}

// Global initialization
document.addEventListener('DOMContentLoaded', () => {
    initDesignerEventListeners();
    updateDesignerStateFromUI();
});
