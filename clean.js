/**
 * DanizTori Clean System - Pure Silent Browsing, Physical Haptic Engine & Luminous Touch Ripple FX
 */

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================================================
    // Physical Haptic Engine (Android Vibration API & iOS Safari Taptic Support)
    // Completely silent - No annoying audio synth buzzes or beeps
    // ==========================================================================
    const iosHapticSwitch = document.getElementById('iosHapticSwitch');

    function triggerHaptic(type = 'light') {
        // 1. Android & Standards-Compliant Mobile Vibration API
        if (navigator.vibrate) {
            try {
                if (type === 'light') navigator.vibrate(12);
                else if (type === 'medium') navigator.vibrate(22);
                else if (type === 'heavy') navigator.vibrate([25, 20, 40]);
            } catch(e) {}
        }

        // 2. iOS Safari Hardware Taptic Trigger (via native switch toggle)
        if (iosHapticSwitch) {
            try {
                iosHapticSwitch.checked = !iosHapticSwitch.checked;
            } catch(e) {}
        }
    }

    // ==========================================================================
    // Luminous Lighting Ripple Effect on Click / Touch (Non-blocking zero-reflow)
    // ==========================================================================
    function createLuminousRipple(e, targetEl) {
        const ripple = document.createElement('span');
        ripple.classList.add('luminous-ripple');

        const width = targetEl.offsetWidth || 80;
        const height = targetEl.offsetHeight || 40;
        const size = Math.max(width, height);
        
        let x = width / 2 - size / 2;
        let y = height / 2 - size / 2;
        if (e && typeof e.offsetX === 'number' && e.offsetX > 0) {
            x = e.offsetX - size / 2;
            y = e.offsetY - size / 2;
        }

        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;

        // Determine matching glow color based on button identity
        let glowColor = 'rgba(255, 255, 255, 0.4)';
        if (targetEl.classList.contains('instagram-header-btn') || targetEl.getAttribute('href')?.includes('instagram')) {
            glowColor = 'rgba(225, 48, 108, 0.5)';
        } else if (targetEl.classList.contains('copy-header-btn') || targetEl.id === 'copyShareBtn') {
            glowColor = 'rgba(0, 170, 255, 0.5)';
        } else if (targetEl.classList.contains('qr-header-btn') || targetEl.id === 'qrModalBtn') {
            glowColor = 'rgba(0, 230, 118, 0.5)';
        } else if (targetEl.classList.contains('tg-icon') || targetEl.getAttribute('href')?.includes('t.me/daniztori')) {
            glowColor = 'rgba(0, 170, 255, 0.45)';
        } else if (targetEl.getAttribute('href')?.includes('direct')) {
            glowColor = 'rgba(16, 185, 129, 0.45)';
        } else if (targetEl.id === 'ytToggleBtn' || targetEl.classList.contains('drawer-channel-btn') || targetEl.classList.contains('brand-avatar')) {
            glowColor = 'rgba(255, 42, 85, 0.5)';
        } else if (targetEl.id === 'themeToggleBtn' || targetEl.classList.contains('theme-header-btn')) {
            glowColor = 'rgba(255, 170, 0, 0.5)';
        }

        ripple.style.background = `radial-gradient(circle, ${glowColor} 0%, transparent 70%)`;
        targetEl.appendChild(ripple);

        setTimeout(() => {
            ripple.remove();
        }, 500);
    }

    const clickElements = document.querySelectorAll('.action-card, .yt-trigger-btn, .drawer-channel-btn, .header-icon-btn, .cluster-rubber-btn, .engine-start-rubber-btn, .brand-avatar, .drawer-preview-box');
    clickElements.forEach(el => {
        el.addEventListener('pointerdown', (e) => {
            triggerHaptic('light');
            createLuminousRipple(e, el);
        }, { passive: true });
    });

    // ==========================================================================
    // Automatic Day / Night Mode Detection based on Iran Standard Time
    // ==========================================================================
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const themeIcon = document.getElementById('themeIcon');
    const clusterClockTime = document.getElementById('clusterClockTime');

    function getIranTime() {
        try {
            const formatter = new Intl.DateTimeFormat('en-GB', {
                timeZone: 'Asia/Tehran',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            });
            return formatter.format(new Date());
        } catch(e) {
            const d = new Date();
            return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
        }
    }

    function checkIranClockTheme() {
        if (clusterClockTime) {
            clusterClockTime.textContent = getIranTime();
        }

        const userSaved = localStorage.getItem('daniz_clean_theme');
        if (userSaved) {
            applyTheme(userSaved === 'dark');
            return;
        }

        try {
            const iranHourStr = new Intl.DateTimeFormat('en-US', {
                timeZone: 'Asia/Tehran',
                hour: 'numeric',
                hour12: false
            }).format(new Date());
            const iranHour = parseInt(iranHourStr, 10);
            const isNight = iranHour >= 19 || iranHour < 6;
            applyTheme(isNight);
        } catch(e) {
            const localHour = new Date().getHours();
            applyTheme(localHour >= 19 || localHour < 6);
        }
    }

    function applyTheme(isDark) {
        const metaTheme = document.querySelector('meta[name="theme-color"]');
        if (isDark) {
            document.body.classList.add('dark-mode');
            document.documentElement.classList.add('dark-mode');
            if (themeIcon) themeIcon.className = 'fa-solid fa-moon';
            if (metaTheme) metaTheme.setAttribute('content', '#08090d');
        } else {
            document.body.classList.remove('dark-mode');
            document.documentElement.classList.remove('dark-mode');
            if (themeIcon) themeIcon.className = 'fa-solid fa-sun';
            if (metaTheme) metaTheme.setAttribute('content', '#f0f3f8');
        }
    }

    checkIranClockTheme();
    setInterval(() => {
        if (clusterClockTime) clusterClockTime.textContent = getIranTime();
    }, 10000);

    // ==========================================================================
    // Continuous Physics Simulation Engine (Realistic City Cruising + Visual Acceleration)
    // ==========================================================================
    const tachoNeedleAssembly = document.getElementById('tachoNeedleAssembly');
    const analogRpmVal = document.getElementById('analogRpmVal');
    const speedNum = document.getElementById('speedNum');
    const gearDigit = document.getElementById('gearDigit');
    const clusterNeutralLight = document.getElementById('clusterNeutralLight');
    const turnLeftLight = document.getElementById('turnLeftLight');
    const turnRightLight = document.getElementById('turnRightLight');
    const clusterTripVal = document.getElementById('clusterTripVal');
    const clusterTripMode = document.getElementById('clusterTripMode');
    const tripBtn = document.getElementById('tripBtn');

    // Default Calm City Cruising Baseline (52 km/h, 4,500 RPM, Gear 3)
    const CRUISE_SPEED_BASE = 52;
    const CRUISE_RPM_BASE = 4500;

    let currentRPM = CRUISE_RPM_BASE;
    let targetRPM = CRUISE_RPM_BASE;
    let currentSpeed = CRUISE_SPEED_BASE;
    let targetSpeed = CRUISE_SPEED_BASE;
    let isUserAccelerating = false;
    let isPhysicsPaused = false;
    let physicsPauseTimer = null;

    function pausePhysicsTemporarily(ms = 400) {
        isPhysicsPaused = true;
        clearTimeout(physicsPauseTimer);
        physicsPauseTimer = setTimeout(() => {
            isPhysicsPaused = false;
        }, ms);
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            triggerHaptic('medium');
            pausePhysicsTemporarily(350);
            const willBeDark = !document.body.classList.contains('dark-mode');
            applyTheme(willBeDark);
            localStorage.setItem('daniz_clean_theme', willBeDark ? 'dark' : 'light');
        });
    }

    // Trip Odometer State
    let tripData = {
        'A': 142.8,
        'B': 48.3,
        'ODO': 8420.0
    };
    let currentTripMode = 'A';

    // Interactive Trip Button
    if (tripBtn) {
        tripBtn.addEventListener('click', () => {
            triggerHaptic('medium');
            if (currentTripMode === 'A') currentTripMode = 'B';
            else if (currentTripMode === 'B') currentTripMode = 'ODO';
            else currentTripMode = 'A';

            if (clusterTripMode) clusterTripMode.textContent = currentTripMode === 'ODO' ? 'TOTAL' : `TRIP ${currentTripMode}`;
            if (clusterTripVal) clusterTripVal.textContent = tripData[currentTripMode].toFixed(1);
        });
    }

    // Turn Signal Blinking Sequence
    let blinkTimer = 0;
    setInterval(() => {
        blinkTimer++;
        if (isUserAccelerating) {
            if (turnRightLight) {
                turnRightLight.classList.toggle('turn-blinking', blinkTimer % 2 === 0);
            }
            if (turnLeftLight) turnLeftLight.classList.remove('turn-blinking');
        } else {
            if (turnLeftLight) turnLeftLight.classList.remove('turn-blinking');
            if (turnRightLight) turnRightLight.classList.remove('turn-blinking');
        }
    }, 450);

    // Continuous Frame Physics Loop with Dirty-Checking Optimization (Zero-Waste CPU)
    let lastTime = performance.now();
    let lastRenderedNeedleAngle = null;
    let lastRenderedRpm = null;
    let lastRenderedSpeed = null;
    let lastRenderedGear = null;
    let lastRenderedTrip = null;

    function physicsLoop(now) {
        const dt = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;

        if (isPhysicsPaused) {
            requestAnimationFrame(physicsLoop);
            return;
        }

        if (!isUserAccelerating) {
            const timeSec = now / 1000;
            targetSpeed = CRUISE_SPEED_BASE + Math.sin(timeSec * 2.2) * 2.5;
            targetRPM = CRUISE_RPM_BASE + Math.sin(timeSec * 3.5) * 120 + Math.cos(timeSec * 6.1) * 60;
        }

        const lerpFactor = isUserAccelerating ? 0.085 : 0.045;
        currentRPM += (targetRPM - currentRPM) * lerpFactor;
        currentSpeed += (targetSpeed - currentSpeed) * lerpFactor;

        // 1. Sweeping Needle Angle
        const clampedRPM = Math.max(0, Math.min(16000, currentRPM));
        const needleAngle = -135 + (clampedRPM / 16000) * 270;
        if (tachoNeedleAssembly && (lastRenderedNeedleAngle === null || Math.abs(needleAngle - lastRenderedNeedleAngle) > 0.08)) {
            tachoNeedleAssembly.style.transform = `rotate(${needleAngle.toFixed(2)}deg)`;
            lastRenderedNeedleAngle = needleAngle;
        }

        // 2. RPM Digital Text inside Dial
        const roundedRPM = Math.round(clampedRPM);
        if (analogRpmVal && roundedRPM !== lastRenderedRpm) {
            analogRpmVal.textContent = roundedRPM.toLocaleString();
            lastRenderedRpm = roundedRPM;
        }

        // 3. Digital Speed LCD number
        const displaySpeed = Math.round(currentSpeed);
        if (speedNum && displaySpeed !== lastRenderedSpeed) {
            speedNum.textContent = displaySpeed;
            lastRenderedSpeed = displaySpeed;
        }

        // 4. Realistic Dynamic Gear Calculation
        let calculatedGear = '3';
        if (displaySpeed < 4) {
            calculatedGear = 'N';
        } else if (displaySpeed < 45) {
            calculatedGear = '2';
        } else if (displaySpeed < 80) {
            calculatedGear = '3';
        } else if (displaySpeed < 135) {
            calculatedGear = '4';
        } else if (displaySpeed < 195) {
            calculatedGear = '5';
        } else {
            calculatedGear = '6';
        }

        if (calculatedGear !== lastRenderedGear) {
            lastRenderedGear = calculatedGear;
            if (gearDigit) {
                gearDigit.textContent = calculatedGear;
                gearDigit.style.color = calculatedGear === 'N' ? '#00ff88' : (calculatedGear === '6' ? '#ff1744' : '#00f0ff');
            }
            if (clusterNeutralLight) {
                if (calculatedGear === 'N') {
                    clusterNeutralLight.style.opacity = '1';
                    clusterNeutralLight.style.textShadow = '0 0 8px #00e676';
                } else {
                    clusterNeutralLight.style.opacity = '0.2';
                    clusterNeutralLight.style.textShadow = 'none';
                }
            }
        }

        // 5. Trip Distance Accumulation
        if (currentSpeed > 0) {
            const distanceCovered = (currentSpeed / 3600) * dt;
            tripData['A'] += distanceCovered;
            tripData['B'] += distanceCovered;
            tripData['ODO'] += distanceCovered;

            const formattedTrip = tripData[currentTripMode].toFixed(1);
            if (clusterTripVal && formattedTrip !== lastRenderedTrip) {
                clusterTripVal.textContent = formattedTrip;
                lastRenderedTrip = formattedTrip;
            }
        }

        requestAnimationFrame(physicsLoop);
    }

    requestAnimationFrame(physicsLoop);

    // Dynamic Visual Acceleration on Button Hover / Touch (Auto-recovering to calm cruise)
    let revTimeout = null;

    function triggerAcceleration(speed, rpm, duration = 1600) {
        isUserAccelerating = true;
        targetSpeed = speed + (Math.random() * 8 - 4);
        targetRPM = rpm + (Math.random() * 200 - 100);

        clearTimeout(revTimeout);
        revTimeout = setTimeout(() => {
            isUserAccelerating = false;
        }, duration);
    }

    const interactiveButtons = document.querySelectorAll('[data-speed]');
    interactiveButtons.forEach(btn => {
        const bSpeed = parseFloat(btn.getAttribute('data-speed')) || 240;
        const bRpm = parseFloat(btn.getAttribute('data-rpm')) || 13500;

        btn.addEventListener('mouseenter', () => {
            triggerAcceleration(bSpeed, bRpm, 2500);
        });

        btn.addEventListener('mouseleave', () => {
            isUserAccelerating = false;
        });

        btn.addEventListener('pointerdown', () => {
            triggerHaptic('medium');
            triggerAcceleration(bSpeed, bRpm, 1600);
        }, { passive: true });
    });

    // ==========================================================================
    // YouTube Expandable Drawer Toggle Logic
    // ==========================================================================
    const ytAccordionCard = document.getElementById('ytAccordionCard');
    const ytToggleBtn = document.getElementById('ytToggleBtn');

    if (ytToggleBtn && ytAccordionCard) {
        ytToggleBtn.addEventListener('click', () => {
            triggerHaptic('medium');
            pausePhysicsTemporarily(400);
            ytAccordionCard.classList.toggle('open');
        });
    }

    // ==========================================================================
    // QR Code Modal Trigger Logic
    // ==========================================================================
    const qrModalBtn = document.getElementById('qrModalBtn');
    const qrModal = document.getElementById('qrModal');
    const closeQrBtn = document.getElementById('closeQrBtn');
    const qrCodeImg = document.getElementById('qrCodeImg');

    if (qrModalBtn && qrModal) {
        qrModalBtn.addEventListener('click', () => {
            triggerHaptic('medium');
            
            // Dynamic QR Generation for current page URL
            if (qrCodeImg) {
                const currentUrl = encodeURIComponent(window.location.href);
                qrCodeImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${currentUrl}&color=00f0ff&bgcolor=0c0e14`;
            }
            qrModal.classList.add('active');
        });
    }

    if (closeQrBtn && qrModal) {
        closeQrBtn.addEventListener('click', () => {
            triggerHaptic('light');
            qrModal.classList.remove('active');
        });
    }

    if (qrModal) {
        qrModal.addEventListener('click', (e) => {
            if (e.target === qrModal) {
                triggerHaptic('light');
                qrModal.classList.remove('active');
            }
        });
    }

    // ==========================================================================
    // Pure Secret Easter Egg Mini-Game (3 Taps on START button - Zero Spoilers)
    // ==========================================================================
    let gameInstance = null;
    if (window.DanizGame && document.getElementById('gameCanvas')) {
        gameInstance = new window.DanizGame('gameCanvas', 'gameDisplay');
    }

    const ignitionTrigger = document.getElementById('ignitionTrigger');
    let tapCount = 0;
    let tapTimeout;

    if (ignitionTrigger) {
        ignitionTrigger.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            triggerHaptic('heavy');
            tapCount++;

            clearTimeout(tapTimeout);

            if (tapCount >= 3) {
                triggerHaptic('heavy');
                if (gameInstance) gameInstance.open();
                tapCount = 0;
            } else {
                tapTimeout = setTimeout(() => {
                    tapCount = 0;
                }, 600);
            }
        });
    }

    const closeGameBtn = document.getElementById('closeGameBtn');
    const gameModal = document.getElementById('gameDisplay');

    if (closeGameBtn && gameInstance) {
        closeGameBtn.addEventListener('click', () => {
            triggerHaptic('light');
            gameInstance.close();
        });
    }

    if (gameModal && gameInstance) {
        gameModal.addEventListener('click', (e) => {
            if (e.target === gameModal) {
                triggerHaptic('light');
                gameInstance.close();
            }
        });
    }

    // ==========================================================================
    // Copy Bio Link & Toast Notification
    // ==========================================================================
    const copyShareBtn = document.getElementById('copyShareBtn');
    const toastNotification = document.getElementById('toastNotification');

    if (copyShareBtn) {
        copyShareBtn.addEventListener('click', () => {
            triggerHaptic('medium');
            const shareUrl = window.location.href;
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(shareUrl).then(() => showToast()).catch(() => fallbackCopy(shareUrl));
            } else {
                fallbackCopy(shareUrl);
            }
        });
    }

    function fallbackCopy(text) {
        const dummy = document.createElement('textarea');
        document.body.appendChild(dummy);
        dummy.value = text;
        dummy.select();
        document.execCommand('copy');
        document.body.removeChild(dummy);
        showToast();
    }

    function showToast() {
        if (!toastNotification) return;
        toastNotification.classList.add('show');
        setTimeout(() => {
            toastNotification.classList.remove('show');
        }, 2200);
    }

});
