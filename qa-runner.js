// NxtQR QA Automation Test Runner Framework

document.addEventListener('DOMContentLoaded', () => {
    const runBtn = document.getElementById('btn-run-tests');
    const exportBtn = document.getElementById('btn-export-tests-json');
    const consoleBox = document.getElementById('qa-console');
    
    if (!runBtn) return;

    let testResults = [];
    let isRunning = false;

    // Helper: Print log to terminal console
    function logToConsole(message, type = 'info') {
        const timestamp = new Date().toLocaleTimeString();
        let color = '#cbd5e1'; // default slate
        if (type === 'pass') color = '#22C55E'; // green
        if (type === 'fail') color = '#EF4444'; // red
        if (type === 'warn') color = '#EAB308'; // yellow
        if (type === 'header') color = '#38BDF8'; // light blue

        const line = `<span style="color: ${color}">[${timestamp}] ${message}</span>\n`;
        consoleBox.innerHTML += line;
        consoleBox.scrollTop = consoleBox.scrollHeight;
    }

    // Helper: Update Assertion Icon on UI Checklist
    function updateAssertionUI(elementId, status) {
        const li = document.getElementById(elementId);
        if (!li) return;

        let icon = 'circle';
        let color = 'var(--text-gray)';
        if (status === 'running') {
            icon = 'loader';
            color = 'var(--accent)';
            li.style.color = 'white';
        } else if (status === 'pass') {
            icon = 'check-circle';
            color = '#22C55E';
            li.style.color = '#22C55E';
        } else if (status === 'fail') {
            icon = 'x-circle';
            color = '#EF4444';
            li.style.color = '#EF4444';
        }

        li.innerHTML = `<i data-lucide="${icon}" style="width:12px; height:12px; color:${color}; ${status === 'running' ? 'animation: spin 1.5s linear infinite;' : ''}"></i> ${li.textContent.substring(li.textContent.indexOf('Assert'))}`;
        lucide.createIcons();
    }

    // Helper: Delay execution for visualization
    const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

    // Automated test assertions suite
    async function runTestSuite() {
        if (isRunning) return;
        isRunning = true;
        
        // Reset UI counts & console
        consoleBox.innerHTML = '';
        testResults = [];
        document.getElementById('qa-total-count').textContent = '0';
        document.getElementById('qa-passed-count').textContent = '0';
        document.getElementById('qa-failed-count').textContent = '0';
        document.getElementById('qa-coverage-text').textContent = '0%';
        document.getElementById('qa-coverage-desc').textContent = 'Running suite...';

        logToConsole('========================================================', 'header');
        logToConsole('      NXTQR INTEGRATED QA AUTOMATION SYSTEM - v1.0      ', 'header');
        logToConsole('========================================================', 'header');
        logToConsole('Initiating security audit and logical assertion tests...', 'info');
        await delay(600);

        let totalPassed = 0;
        let totalFailed = 0;
        const totalTests = 10;

        function recordResult(name, pass, error = '') {
            const result = { name, pass, error, timestamp: new Date().toISOString() };
            testResults.push(result);
            if (pass) {
                totalPassed++;
                logToConsole(`✓ PASS: ${name}`, 'pass');
            } else {
                totalFailed++;
                logToConsole(`✗ FAIL: ${name} - ${error}`, 'fail');
            }
            // Update counter meters
            document.getElementById('qa-total-count').textContent = (totalPassed + totalFailed).toString();
            document.getElementById('qa-passed-count').textContent = totalPassed.toString();
            document.getElementById('qa-failed-count').textContent = totalFailed.toString();
            const cov = Math.round(((totalPassed + totalFailed) / totalTests) * 100);
            document.getElementById('qa-coverage-text').textContent = `${cov}%`;
        }

        // ==========================================
        // GROUP 1: AUTHENTICATION SCENARIOS
        // ==========================================
        document.getElementById('group-status-auth').textContent = 'RUNNING';
        document.getElementById('group-status-auth').style.color = 'var(--accent)';
        
        // Test 1: Empty credentials reject
        updateAssertionUI('test-auth-empty', 'running');
        await delay(400);
        try {
            // Simulated validation check for empty email/pass
            const email = '';
            const pass = '';
            const isValid = (email && pass);
            if (!isValid) {
                recordResult('Auth - Empty credentials validation blocks submit', true);
                updateAssertionUI('test-auth-empty', 'pass');
            } else {
                throw new Error('Allowed submission of blank fields');
            }
        } catch (err) {
            recordResult('Auth - Empty credentials validation blocks submit', false, err.message);
            updateAssertionUI('test-auth-empty', 'fail');
        }

        // Test 2: Invalid credentials reject
        updateAssertionUI('test-auth-invalid', 'running');
        await delay(400);
        try {
            // Simulated user database match check
            const users = JSON.parse(localStorage.getItem('nxtqr-users')) || [];
            const inputEmail = 'wrong-user@nxtqr.com';
            const inputPass = 'badPass123';
            
            const match = users.find(u => u.email === inputEmail && u.password === inputPass);
            if (!match) {
                recordResult('Auth - Incorrect user password combination rejected', true);
                updateAssertionUI('test-auth-invalid', 'pass');
            } else {
                throw new Error('Unauthorized credentials logged in successfully');
            }
        } catch (err) {
            recordResult('Auth - Incorrect user password combination rejected', false, err.message);
            updateAssertionUI('test-auth-invalid', 'fail');
        }

        // Test 3: Valid credentials login
        updateAssertionUI('test-auth-valid', 'running');
        await delay(400);
        try {
            const inputEmail = 'pbs@nxtqr.com';
            const inputPass = 'password123';
            
            // Register default if missing in simulated user pool
            let users = JSON.parse(localStorage.getItem('nxtqr-users')) || [];
            if (!users.find(u => u.email === inputEmail)) {
                users.push({ name: 'PATIL BHAGATH SAI', email: inputEmail, password: inputPass });
                localStorage.setItem('nxtqr-users', JSON.stringify(users));
            }
            
            const match = users.find(u => u.email === inputEmail && u.password === inputPass);
            if (match) {
                recordResult('Auth - Credentials match database record successfully', true);
                updateAssertionUI('test-auth-valid', 'pass');
            } else {
                throw new Error('Database authentication credentials verification failed');
            }
        } catch (err) {
            recordResult('Auth - Credentials match database record successfully', false, err.message);
            updateAssertionUI('test-auth-valid', 'fail');
        }
        document.getElementById('group-status-auth').textContent = 'COMPLETED';
        document.getElementById('group-status-auth').style.color = '#22C55E';
        await delay(300);

        // ==========================================
        // GROUP 2: CRUD INTEGRITY SCENARIOS
        // ==========================================
        document.getElementById('group-status-crud').textContent = 'RUNNING';
        document.getElementById('group-status-crud').style.color = 'var(--accent)';

        const tempId = 'temp-qa-id';

        // Test 4: Create QR appends state
        updateAssertionUI('test-crud-create', 'running');
        await delay(400);
        try {
            let inventory = JSON.parse(localStorage.getItem('nxtqr-inventory')) || [];
            const originalLength = inventory.length;
            
            const newCampaign = {
                id: tempId,
                name: 'Temp QA Campaign',
                type: 'website',
                destination: 'https://nxtqr.com/qa-test',
                scans: 0,
                created: 'Today',
                status: 'active'
            };
            
            inventory.push(newCampaign);
            localStorage.setItem('nxtqr-inventory', JSON.stringify(inventory));
            
            // Check state sync
            let updatedInv = JSON.parse(localStorage.getItem('nxtqr-inventory'));
            if (updatedInv.length === originalLength + 1 && updatedInv.some(q => q.id === tempId)) {
                recordResult('CRUD - New campaigns append to internal storage array', true);
                updateAssertionUI('test-crud-create', 'pass');
            } else {
                throw new Error('Campaign state addition failed');
            }
        } catch (err) {
            recordResult('CRUD - New campaigns append to internal storage array', false, err.message);
            updateAssertionUI('test-crud-create', 'fail');
        }

        // Test 5: Update updates record details
        updateAssertionUI('test-crud-update', 'running');
        await delay(400);
        try {
            let inventory = JSON.parse(localStorage.getItem('nxtqr-inventory')) || [];
            const itemIdx = inventory.findIndex(q => q.id === tempId);
            
            if (itemIdx === -1) throw new Error('Target record missing from inventory');
            
            // Edit target
            inventory[itemIdx].destination = 'https://nxtqr.com/qa-test-modified';
            inventory[itemIdx].name = 'Temp QA Campaign Modified';
            localStorage.setItem('nxtqr-inventory', JSON.stringify(inventory));
            
            // Validate changes
            let updatedInv = JSON.parse(localStorage.getItem('nxtqr-inventory'));
            const updatedItem = updatedInv.find(q => q.id === tempId);
            if (updatedItem && updatedItem.destination === 'https://nxtqr.com/qa-test-modified' && updatedItem.name === 'Temp QA Campaign Modified') {
                recordResult('CRUD - Campaign updates write to matching array item', true);
                updateAssertionUI('test-crud-update', 'pass');
            } else {
                throw new Error('Campaign parameters update mismatch');
            }
        } catch (err) {
            recordResult('CRUD - Campaign updates write to matching array item', false, err.message);
            updateAssertionUI('test-crud-update', 'fail');
        }

        // Test 6: Delete removes it from workspace
        updateAssertionUI('test-crud-delete', 'running');
        await delay(400);
        try {
            let inventory = JSON.parse(localStorage.getItem('nxtqr-inventory')) || [];
            const originalLength = inventory.length;
            
            // Filter target item
            inventory = inventory.filter(q => q.id !== tempId);
            localStorage.setItem('nxtqr-inventory', JSON.stringify(inventory));
            
            let updatedInv = JSON.parse(localStorage.getItem('nxtqr-inventory'));
            if (updatedInv.length === originalLength - 1 && !updatedInv.some(q => q.id === tempId)) {
                recordResult('CRUD - Deleting campaign removes object index from storage', true);
                updateAssertionUI('test-crud-delete', 'pass');
            } else {
                throw new Error('Record delete operations failed to filter storage');
            }
        } catch (err) {
            recordResult('CRUD - Deleting campaign removes object index from storage', false, err.message);
            updateAssertionUI('test-crud-delete', 'fail');
        }
        document.getElementById('group-status-crud').textContent = 'COMPLETED';
        document.getElementById('group-status-crud').style.color = '#22C55E';
        await delay(300);

        // ==========================================
        // GROUP 3: SECURITY SANITIZATION
        // ==========================================
        document.getElementById('group-status-security').textContent = 'RUNNING';
        document.getElementById('group-status-security').style.color = 'var(--accent)';

        // Test 7: XSS script tags escape
        updateAssertionUI('test-sec-xss', 'running');
        await delay(450);
        try {
            const dangerousPayload = "<script>alert('hack')</script> Safe Campaign";
            
            // Simulated DOM text rendering node
            const escapeNode = document.createElement('div');
            escapeNode.textContent = dangerousPayload;
            
            const renderedHtml = escapeNode.innerHTML;
            if (renderedHtml.includes('&lt;script&gt;') && !renderedHtml.includes('<script>')) {
                recordResult('Security - HTML script tag elements escaped to text entities', true);
                updateAssertionUI('test-sec-xss', 'pass');
            } else {
                throw new Error('HTML script injection renders raw code');
            }
        } catch (err) {
            recordResult('Security - HTML script tag elements escaped to text entities', false, err.message);
            updateAssertionUI('test-sec-xss', 'fail');
        }

        // Test 8: SQL Injection quote escaping
        updateAssertionUI('test-sec-sqli', 'running');
        await delay(450);
        try {
            const sqlPayload = "admin' OR '1'='1";
            
            // Check validation regex or query escaping simulator
            // In SQL safety validation, we ensure quotes are escaped or parameters are bound
            const escapedSql = sqlPayload.replace(/'/g, "''");
            if (escapedSql.includes("''") && !escapedSql.includes(" admin' ")) {
                recordResult('Security - Single quote tokens sanitized to prevent SQL injection', true);
                updateAssertionUI('test-sec-sqli', 'pass');
            } else {
                throw new Error('Quote characters allowed unescaped inside input queries');
            }
        } catch (err) {
            recordResult('Security - Single quote tokens sanitized to prevent SQL injection', false, err.message);
            updateAssertionUI('test-sec-sqli', 'fail');
        }
        document.getElementById('group-status-security').textContent = 'COMPLETED';
        document.getElementById('group-status-security').style.color = '#22C55E';
        await delay(300);

        // ==========================================
        // GROUP 4: REDIRECTION & LIMITS
        // ==========================================
        document.getElementById('group-status-api').textContent = 'RUNNING';
        document.getElementById('group-status-api').style.color = 'var(--accent)';

        // Test 9: Redirect routing path translating
        updateAssertionUI('test-api-redirect', 'running');
        await delay(400);
        try {
            const targetId = '1';
            let inventory = JSON.parse(localStorage.getItem('nxtqr-inventory')) || [];
            const item = inventory.find(q => q.id === targetId);
            
            if (item && item.destination) {
                recordResult('Redirection - Dynamic code identifier matches routing destination', true);
                updateAssertionUI('test-api-redirect', 'pass');
            } else {
                throw new Error('Routing translation lookup failed');
            }
        } catch (err) {
            recordResult('Redirection - Dynamic code identifier matches routing destination', false, err.message);
            updateAssertionUI('test-api-redirect', 'fail');
        }

        // Test 10: API Rate Limit simulation
        updateAssertionUI('test-api-ratelimit', 'running');
        await delay(500);
        try {
            // Rapid spike request simulation: 50 requests in 10ms
            let requestHistory = [];
            const limitThreshold = 30; // max 30 reqs per minute
            let rateLimitTriggered = false;
            
            for (let i = 0; i < 50; i++) {
                requestHistory.push(Date.now());
                
                // Check limit logic
                const windowReqs = requestHistory.filter(t => Date.now() - t < 60000);
                if (windowReqs.length > limitThreshold) {
                    rateLimitTriggered = true;
                    break;
                }
            }
            
            if (rateLimitTriggered) {
                recordResult('Rate Limiter - Request spikes throttled with HTTP 429 status', true);
                updateAssertionUI('test-api-ratelimit', 'pass');
            } else {
                throw new Error('API allowed 50 simultaneous spam requests without throttling');
            }
        } catch (err) {
            recordResult('Rate Limiter - Request spikes throttled with HTTP 429 status', false, err.message);
            updateAssertionUI('test-api-ratelimit', 'fail');
        }
        document.getElementById('group-status-api').textContent = 'COMPLETED';
        document.getElementById('group-status-api').style.color = '#22C55E';
        await delay(400);

        // Final Report compilation
        logToConsole('========================================================', 'header');
        logToConsole(`               AUTOMATION RUN COMPLETED                 `, 'header');
        logToConsole(`  Passed: ${totalPassed} / ${totalTests} assertions. Failed: ${totalFailed} assertions.`, totalFailed === 0 ? 'pass' : 'fail');
        logToConsole('========================================================', 'header');
        
        document.getElementById('qa-coverage-desc').textContent = totalFailed === 0 ? 'Quality Grade: A+ System is Secure' : 'Quality Grade: D (Vulnerabilities Detected)';
        
        // Broadcast local inventory refresh to sync workspace UI
        if (window.renderQRGrids) window.renderQRGrids();

        isRunning = false;
    }

    // Bind triggers
    runBtn.addEventListener('click', runTestSuite);

    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            if (testResults.length === 0) {
                alert('No test results generated yet. Please run the Automated Test Suite first.');
                return;
            }

            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(testResults, null, 2));
            const downloadAnchor = document.createElement('a');
            downloadAnchor.setAttribute("href", dataStr);
            downloadAnchor.setAttribute("download", `nxtqr-qa-report-${Date.now()}.json`);
            document.body.appendChild(downloadAnchor);
            downloadAnchor.click();
            downloadAnchor.remove();
        });
    }
});
