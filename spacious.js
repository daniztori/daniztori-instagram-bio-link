/**
 * DanizTori Spacious Creator Hub Interactions
 */

document.addEventListener('DOMContentLoaded', () => {

    // --- Web Audio & Haptics ---
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let audioCtx;

    function initAudio() {
        if (!audioCtx) audioCtx = new AudioContext();
        if (audioCtx.state === 'suspended') audioCtx.resume();
    }

    function haptic(ms = 15) {
        if (navigator.vibrate) navigator.vibrate(ms);
    }

    function playSoftClick() {
        try {
            initAudio();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(650, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.04);
            gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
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
            osc.frequency.linearRampToValueAtTime(200, audioCtx.currentTime + 0.25);
            gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.35);
        } catch(e) {}
    }

    document.body.addEventListener('pointerdown', () => initAudio(), { once: true });

    // --- Game Instance & Easter Egg Trigger ---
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
            playSoftClick();
            tapCount++;

            clearTimeout(tapTimeout);

            if (tapCount >= 3) {
                haptic([30, 30, 90]);
                playRevSound();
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

    // --- Copy Bio Link & Toast Notification ---
    const copyShareBtn = document.getElementById('copyShareBtn');
    const toastNotification = document.getElementById('toastNotification');

    if (copyShareBtn) {
        copyShareBtn.addEventListener('click', () => {
            haptic(20);
            playSoftClick();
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
