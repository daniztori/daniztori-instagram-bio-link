/**
 * DanizTori - Ultra Minimalist Interactions & Secret Easter Egg
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // --- Audio & Haptics ---
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let audioCtx;

    function initAudio() {
        if (!audioCtx) audioCtx = new AudioContext();
        if (audioCtx.state === 'suspended') audioCtx.resume();
    }

    function haptic(ms = 15) {
        if (navigator.vibrate) navigator.vibrate(ms);
    }

    function playSoftPop() {
        try {
            initAudio();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(500, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(250, audioCtx.currentTime + 0.04);
            gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.04);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.04);
        } catch(e) {}
    }

    function playRevSound() {
        try {
            initAudio();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(70, audioCtx.currentTime);
            osc.frequency.linearRampToValueAtTime(180, audioCtx.currentTime + 0.25);
            gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.35);
        } catch(e) {}
    }

    document.body.addEventListener('pointerdown', () => initAudio(), { once: true });

    // --- Game Instance ---
    let gameInstance = null;
    if (window.DanizGame && document.getElementById('gameCanvas')) {
        gameInstance = new window.DanizGame('gameCanvas', 'gameDisplay');
    }

    // --- Secret Easter Egg Trigger (3 Taps on 🏍️ in Bio) ---
    const secretBikeTrigger = document.getElementById('secretBikeTrigger');
    let bikeClicks = 0;
    let bikeTimeout;

    if (secretBikeTrigger) {
        secretBikeTrigger.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            haptic(15);
            playSoftPop();
            bikeClicks++;
            
            secretBikeTrigger.classList.add('tapped');
            setTimeout(() => secretBikeTrigger.classList.remove('tapped'), 150);

            clearTimeout(bikeTimeout);
            
            if (bikeClicks >= 3) {
                haptic([30, 30, 80]);
                playRevSound();
                if (gameInstance) gameInstance.open();
                bikeClicks = 0;
            } else {
                bikeTimeout = setTimeout(() => {
                    bikeClicks = 0;
                }, 600);
            }
        });
    }

    // Modal Close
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

    // --- Copy Link & Toast ---
    const copyShareBtn = document.getElementById('copyShareBtn');
    const toastNotification = document.getElementById('toastNotification');

    if (copyShareBtn) {
        copyShareBtn.addEventListener('click', () => {
            haptic(15);
            playSoftPop();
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
