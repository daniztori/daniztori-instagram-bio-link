/**
 * DanizTori - Modern Neumorphic & Editorial Art Interactions
 * Automatic Day/Night Mode Clock Engine & Telemetry Speedometer
 */

document.addEventListener('DOMContentLoaded', () => {

    // --- Web Audio & Haptics Engine ---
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
            osc.frequency.setValueAtTime(750, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(320, audioCtx.currentTime + 0.04);
            gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.04);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.04);
        } catch(e) {}
    }

    function playRevEngineSound() {
        try {
            initAudio();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(75, audioCtx.currentTime);
            osc.frequency.linearRampToValueAtTime(240, audioCtx.currentTime + 0.28);
            gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.38);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.38);
        } catch(e) {}
    }

    document.body.addEventListener('pointerdown', () => initAudio(), { once: true });

    // ==========================================================================
    // Automatic Day / Night Mode Detection based on Clock
    // ==========================================================================
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const themeModeIcon = document.getElementById('themeModeIcon');
    const themeModeLabel = document.getElementById('themeModeLabel');

    function checkAutomaticTimeTheme() {
        const savedTheme = localStorage.getItem('daniz_theme_override');
        if (savedTheme) {
            applyTheme(savedTheme === 'dark');
            return;
        }

        const currentHour = new Date().getHours();
        // Day mode: 06:00 to 18:59 | Night mode: 19:00 to 05:59
        const isNightTime = currentHour >= 19 || currentHour < 6;
        applyTheme(isNightTime);
    }

    function applyTheme(isDark) {
        if (isDark) {
            document.body.classList.add('dark-mode');
            if (themeModeIcon) themeModeIcon.className = 'fa-solid fa-moon';
            if (themeModeLabel) themeModeLabel.textContent = 'حالت شب 🌙';
        } else {
            document.body.classList.remove('dark-mode');
            if (themeModeIcon) themeModeIcon.className = 'fa-solid fa-sun';
            if (themeModeLabel) themeModeLabel.textContent = 'حالت روز ☀️';
        }
    }

    checkAutomaticTimeTheme();

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            haptic(20);
            playClickSound();
            const willBeDark = !document.body.classList.contains('dark-mode');
            applyTheme(willBeDark);
            localStorage.setItem('daniz_theme_override', willBeDark ? 'dark' : 'light');
        });
    }

    // ==========================================================================
    // Dynamic Speedometer & Telemetry Capsule Engine
    // ==========================================================================
    const dynamicSpeedVal = document.getElementById('dynamicSpeedVal');
    const dynamicGearVal = document.getElementById('dynamicGearVal');
    const dynamicRpmVal = document.getElementById('dynamicRpmVal');
    const dynamicLeanVal = document.getElementById('dynamicLeanVal');

    let isAccelerating = false;

    // Idle Engine Vibration / Jitter
    setInterval(() => {
        if (!isAccelerating) {
            const speed = Math.floor(Math.random() * 8) + 12;
            const rpm = (Math.floor(Math.random() * 600) + 3100).toLocaleString();
            const lean = Math.floor(Math.random() * 4) + 36;

            if (dynamicSpeedVal) dynamicSpeedVal.textContent = `${speed} KM/H`;
            if (dynamicRpmVal) dynamicRpmVal.textContent = rpm;
            if (dynamicLeanVal) dynamicLeanVal.textContent = `${lean}°`;
            if (dynamicGearVal) dynamicGearVal.textContent = 'N GEAR';
        }
    }, 700);

    // Throttle on Card Hover
    const hoverCards = document.querySelectorAll('.pill-action-card, .yt-spotlight-card, .hero-bike-img');
    hoverCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            isAccelerating = true;
            playRevEngineSound();
            const topSpeed = Math.floor(Math.random() * 40) + 250;
            const topRpm = (Math.floor(Math.random() * 800) + 13200).toLocaleString();

            if (dynamicSpeedVal) dynamicSpeedVal.textContent = `${topSpeed} KM/H`;
            if (dynamicRpmVal) dynamicRpmVal.textContent = topRpm;
            if (dynamicGearVal) dynamicGearVal.textContent = '6 GEAR';
            if (dynamicLeanVal) dynamicLeanVal.textContent = '54°';
        });

        card.addEventListener('mouseleave', () => {
            isAccelerating = false;
        });

        card.addEventListener('touchstart', () => {
            haptic(15);
            playClickSound();
        }, { passive: true });
    });

    // ==========================================================================
    // Secret Easter Egg Mini-Game (3 Taps on Hero Bike or Telemetry Pill)
    // ==========================================================================
    let gameInstance = null;
    if (window.DanizGame && document.getElementById('gameCanvas')) {
        gameInstance = new window.DanizGame('gameCanvas', 'gameDisplay');
    }

    const secretBikeTriggers = [document.getElementById('heroBikeImage'), document.getElementById('telemetryPill')];
    let tapCount = 0;
    let tapTimeout;

    secretBikeTriggers.forEach(el => {
        if (!el) return;
        el.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            haptic(20);
            playClickSound();
            tapCount++;

            clearTimeout(tapTimeout);

            if (tapCount >= 3) {
                haptic([40, 40, 100]);
                playRevEngineSound();
                if (gameInstance) gameInstance.open();
                tapCount = 0;
            } else {
                tapTimeout = setTimeout(() => {
                    tapCount = 0;
                }, 600);
            }
        });
    });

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

    // ==========================================================================
    // Copy Bio Link & Toast Notification
    // ==========================================================================
    const copyShareBtn = document.getElementById('copyShareBtn');
    const toastNotification = document.getElementById('toastNotification');

    if (copyShareBtn) {
        copyShareBtn.addEventListener('click', () => {
            haptic(20);
            playClickSound();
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
