/**
 * DanizTori Modern Creator Hub Interactions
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

    function playSoftClick() {
        try {
            initAudio();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(600, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.04);
            gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.04);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.04);
        } catch(e) {}
    }

    document.body.addEventListener('pointerdown', () => initAudio(), { once: true });

    // --- Game Setup ---
    let gameInstance = null;
    if (window.DanizGame && document.getElementById('gameCanvas')) {
        gameInstance = new window.DanizGame('gameCanvas', 'gameDisplay');
    }

    const openGameBtn = document.getElementById('openGameBtn');
    const closeGameModal = document.getElementById('closeGameModal');
    const gameModal = document.getElementById('gameDisplay');
    const pillHighScore = document.getElementById('pillHighScore');

    function updateHighScorePill() {
        if (pillHighScore) {
            const hs = localStorage.getItem('daniz_highscore') || '0';
            pillHighScore.textContent = `رکورد: ${hs}`;
        }
    }
    updateHighScorePill();

    if (openGameBtn && gameInstance) {
        openGameBtn.addEventListener('click', () => {
            haptic(20);
            playSoftClick();
            gameInstance.open();
        });
    }

    if (closeGameModal && gameInstance) {
        closeGameModal.addEventListener('click', () => {
            gameInstance.close();
            updateHighScorePill();
        });
    }

    if (gameModal) {
        gameModal.addEventListener('click', (e) => {
            if (e.target === gameModal && gameInstance) {
                gameInstance.close();
                updateHighScorePill();
            }
        });
    }

    // --- Card Click Micro-Animations ---
    const allCards = document.querySelectorAll('.live-yt-card, .liquid-card, .footer-link-subtle');
    allCards.forEach(card => {
        card.addEventListener('touchstart', () => {
            haptic(10);
            playSoftClick();
        }, { passive: true });
    });

    // --- Copy / Share Bio Link ---
    const copyShareBtn = document.getElementById('copyShareBtn');
    const toastNotification = document.getElementById('toastNotification');

    if (copyShareBtn) {
        copyShareBtn.addEventListener('click', () => {
            haptic(20);
            playSoftClick();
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
