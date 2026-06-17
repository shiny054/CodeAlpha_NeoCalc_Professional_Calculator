/* =========================================================
   CALCVERSE PRO — Updated Logic (Fixes Only)
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
    // ============ DOM ELEMENTS ============
    const headerClockTime = document.getElementById('headerClockTime');
    const headerClockDate = document.getElementById('headerClockDate');
    const sidebarClockTime = document.getElementById('sidebarClockTime');
    const sidebarClockDate = document.getElementById('sidebarClockDate');
    
    const functionsBtn = document.getElementById('functionsBtn');
    const functionsPanel = document.getElementById('functionsPanel');
    const functionsArrow = document.getElementById('functionsArrow');
    const funcButtons = document.querySelectorAll('.func-btn');
    
    const themeBtn = document.getElementById('themeBtn');
    const themePicker = document.getElementById('themePicker');
    const themeOptions = document.querySelectorAll('.theme-option');
    
    const displayExpression = document.getElementById('displayExpression');
    const displayResult = document.getElementById('displayResult');
    const modeIndicator = document.getElementById('modeIndicator');
    
    const buttonsGrid = document.getElementById('buttonsGrid');
    const historyList = document.getElementById('historyList');
    const purgeBtn = document.getElementById('purgeBtn');
    
    const cacheValueEl = document.getElementById('cacheValue');
    const cacheClearBtn = document.getElementById('cacheClearBtn');
    const cacheRecallBtn = document.getElementById('cacheRecallBtn');
    const cacheStoreBtn = document.getElementById('cacheStoreBtn');

    // ============ STATE ============
    let currentExpression = '';
    let currentResult = '0';
    let isDegreeMode = true;
    let memoryCache = 0;
    let historyData = [];
    let isFunctionsOpen = false;

    // ============ LIVE CLOCK ============
    function updateClock() {
        const now = new Date();
        const timeStr = now.toLocaleTimeString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', weekday: 'long' });
        
        headerClockTime.textContent = timeStr;
        headerClockDate.textContent = dateStr;
        sidebarClockTime.textContent = timeStr;
        sidebarClockDate.textContent = dateStr;
    }
    setInterval(updateClock, 1000);
    updateClock();

    // ============ THEME SWITCHER ============
    themeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        themePicker.classList.toggle('active');
    });

    themeOptions.forEach(option => {
        option.addEventListener('click', () => {
            const theme = option.dataset.theme;
            document.body.setAttribute('data-theme', theme);
            themeOptions.forEach(o => o.classList.remove('active'));
            option.classList.add('active');
            themePicker.classList.remove('active');
        });
    });

    document.addEventListener('click', (e) => {
        if (!themePicker.contains(e.target) && e.target !== themeBtn) {
            themePicker.classList.remove('active');
        }
    });

    // ============ FUNCTIONS PANEL (Floating, 4×4 Grid) ============
    functionsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        isFunctionsOpen = !isFunctionsOpen;
        functionsBtn.classList.toggle('active', isFunctionsOpen);
        
        if (isFunctionsOpen) {
            functionsPanel.classList.add('active');
        } else {
            functionsPanel.classList.remove('active');
        }
    });

    // Close functions panel when clicking outside
    document.addEventListener('click', (e) => {
        if (!functionsPanel.contains(e.target) && e.target !== functionsBtn && isFunctionsOpen) {
            isFunctionsOpen = false;
            functionsBtn.classList.remove('active');
            functionsPanel.classList.remove('active');
        }
    });

    funcButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const func = btn.dataset.func;
            handleFunctionInput(func);
        });
    });

    function handleFunctionInput(func) {
        const map = {
            'sin': 'sin(', 'cos': 'cos(', 'tan': 'tan(', 'log': 'log(',
            'ln': 'ln(', 'sqrt': '√(', 'pi': 'π', 'e': 'e',
            'square': '²', 'cube': '³', 'power': '^', 'inverse': '1/',
            'factorial': '!', 'abs': '|', 'openParen': '(', 'closeParen': ')'
        };
        
        const val = map[func] || func;
        appendToExpression(val);
    }

    // ============ CALCULATOR ENGINE ============
    function appendToExpression(val) {
        if (currentResult !== '0' && currentExpression === '') {
            if (!isNaN(val) || val === '.' || val === 'π' || val === 'e') {
                currentExpression = '';
            }
        }
        currentExpression += val;
        updateDisplay();
    }

    function clearAll() {
        currentExpression = '';
        currentResult = '0';
        updateDisplay();
    }

    function deleteLast() {
        currentExpression = currentExpression.slice(0, -1);
        updateDisplay();
    }

    function updateDisplay() {
        displayExpression.textContent = currentExpression;
        if (currentExpression === '') {
            displayResult.textContent = '0';
        }
    }

    function calculate() {
        if (!currentExpression) return;
        
        try {
            let evalExpr = currentExpression;
            
            evalExpr = evalExpr.replace(/×/g, '*')
                               .replace(/÷/g, '/')
                               .replace(/−/g, '-')
                               .replace(/π/g, 'Math.PI')
                               .replace(/(?<![a-zA-Z])e(?![a-zA-Z(])/g, 'Math.E')
                               .replace(/√\(/g, 'Math.sqrt(')
                               .replace(/log\(/g, 'Math.log10(')
                               .replace(/ln\(/g, 'Math.log(');
            
            evalExpr = evalExpr.replace(/sin\(/g, `__trig('sin',`);
            evalExpr = evalExpr.replace(/cos\(/g, `__trig('cos',`);
            evalExpr = evalExpr.replace(/tan\(/g, `__trig('tan',`);
            
            evalExpr = evalExpr.replace(/²/g, '**2');
            evalExpr = evalExpr.replace(/³/g, '**3');
            evalExpr = evalExpr.replace(/\^/g, '**');
            
            evalExpr = evalExpr.replace(/(\d+)!/g, '__fact($1)');
            evalExpr = evalExpr.replace(/\|/g, 'Math.abs(');
            
            const __trig = (func, val) => {
                const rad = isDegreeMode ? val * Math.PI / 180 : val;
                return Math[func](rad);
            };
            const __fact = (n) => {
                if (n < 0) return NaN;
                if (n === 0 || n === 1) return 1;
                let res = 1;
                for (let i = 2; i <= n; i++) res *= i;
                return res;
            };
            
            const result = new Function('__trig', '__fact', 'return ' + evalExpr)(__trig, __fact);
            
            if (!isFinite(result) || isNaN(result)) {
                currentResult = 'Error';
            } else {
                currentResult = parseFloat(result.toFixed(10)).toString();
            }
            
            displayResult.textContent = currentResult;
            addToHistory(currentExpression, currentResult);
            currentExpression = '';
            
        } catch (err) {
            displayResult.textContent = 'Error';
            currentExpression = '';
        }
    }

    // Button Grid Event Delegation
    buttonsGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('.btn');
        if (!btn) return;
        
        const action = btn.dataset.action;
        const value = btn.dataset.value;
        
        if (action === 'number' || action === 'decimal' || action === 'paren') {
            appendToExpression(value);
        } else if (action === 'operator') {
            appendToExpression(value);
        } else if (action === 'percent') {
            appendToExpression('/100');
        } else if (action === 'clear') {
            clearAll();
        } else if (action === 'delete') {
            deleteLast();
        } else if (action === 'calculate') {
            calculate();
        }
    });

    // Keyboard Support
    document.addEventListener('keydown', (e) => {
        const key = e.key;
        
        if (/[0-9.]/.test(key)) appendToExpression(key);
        if (key === '+') appendToExpression('+');
        if (key === '-') appendToExpression('−');
        if (key === '*') appendToExpression('×');
        if (key === '/') { e.preventDefault(); appendToExpression('÷'); }
        if (key === '%') appendToExpression('%');
        if (key === '(' || key === ')') appendToExpression(key);
        if (key === 'Enter' || key === '=') { e.preventDefault(); calculate(); }
        if (key === 'Backspace') deleteLast();
        if (key === 'Escape') clearAll();
    });

    // ============ HISTORY ============
    function addToHistory(expr, result) {
        historyData.unshift({ expr, result });
        if (historyData.length > 20) historyData.pop();
        renderHistory();
    }

    function renderHistory() {
        if (historyData.length === 0) {
            historyList.innerHTML = '<p class="history-empty">No Calculations Yet</p>';
            return;
        }
        
        historyList.innerHTML = historyData.map(item => `
            <div class="history-item" data-expr="${item.expr}" data-result="${item.result}">
                <div class="history-item__expr">${item.expr} =</div>
                <div class="history-item__result">${item.result}</div>
            </div>
        `).join('');
        
        document.querySelectorAll('.history-item').forEach(item => {
            item.addEventListener('click', () => {
                currentExpression = item.dataset.result;
                updateDisplay();
                displayResult.textContent = item.dataset.result;
            });
        });
    }

    purgeBtn.addEventListener('click', () => {
        historyData = [];
        renderHistory();
    });

    // ============ MEMORY / CACHE (M+, MR, MC) ============
    function updateCacheDisplay() {
        cacheValueEl.textContent = memoryCache;
    }

    cacheStoreBtn.addEventListener('click', () => {
        const val = parseFloat(displayResult.textContent);
        if (!isNaN(val)) {
            memoryCache += val; // M+ behavior
            updateCacheDisplay();
            cacheStoreBtn.style.color = 'var(--primary)';
            setTimeout(() => cacheStoreBtn.style.color = '', 300);
        }
    });

    cacheRecallBtn.addEventListener('click', () => {
        appendToExpression(memoryCache.toString());
    });

    cacheClearBtn.addEventListener('click', () => {
        memoryCache = 0;
        updateCacheDisplay();
    });

    // ============ PARTICLE BACKGROUND ============
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 1.5 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.3;
            this.speedY = (Math.random() - 0.5) * 0.3;
            this.opacity = Math.random() * 0.4 + 0.1;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
            if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
        }
        draw() {
            ctx.fillStyle = `rgba(0, 240, 255, ${this.opacity})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    function initParticles() {
        particles = [];
        const count = Math.floor((canvas.width * canvas.height) / 18000);
        for (let i = 0; i < count; i++) {
            particles.push(new Particle());
        }
    }
    
    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.04)';
        ctx.lineWidth = 0.5;
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 120) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animateParticles);
    }
    
    initParticles();
    animateParticles();
});