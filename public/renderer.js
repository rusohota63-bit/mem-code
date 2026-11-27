/* ============================================
   CYBERPUNK METROPOLIS — Canvas Scene Renderer
   Renders the entire scene to a canvas for recording
   ============================================ */

class CanvasSceneRenderer {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.canvas = document.createElement('canvas');
        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx = this.canvas.getContext('2d');
        this.time = 0;
        this.frame = 0;
        
        // Scene elements
        this.buildings = this.generateBuildings();
        this.rainDrops = this.generateRain(600);
        this.splashes = [];
        this.vehicles = this.generateVehicles();
        this.neonSigns = this.generateNeonSigns();
        this.holograms = this.generateHolograms();
        this.steamParticles = this.generateSteam();
        this.fogLayers = this.generateFog();
        this.ambientParticles = this.generateAmbientParticles();
        this.puddles = this.generatePuddles();
        this.wind = -2.5;
        this.targetWind = -2.5;
        
        // Load background image
        this.bgLoaded = false;
        this.bgImage = new Image();
        this.bgImage.crossOrigin = 'anonymous';
        this.bgImage.onload = () => { this.bgLoaded = true; };
        this.bgImage.src = 'https://image.qwenlm.ai/generated-images/7b45ad61-09d9-492f-b25d-c2679a2848b4/_result.png';
        
        // Character image
        this.charLoaded = false;
        this.charImage = new Image();
        this.charImage.crossOrigin = 'anonymous';
        this.charImage.onload = () => { this.charLoaded = true; };
        this.charImage.src = 'https://image.qwenlm.ai/generated-images/377ab838-f655-4022-8eb2-ec28abc88873/_result.png';
    }
    
    generateBuildings() {
        const buildings = [];
        const count = 20;
        for (let i = 0; i < count; i++) {
            const w = Math.random() * 80 + 40;
            const h = Math.random() * 400 + 200;
            buildings.push({
                x: (i / count) * this.width - 20,
                y: this.height - h,
                w: w,
                h: h,
                color: `rgb(${Math.random() * 10 + 5}, ${Math.random() * 10 + 5}, ${Math.random() * 20 + 15})`,
                windows: [],
                neonColor: ['#00d4ff', '#b400ff', '#ff0040', '#00ffcc', '#ff00aa'][Math.floor(Math.random() * 5)],
                hasNeonTop: Math.random() > 0.5
            });
            // Generate windows
            const cols = Math.floor(w / 15);
            const rows = Math.floor(h / 20);
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    if (Math.random() > 0.4) {
                        buildings[i].windows.push({
                            x: 5 + c * 15,
                            y: 10 + r * 20,
                            lit: Math.random() > 0.3,
                            flicker: Math.random() * 10,
                            color: Math.random() > 0.7 ? 
                                `rgba(255, ${180 + Math.random() * 75}, ${80 + Math.random() * 50}, ${Math.random() * 0.4 + 0.1})` :
                                `rgba(${Math.random() * 100 + 100}, ${Math.random() * 150 + 100}, 255, ${Math.random() * 0.2 + 0.05})`
                        });
                    }
                }
            }
        }
        return buildings;
    }
    
    generateRain(count) {
        const drops = [];
        for (let i = 0; i < count; i++) {
            drops.push(this.createRainDrop());
        }
        return drops;
    }
    
    createRainDrop() {
        const neonChance = Math.random();
        let hue = 0, sat = 0, light = 80;
        if (neonChance > 0.85) {
            const colors = [200, 280, 340, 170];
            hue = colors[Math.floor(Math.random() * colors.length)];
            sat = 80;
            light = 70;
        }
        return {
            x: Math.random() * this.width * 1.3 - this.width * 0.15,
            y: Math.random() * -this.height,
            length: Math.random() * 30 + 15,
            speed: Math.random() * 10 + 14,
            opacity: Math.random() * 0.3 + 0.1,
            thickness: Math.random() * 1.2 + 0.3,
            hue, sat, light
        };
    }
    
    generateVehicles() {
        return [
            { x: -100, y: this.height * 0.22, speed: 4, color: '#00d4ff', size: 40, dir: 1 },
            { x: this.width + 100, y: this.height * 0.32, speed: 3, color: '#ff0040', size: 35, dir: -1 },
            { x: -200, y: this.height * 0.15, speed: 2.5, color: '#b400ff', size: 20, dir: 1 },
            { x: this.width + 200, y: this.height * 0.40, speed: 3.5, color: '#00ffcc', size: 30, dir: -1 },
        ];
    }
    
    generateNeonSigns() {
        return [
            { x: this.width * 0.08, y: this.height * 0.22, text: 'サイバー', color: '#00d4ff', size: 24, flicker: 0 },
            { x: this.width * 0.82, y: this.height * 0.33, text: 'OPEN 24/7', color: '#ff0040', size: 18, flicker: 1.5 },
            { x: this.width * 0.75, y: this.height * 0.42, text: 'バー', color: '#b400ff', size: 28, flicker: 3 },
        ];
    }
    
    generateHolograms() {
        return [
            { x: this.width * 0.1, y: this.height * 0.12, text: 'NEXUS', sub: 'Corp', color: '#00d4ff', flicker: 0 },
            { x: this.width * 0.78, y: this.height * 0.18, text: 'SYNTH', sub: 'WAVE', color: '#b400ff', flicker: 1 },
            { x: this.width * 0.6, y: this.height * 0.28, text: 'NEO', sub: 'TOKYO', color: '#ff0040', flicker: 2 },
        ];
    }
    
    generateSteam() {
        const particles = [];
        for (let i = 0; i < 15; i++) {
            particles.push({
                x: Math.random() * this.width,
                y: this.height * 0.85 + Math.random() * this.height * 0.1,
                size: Math.random() * 40 + 20,
                opacity: 0,
                maxOpacity: Math.random() * 0.06 + 0.02,
                speed: Math.random() * 0.5 + 0.3,
                phase: Math.random() * Math.PI * 2
            });
        }
        return particles;
    }
    
    generateFog() {
        return [
            { offset: 0, speed: 0.3, opacity: 0.04, color: '0, 212, 255' },
            { offset: this.width * 0.5, speed: -0.2, opacity: 0.03, color: '180, 0, 255' },
            { offset: this.width * 0.3, speed: 0.15, opacity: 0.025, color: '255, 0, 170' },
        ];
    }
    
    generateAmbientParticles() {
        const particles = [];
        for (let i = 0; i < 30; i++) {
            const hues = [200, 280, 340, 170];
            particles.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                size: Math.random() * 3 + 1,
                hue: hues[Math.floor(Math.random() * hues.length)],
                speedX: (Math.random() - 0.5) * 0.5,
                speedY: (Math.random() - 0.5) * 0.3,
                phase: Math.random() * Math.PI * 2,
                opacity: Math.random() * 0.4 + 0.1
            });
        }
        return particles;
    }
    
    generatePuddles() {
        return [
            { x: this.width * 0.2, y: this.height * 0.92, w: 150, h: 25 },
            { x: this.width * 0.5, y: this.height * 0.94, w: 200, h: 35 },
            { x: this.width * 0.75, y: this.height * 0.91, w: 120, h: 20 },
        ];
    }
    
    update() {
        this.time += 1/24;
        this.frame++;
        
        // Wind
        if (this.frame % 96 === 0) {
            this.targetWind = (Math.random() - 0.6) * 5;
        }
        this.wind += (this.targetWind - this.wind) * 0.02;
        
        // Rain
        for (const drop of this.rainDrops) {
            drop.y += drop.speed;
            drop.x += this.wind;
            if (drop.y > this.height * 0.88) {
                if (Math.random() > 0.8) {
                    this.splashes.push({
                        x: drop.x, y: this.height * 0.88,
                        radius: 0.5, maxRadius: Math.random() * 5 + 2,
                        opacity: 0.4, hue: Math.random() > 0.5 ? 200 : 280
                    });
                }
                drop.y = Math.random() * -200;
                drop.x = Math.random() * this.width * 1.3 - this.width * 0.15;
            }
            if (drop.x < -100) drop.x = this.width + 50;
            if (drop.x > this.width + 100) drop.x = -50;
        }
        
        // Splashes
        for (let i = this.splashes.length - 1; i >= 0; i--) {
            const s = this.splashes[i];
            s.radius += 0.3;
            s.opacity -= 0.015;
            if (s.opacity <= 0 || s.radius >= s.maxRadius) this.splashes.splice(i, 1);
        }
        
        // Vehicles
        for (const v of this.vehicles) {
            v.x += v.speed * v.dir;
            if (v.dir > 0 && v.x > this.width + 200) v.x = -200;
            if (v.dir < 0 && v.x < -200) v.x = this.width + 200;
        }
        
        // Steam
        for (const p of this.steamParticles) {
            p.phase += 0.02;
            p.y -= p.speed;
            p.opacity = Math.sin(p.phase) * p.maxOpacity;
            if (p.y < this.height * 0.5) {
                p.y = this.height * 0.85 + Math.random() * this.height * 0.1;
                p.phase = 0;
            }
        }
        
        // Fog
        for (const f of this.fogLayers) {
            f.offset += f.speed;
        }
        
        // Ambient particles
        for (const p of this.ambientParticles) {
            p.x += p.speedX;
            p.y += p.speedY + Math.sin(this.time * 2 + p.phase) * 0.2;
            p.opacity = (Math.sin(this.time + p.phase) * 0.3 + 0.3);
            if (p.x < -10) p.x = this.width + 10;
            if (p.x > this.width + 10) p.x = -10;
            if (p.y < -10) p.y = this.height + 10;
            if (p.y > this.height + 10) p.y = -10;
        }
    }
    
    render() {
        const ctx = this.ctx;
        const w = this.width;
        const h = this.height;
        
        // === BACKGROUND ===
        const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
        bgGrad.addColorStop(0, '#050510');
        bgGrad.addColorStop(0.2, '#0a0a1a');
        bgGrad.addColorStop(0.4, '#0d0d25');
        bgGrad.addColorStop(0.6, '#101030');
        bgGrad.addColorStop(1, '#0a0a1a');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);
        
        // Background image
        if (this.bgLoaded) {
            ctx.save();
            ctx.globalAlpha = 0.7;
            const imgAspect = this.bgImage.width / this.bgImage.height;
            const canvasAspect = w / h;
            let drawW, drawH, drawX, drawY;
            if (imgAspect > canvasAspect) {
                drawH = h;
                drawW = h * imgAspect;
                drawX = (w - drawW) / 2;
                drawY = 0;
            } else {
                drawW = w;
                drawH = w / imgAspect;
                drawX = 0;
                drawY = h - drawH;
            }
            ctx.drawImage(this.bgImage, drawX, drawY, drawW, drawH);
            ctx.restore();
        }
        
        // === BUILDINGS ===
        for (const b of this.buildings) {
            ctx.fillStyle = b.color;
            ctx.fillRect(b.x, b.y, b.w, b.h);
            
            // Neon top edge
            if (b.hasNeonTop) {
                ctx.strokeStyle = b.neonColor;
                ctx.lineWidth = 1;
                ctx.shadowColor = b.neonColor;
                ctx.shadowBlur = 8;
                ctx.beginPath();
                ctx.moveTo(b.x, b.y);
                ctx.lineTo(b.x + b.w, b.y);
                ctx.stroke();
                ctx.shadowBlur = 0;
            }
            
            // Windows
            for (const win of b.windows) {
                if (win.lit) {
                    const flick = Math.sin(this.time * 3 + win.flicker) > 0.3 ? 1 : 0.5;
                    ctx.fillStyle = win.color;
                    ctx.globalAlpha = flick;
                    ctx.fillRect(b.x + win.x, b.y + win.y, 8, 12);
                    ctx.globalAlpha = 1;
                }
            }
        }
        
        // === NEON LIGHT GLOWS ===
        const neonGlows = [
            { x: w * 0.15, y: h * 0.2, r: 200, color: '0, 212, 255', pulse: 0 },
            { x: w * 0.8, y: h * 0.3, r: 180, color: '180, 0, 255', pulse: 1 },
            { x: w * 0.55, y: h * 0.6, r: 150, color: '255, 0, 64', pulse: 2 },
            { x: w * 0.4, y: h * 0.45, r: 220, color: '255, 0, 170', pulse: 3 },
        ];
        
        for (const glow of neonGlows) {
            const pulse = Math.sin(this.time * 2 + glow.pulse) * 0.3 + 0.7;
            const grad = ctx.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, glow.r);
            grad.addColorStop(0, `rgba(${glow.color}, ${0.12 * pulse})`);
            grad.addColorStop(1, 'transparent');
            ctx.fillStyle = grad;
            ctx.fillRect(glow.x - glow.r, glow.y - glow.r, glow.r * 2, glow.r * 2);
        }
        
        // === HOLOGRAMS ===
        for (const holo of this.holograms) {
            const flicker = Math.sin(this.time * 8 + holo.flicker * 5) > 0.1 ? 1 : 0.3;
            ctx.save();
            ctx.globalAlpha = 0.8 * flicker;
            ctx.font = 'bold 28px Orbitron, monospace';
            ctx.fillStyle = holo.color;
            ctx.shadowColor = holo.color;
            ctx.shadowBlur = 15;
            ctx.fillText(holo.text, holo.x, holo.y);
            ctx.font = '14px Rajdhani, sans-serif';
            ctx.globalAlpha = 0.5 * flicker;
            ctx.fillText(holo.sub, holo.x, holo.y + 22);
            ctx.restore();
        }
        
        // === NEON SIGNS ===
        for (const sign of this.neonSigns) {
            const flicker = Math.sin(this.time * 6 + sign.flicker * 3) > 0 ? 1 : 0.2;
            ctx.save();
            ctx.globalAlpha = flicker;
            ctx.font = `bold ${sign.size}px Orbitron, monospace`;
            ctx.fillStyle = sign.color;
            ctx.shadowColor = sign.color;
            ctx.shadowBlur = 12;
            ctx.fillText(sign.text, sign.x, sign.y);
            ctx.restore();
        }
        
        // === FLYING VEHICLES ===
        for (const v of this.vehicles) {
            ctx.save();
            // Trail
            const trailGrad = ctx.createLinearGradient(
                v.x - v.size * 2 * v.dir, v.y,
                v.x, v.y
            );
            trailGrad.addColorStop(0, 'transparent');
            trailGrad.addColorStop(1, v.color);
            ctx.strokeStyle = trailGrad;
            ctx.lineWidth = 2;
            ctx.globalAlpha = 0.6;
            ctx.beginPath();
            ctx.moveTo(v.x - v.size * 2 * v.dir, v.y);
            ctx.lineTo(v.x, v.y);
            ctx.stroke();
            
            // Vehicle body
            ctx.globalAlpha = 1;
            ctx.fillStyle = v.color;
            ctx.shadowColor = v.color;
            ctx.shadowBlur = 15;
            ctx.beginPath();
            ctx.ellipse(v.x, v.y, v.size / 2, 3, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Headlight
            ctx.fillStyle = 'white';
            ctx.shadowBlur = 5;
            ctx.beginPath();
            ctx.arc(v.x + (v.size / 2 - 3) * v.dir, v.y, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        
        // === CHARACTER ===
        const charX = w * 0.5;
        const charY = h * 0.72;
        const charScale = 0.8 + (this.time / 10) * 0.2;
        
        ctx.save();
        ctx.translate(charX, charY);
        ctx.scale(charScale, charScale);
        
        if (this.charLoaded) {
            const charW = 200;
            const charH = 400;
            ctx.globalAlpha = 0.9;
            ctx.drawImage(this.charImage, -charW/2, -charH/2, charW, charH);
        } else {
            // Fallback character silhouette
            ctx.fillStyle = '#0a0a12';
            // Head
            ctx.beginPath();
            ctx.ellipse(0, -70, 12, 15, 0, 0, Math.PI * 2);
            ctx.fill();
            // Body/Coat
            ctx.beginPath();
            ctx.moveTo(-20, -55);
            ctx.lineTo(20, -55);
            ctx.lineTo(25 + Math.sin(this.time * 2) * 3, 60);
            ctx.lineTo(-25 + Math.sin(this.time * 2 + 1) * 3, 60);
            ctx.closePath();
            ctx.fill();
            // Coat tails
            ctx.beginPath();
            ctx.moveTo(-15, 55);
            ctx.lineTo(-20 + Math.sin(this.time * 3) * 5, 90);
            ctx.lineTo(-5, 60);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(15, 55);
            ctx.lineTo(20 + Math.sin(this.time * 3 + 0.5) * 5, 90);
            ctx.lineTo(5, 60);
            ctx.closePath();
            ctx.fill();
        }
        
        // Character shadow/reflection
        ctx.globalAlpha = 0.3;
        const shadowGrad = ctx.createRadialGradient(0, 80, 0, 0, 80, 40);
        shadowGrad.addColorStop(0, 'rgba(0, 212, 255, 0.3)');
        shadowGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = shadowGrad;
        ctx.fillRect(-40, 70, 80, 20);
        
        ctx.restore();
        
        // === GROUND REFLECTIONS ===
        const groundY = h * 0.85;
        ctx.save();
        // Wet ground
        const groundGrad = ctx.createLinearGradient(0, groundY, 0, h);
        groundGrad.addColorStop(0, 'rgba(0, 0, 0, 0.3)');
        groundGrad.addColorStop(1, 'rgba(0, 0, 10, 0.6)');
        ctx.fillStyle = groundGrad;
        ctx.fillRect(0, groundY, w, h - groundY);
        
        // Neon reflections on ground
        const reflColors = ['0, 212, 255', '180, 0, 255', '255, 0, 64'];
        for (let i = 0; i < 3; i++) {
            const rx = w * (0.2 + i * 0.3);
            const shimmer = Math.sin(this.time * 2 + i) * 0.02 + 0.05;
            const rGrad = ctx.createLinearGradient(0, groundY, 0, h);
            rGrad.addColorStop(0, 'transparent');
            rGrad.addColorStop(0.5, `rgba(${reflColors[i]}, ${shimmer})`);
            rGrad.addColorStop(1, `rgba(${reflColors[i]}, ${shimmer * 2})`);
            ctx.fillStyle = rGrad;
            ctx.fillRect(rx - 100, groundY, 200, h - groundY);
        }
        
        // Puddles
        for (const p of this.puddles) {
            const ripple = Math.sin(this.time * 3) * 2;
            ctx.beginPath();
            ctx.ellipse(p.x, p.y, p.w/2 + ripple, p.h/2, 0, 0, Math.PI * 2);
            const pGrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.w/2);
            pGrad.addColorStop(0, 'rgba(0, 212, 255, 0.15)');
            pGrad.addColorStop(0.5, 'rgba(180, 0, 255, 0.08)');
            pGrad.addColorStop(1, 'transparent');
            ctx.fillStyle = pGrad;
            ctx.fill();
        }
        ctx.restore();
        
        // === STEAM ===
        for (const p of this.steamParticles) {
            if (p.opacity > 0.005) {
                ctx.save();
                ctx.globalAlpha = p.opacity;
                const sGrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
                sGrad.addColorStop(0, 'rgba(200, 220, 255, 0.1)');
                sGrad.addColorStop(1, 'transparent');
                ctx.fillStyle = sGrad;
                ctx.fillRect(p.x - p.size, p.y - p.size, p.size * 2, p.size * 2);
                ctx.restore();
            }
        }
        
        // === FOG ===
        for (const f of this.fogLayers) {
            ctx.save();
            ctx.globalAlpha = f.opacity;
            const fogGrad = ctx.createLinearGradient(f.offset, 0, f.offset + w, 0);
            fogGrad.addColorStop(0, 'transparent');
            fogGrad.addColorStop(0.3, `rgba(${f.color}, 0.3)`);
            fogGrad.addColorStop(0.5, 'transparent');
            fogGrad.addColorStop(0.7, `rgba(${f.color}, 0.2)`);
            fogGrad.addColorStop(1, 'transparent');
            ctx.fillStyle = fogGrad;
            ctx.fillRect(0, h * 0.3, w, h * 0.4);
            ctx.restore();
        }
        
        // === RAIN ===
        ctx.lineCap = 'round';
        for (const drop of this.rainDrops) {
            ctx.beginPath();
            ctx.moveTo(drop.x, drop.y);
            ctx.lineTo(drop.x + this.wind * 0.4, drop.y + drop.length);
            if (drop.hue > 0) {
                ctx.strokeStyle = `hsla(${drop.hue}, ${drop.sat}%, ${drop.light}%, ${drop.opacity})`;
            } else {
                ctx.strokeStyle = `rgba(180, 210, 255, ${drop.opacity})`;
            }
            ctx.lineWidth = drop.thickness;
            ctx.stroke();
        }
        
        // Splashes
        for (const s of this.splashes) {
            ctx.beginPath();
            ctx.ellipse(s.x, s.y, s.radius, s.radius * 0.3, 0, 0, Math.PI * 2);
            ctx.strokeStyle = `hsla(${s.hue}, 80%, 70%, ${s.opacity})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
        }
        
        // === AMBIENT PARTICLES ===
        for (const p of this.ambientParticles) {
            ctx.save();
            ctx.globalAlpha = p.opacity;
            ctx.fillStyle = `hsla(${p.hue}, 100%, 70%, 0.5)`;
            ctx.shadowColor = `hsla(${p.hue}, 100%, 60%, 0.5)`;
            ctx.shadowBlur = p.size * 3;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        
        // === LIGHTNING (occasional) ===
        if (Math.random() > 0.997) {
            ctx.save();
            ctx.globalAlpha = 0.12;
            const lGrad = ctx.createRadialGradient(w * 0.5, h * 0.3, 0, w * 0.5, h * 0.3, w * 0.6);
            lGrad.addColorStop(0, 'rgba(200, 220, 255, 0.3)');
            lGrad.addColorStop(1, 'transparent');
            ctx.fillStyle = lGrad;
            ctx.fillRect(0, 0, w, h);
            ctx.restore();
        }
        
        // === POST-PROCESSING ===
        // Vignette
        const vigGrad = ctx.createRadialGradient(w/2, h/2, w * 0.3, w/2, h/2, w * 0.7);
        vigGrad.addColorStop(0, 'transparent');
        vigGrad.addColorStop(1, 'rgba(0, 0, 0, 0.7)');
        ctx.fillStyle = vigGrad;
        ctx.fillRect(0, 0, w, h);
        
        // Letterbox
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, w, h * 0.07);
        ctx.fillRect(0, h * 0.93, w, h * 0.07);
        
        // Title card (first 3 seconds)
        if (this.time < 3.2) {
            const titleAlpha = this.time < 0.5 ? this.time * 2 : 
                              this.time > 2.5 ? (3.2 - this.time) / 0.7 : 1;
            ctx.save();
            ctx.globalAlpha = titleAlpha;
            ctx.textAlign = 'center';
            ctx.font = 'bold 60px Orbitron, monospace';
            ctx.fillStyle = 'white';
            ctx.shadowColor = '#00d4ff';
            ctx.shadowBlur = 30;
            ctx.fillText('NEON DISTRICT', w/2, h/2);
            ctx.font = '18px Rajdhani, sans-serif';
            ctx.fillStyle = 'rgba(255,255,255,0.5)';
            ctx.shadowBlur = 10;
            ctx.fillText('A CYBERPUNK EXPERIENCE', w/2, h/2 + 40);
            ctx.restore();
        }
        
        // HUD elements
        ctx.save();
        ctx.globalAlpha = 0.5;
        ctx.font = '12px Rajdhani, monospace';
        ctx.fillStyle = '#00d4ff';
        // Top left
        ctx.fillStyle = '#ff0040';
        ctx.fillText('REC ●', 25, h * 0.07 + 25);
        ctx.fillStyle = '#00d4ff';
        ctx.fillText('4K | HDR | 24FPS', 25, h * 0.07 + 42);
        // Top right
        ctx.textAlign = 'right';
        ctx.fillText('CAM 01', w - 25, h * 0.07 + 25);
        ctx.fillText('TRACKING SHOT', w - 25, h * 0.07 + 42);
        // Bottom
        ctx.textAlign = 'left';
        const tc = this.getTimecode();
        ctx.fillText(tc, 25, h * 0.93 - 15);
        ctx.textAlign = 'right';
        ctx.fillText('NEO-TOKYO 2087', w - 25, h * 0.93 - 15);
        ctx.restore();
        
        // Progress bar
        const progress = Math.min(this.time / 10, 1);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(25, h * 0.93 - 5, w - 50, 2);
        const progGrad = ctx.createLinearGradient(25, 0, 25 + (w - 50) * progress, 0);
        progGrad.addColorStop(0, '#00d4ff');
        progGrad.addColorStop(1, '#b400ff');
        ctx.fillStyle = progGrad;
        ctx.fillRect(25, h * 0.93 - 5, (w - 50) * progress, 2);
    }
    
    getTimecode() {
        const totalFrames = Math.floor(this.time * 24);
        const h = Math.floor(totalFrames / (24 * 3600));
        const m = Math.floor((totalFrames % (24 * 3600)) / (24 * 60));
        const s = Math.floor((totalFrames % (24 * 60)) / 24);
        const f = totalFrames % 24;
        return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}:${String(f).padStart(2,'0')}`;
    }
    
    getCanvas() {
        return this.canvas;
    }
}