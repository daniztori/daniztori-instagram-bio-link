/**
 * DanizTori Enhanced Mini-Game Engine (Superbike Rider Pro)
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
        this.isGameOver = false;
        this.score = 0;
        this.coins = 0;
        this.highScore = parseInt(localStorage.getItem('daniz_highscore') || '0', 10);
        this.speed = 4;
        this.nitro = 100;
        this.isNitro = false;
        this.frames = 0;
        this.roadOffset = 0;
        
        // Audio
        this.audioCtx = null;
        
        // Controls
        this.moveLeft = false;
        this.moveRight = false;
        
        // Player Bike
        this.player = {
            x: this.canvas.width / 2,
            y: this.canvas.height - 55,
            width: 22,
            height: 44,
            lean: 0,
            targetX: this.canvas.width / 2
        };
        
        // Obstacles & Items
        this.obstacles = [];
        this.items = [];
        this.particles = [];
        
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
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(523.25, this.audioCtx.currentTime); // C5
            osc.frequency.setValueAtTime(659.25, this.audioCtx.currentTime + 0.08); // E5
            osc.frequency.setValueAtTime(783.99, this.audioCtx.currentTime + 0.16); // G5
            gain.gain.setValueAtTime(0.12, this.audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.25);
            osc.connect(gain);
            gain.connect(this.audioCtx.destination);
            osc.start();
            osc.stop(this.audioCtx.currentTime + 0.25);
        } catch(e) {}
    }
    
    playCrashSound() {
        try {
            this.initAudio();
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(150, this.audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(30, this.audioCtx.currentTime + 0.4);
            gain.gain.setValueAtTime(0.2, this.audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.4);
            osc.connect(gain);
            gain.connect(this.audioCtx.destination);
            osc.start();
            osc.stop(this.audioCtx.currentTime + 0.4);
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
        
        if (this.highScoreEl) this.highScoreEl.textContent = this.highScore;
    }
    
    bindEvents() {
        // Keyboard
        window.addEventListener('keydown', (e) => {
            if (!this.isPlaying) return;
            if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.moveLeft = true;
            if (e.code === 'ArrowRight' || e.code === 'KeyD') this.moveRight = true;
            if (e.code === 'Space' || e.code === 'ArrowUp') this.isNitro = true;
        });
        
        window.addEventListener('keyup', (e) => {
            if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.moveLeft = false;
            if (e.code === 'ArrowRight' || e.code === 'KeyD') this.moveRight = false;
            if (e.code === 'Space' || e.code === 'ArrowUp') this.isNitro = false;
        });
        
        // Buttons
        const leftBtn = this.container.querySelector('#leftBtn');
        const rightBtn = this.container.querySelector('#rightBtn');
        const nitroBtn = this.container.querySelector('#nitroBtn');
        const playBtn = this.container.querySelector('#playBtn');
        const restartBtn = this.container.querySelector('#restartBtn');
        const exitBtns = this.container.querySelectorAll('.exit-btn');
        
        const bindHold = (btn, onStart, onEnd) => {
            if (!btn) return;
            ['touchstart', 'mousedown'].forEach(ev => btn.addEventListener(ev, (e) => { e.preventDefault(); onStart(); }, {passive: false}));
            ['touchend', 'mouseup', 'mouseleave'].forEach(ev => btn.addEventListener(ev, (e) => { e.preventDefault(); onEnd(); }, {passive: false}));
        };
        
        bindHold(leftBtn, () => { this.moveLeft = true; this.haptic(15); }, () => { this.moveLeft = false; });
        bindHold(rightBtn, () => { this.moveRight = true; this.haptic(15); }, () => { this.moveRight = false; });
        bindHold(nitroBtn, () => { this.isNitro = true; this.haptic([20, 20]); }, () => { this.isNitro = false; });
        
        if (playBtn) playBtn.addEventListener('click', () => this.start());
        if (restartBtn) restartBtn.addEventListener('click', () => this.start());
        exitBtns.forEach(btn => btn.addEventListener('click', () => this.close()));
    }
    
    open() {
        this.isActive = true;
        this.container.classList.add('active');
        if (this.gameStartUI) this.gameStartUI.classList.add('show');
        if (this.gameOverUI) this.gameOverUI.classList.remove('show');
        if (this.gameControlsUI) this.gameControlsUI.classList.remove('show');
        
        this.ctx.fillStyle = '#0f0f13';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    close() {
        this.isActive = false;
        this.isPlaying = false;
        this.isGameOver = true;
        cancelAnimationFrame(this.loopId);
        this.container.classList.remove('active');
    }
    
    start() {
        this.initAudio();
        this.haptic(30);
        this.obstacles = [];
        this.items = [];
        this.particles = [];
        this.score = 0;
        this.coins = 0;
        this.frames = 0;
        this.speed = 4;
        this.nitro = 100;
        this.isNitro = false;
        this.isGameOver = false;
        this.isPlaying = true;
        
        this.player.x = this.canvas.width / 2 - this.player.width / 2;
        this.player.targetX = this.player.x;
        
        if (this.gameStartUI) this.gameStartUI.classList.remove('show');
        if (this.gameOverUI) this.gameOverUI.classList.remove('show');
        if (this.gameControlsUI) this.gameControlsUI.classList.add('show');
        
        this.update();
    }
    
    spawnObstacle() {
        const types = [
            { width: 24, height: 38, color: '#e53935', name: 'car' },
            { width: 26, height: 42, color: '#ffb300', name: 'suv' },
            { width: 28, height: 50, color: '#039be5', name: 'truck' }
        ];
        const type = types[Math.floor(Math.random() * types.length)];
        const laneX = [35, 95, 155, 215, 245];
        const chosenX = laneX[Math.floor(Math.random() * (laneX.length - 1))];
        
        this.obstacles.push({
            x: chosenX,
            y: -60,
            width: type.width,
            height: type.height,
            color: type.color,
            speed: this.speed * (0.4 + Math.random() * 0.3)
        });
    }
    
    spawnItem() {
        const laneX = [45, 110, 175, 235];
        const chosenX = laneX[Math.floor(Math.random() * laneX.length)];
        this.items.push({
            x: chosenX,
            y: -30,
            radius: 8,
            type: Math.random() > 0.3 ? 'coin' : 'nitro',
            spin: 0
        });
    }
    
    addParticle(x, y, color) {
        for (let i = 0; i < 10; i++) {
            this.particles.push({
                x, y,
                vx: (Math.random() - 0.5) * 6,
                vy: (Math.random() - 0.5) * 6,
                size: Math.random() * 4 + 2,
                color,
                life: 1
            });
        }
    }
    
    crash() {
        this.haptic([50, 50, 150]);
        this.playCrashSound();
        this.addParticle(this.player.x + 10, this.player.y + 20, '#ff1744');
        this.addParticle(this.player.x + 10, this.player.y + 20, '#ffb300');
        
        this.isGameOver = true;
        this.isPlaying = false;
        cancelAnimationFrame(this.loopId);
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('daniz_highscore', this.highScore.toString());
        }
        
        if (this.finalScoreEl) this.finalScoreEl.textContent = this.score;
        if (this.highScoreEl) this.highScoreEl.textContent = this.highScore;
        
        setTimeout(() => {
            if (this.gameOverUI) this.gameOverUI.classList.add('show');
            if (this.gameControlsUI) this.gameControlsUI.classList.remove('show');
        }, 400);
    }
    
    drawRoad() {
        const w = this.canvas.width;
        const h = this.canvas.height;
        
        // Background grass/curb
        this.ctx.fillStyle = '#18181c';
        this.ctx.fillRect(0, 0, w, h);
        
        // Road Asphalt
        this.ctx.fillStyle = '#0d0d10';
        this.ctx.fillRect(25, 0, w - 50, h);
        
        // Curbs (Red & White)
        const curbHeight = 20;
        for (let y = -curbHeight + (this.roadOffset % (curbHeight * 2)); y < h; y += curbHeight) {
            const isRed = Math.floor((y - this.roadOffset) / curbHeight) % 2 === 0;
            this.ctx.fillStyle = isRed ? '#ff1744' : '#ffffff';
            this.ctx.fillRect(20, y, 5, curbHeight);
            this.ctx.fillRect(w - 25, y, 5, curbHeight);
        }
        
        // Center Lines
        this.ctx.strokeStyle = '#555560';
        this.ctx.setLineDash([18, 18]);
        this.ctx.lineWidth = 3;
        
        this.ctx.beginPath();
        this.ctx.moveTo(w / 2, -20 + (this.roadOffset % 36));
        this.ctx.lineTo(w / 2, h);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
        
        // Speed effect lines during Nitro
        if (this.isNitro && this.nitro > 0) {
            this.ctx.strokeStyle = 'rgba(0, 229, 255, 0.4)';
            this.ctx.lineWidth = 2;
            for (let i = 0; i < 4; i++) {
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
        
        // Headlight Beam
        const grad = ctx.createLinearGradient(0, 0, 0, -80);
        grad.addColorStop(0, 'rgba(255, 255, 200, 0.5)');
        grad.addColorStop(1, 'rgba(255, 255, 200, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-6, -10);
        ctx.lineTo(6, -10);
        ctx.lineTo(22, -90);
        ctx.lineTo(-22, -90);
        ctx.closePath();
        ctx.fill();
        
        // Wheels
        ctx.fillStyle = '#111';
        ctx.fillRect(-4, -p.height / 2 - 4, 8, 12); // Front tire
        ctx.fillRect(-5, p.height / 2 - 8, 10, 14); // Rear tire
        
        // Bike Body (Superbike Red & Carbon)
        ctx.fillStyle = '#ff1744';
        ctx.beginPath();
        ctx.roundRect(-7, -p.height / 2 + 4, 14, 28, 4);
        ctx.fill();
        
        // Windshield
        ctx.fillStyle = 'rgba(0, 229, 255, 0.8)';
        ctx.fillRect(-4, -p.height / 2 + 6, 8, 8);
        
        // Rider Helmet
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, -2, 7, 0, Math.PI * 2);
        ctx.fill();
        // Visor
        ctx.fillStyle = '#111';
        ctx.fillRect(-5, -6, 10, 4);
        
        // Taillight
        ctx.fillStyle = '#ff1744';
        ctx.shadowColor = '#ff1744';
        ctx.shadowBlur = 8;
        ctx.fillRect(-4, p.height / 2 - 2, 8, 3);
        
        ctx.restore();
    }
    
    drawHUD() {
        const ctx = this.ctx;
        
        // Score & Coins
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 13px Vazirmatn, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`امتیاز: ${this.score}`, this.canvas.width - 15, 22);
        
        ctx.textAlign = 'left';
        ctx.fillStyle = '#ffd700';
        ctx.fillText(`🪙 ${this.coins}`, 15, 22);
        
        // Nitro Bar
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(15, 30, 70, 6);
        ctx.fillStyle = this.nitro > 20 ? '#00e5ff' : '#ff1744';
        ctx.fillRect(15, 30, (this.nitro / 100) * 70, 6);
    }
    
    update() {
        if (!this.isPlaying || this.isGameOver) return;
        
        const currentSpeed = (this.isNitro && this.nitro > 0) ? this.speed * 1.8 : this.speed;
        this.roadOffset += currentSpeed;
        
        // Nitro consumption
        if (this.isNitro && this.nitro > 0) {
            this.nitro = Math.max(0, this.nitro - 0.8);
            this.score += 2;
        } else {
            this.nitro = Math.min(100, this.nitro + 0.1);
            if (this.frames % 5 === 0) this.score++;
        }
        
        // Player Steering
        const steerSpeed = (this.isNitro ? 6 : 4.5);
        if (this.moveLeft && this.player.x > 30) {
            this.player.x -= steerSpeed;
            this.player.lean = Math.max(-1, this.player.lean - 0.2);
        } else if (this.moveRight && this.player.x < this.canvas.width - this.player.width - 30) {
            this.player.x += steerSpeed;
            this.player.lean = Math.min(1, this.player.lean + 0.2);
        } else {
            this.player.lean *= 0.7; // return to center
        }
        
        // Spawn Obstacles & Items
        if (this.frames % Math.max(45, 90 - Math.floor(this.score / 50)) === 0) {
            this.spawnObstacle();
        }
        if (this.frames % 120 === 0) {
            this.spawnItem();
        }
        
        // Clear & Draw Road
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawRoad();
        
        // Update & Draw Items
        for (let i = 0; i < this.items.length; i++) {
            const item = this.items[i];
            item.y += currentSpeed * 0.9;
            item.spin += 0.08;
            
            // Draw Item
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
                this.ctx.fillText('$', 0, 3);
            } else {
                this.ctx.fillStyle = '#00e5ff';
                this.ctx.fillRect(-6, -8, 12, 16);
                this.ctx.fillStyle = '#fff';
                this.ctx.fillRect(-3, -11, 6, 3);
            }
            this.ctx.restore();
            
            // Collision Player & Item
            const dx = (this.player.x + this.player.width / 2) - item.x;
            const dy = (this.player.y + this.player.height / 2) - item.y;
            if (Math.hypot(dx, dy) < 20) {
                if (item.type === 'coin') {
                    this.coins++;
                    this.score += 50;
                    this.playCoinSound();
                    this.haptic(15);
                } else {
                    this.nitro = 100;
                    this.haptic([15, 15]);
                }
                this.items.splice(i, 1);
                i--;
                continue;
            }
            
            if (item.y > this.canvas.height + 20) {
                this.items.splice(i, 1);
                i--;
            }
        }
        
        // Update & Draw Obstacles
        for (let i = 0; i < this.obstacles.length; i++) {
            const obs = this.obstacles[i];
            obs.y += currentSpeed - obs.speed;
            
            // Draw Car/Obstacle
            this.ctx.fillStyle = obs.color;
            this.ctx.beginPath();
            this.ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 4);
            this.ctx.fill();
            
            // Car Windshield
            this.ctx.fillStyle = 'rgba(255,255,255,0.7)';
            this.ctx.fillRect(obs.x + 3, obs.y + 8, obs.width - 6, 6);
            // Taillights
            this.ctx.fillStyle = '#ff1744';
            this.ctx.fillRect(obs.x + 2, obs.y + obs.height - 3, 5, 2);
            this.ctx.fillRect(obs.x + obs.width - 7, obs.y + obs.height - 3, 5, 2);
            
            // Collision Check (AABB)
            const px = this.player.x + 3;
            const py = this.player.y + 4;
            const pw = this.player.width - 6;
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
        
        // Particles
        for (let i = 0; i < this.particles.length; i++) {
            const pt = this.particles[i];
            pt.x += pt.vx;
            pt.y += pt.vy;
            pt.life -= 0.04;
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
        
        // Draw Player Bike & HUD
        this.drawBike();
        this.drawHUD();
        
        this.frames++;
        this.loopId = requestAnimationFrame(() => this.update());
    }
}

window.DanizGame = DanizGame;
