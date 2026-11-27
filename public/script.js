/* ============================================
   CYBERPUNK METROPOLIS — Cinematic Effects Engine
   ============================================ */

// ============================================
// RAIN PARTICLE SYSTEM
// ============================================
class RainSystem {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.drops = [];
        this.splashes = [];
        this.mistParticles = [];
        this.dropCount = 500;
        this.wind = -2.5;
        this.targetWind = -2.5;
        this.running = true;
        
        this.resize();
        this.init();
        this.animate();
        
        window.addEventListener('resize', () => this.resize());
    }
    
    resize() {
        this.canvas.width = window.innerWidth * window.devicePixelRatio;
        this.canvas.height = window.innerHeight * window.devicePixelRatio;
        this.canvas.style.width = window.innerWidth + 'px';
        this.canvas.style.height = window.innerHeight + 'px';
        this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
        this.width = window.innerWidth;
        this.height = window.innerHeight;
    }
    
    init() {
        // Rain drops
        for (let i = 0; i < this.dropCount; i++) {
            this.drops.push(this.createDrop());
        }
        
        // Mist particles
        for (let i = 0; i < 50; i++) {
            this.mistParticles.push({
                x: Math.random() * this.width,
                y: this.height * 0.7 + Math.random() * this.height * 0.3,
                size: Math.random() * 60 + 20,
                opacity: Math.random() * 0.03 + 0.01,
                speedX: (Math.random() - 0.5) * 0.5,
                speedY: (Math.random() - 0.5) * 0.2
            });
        }
    }
    
    createDrop() {
        const neonChance = Math.random();
        let hue = 0;
        let saturation = 0;
        let lightness = 80;
        
        if (neonChance > 0.85) {
            // Neon-tinted rain
            const colors = [200, 280, 340, 170]; // blue, purple, red, cyan
            hue = colors[Math.floor(Math.random() * colors.length)];
            saturation = 80;
            lightness = 70;
        }
        
        return {
            x: Math.random() * this.width * 1.5 - this.width * 0.25,
            y: Math.random() * -this.height,
            length: Math.random() * 30 + 15,
            speed: Math.random() * 10 + 14,
            opacity: Math.random() * 0.3 + 0.1,
            thickness: Math.random() * 1.2 + 0.3,
            hue: hue,
            saturation: saturation,
            lightness: lightness
        };
    }
    
    createSplash(x, y) {
        if (Math.random() > 0.8) {
            const hue = Math.random() > 0.5 ? 200 : 280;
            this.splashes.push({
                x: x,
                y: y,
                radius: 0.5,
                maxRadius: Math.random() * 5 + 2,
                opacity: 0.4,
                hue: hue
            });
        }
    }
    
    update() {
        // Smooth wind transition
        this.wind += (this.targetWind - this.wind) * 0.02;
        
        // Update drops
        for (let i = 0; i < this.drops.length; i++) {
            const drop = this.drops[i];
            drop.y += drop.speed;
            drop.x += this.wind;
            
            // Ground collision
            const groundY = this.height * 0.88;
            if (drop.y > groundY) {
                this.createSplash(drop.x, groundY);
                drop.y = Math.random() * -200;
                drop.x = Math.random() * this.width * 1.5 - this.width * 0.25;
            }
            
            // Horizontal wrap
            if (drop.x < -100) {
                drop.x = this.width + 50;
            }
            if (drop.x > this.width + 100) {
                drop.x = -50;
            }
        }
        
        // Update splashes
        for (let i = this.splashes.length - 1; i >= 0; i--) {
            const splash = this.splashes[i];
            splash.radius += 0.3;
            splash.opacity -= 0.015;
            
            if (splash.opacity <= 0 || splash.radius >= splash.maxRadius) {
                this.splashes.splice(i, 1);
            }
        }
        
        // Update mist
        for (const mist of this.mistParticles) {
            mist.x += mist.speedX + this.wind * 0.1;
            mist.y += mist.speedY;
            
            if (mist.x < -mist.size) mist.x = this.width + mist.size;
            if (mist.x > this.width + mist.size) mist.x = -mist.size;
        }
    }
    
    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Draw mist first (behind rain)
        for (const mist of this.mistParticles) {
            this.ctx.beginPath();
            this.ctx.arc(mist.x, mist.y, mist.size, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(100, 150, 200, ${mist.opacity})`;
            this.ctx.fill();
        }
        
        // Draw rain drops
        this.ctx.lineCap = 'round';
        
        for (const drop of this.drops) {
            this.ctx.beginPath();
            this.ctx.moveTo(drop.x, drop.y);
            this.ctx.lineTo(
                drop.x + this.wind * 0.4, 
                drop.y + drop.length
            );
            
            if (drop.hue > 0) {
                this.ctx.strokeStyle = `hsla(${drop.hue}, ${drop.saturation}%, ${drop.lightness}%, ${drop.opacity})`;
            } else {
                this.ctx.strokeStyle = `rgba(180, 210, 255, ${drop.opacity})`;
            }
            
            this.ctx.lineWidth = drop.thickness;
            this.ctx.stroke();
        }
        
        // Draw splashes
        for (const splash of this.splashes) {
            this.ctx.beginPath();
            this.ctx.ellipse(splash.x, splash.y, splash.radius, splash.radius * 0.3, 0, 0, Math.PI * 2);
            this.ctx.strokeStyle = `hsla(${splash.hue}, 80%, 70%, ${splash.opacity})`;
            this.ctx.lineWidth = 0.5;
            this.ctx.stroke();
        }
    }
    
    animate() {
        if (!this.running) return;
        
        this.update();
        this.draw();
        requestAnimationFrame(() => this.animate());
    }
    
    setWind(value) {
        this.targetWind = value;
    }
    
    addBurst(count) {
        for (let i = 0; i < count; i++) {
            this.drops.push(this.createDrop());
        }
        // Remove excess after burst
        setTimeout(() => {
            while (this.drops.length > this.dropCount) {
                this.drops.pop();
            }
        }, 2000);
    }
}

// ============================================
// LIGHTNING SYSTEM
// ============================================
class LightningSystem {
    constructor() {
        this.flash = document.createElement('div');
        this.flash.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: radial-gradient(ellipse at 50% 30%, rgba(200, 220, 255, 0.15) 0%, transparent 70%);
            z-index: 8;
            pointer-events: none;
            opacity: 0;
            transition: opacity 0.05s;
        `;
        document.body.appendChild(this.flash);
        
        this.scheduleNext();
    }
    
    scheduleNext() {
        const delay = Math.random() * 12000 + 10000;
        setTimeout(() => {
            this.strike();
            this.scheduleNext();
        }, delay);
    }
    
    strike() {
        // Multi-flash lightning
        const flashes = [
            { delay: 0, opacity: 1, duration: 60 },
            { delay: 80, opacity: 0, duration: 40 },
            { delay: 150, opacity: 0.7, duration: 50 },
            { delay: 220, opacity: 0, duration: 30 },
            { delay: 280, opacity: 0.4, duration: 40 },
            { delay: 340, opacity: 0, duration: 100 }
        ];
        
        flashes.forEach(flash => {
            setTimeout(() => {
                this.flash.style.opacity = flash.opacity.toString();
            }, flash.delay);
        });
    }
}

// ============================================
// TIMECODE GENERATOR
// ============================================
class TimecodeGenerator {
    constructor(element, duration) {
        this.element = element;
        this.duration = duration;
        this.fps = 24;
        this.startTime = performance.now();
        this.update();
    }
    
    update() {
        const elapsed = (performance.now() - this.startTime) / 1000;
        const progress = Math.min(elapsed / this.duration, 1);
        
        const totalFrames = this.duration * this.fps;
        const currentFrame = Math.floor(progress * totalFrames);
        
        const hours = Math.floor(currentFrame / (this.fps * 3600));
        const minutes = Math.floor((currentFrame % (this.fps * 3600)) / (this.fps * 60));
        const seconds = Math.floor((currentFrame % (this.fps * 60)) / this.fps);
        const frames = currentFrame % this.fps;
        
        this.element.textContent = 
            `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
        
        if (progress < 1) {
            requestAnimationFrame(() => this.update());
        } else {
            this.element.textContent = '00:00:10:00';
        }
    }
}

// ============================================
// PARALLAX MOUSE EFFECT
// ============================================
class ParallaxController {
    constructor() {
        this.layers = {
            bg: document.getElementById('layerBg'),
            mid: document.getElementById('layerMid'),
            char: document.getElementById('layerChar')
        };
        
        this.mouseX = 0;
        this.mouseY = 0;
        this.targetX = 0;
        this.targetY = 0;
        
        document.addEventListener('mousemove', (e) => {
            this.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
            this.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
        });
        
        // Touch support
        document.addEventListener('touchmove', (e) => {
            const touch = e.touches[0];
            this.targetX = (touch.clientX / window.innerWidth - 0.5) * 2;
            this.targetY = (touch.clientY / window.innerHeight - 0.5) * 2;
        });
        
        this.animate();
    }
    
    animate() {
        this.mouseX += (this.targetX - this.mouseX) * 0.03;
        this.mouseY += (this.targetY - this.mouseY) * 0.03;
        
        if (this.layers.bg) {
            const bgTransform = this.layers.bg.style.transform || '';
            this.layers.bg.style.transform = `translate(${this.mouseX * -8}px, ${this.mouseY * -4}px)`;
        }
        if (this.layers.mid) {
            this.layers.mid.style.transform = `translate(${this.mouseX * -15}px, ${this.mouseY * -8}px)`;
        }
        if (this.layers.char) {
            this.layers.char.style.transform = `translate(${this.mouseX * -4}px, ${this.mouseY * -2}px)`;
        }
        
        requestAnimationFrame(() => this.animate());
    }
}

// ============================================
// AMBIENT FLOATING PARTICLES
// ============================================
class AmbientParticles {
    constructor() {
        this.container = document.createElement('div');
        this.container.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 6;
            pointer-events: none;
            overflow: hidden;
        `;
        document.body.appendChild(this.container);
        
        this.particles = [];
        this.init();
    }
    
    init() {
        for (let i = 0; i < 40; i++) {
            const particle = document.createElement('div');
            const size = Math.random() * 3 + 1;
            const x = Math.random() * 100;
            const y = Math.random() * 100;
            const hues = [200, 280, 340, 170];
            const hue = hues[Math.floor(Math.random() * hues.length)];
            const duration = Math.random() * 15 + 10;
            const delay = Math.random() * -15;
            
            particle.style.cssText = `
                position: absolute;
                left: ${x}%;
                top: ${y}%;
                width: ${size}px;
                height: ${size}px;
                background: hsla(${hue}, 100%, 70%, 0.4);
                border-radius: 50%;
                box-shadow: 0 0 ${size * 3}px hsla(${hue}, 100%, 60%, 0.3);
                animation: ambientFloat${i % 4} ${duration}s ease-in-out infinite;
                animation-delay: ${delay}s;
            `;
            this.container.appendChild(particle);
        }
        
        // Inject keyframes
        const style = document.createElement('style');
        style.textContent = `
            @keyframes ambientFloat0 {
                0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.3; }
                25% { transform: translate(30px, -40px) scale(1.3); opacity: 0.6; }
                50% { transform: translate(-20px, -80px) scale(0.7); opacity: 0.2; }
                75% { transform: translate(15px, -30px) scale(1.1); opacity: 0.5; }
            }
            @keyframes ambientFloat1 {
                0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.2; }
                33% { transform: translate(-40px, -50px) scale(1.2); opacity: 0.5; }
                66% { transform: translate(25px, -70px) scale(0.8); opacity: 0.3; }
            }
            @keyframes ambientFloat2 {
                0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.4; }
                50% { transform: translate(50px, -60px) scale(1.4); opacity: 0.1; }
            }
            @keyframes ambientFloat3 {
                0%, 100% { transform: translate(0, 0) scale(0.8); opacity: 0.3; }
                40% { transform: translate(-30px, -45px) scale(1.1); opacity: 0.6; }
                80% { transform: translate(20px, -25px) scale(0.9); opacity: 0.2; }
            }
        `;
        document.head.appendChild(style);
    }
}

// ============================================
// GROUND REFLECTION RIPPLES
// ============================================
class ReflectionRipples {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.canvas.style.cssText = `
            position: fixed;
            bottom: 0;
            left: 0;
            width: 100%;
            height: 20%;
            z-index: 5;
            pointer-events: none;
            opacity: 0.5;
        `;
        document.body.appendChild(this.canvas);
        this.ctx = this.canvas.getContext('2d');
        this.ripples = [];
        this.resize();
        this.animate();
        
        window.addEventListener('resize', () => this.resize());
    }
    
    resize() {
        this.canvas.width = window.innerWidth * window.devicePixelRatio;
        this.canvas.height = window.innerHeight * 0.2 * window.devicePixelRatio;
        this.canvas.style.width = window.innerWidth + 'px';
        this.canvas.style.height = (window.innerHeight * 0.2) + 'px';
        this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
        this.width = window.innerWidth;
        this.height = window.innerHeight * 0.2;
    }
    
    animate() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Add new ripples
        if (Math.random() > 0.92) {
            const hues = [200, 280, 340];
            this.ripples.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                radius: 0,
                maxRadius: Math.random() * 25 + 8,
                opacity: 0.25,
                hue: hues[Math.floor(Math.random() * hues.length)]
            });
        }
        
        // Draw ripples
        for (let i = this.ripples.length - 1; i >= 0; i--) {
            const r = this.ripples[i];
            r.radius += 0.4;
            r.opacity -= 0.004;
            
            if (r.opacity <= 0 || r.radius >= r.maxRadius) {
                this.ripples.splice(i, 1);
                continue;
            }
            
            this.ctx.beginPath();
            this.ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.25, 0, 0, Math.PI * 2);
            this.ctx.strokeStyle = `hsla(${r.hue}, 100%, 60%, ${r.opacity})`;
            this.ctx.lineWidth = 0.5;
            this.ctx.stroke();
        }
        
        // Draw neon reflection streaks on wet ground
        const time = performance.now() * 0.001;
        for (let i = 0; i < 5; i++) {
            const x = this.width * (0.15 + i * 0.18);
            const hue = [200, 280, 340, 170, 200][i];
            const wobble = Math.sin(time * 2 + i) * 3;
            
            this.ctx.beginPath();
            this.ctx.moveTo(x + wobble, 0);
            this.ctx.lineTo(x + wobble * 2, this.height);
            this.ctx.strokeStyle = `hsla(${hue}, 100%, 50%, 0.03)`;
            this.ctx.lineWidth = 20 + Math.sin(time + i) * 5;
            this.ctx.stroke();
        }
        
        requestAnimationFrame(() => this.animate());
    }
}

// ============================================
// CHROMATIC ABERRATION EFFECT
// ============================================
class ChromaticAberration {
    constructor() {
        this.intensity = 0;
        this.targetIntensity = 0;
        this.overlay = document.createElement('div');
        this.overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 8;
            pointer-events: none;
            mix-blend-mode: screen;
        `;
        document.body.appendChild(this.overlay);
        
        // Occasional chromatic aberration spikes
        this.scheduleAberration();
    }
    
    scheduleAberration() {
        const delay = Math.random() * 8000 + 5000;
        setTimeout(() => {
            this.targetIntensity = Math.random() * 0.3 + 0.1;
            setTimeout(() => {
                this.targetIntensity = 0;
                this.scheduleAberration();
            }, 200);
        }, delay);
    }
    
    update() {
        this.intensity += (this.targetIntensity - this.intensity) * 0.1;
        
        if (this.intensity > 0.01) {
            const offset = this.intensity * 3;
            this.overlay.style.boxShadow = `
                inset ${offset}px 0 0 rgba(255, 0, 0, ${this.intensity * 0.1}),
                inset -${offset}px 0 0 rgba(0, 100, 255, ${this.intensity * 0.1})
            `;
        } else {
            this.overlay.style.boxShadow = 'none';
        }
        
        requestAnimationFrame(() => this.update());
    }
}

// ============================================
// MAIN INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    console.log('%c🌃 CYBERPUNK METROPOLIS', 'color: #00d4ff; font-size: 24px; font-weight: bold; text-shadow: 0 0 10px #00d4ff;');
    console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: #b400ff;');
    console.log('%c  Cinematic Experience Active', 'color: #ff00aa; font-size: 12px;');
    console.log('%c  4K | HDR | 24FPS | 10s Duration', 'color: #00ffcc; font-size: 10px;');
    console.log('%c  Neo-Tokyo District 9 • 2087', 'color: #ff0040; font-size: 10px;');
    console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: #b400ff;');
    
    // Initialize all systems
    const rainCanvas = document.getElementById('rainCanvas');
    const rain = new RainSystem(rainCanvas);
    const lightning = new LightningSystem();
    const timecode = new TimecodeGenerator(document.getElementById('timecode'), 10);
    const parallax = new ParallaxController();
    const ambient = new AmbientParticles();
    const ripples = new ReflectionRipples();
    const chromatic = new ChromaticAberration();
    chromatic.update();
    
    // Dynamic wind changes
    setInterval(() => {
        rain.setWind((Math.random() - 0.6) * 5);
    }, 4000);
    
    // Rain intensity bursts
    setInterval(() => {
        if (Math.random() > 0.6) {
            rain.addBurst(80);
        }
    }, 6000);
    
    // Camera shake on lightning
    const scene = document.getElementById('scene');
    const originalTransform = scene.style.transform;
    
    document.addEventListener('lightningStrike', () => {
        scene.style.transition = 'transform 0.05s';
        scene.style.transform += ' translate(2px, -1px)';
        setTimeout(() => {
            scene.style.transform += ' translate(-1px, 2px)';
            setTimeout(() => {
                scene.style.transition = 'transform 0.3s';
                scene.style.transform = originalTransform;
            }, 50);
        }, 50);
    });
    
    // ============================================
    // VIDEO RECORDING SYSTEM (Canvas-based — no permissions needed)
    // ============================================
    const recordBtn = document.getElementById('recordBtn');
    const recordStatus = document.getElementById('recordStatus');
    let isRecording = false;
    let recordingAnimId = null;
    
    recordBtn.addEventListener('click', () => {
        if (isRecording) return;
        startCanvasRecording();
    });
    
    async function startCanvasRecording() {
        try {
            isRecording = true;
            recordBtn.classList.add('recording');
            recordBtn.querySelector('.record-text').textContent = 'ИДЁТ ЗАПИСЬ...';
            recordStatus.textContent = '● РЕНДЕРИНГ СЦЕНЫ 1920×1080 @ 24FPS';
            recordStatus.classList.add('visible');
            
            // Create the canvas scene renderer
            const renderer = new CanvasSceneRenderer(1920, 1080);
            const canvas = renderer.getCanvas();
            
            // Wait for images to load (max 2 seconds)
            await new Promise(resolve => {
                let loaded = 0;
                const check = () => { loaded++; if (loaded >= 2) resolve(); };
                if (renderer.bgLoaded && renderer.charLoaded) { resolve(); return; }
                setTimeout(resolve, 2000);
                renderer.bgImage.addEventListener('load', check);
                renderer.bgImage.addEventListener('error', check);
                renderer.charImage.addEventListener('load', check);
                renderer.charImage.addEventListener('error', check);
            });
            
            // Get stream from canvas
            const fps = 24;
            const canvasStream = canvas.captureStream(fps);
            
            // Determine best mime type
            let mimeType = 'video/webm;codecs=vp9';
            if (!MediaRecorder.isTypeSupported(mimeType)) {
                mimeType = 'video/webm;codecs=vp8';
                if (!MediaRecorder.isTypeSupported(mimeType)) {
                    mimeType = 'video/webm';
                }
            }
            
            const mediaRecorder = new MediaRecorder(canvasStream, {
                mimeType: mimeType,
                videoBitsPerSecond: 8000000 // 8 Mbps
            });
            
            const recordedChunks = [];
            
            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    recordedChunks.push(event.data);
                }
            };
            
            mediaRecorder.onstop = () => {
                // Create video blob
                const blob = new Blob(recordedChunks, { type: 'video/webm' });
                const url = URL.createObjectURL(blob);
                const fileSize = (blob.size / 1024 / 1024).toFixed(1);
                
                // Update UI
                isRecording = false;
                recordBtn.classList.remove('recording');
                recordBtn.querySelector('.record-text').textContent = 'ЗАПИСАТЬ ВИДЕО';
                recordStatus.textContent = '✓ ГОТОВО! (' + fileSize + ' MB)';
                setTimeout(() => {
                    recordStatus.classList.remove('visible');
                }, 3000);
                
                // Show video preview modal
                const videoModal = document.getElementById('videoModal');
                const videoPreview = document.getElementById('videoPreview');
                const videoDownloadLink = document.getElementById('videoDownloadLink');
                const openTabBtn = document.getElementById('openTabBtn');
                
                if (videoModal && videoPreview && videoDownloadLink) {
                    // Set video source
                    videoPreview.src = url;
                    
                    // Set download link
                    videoDownloadLink.href = url;
                    videoDownloadLink.download = 'cyberpunk-metropolis-2087.webm';
                    
                    // Open in new tab button
                    if (openTabBtn) {
                        openTabBtn.onclick = () => {
                            window.open(url, '_blank');
                        };
                    }
                    
                    // Show modal
                    videoModal.classList.add('show');
                }
                
                // Try auto-download as fallback
                try {
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'cyberpunk-metropolis-2087.webm';
                    a.style.display = 'none';
                    document.body.appendChild(a);
                    a.click();
                    setTimeout(() => {
                        document.body.removeChild(a);
                    }, 100);
                } catch (e) {
                    console.log('Auto-download blocked, using modal instead');
                }
                
                // Stop animation loop
                if (recordingAnimId) {
                    cancelAnimationFrame(recordingAnimId);
                }
                
                // Stop stream tracks
                canvasStream.getTracks().forEach(track => track.stop());
            };
            
            // Start rendering loop
            let startTime = null;
            const duration = 10; // 10 seconds
            
            function renderFrame(timestamp) {
                if (!startTime) startTime = timestamp;
                const elapsed = (timestamp - startTime) / 1000;
                
                renderer.update();
                renderer.render();
                
                // Update progress
                const progress = Math.min(elapsed / duration, 1);
                recordStatus.textContent = `● ЗАПИСЬ: ${elapsed.toFixed(1)}с / ${duration}с (${Math.floor(progress * 100)}%)`;
                
                if (elapsed < duration) {
                    recordingAnimId = requestAnimationFrame(renderFrame);
                } else {
                    // Stop recording
                    mediaRecorder.stop();
                }
            }
            
            // Start recording and rendering
            mediaRecorder.start(500); // Collect data every 500ms
            recordingAnimId = requestAnimationFrame(renderFrame);
            
        } catch (err) {
            console.error('Recording error:', err);
            isRecording = false;
            recordBtn.classList.remove('recording');
            recordBtn.querySelector('.record-text').textContent = 'ЗАПИСАТЬ ВИДЕО';
            recordStatus.textContent = '✗ ОШИБКА: ' + err.message;
            recordStatus.classList.add('visible');
            setTimeout(() => {
                recordStatus.classList.remove('visible');
            }, 5000);
        }
    }
    
    // Video modal close handlers
    const videoModalClose = document.getElementById('videoModalClose');
    const videoModalBackdrop = document.getElementById('videoModalBackdrop');
    const videoModal = document.getElementById('videoModal');
    
    const closeModal = () => {
        if (videoModal) {
            videoModal.classList.remove('show');
            const videoPreview = document.getElementById('videoPreview');
            if (videoPreview) {
                videoPreview.pause();
                videoPreview.src = '';
            }
        }
    };
    
    if (videoModalClose) {
        videoModalClose.addEventListener('click', closeModal);
    }
    
    if (videoModalBackdrop) {
        videoModalBackdrop.addEventListener('click', closeModal);
    }
    
    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && videoModal && videoModal.classList.contains('show')) {
            closeModal();
        }
    });
});