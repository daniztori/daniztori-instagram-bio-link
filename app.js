/**
 * DanizTori Unified App & Dashboard Interactions
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // --- Audio & Haptics Setup ---
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let audioCtx;

    function initAudio() {
        if (!audioCtx) audioCtx = new AudioContext();
        if (audioCtx.state === 'suspended') audioCtx.resume();
    }

    function haptic(ms = 15) {
        if (navigator.vibrate) navigator.vibrate(ms);
    }

    function playClickSound() {
        try {
            initAudio();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(800, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.05);
            gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.05);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.05);
        } catch(e) {}
    }

    function playRevSound() {
        try {
            initAudio();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(60, audioCtx.currentTime);
            osc.frequency.linearRampToValueAtTime(160, audioCtx.currentTime + 0.2);
            gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.3);
        } catch(e) {}
    }

    document.body.addEventListener('pointerdown', () => initAudio(), { once: true });

    // --- UI Elements ---
    const rpmPath = document.getElementById('rpmPath');
    const speedValue = document.getElementById('speedValue');
    const gearValue = document.getElementById('gearValue');
    const switchBtns = document.querySelectorAll('.switch-btn, .bento-card, .story-feed-card');
    const ignitionKey = document.getElementById('ignitionKey');

    // --- Game Initialization ---
    let gameInstance = null;
    if (window.DanizGame && document.getElementById('gameCanvas')) {
        gameInstance = new window.DanizGame('gameCanvas', 'gameDisplay');
    }

    // --- Dashboard RPM & Speed Logic ---
    const MAX_RPM_OFFSET = 415;
    
    function setRPM(percentage) {
        if (!rpmPath) return;
        const val = Math.max(0, Math.min(100, percentage));
        const offset = MAX_RPM_OFFSET - (MAX_RPM_OFFSET * val / 100);
        rpmPath.style.strokeDashoffset = offset;
    }

    if (rpmPath) setRPM(0);

    let idleInterval;
    let isHovering = false;

    function startIdleSpeed() {
        if (!speedValue) return;
        idleInterval = setInterval(() => {
            if (!isHovering && (!gameInstance || !gameInstance.isActive)) {
                let idleSpeed = Math.floor(Math.random() * (30 - 10 + 1)) + 10;
                speedValue.textContent = idleSpeed;
                setRPM((idleSpeed / 300) * 100);
            }
        }, 800);
    }
    if (speedValue) startIdleSpeed();

    // Hover & Touch on Cards / Buttons
    switchBtns.forEach(btn => {
        btn.addEventListener('touchstart', () => {
            haptic(15);
            playClickSound();
        }, {passive: true});

        btn.addEventListener('mouseenter', () => {
            if (gameInstance && gameInstance.isActive) return;
            isHovering = true;
            playRevSound();
            const targetSpeed = btn.getAttribute('data-rpm') || (Math.floor(Math.random() * 100) + 180);
            const targetGear = btn.getAttribute('data-gear') || '5';
            
            if (speedValue) speedValue.textContent = targetSpeed;
            if (gearValue) {
                gearValue.textContent = targetGear;
                gearValue.style.color = '#ff1744';
            }
            setRPM((targetSpeed / 300) * 100);
        });

        btn.addEventListener('mouseleave', () => {
            if (gameInstance && gameInstance.isActive) return;
            isHovering = false;
            let idleSpeed = Math.floor(Math.random() * (30 - 10 + 1)) + 10;
            if (speedValue) speedValue.textContent = idleSpeed;
            if (gearValue) {
                gearValue.textContent = 'N';
                gearValue.style.color = '#0f0';
            }
            setRPM((idleSpeed / 300) * 100);
        });
    });

    // --- Secret Ignition Key Trigger (3 Taps for Game) ---
    let keyClicks = 0;
    let clickTimeout;

    if (ignitionKey) {
        ignitionKey.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            haptic(20);
            playClickSound();
            keyClicks++;
            ignitionKey.classList.add('active');
            setTimeout(() => ignitionKey.classList.remove('active'), 200);

            clearTimeout(clickTimeout);
            
            if (keyClicks >= 3) {
                playRevSound();
                if (gameInstance) gameInstance.open();
                keyClicks = 0;
            } else {
                clickTimeout = setTimeout(() => {
                    keyClicks = 0;
                }, 600);
            }
        });
    }

    // --- Copy / Share Bio Link ---
    const copyShareBtn = document.getElementById('copyShareBtn');
    const toastNotification = document.getElementById('toastNotification');

    if (copyShareBtn) {
        copyShareBtn.addEventListener('click', () => {
            haptic(20);
            playClickSound();
            const shareUrl = window.location.href;
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(shareUrl).then(() => {
                    showToast();
                }).catch(() => {
                    fallbackCopy(shareUrl);
                });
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
        }, 2500);
    }

});
