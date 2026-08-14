/**
 * DanizTori Masterpiece - "The Journey OS" Interactive Engine
 */

document.addEventListener('DOMContentLoaded', () => {

    // --- Web Audio Engine & Haptics ---
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let audioCtx;

    function initAudio() {
        if (!audioCtx) audioCtx = new AudioContext();
        if (audioCtx.state === 'suspended') audioCtx.resume();
    }

    function haptic(ms = 15) {
        if (navigator.vibrate) navigator.vibrate(ms);
    }

    function playClick() {
        try {
            initAudio();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(700, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(350, audioCtx.currentTime + 0.03);
            gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.03);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.03);
        } catch(e) {}
    }

    function playBeamSound() {
        try {
            initAudio();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(400, audioCtx.currentTime);
            osc.frequency.linearRampToValueAtTime(900, audioCtx.currentTime + 0.08);
            gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.1);
        } catch(e) {}
    }

    function playThrottleRev() {
        try {
            initAudio();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(65, audioCtx.currentTime);
            osc.frequency.linearRampToValueAtTime(190, audioCtx.currentTime + 0.25);
            gain.gain.setValueAtTime(0.09, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.35);
        } catch(e) {}
    }

    document.body.addEventListener('pointerdown', () => initAudio(), { once: true });

    // --- Interactive Headlight High Beam Switcher ---
    const beamToggleBtn = document.getElementById('beamToggleBtn');
    if (beamToggleBtn) {
        beamToggleBtn.addEventListener('click', () => {
            document.body.classList.toggle('beam-high');
            haptic(20);
            playBeamSound();
        });
    }

    // --- Linear RPM Meter Dynamic Throttle ---
    const rpmBarFill = document.getElementById('rpmBarFill');
    let baseRPM = 25;

    function setRPM(percentage) {
        if (rpmBarFill) {
            rpmBarFill.style.width = `${Math.max(5, Math.min(100, percentage))}%`;
        }
    }

    // Gentle idle throttle wave
    setInterval(() => {
        const jitter = (Math.random() - 0.5) * 8;
        setRPM(baseRPM + jitter);
    }, 600);

    // Throttle up on card hover
    const hoverCards = document.querySelectorAll('.cinema-card, .tactile-card');
    hoverCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            baseRPM = 75;
            setRPM(85);
            playClick();
        });
        card.addEventListener('mouseleave', () => {
            baseRPM = 25;
            setRPM(25);
        });
        card.addEventListener('touchstart', () => {
            haptic(15);
            playClick();
        }, { passive: true });
    });

    // --- 3D Parallax Tilt Effect on YouTube Cinema Card ---
    const cinemaCard = document.querySelector('.cinema-card');
    if (cinemaCard && window.matchMedia('(hover: hover)').matches) {
        cinemaCard.addEventListener('mousemove', (e) => {
            const rect = cinemaCard.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -7;
            const rotateY = ((x - centerX) / centerX) * 7;
            cinemaCard.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
        });

        cinemaCard.addEventListener('mouseleave', () => {
            cinemaCard.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px)';
        });
    }

    // --- Secret Easter Egg Mini-Game (3 Taps on 🏍️) ---
    let gameInstance = null;
    if (window.DanizGame && document.getElementById('gameCanvas')) {
        gameInstance = new window.DanizGame('gameCanvas', 'gameDisplay');
    }

    const secretBikeTrigger = document.getElementById('secretBikeTrigger');
    let tapCount = 0;
    let tapTimeout;

    if (secretBikeTrigger) {
        secretBikeTrigger.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            haptic(15);
            playClick();
            tapCount++;

            secretBikeTrigger.style.transform = `scale(${1 + tapCount * 0.15}) rotate(${tapCount % 2 === 0 ? 15 : -15}deg)`;
            setTimeout(() => {
                secretBikeTrigger.style.transform = 'scale(1) rotate(0deg)';
            }, 180);

            clearTimeout(tapTimeout);

            if (tapCount >= 3) {
                haptic([40, 40, 100]);
                playThrottleRev();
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
            playClick();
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
