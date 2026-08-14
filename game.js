/**
 * DanizTori Superbike Rider Pro - Advanced Arcade Engine
 * Fixed: GameOver Modal Lifecycle (Ensures reliable prompt on 2nd, 3rd, and all consecutive games)
 */

class DanizGame {
    constructor(canvasId, uiContainerId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.container = document.getElementById(uiContainerId) || this.canvas.parentElement;
        
        // Game State
        this.isActive = false;
        this.isPlaying = false;
        this.isPaused = false;
        this.isGameOver = false;
        this.score = 0;
        this.coins = 0;
        this.highScore = parseInt(localStorage.getItem('daniz_highscore') || '0', 10);
        this.isNewRecord = false;
        
        // Loop ID handle
        this.loopId = null;
        
        // Comfortable, accessible initial speed
        this.initialSpeed = 3.2;
        this.speed = this.initialSpeed;
        this.nitro = 100;
        this.isNitro = false;
        this.hasShield = false;
        this.hasMagnet = 0;
        
        this.frames = 0;
        this.roadOffset = 0;
        
        // 3 Balanced Wide Lanes
        this.lanes = [
            { id: 0, x: 56, centerX: 70 },    // Left Lane
            { id: 1, x: 146, centerX: 160 },  // Center Lane (Player Start)
            { id: 2, x: 236, centerX: 250 }   // Right Lane
        ];
        
        // Anti-camping tracker
        this.playerCurrentLane = 1;
        this.playerLaneDwellFrames = 0;
        
        // Audio Synthesizer Engine
        this.audioCtx = null;
        
        // Controls
        this.moveLeft = false;
        this.moveRight = false;
        
        // Player Bike
        this.player = {
            x: 160 - 12,
            y: this.canvas.height - 85,
            width: 24,
            height: 48,
            vx: 0,
            lean: 0
        };
        
        // Arrays
        this.obstacles = [];
        this.items = [];
        this.particles = [];
        this.floatingTexts = [];
        this.skidMarks = [];
        
        this.initUI();
        this.bindEvents();
    }
    
    initAudio() {
        if (!this.audioCtx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.audioCtx = new AudioContext();
        }
        if (this.audioCtx.state === 'suspended') {
            this.audioCtx.resume();
        }
    }
    
    playCoinSound() {
        try {
            this.initAudio();
            const now = this.audioCtx.currentTime;
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(587.33, now);
            osc.frequency.setValueAtTime(880.00, now + 0.07);
            gain.gain.setValueAtTime(0.14, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
            osc.connect(gain);
            gain.connect(this.audioCtx.destination);
            osc.start(now);
            osc.stop(now + 0.22);
        } catch(e) {}
    }
    
    playPowerupSound() {
        try {
            this.initAudio();
            const now = this.audioCtx.currentTime;
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.linearRampToValueAtTime(880, now + 0.15);
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            osc.connect(gain);
            gain.connect(this.audioCtx.destination);
            osc.start(now);
            osc.stop(now + 0.25);
        } catch(e) {}
    }
    
    playCrashSound() {
        try {
            this.initAudio();
            const now = this.audioCtx.currentTime;
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(180, now);
            osc.frequency.exponentialRampToValueAtTime(30, now + 0.45);
            gain.gain.setValueAtTime(0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
            osc.connect(gain);
            gain.connect(this.audioCtx.destination);
            osc.start(now);
            osc.stop(now + 0.45);
        } catch(e) {}
    }
    
    haptic(pattern = 20) {
        if (navigator.vibrate) navigator.vibrate(pattern);
    }
    
    initUI() {
        this.gameOverUI = this.container.querySelector('#gameOverUI');
        this.gameStartUI = this.container.querySelector('#gameStartUI');
        this.gameControlsUI = this.container.querySelector('#gameControlsUI');
        this.finalScoreEl = this.container.querySelector('#finalScore');
        this.highScoreEl = this.container.querySelector('#highScoreVal');
        
        // Dedicated Top HUD Elements
        this.gameLiveScore = this.container.querySelector('#gameLiveScore');
        this.gameCoinCount = this.container.querySelector('#gameCoinCount');
        this.gameNitroFill = this.container.querySelector('#gameNitroFill');
        
        if (this.highScoreEl) this.highScoreEl.textContent = this.highScore;
    }
    
    bindEvents() {
        // Keyboard Controls
        window.addEventListener('keydown', (e) => {
            if (!this.isPlaying) return;
            if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
                this.moveLeft = true;
                e.preventDefault();
            }
            if (e.code === 'ArrowRight' || e.code === 'KeyD') {
                this.moveRight = true;
                e.preventDefault();
            }
            if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
                this.isNitro = true;
                e.preventDefault();
            }
            if (e.code === 'KeyP' || e.code === 'Escape') {
                this.isPaused = !this.isPaused;
            }
        });
        
        window.addEventListener('keyup', (e) => {
            if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.moveLeft = false;
            if (e.code === 'ArrowRight' || e.code === 'KeyD') this.moveRight = false;
            if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') this.isNitro = false;
        });
        
        // Safety blur / cancel handlers
        window.addEventListener('blur', () => {
            this.moveLeft = false;
            this.moveRight = false;
            this.isNitro = false;
        });
        
        // Touch Controls
        const leftBtn = this.container.querySelector('#leftBtn');
        const rightBtn = this.container.querySelector('#rightBtn');
        const nitroBtn = this.container.querySelector('#nitroBtn');
        const playBtn = this.container.querySelector('#playBtn');
        const restartBtn = this.container.querySelector('#restartBtn');
        const closeBtn = this.container.querySelector('#closeGameBtn');
        
        const bindTouch = (btn, onStart, onEnd) => {
            if (!btn) return;
            ['touchstart', 'mousedown'].forEach(ev => btn.addEventListener(ev, (e) => {
                e.preventDefault();
                onStart();
            }, { passive: false }));
            
            ['touchend', 'mouseup', 'mouseleave', 'touchcancel'].forEach(ev => btn.addEventListener(ev, (e) => {
                e.preventDefault();
                onEnd();
            }, { passive: false }));
        };
        
        bindTouch(leftBtn, () => { this.moveLeft = true; this.haptic(15); }, () => { this.moveLeft = false; });
        bindTouch(rightBtn, () => { this.moveRight = true; this.haptic(15); }, () => { this.moveRight = false; });
        bindTouch(nitroBtn, () => { this.isNitro = true; this.haptic([20, 20]); }, () => { this.isNitro = false; });
        
        // Direct reliable handlers for Play / Restart (supporting touch + click)
        const handleStart = (e) => {
            if (e) e.preventDefault();
            this.start();
        };
        
        if (playBtn) {
            playBtn.addEventListener('click', handleStart);
            playBtn.addEventListener('touchend', handleStart);
        }
        if (restartBtn) {
            restartBtn.addEventListener('click', handleStart);
            restartBtn.addEventListener('touchend', handleStart);
        }
        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                if (e) e.preventDefault();
                this.close();
            });
        }
    }
    
    open() {
        this.isActive = true;
        this.container.classList.add('active');
        if (this.gameStartUI) this.gameStartUI.classList.add('show');
        if (this.gameOverUI) this.gameOverUI.classList.remove('show');
        if (this.gameControlsUI) this.gameControlsUI.classList.remove('show');
        
        this.ctx.fillStyle = '#0a0a0f';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    close() {
        this.isActive = false;
        this.isPlaying = false;
        this.isGameOver = true;
        if (this.loopId) {
            cancelAnimationFrame(this.loopId);
            this.loopId = null;
        }
        this.container.classList.remove('active');
    }
    
    start() {
        if (this.loopId) {
            cancelAnimationFrame(this.loopId);
            this.loopId = null;
        }
        
        this.initAudio();
        this.haptic(30);
        this.obstacles = [];
        this.items = [];
        this.particles = [];
        this.floatingTexts = [];
        this.skidMarks = [];
        
        this.score = 0;
        this.coins = 0;
        this.frames = 0;
        this.speed = this.initialSpeed;
        this.nitro = 100;
        this.isNitro = false;
        this.hasShield = false;
        this.hasMagnet = 0;
        this.isGameOver = false;
        this.isNewRecord = false;
        this.isPlaying = true;
        
        this.playerCurrentLane = 1;
        this.playerLaneDwellFrames = 0;
        
        // Start in Center Lane 1
        this.player.x = 160 - 12;
        this.player.y = this.canvas.height - 85;
        this.player.vx = 0;
        this.player.lean = 0;
        
        // Reset UI Overlays
        if (this.gameStartUI) this.gameStartUI.classList.remove('show');
        if (this.gameOverUI) this.gameOverUI.classList.remove('show');
        if (this.gameControlsUI) this.gameControlsUI.classList.add('show');
        
        this.updateHUD();
        this.loopId = requestAnimationFrame(() => this.update());
    }
    
    // Natural Progressive Obstacle Spawning
    spawnObstacle() {
        const types = [
            { width: 28, height: 46, color: '#e53935', name: 'car' },
            { width: 28, height: 48, color: '#ffb300', name: 'suv' },
            { width: 30, height: 58, color: '#039be5', name: 'truck' },
            { width: 26, height: 42, color: '#9c27b0', name: 'sport' }
        ];
        
        // Check lanes that are clear at the top
        const availableLanes = [0, 1, 2].filter(laneIdx => {
            const laneObj = this.lanes[laneIdx];
            const hasRecentCar = this.obstacles.some(obs => 
                Math.abs(obs.x - laneObj.x) < 25 && obs.y < 140
            );
            return !hasRecentCar;
        });
        
        if (availableLanes.length === 0) return;
        
        const chosenLanes = [];
        
        // Anti-Camping: If player stayed in same lane > 1.5 seconds, target that lane
        const mustTargetPlayer = (this.playerLaneDwellFrames > 90) && availableLanes.includes(this.playerCurrentLane);
        
        if (mustTargetPlayer || (availableLanes.includes(this.playerCurrentLane) && Math.random() < 0.65)) {
            chosenLanes.push(this.playerCurrentLane);
        } else {
            chosenLanes.push(availableLanes[Math.floor(Math.random() * availableLanes.length)]);
        }
        
        // Higher scores (score > 350): occasionally add a 2nd car (Always leaving at least 1 lane open!)
        if (this.score > 350 && availableLanes.length >= 2 && Math.random() < 0.30) {
            const remaining = availableLanes.filter(l => !chosenLanes.includes(l));
            if (remaining.length >= 1) {
                chosenLanes.push(remaining[Math.floor(Math.random() * remaining.length)]);
            }
        }
        
        const uniformSpeed = this.speed * 0.40;
        
        chosenLanes.forEach((lIdx, order) => {
            const type = types[Math.floor(Math.random() * types.length)];
            const laneObj = this.lanes[lIdx];
            
            // Logical Lane Changing: Only for some cars in mid-to-high scores (Score > 280)
            let willChangeLane = false;
            let targetLaneIdx = lIdx;
            
            if (this.score > 280 && Math.random() < 0.35) {
                if (lIdx === 0) targetLaneIdx = 1;
                else if (lIdx === 2) targetLaneIdx = 1;
                else targetLaneIdx = Math.random() < 0.5 ? 0 : 2;
                
                willChangeLane = true;
            }
            
            this.obstacles.push({
                x: laneObj.x,
                y: -65 - (order * 35),
                width: type.width,
                height: type.height,
                color: type.color,
                speed: uniformSpeed,
                currentLane: lIdx,
                targetLane: targetLaneIdx,
                willChangeLane,
                
                // 3-Stage Predictable Lane Change:
                laneChangeState: 0,
                startChangeY: 90 + Math.random() * 80,
                blinkerTimer: 0,
                glideProgress: 0
            });
        });
    }
    
    spawnItem() {
        const laneObj = this.lanes[Math.floor(Math.random() * this.lanes.length)];
        
        const rand = Math.random();
        let itemType = 'coin';
        if (rand < 0.60) itemType = 'coin';
        else if (rand < 0.85) itemType = 'nitro';
        else if (rand < 0.95) itemType = 'shield';
        else itemType = 'magnet';
        
        this.items.push({
            x: laneObj.centerX,
            y: -30,
            radius: 9,
            type: itemType,
            spin: 0
        });
    }
    
    addFloatingText(x, y, text, color = '#ffd700') {
        this.floatingTexts.push({
            x, y,
            text,
            color,
            alpha: 1,
            vy: -1.5
        });
    }
    
    addParticle(x, y, color, count = 8, speed = 4) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x, y,
                vx: (Math.random() - 0.5) * speed,
                vy: (Math.random() - 0.5) * speed,
                size: Math.random() * 4 + 2,
                color,
                life: 1
            });
        }
    }
    
    crash() {
        if (this.hasShield) {
            // Shield absorbs the crash!
            this.hasShield = false;
            this.haptic([30, 50, 30]);
            this.addParticle(this.player.x + 12, this.player.y + 24, '#00f0ff', 15, 6);
            this.addFloatingText(this.player.x, this.player.y - 20, '🛡️ سپر نجاتت داد!', '#00f0ff');
            this.obstacles = this.obstacles.filter(o => Math.abs(o.y - this.player.y) > 100);
            return;
        }
        
        // Prevent duplicate trigger if already gameOver
        if (this.isGameOver) return;
        this.isGameOver = true;
        this.isPlaying = false;
        
        if (this.loopId) {
            cancelAnimationFrame(this.loopId);
            this.loopId = null;
        }
        
        this.haptic([50, 50, 150]);
        this.playCrashSound();
        this.addParticle(this.player.x + 12, this.player.y + 24, '#ff1744', 16, 7);
        this.addParticle(this.player.x + 12, this.player.y + 24, '#ffb300', 12, 6);
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.isNewRecord = true;
            localStorage.setItem('daniz_highscore', this.highScore.toString());
        }
        
        // Update final scores in modal
        if (this.finalScoreEl) this.finalScoreEl.textContent = this.score;
        if (this.highScoreEl) this.highScoreEl.textContent = this.highScore;
        
        // Show GameOver UI Reliably Every Single Time
        if (this.gameOverUI) {
            const header = this.gameOverUI.querySelector('h3');
            if (header) {
                header.textContent = this.isNewRecord ? '🏆 رکورد جدید ثبت شد!' : 'تصادف کردی! 💥';
            }
            this.gameOverUI.classList.add('show');
        }
        if (this.gameControlsUI) {
            this.gameControlsUI.classList.remove('show');
        }
    }
    
    drawRoad() {
        const w = this.canvas.width;
        const h = this.canvas.height;
        
        // Outer asphalt curb
        this.ctx.fillStyle = '#121318';
        this.ctx.fillRect(0, 0, w, h);
        
        // Road surface (25px to 295px = 270px wide)
        this.ctx.fillStyle = '#08080c';
        this.ctx.fillRect(25, 0, w - 50, h);
        
        // Red/White Curbs
        const curbHeight = 22;
        for (let y = -curbHeight + (this.roadOffset % (curbHeight * 2)); y < h; y += curbHeight) {
            const isRed = Math.floor((y - this.roadOffset) / curbHeight) % 2 === 0;
            this.ctx.fillStyle = isRed ? '#ff1744' : '#ffffff';
            this.ctx.fillRect(20, y, 5, curbHeight);
            this.ctx.fillRect(w - 25, y, 5, curbHeight);
        }
        
        // Skid Marks
        for (let i = 0; i < this.skidMarks.length; i++) {
            const sm = this.skidMarks[i];
            sm.y += (this.isNitro && this.nitro > 0 ? this.speed * 1.8 : this.speed);
            this.ctx.fillStyle = `rgba(0, 0, 0, ${sm.alpha})`;
            this.ctx.fillRect(sm.x - 3, sm.y, 6, 8);
            sm.alpha -= 0.015;
            if (sm.alpha <= 0 || sm.y > h) {
                this.skidMarks.splice(i, 1);
                i--;
            }
        }
        
        // 3 Road Lanes with 2 White Dashed Dividers (at x = 115 and x = 205)
        this.ctx.strokeStyle = '#323748';
        this.ctx.setLineDash([22, 22]);
        this.ctx.lineWidth = 3;
        
        // Divider 1
        this.ctx.beginPath();
        this.ctx.moveTo(115, -20 + (this.roadOffset % 44));
        this.ctx.lineTo(115, h);
        this.ctx.stroke();
        
        // Divider 2
        this.ctx.beginPath();
        this.ctx.moveTo(205, -20 + (this.roadOffset % 44));
        this.ctx.lineTo(205, h);
        this.ctx.stroke();
        
        this.ctx.setLineDash([]);
        
        // Nitro Wind Speed Lines
        if (this.isNitro && this.nitro > 0) {
            this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.35)';
            this.ctx.lineWidth = 2;
            for (let i = 0; i < 5; i++) {
                const rx = 35 + Math.random() * (w - 70);
                this.ctx.beginPath();
                this.ctx.moveTo(rx, 0);
                this.ctx.lineTo(rx, h);
                this.ctx.stroke();
            }
        }
    }
    
    drawBike() {
        const ctx = this.ctx;
        const p = this.player;
        
        ctx.save();
        ctx.translate(p.x + p.width / 2, p.y + p.height / 2);
        ctx.rotate(p.lean * 0.18);
        
        // Nitro Blue Flame Exhaust
        if (this.isNitro && this.nitro > 0) {
            const flameH = 18 + Math.random() * 12;
            const gradF = ctx.createLinearGradient(0, p.height / 2, 0, p.height / 2 + flameH);
            gradF.addColorStop(0, '#00f0ff');
            gradF.addColorStop(0.5, '#0077ff');
            gradF.addColorStop(1, 'transparent');
            ctx.fillStyle = gradF;
            ctx.beginPath();
            ctx.moveTo(-5, p.height / 2);
            ctx.lineTo(5, p.height / 2);
            ctx.lineTo(0, p.height / 2 + flameH);
            ctx.closePath();
            ctx.fill();
        }
        
        // Headlight Beam
        const grad = ctx.createLinearGradient(0, 0, 0, -110);
        grad.addColorStop(0, 'rgba(255, 255, 220, 0.7)');
        grad.addColorStop(1, 'rgba(255, 255, 220, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-6, -10);
        ctx.lineTo(6, -10);
        ctx.lineTo(30, -115);
        ctx.lineTo(-30, -115);
        ctx.closePath();
        ctx.fill();
        
        // Wheels
        ctx.fillStyle = '#111';
        ctx.fillRect(-4, -p.height / 2 - 4, 8, 12);
        ctx.fillRect(-5, p.height / 2 - 8, 10, 14);
        
        // Body Frame
        ctx.fillStyle = '#ff1744';
        ctx.beginPath();
        ctx.roundRect(-8, -p.height / 2 + 4, 16, 30, 4);
        ctx.fill();
        
        // Windshield
        ctx.fillStyle = 'rgba(0, 240, 255, 0.9)';
        ctx.fillRect(-5, -p.height / 2 + 6, 10, 8);
        
        // Rider Helmet
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, -2, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#111';
        ctx.fillRect(-5, -6, 10, 4);
        
        // Taillight
        ctx.fillStyle = '#ff1744';
        ctx.shadowColor = '#ff1744';
        ctx.shadowBlur = 8;
        ctx.fillRect(-4, p.height / 2 - 2, 8, 3);
        ctx.shadowBlur = 0;
        
        // Shield Bubble Aura
        if (this.hasShield) {
            ctx.strokeStyle = 'rgba(0, 240, 255, 0.8)';
            ctx.lineWidth = 2.5;
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(0, 0, p.height / 2 + 10, 0, Math.PI * 2);
            ctx.stroke();
            ctx.shadowBlur = 0;
        }
        
        // Magnet Indicator
        if (this.hasMagnet > 0) {
            ctx.fillStyle = 'rgba(255, 215, 0, 0.2)';
            ctx.beginPath();
            ctx.arc(0, 0, 80, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
    
    updateHUD() {
        if (this.gameLiveScore) {
            this.gameLiveScore.textContent = this.score;
        }
        if (this.gameCoinCount) {
            this.gameCoinCount.textContent = this.coins;
        }
        if (this.gameNitroFill) {
            const clamped = Math.max(0, Math.min(100, this.nitro));
            this.gameNitroFill.style.width = `${clamped}%`;
            this.gameNitroFill.style.background = clamped > 20 
                ? 'linear-gradient(90deg, #00aaff, #00f0ff)' 
                : '#ff1744';
        }
    }
    
    update() {
        if (!this.isPlaying || this.isGameOver || this.isPaused) return;
        
        // Truly gradual difficulty increase based on score
        this.speed = this.initialSpeed + Math.min(3.5, this.score / 350);
        
        // Track player lane and dwell time
        const playerCenterX = this.player.x + this.player.width / 2;
        let detectedLane = 1;
        if (playerCenterX < 115) detectedLane = 0;
        else if (playerCenterX > 205) detectedLane = 2;
        else detectedLane = 1;
        
        if (detectedLane === this.playerCurrentLane) {
            this.playerLaneDwellFrames++;
        } else {
            this.playerCurrentLane = detectedLane;
            this.playerLaneDwellFrames = 0;
        }
        
        // Strict Nitro Logic
        const isNitroActive = this.isNitro && this.nitro > 0;
        const currentSpeed = isNitroActive ? this.speed * 1.8 : this.speed;
        this.roadOffset += currentSpeed;
        
        if (isNitroActive) {
            this.nitro = Math.max(0, this.nitro - 0.85);
            this.score += 2;
            if (this.frames % 3 === 0) {
                this.addParticle(this.player.x + 12, this.player.y + 44, '#00f0ff', 2, 3);
            }
            if (this.nitro === 0) {
                this.addFloatingText(this.player.x, this.player.y - 20, 'نیترو خالی شد! ⛽', '#ff1744');
                this.haptic(40);
            }
        } else if (!this.isNitro) {
            this.nitro = Math.min(100, this.nitro + 0.14);
            if (this.frames % 6 === 0) this.score++;
        } else {
            if (this.frames % 6 === 0) this.score++;
        }
        
        if (this.hasMagnet > 0) this.hasMagnet--;
        
        // Steering Physics
        const steerPower = (isNitroActive ? 5.8 : 4.5);
        if (this.moveLeft && this.player.x > 46) {
            this.player.vx = -steerPower;
            this.player.lean = Math.max(-1, this.player.lean - 0.20);
            if (this.frames % 5 === 0) {
                this.skidMarks.push({ x: this.player.x + 12, y: this.player.y + 40, alpha: 0.35 });
            }
        } else if (this.moveRight && this.player.x < 248) {
            this.player.vx = steerPower;
            this.player.lean = Math.min(1, this.player.lean + 0.20);
            if (this.frames % 5 === 0) {
                this.skidMarks.push({ x: this.player.x + 12, y: this.player.y + 40, alpha: 0.35 });
            }
        } else {
            this.player.vx *= 0.70;
            this.player.lean *= 0.70;
        }
        
        this.player.x += this.player.vx;
        this.player.x = Math.max(50, Math.min(246, this.player.x));
        
        // Smooth Spawn Rate Progression
        const spawnInterval = Math.max(50, 95 - Math.floor(this.score / 60));
        if (this.frames % spawnInterval === 0) {
            this.spawnObstacle();
        }
        if (this.frames % 110 === 0) {
            this.spawnItem();
        }
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawRoad();
        
        // Items Update
        for (let i = 0; i < this.items.length; i++) {
            const item = this.items[i];
            item.y += currentSpeed * 0.9;
            item.spin += 0.08;
            
            // Magnet Attraction Effect
            if (this.hasMagnet > 0 && item.type === 'coin') {
                const dx = (this.player.x + 12) - item.x;
                const dy = (this.player.y + 24) - item.y;
                const dist = Math.hypot(dx, dy);
                if (dist < 110) {
                    item.x += (dx / dist) * 7;
                    item.y += (dy / dist) * 7;
                }
            }
            
            this.ctx.save();
            this.ctx.translate(item.x, item.y);
            
            if (item.type === 'coin') {
                this.ctx.fillStyle = '#ffd700';
                this.ctx.beginPath();
                this.ctx.arc(0, 0, item.radius, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.fillStyle = '#fff';
                this.ctx.font = 'bold 9px sans-serif';
                this.ctx.textAlign = 'center';
                this.ctx.fillText('🪙', 0, 3);
            } else if (item.type === 'nitro') {
                this.ctx.fillStyle = '#00f0ff';
                this.ctx.fillRect(-6, -8, 12, 16);
                this.ctx.fillStyle = '#fff';
                this.ctx.fillText('⚡', 0, 3);
            } else if (item.type === 'shield') {
                this.ctx.fillStyle = '#00e676';
                this.ctx.beginPath();
                this.ctx.arc(0, 0, item.radius, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.fillStyle = '#fff';
                this.ctx.fillText('🛡️', 0, 3);
            } else if (item.type === 'magnet') {
                this.ctx.fillStyle = '#ff9100';
                this.ctx.beginPath();
                this.ctx.arc(0, 0, item.radius, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.fillStyle = '#fff';
                this.ctx.fillText('🧲', 0, 3);
            }
            
            this.ctx.restore();
            
            // Item Pickup Collision
            const dx = (this.player.x + this.player.width / 2) - item.x;
            const dy = (this.player.y + this.player.height / 2) - item.y;
            if (Math.hypot(dx, dy) < 25) {
                if (item.type === 'coin') {
                    this.coins++;
                    this.score += 50;
                    this.playCoinSound();
                    this.haptic(15);
                    this.addFloatingText(item.x, item.y, '+50', '#ffd700');
                } else if (item.type === 'nitro') {
                    this.nitro = 100;
                    this.playPowerupSound();
                    this.haptic([15, 20]);
                    this.addFloatingText(item.x, item.y, '+NITRO ⚡', '#00f0ff');
                } else if (item.type === 'shield') {
                    this.hasShield = true;
                    this.playPowerupSound();
                    this.haptic([20, 30]);
                    this.addFloatingText(item.x, item.y, 'SHIELD 🛡️', '#00e676');
                } else if (item.type === 'magnet') {
                    this.hasMagnet = 360;
                    this.playPowerupSound();
                    this.haptic([20, 30]);
                    this.addFloatingText(item.x, item.y, 'MAGNET 🧲', '#ff9100');
                }
                
                this.addParticle(item.x, item.y, item.type === 'coin' ? '#ffd700' : '#00f0ff', 8);
                this.items.splice(i, 1);
                i--;
                continue;
            }
            
            if (item.y > this.canvas.height + 25) {
                this.items.splice(i, 1);
                i--;
            }
        }
        
        // Obstacles Update with 3-Stage Logical Lane Changing
        for (let i = 0; i < this.obstacles.length; i++) {
            const obs = this.obstacles[i];
            obs.y += currentSpeed - obs.speed;
            
            // 3-Stage Logical Lane Changing Logic
            if (obs.willChangeLane) {
                if (obs.laneChangeState === 0 && obs.y > obs.startChangeY) {
                    obs.laneChangeState = 1;
                    obs.blinkerTimer = 0;
                }
                else if (obs.laneChangeState === 1) {
                    obs.blinkerTimer++;
                    if (obs.blinkerTimer > 45) {
                        obs.laneChangeState = 2;
                        obs.glideProgress = 0;
                    }
                }
                else if (obs.laneChangeState === 2) {
                    obs.glideProgress += 0.016;
                    const startX = this.lanes[obs.currentLane].x;
                    const endX = this.lanes[obs.targetLane].x;
                    const ease = 0.5 - Math.cos(Math.min(1, obs.glideProgress) * Math.PI) / 2;
                    obs.x = startX + (endX - startX) * ease;
                    
                    if (obs.glideProgress >= 1) {
                        obs.laneChangeState = 3;
                        obs.x = endX;
                        obs.currentLane = obs.targetLane;
                    }
                }
            }
            
            // Draw Car Body
            this.ctx.fillStyle = obs.color;
            this.ctx.beginPath();
            this.ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 5);
            this.ctx.fill();
            
            // Windshield
            this.ctx.fillStyle = 'rgba(255,255,255,0.75)';
            this.ctx.fillRect(obs.x + 3, obs.y + 8, obs.width - 6, 6);
            
            // Realistic Amber Turn Signal Blinker
            if (obs.willChangeLane && (obs.laneChangeState === 1 || obs.laneChangeState === 2)) {
                const isLeftTurn = obs.targetLane < obs.currentLane;
                const blinkOn = Math.floor(this.frames / 8) % 2 === 0;
                if (blinkOn) {
                    this.ctx.fillStyle = '#ff9100';
                    this.ctx.shadowColor = '#ff9100';
                    this.ctx.shadowBlur = 6;
                    if (isLeftTurn) {
                        this.ctx.fillRect(obs.x - 1, obs.y + 4, 3, 5);
                        this.ctx.fillRect(obs.x - 1, obs.y + obs.height - 7, 3, 5);
                    } else {
                        this.ctx.fillRect(obs.x + obs.width - 2, obs.y + 4, 3, 5);
                        this.ctx.fillRect(obs.x + obs.width - 2, obs.y + obs.height - 7, 3, 5);
                    }
                    this.ctx.shadowBlur = 0;
                }
            }
            
            // Taillights
            this.ctx.fillStyle = '#ff1744';
            this.ctx.fillRect(obs.x + 2, obs.y + obs.height - 3, 5, 2);
            this.ctx.fillRect(obs.x + obs.width - 7, obs.y + obs.height - 3, 5, 2);
            
            // Accurate Hitbox Check
            const px = this.player.x + 4;
            const py = this.player.y + 4;
            const pw = this.player.width - 8;
            const ph = this.player.height - 8;
            
            if (
                px < obs.x + obs.width &&
                px + pw > obs.x &&
                py < obs.y + obs.height &&
                py + ph > obs.y
            ) {
                this.crash();
                return;
            }
            
            if (obs.y > this.canvas.height + 60) {
                this.obstacles.splice(i, 1);
                i--;
            }
        }
        
        // Particles Update
        for (let i = 0; i < this.particles.length; i++) {
            const pt = this.particles[i];
            pt.x += pt.vx;
            pt.y += pt.vy;
            pt.life -= 0.035;
            if (pt.life <= 0) {
                this.particles.splice(i, 1);
                i--;
                continue;
            }
            this.ctx.fillStyle = pt.color;
            this.ctx.globalAlpha = pt.life;
            this.ctx.beginPath();
            this.ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.globalAlpha = 1;
        }
        
        // Floating Texts Update
        for (let i = 0; i < this.floatingTexts.length; i++) {
            const ft = this.floatingTexts[i];
            ft.y += ft.vy;
            ft.alpha -= 0.025;
            if (ft.alpha <= 0) {
                this.floatingTexts.splice(i, 1);
                i--;
                continue;
            }
            this.ctx.fillStyle = ft.color;
            this.ctx.globalAlpha = ft.alpha;
            this.ctx.font = 'bold 12px Vazirmatn, sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(ft.text, ft.x, ft.y);
            this.ctx.globalAlpha = 1;
        }
        
        this.drawBike();
        this.updateHUD();
        
        this.frames++;
        this.loopId = requestAnimationFrame(() => this.update());
    }
}

window.DanizGame = DanizGame;
