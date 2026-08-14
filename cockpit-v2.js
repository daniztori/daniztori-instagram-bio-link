/**
 * DanizTori TFT Cockpit 2.0 Interactive Engine
 */

document.addEventListener('DOMContentLoaded', () => {

    // --- Audio & Haptics Engine ---
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let audioCtx;

    function initAudio() {
        if (!audioCtx) audioCtx = new AudioContext();
        if (audioCtx.state === 'suspended') audioCtx.resume();
    }

    function haptic(ms = 15) {
        if (navigator.vibrate) navigator.vibrate(ms);
    }

    function playBeep() {
        try {
            initAudio();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(880, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.04);
            gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.04);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.04);
        } catch(e) {}
    }

    function playRevUp() {
        try {
            initAudio();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(70, audioCtx.currentTime);
            osc.frequency.linearRampToValueAtTime(220, audioCtx.currentTime + 0.25);
            gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.35);
        } catch(e) {}
    }

    document.body.addEventListener('pointerdown', () => initAudio(), { once: true });

    // --- Telemetry Dashboard Logic ---
    const tftSpeedVal = document.getElementById('tftSpeedVal');
    const tftRpmBar = document.getElementById('tftRpmBar');
    const tftGearVal = document.getElementById('tftGearVal');
    const leanAngleVal = document.getElementById('leanAngleVal');
    const engineTempVal = document.getElementById('engineTempVal');

    let isAccelerating = false;

    // Idle Telemetry Jitter
    setInterval(() => {
        if (!isAccelerating) {
            const idleSpeed = Math.floor(Math.random() * 8) + 12;
            const idleRPM = 15 + Math.random() * 8;
            const lean = Math.floor(Math.random() * 5) + 36;
            const temp = Math.floor(Math.random() * 3) + 88;

            if (tftSpeedVal) tftSpeedVal.textContent = idleSpeed;
            if (tftRpmBar) tftRpmBar.style.width = `${idleRPM}%`;
            if (leanAngleVal) leanAngleVal.textContent = `${lean}°`;
            if (engineTempVal) engineTempVal.textContent = `${temp}°C`;
            if (tftGearVal) {
                tftGearVal.textContent = 'N';
                tftGearVal.style.color = 'var(--accent-green)';
                tftGearVal.style.borderColor = 'var(--accent-green)';
            }
        }
    }, 700);

    // Throttle on Card Hover
    const interactiveElements = document.querySelectorAll('.tft-channel-card, .yt-latest-video-box, .yt-channel-btn');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            isAccelerating = true;
            playRevUp();
            const topSpeed = Math.floor(Math.random() * 40) + 240;
            const gear = '6';

            if (tftSpeedVal) tftSpeedVal.textContent = topSpeed;
            if (tftRpmBar) tftRpmBar.style.width = '94%';
            if (leanAngleVal) leanAngleVal.textContent = '52°';
            if (engineTempVal) engineTempVal.textContent = '96°C';
            if (tftGearVal) {
                tftGearVal.textContent = gear;
                tftGearVal.style.color = 'var(--accent-red)';
                tftGearVal.style.borderColor = 'var(--accent-red)';
            }
        });

        el.addEventListener('mouseleave', () => {
            isAccelerating = false;
        });

        el.addEventListener('touchstart', () => {
            haptic(15);
            playBeep();
        }, { passive: true });
    });

    // --- Interactive Riding Modes (TRACK / SPORT / RAIN) ---
    const modeTags = document.querySelectorAll('.mode-tag');
    modeTags.forEach(tag => {
        tag.addEventListener('click', () => {
            haptic(20);
            playBeep();
            modeTags.forEach(t => t.classList.remove('active'));
            tag.classList.add('active');
            
            const mode = tag.getAttribute('data-mode');
            if (mode === 'TRACK') {
                document.documentElement.style.setProperty('--accent-red', '#ff1e42');
            } else if (mode === 'SPORT') {
                document.documentElement.style.setProperty('--accent-red', '#ffaa00');
            } else if (mode === 'RAIN') {
                document.documentElement.style.setProperty('--accent-red', '#00f0ff');
            }
        });
    });

    // --- Secret Easter Egg Arcade Game (3 Taps on ESTART) ---
    let gameInstance = null;
    if (window.DanizGame && document.getElementById('gameCanvas')) {
        gameInstance = new window.DanizGame('gameCanvas', 'gameDisplay');
    }

    const secretIgnitionBtn = document.getElementById('secretIgnitionBtn');
    let startClicks = 0;
    let clickTimer;

    if (secretIgnitionBtn) {
        secretIgnitionBtn.addEventListener('click', (e) => {
            e.preventDefault();
            haptic(20);
            playBeep();
            startClicks++;

            clearTimeout(clickTimer);

            if (startClicks >= 3) {
                haptic([40, 40, 100]);
                playRevUp();
                if (gameInstance) gameInstance.open();
                startClicks = 0;
            } else {
                clickTimer = setTimeout(() => {
                    startClicks = 0;
                }, 600);
            }
        });
    }

    const closeGameBtn = document.getElementById('closeGameBtn');
    const gameModal = document.getElementById('gameDisplay');

    if (closeGameBtn && gameInstance) {
        closeGameBtn.addEventListener('click', () => gameInstance.close());
    }

    if (gameModal && gameInstance) {
        gameModal.addEventListener('click', (e) => {
            if (e.target === gameModal) gameInstance.close();
        });
    }

    // --- Copy Bio Link & Toast ---
    const copyShareBtn = document.getElementById('copyShareBtn');
    const toastNotification = document.getElementById('toastNotification');

    if (copyShareBtn) {
        copyShareBtn.addEventListener('click', () => {
            haptic(20);
            playBeep();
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
