/* ============================================
   DOGE MEME GENERATOR — Script
   ============================================ */

class MemeGenerator {
    constructor() {
        this.canvas = document.getElementById('memeCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // State
        this.currentImage = null;
        this.currentImageName = 'Корги';
        this.topText = '';
        this.bottomText = '';
        this.fontFamily = 'Impact';
        this.fontSize = 42;
        this.textColor = '#FFFFFF';
        this.strokeColor = '#000000';
        this.imageLoaded = false;
        
        // Image cache
        this.imageCache = {};
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.loadImage(document.querySelector('.image-option.selected').dataset.img);
        this.render();
    }
    
    bindEvents() {
        // Image selection
        document.querySelectorAll('.image-option').forEach(option => {
            option.addEventListener('click', () => {
                document.querySelectorAll('.image-option').forEach(o => o.classList.remove('selected'));
                option.classList.add('selected');
                this.currentImageName = option.dataset.name;
                document.getElementById('memeName').textContent = this.currentImageName;
                this.loadImage(option.dataset.img);
            });
        });
        
        // Text inputs
        document.getElementById('topText').addEventListener('input', (e) => {
            this.topText = e.target.value.toUpperCase();
            this.render();
        });
        
        document.getElementById('bottomText').addEventListener('input', (e) => {
            this.bottomText = e.target.value.toUpperCase();
            this.render();
        });
        
        // Font select
        document.getElementById('fontSelect').addEventListener('change', (e) => {
            this.fontFamily = e.target.value;
            this.render();
        });
        
        // Font size
        const fontRange = document.getElementById('fontSize');
        fontRange.addEventListener('input', (e) => {
            this.fontSize = parseInt(e.target.value);
            document.getElementById('fontSizeValue').textContent = this.fontSize + 'px';
            this.render();
        });
        
        // Text color
        document.querySelectorAll('.color-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.textColor = btn.dataset.color;
                this.render();
            });
        });
        
        // Stroke color
        document.querySelectorAll('.stroke-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.stroke-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.strokeColor = btn.dataset.stroke;
                this.render();
            });
        });
        
        // Template buttons
        document.querySelectorAll('.template-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const top = btn.dataset.top;
                const bottom = btn.dataset.bottom;
                document.getElementById('topText').value = top;
                document.getElementById('bottomText').value = bottom;
                this.topText = top.toUpperCase();
                this.bottomText = bottom.toUpperCase();
                this.render();
            });
        });
        
        // Download
        document.getElementById('downloadBtn').addEventListener('click', () => {
            this.downloadMeme();
        });
        
        // Random meme
        document.getElementById('randomBtn').addEventListener('click', () => {
            this.generateRandom();
        });
    }
    
    loadImage(url) {
        if (this.imageCache[url]) {
            this.currentImage = this.imageCache[url];
            this.imageLoaded = true;
            this.render();
            return;
        }
        
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            this.imageCache[url] = img;
            this.currentImage = img;
            this.imageLoaded = true;
            this.render();
        };
        img.onerror = () => {
            console.error('Failed to load image:', url);
            // Create placeholder
            this.createPlaceholder();
        };
        img.src = url;
    }
    
    createPlaceholder() {
        const canvas = document.createElement('canvas');
        canvas.width = 800;
        canvas.height = 800;
        const ctx = canvas.getContext('2d');
        
        // Gradient background
        const grad = ctx.createLinearGradient(0, 0, 800, 800);
        grad.addColorStop(0, '#ff6b35');
        grad.addColorStop(1, '#ffd700');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 800, 800);
        
        // Dog emoji
        ctx.font = '200px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🐕', 400, 400);
        
        const img = new Image();
        img.src = canvas.toDataURL();
        img.onload = () => {
            this.currentImage = img;
            this.imageLoaded = true;
            this.render();
        };
    }
    
    render() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;
        
        // Clear
        ctx.clearRect(0, 0, w, h);
        
        // Draw image
        if (this.imageLoaded && this.currentImage) {
            // Cover fit
            const imgRatio = this.currentImage.width / this.currentImage.height;
            const canvasRatio = w / h;
            let drawW, drawH, drawX, drawY;
            
            if (imgRatio > canvasRatio) {
                drawH = h;
                drawW = h * imgRatio;
                drawX = (w - drawW) / 2;
                drawY = 0;
            } else {
                drawW = w;
                drawH = w / imgRatio;
                drawX = 0;
                drawY = (h - drawH) / 2;
            }
            
            ctx.drawImage(this.currentImage, drawX, drawY, drawW, drawH);
        } else {
            // Loading placeholder
            ctx.fillStyle = '#333';
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = '#666';
            ctx.font = '24px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('Загрузка изображения...', w/2, h/2);
        }
        
        // Draw text
        this.drawText(ctx, w, h);
    }
    
    drawText(ctx, w, h) {
        const font = this.fontFamily;
        const size = this.fontSize;
        const padding = 30;
        
        ctx.font = `bold ${size}px "${font}", Impact, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = this.textColor;
        
        if (this.strokeColor !== 'none') {
            ctx.strokeStyle = this.strokeColor;
            ctx.lineWidth = Math.max(3, size / 10);
            ctx.lineJoin = 'round';
        }
        
        // Top text
        if (this.topText) {
            const lines = this.wrapText(ctx, this.topText, w - padding * 2);
            const lineHeight = size * 1.2;
            const startY = padding + size;
            
            lines.forEach((line, i) => {
                const y = startY + i * lineHeight;
                if (this.strokeColor !== 'none') {
                    ctx.strokeText(line, w / 2, y);
                }
                ctx.fillText(line, w / 2, y);
            });
        }
        
        // Bottom text
        if (this.bottomText) {
            const lines = this.wrapText(ctx, this.bottomText, w - padding * 2);
            const lineHeight = size * 1.2;
            const totalHeight = lines.length * lineHeight;
            const startY = h - padding - totalHeight + size;
            
            lines.forEach((line, i) => {
                const y = startY + i * lineHeight;
                if (this.strokeColor !== 'none') {
                    ctx.strokeText(line, w / 2, y);
                }
                ctx.fillText(line, w / 2, y);
            });
        }
    }
    
    wrapText(ctx, text, maxWidth) {
        const words = text.split(' ');
        const lines = [];
        let currentLine = '';
        
        for (const word of words) {
            const testLine = currentLine ? currentLine + ' ' + word : word;
            const metrics = ctx.measureText(testLine);
            
            if (metrics.width > maxWidth && currentLine) {
                lines.push(currentLine);
                currentLine = word;
            } else {
                currentLine = testLine;
            }
        }
        
        if (currentLine) {
            lines.push(currentLine);
        }
        
        return lines;
    }
    
    downloadMeme() {
        // Create export canvas at full resolution
        const exportCanvas = document.getElementById('exportCanvas');
        const exportCtx = exportCanvas.getContext('2d');
        exportCanvas.width = 800;
        exportCanvas.height = 800;
        
        // Draw image
        if (this.imageLoaded && this.currentImage) {
            const w = 800, h = 800;
            const imgRatio = this.currentImage.width / this.currentImage.height;
            const canvasRatio = w / h;
            let drawW, drawH, drawX, drawY;
            
            if (imgRatio > canvasRatio) {
                drawH = h;
                drawW = h * imgRatio;
                drawX = (w - drawW) / 2;
                drawY = 0;
            } else {
                drawW = w;
                drawH = w / imgRatio;
                drawX = 0;
                drawY = (h - drawH) / 2;
            }
            
            exportCtx.drawImage(this.currentImage, drawX, drawY, drawW, drawH);
        }
        
        // Draw text
        this.drawText(exportCtx, 800, 800);
        
        // Download
        try {
            const link = document.createElement('a');
            link.download = `doge-meme-${this.currentImageName.toLowerCase()}-${Date.now()}.png`;
            link.href = exportCanvas.toDataURL('image/png');
            link.click();
            this.showToast('✅ Мем сохранён! Проверь папку Загрузки');
        } catch (e) {
            // Fallback: open in new tab
            const dataUrl = exportCanvas.toDataURL('image/png');
            const newWindow = window.open();
            if (newWindow) {
                newWindow.document.write(`
                    <html>
                    <head><title>Твой мем — ${this.currentImageName}</title></head>
                    <body style="margin:0;background:#111;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;">
                        <h2 style="color:white;font-family:sans-serif;margin-bottom:20px;">Правый клик → Сохранить картинку как...</h2>
                        <img src="${dataUrl}" style="max-width:90vw;max-height:80vh;border-radius:10px;box-shadow:0 0 30px rgba(0,0,0,0.5);">
                        <p style="color:#888;margin-top:20px;font-family:sans-serif;">Или нажми Ctrl+S чтобы сохранить страницу</p>
                    </body>
                    </html>
                `);
            }
            this.showToast('📎 Мем открыт в новой вкладке — сохрани через правый клик');
        }
    }
    
    generateRandom() {
        const randomTexts = [
            { top: 'КОГДА ПОНЯЛ ЧТО ЗАВТРА ПОНЕДЕЛЬНИК', bottom: 'МОЁ ЛИЦО СЕЙЧАС:' },
            { top: 'Я: ЛОЖУСЬ СПАТЬ В 10', bottom: 'Я В 3 ЧАСА НОЧИ: *СМОТРЮ МЕМЫ* 🐕' },
            { top: 'КОГДА ХОЗЯИН СКАЗАЛ "ГУЛЯТЬ"', bottom: 'Я УЖЕ У ДВЕРИ 🚪' },
            { top: 'МОЙ МОЗГ: МЫ ГОЛОДАЕМ', bottom: 'МОЙ ЖИВОТ: *ЕМ 5-Й БУРГЕР* 🍔' },
            { top: 'НАЧАЛЬНИК: ЭТО МОЖНО СДЕЛАТЬ ЗА 5 МИНУТ', bottom: 'Я ЧЕРЕЗ 5 ЧАСОВ: ЕЩЁ НЕ НАЧАЛ 💀' },
            { top: 'КОГДА УВИДЕЛ СЧЁТ ЗА КОММУНАЛКУ', bottom: 'Я: *ПРЕТВОРЯЮСЬ ЧТО НЕ ВИЖУ* 👀' },
            { top: 'ДИЕТА НАЧАЛАСЬ В ПОНЕДЕЛЬНИК', bottom: 'СЕГОДНЯ СРЕДА, Я УЖЕ СДАЛСЯ 🍕' },
            { top: 'КОГДА ОТПРАВИЛ СООБЩЕНИЕ НЕ ТУДА', bottom: 'МОЙ МОЗГ: *ПАНИКА* 😱' },
            { top: 'Я: СЕГОДНЯ ПРОДУКТИВНЫЙ ДЕНЬ', bottom: 'Я ЧЕРЕЗ 5 МИНУТ: *ЛЕЖУ НА ДИВАНЕ* 🛋️' },
            { top: 'КОГДА ЗАБЫЛ ПАРОЛЬ', bottom: 'СБРОСИЛ. ЗАБЫЛ НОВЫЙ. ПОВТОРИТЬ 💀' },
            { top: 'БУДИЛЬНИК: 7:00', bottom: 'Я: *ЕЩЁ 5 МИНУТОЧЕК* 😴' },
            { top: 'КОГДА НАШЁЛ ДЕНЬГИ В СТАРОЙ КУРТКЕ', bottom: 'Я: *БОГАЧ* 💰' },
        ];
        
        // Random image
        const images = document.querySelectorAll('.image-option');
        const randomImg = images[Math.floor(Math.random() * images.length)];
        
        // Random text
        const randomText = randomTexts[Math.floor(Math.random() * randomTexts.length)];
        
        // Random font
        const fonts = ['Impact', 'Bangers', 'Permanent Marker', 'Press Start 2P', 'Comic Neue'];
        const randomFont = fonts[Math.floor(Math.random() * fonts.length)];
        
        // Random size
        const randomSize = Math.floor(Math.random() * 20) + 32;
        
        // Random color
        const colors = ['#FFFFFF', '#FFFF00', '#FF0000', '#00FF00', '#00BFFF', '#FF69B4'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        
        // Apply
        document.querySelectorAll('.image-option').forEach(o => o.classList.remove('selected'));
        randomImg.classList.add('selected');
        this.currentImageName = randomImg.dataset.name;
        document.getElementById('memeName').textContent = this.currentImageName;
        this.loadImage(randomImg.dataset.img);
        
        document.getElementById('topText').value = randomText.top;
        document.getElementById('bottomText').value = randomText.bottom;
        this.topText = randomText.top.toUpperCase();
        this.bottomText = randomText.bottom.toUpperCase();
        
        document.getElementById('fontSelect').value = randomFont;
        this.fontFamily = randomFont;
        
        document.getElementById('fontSize').value = randomSize;
        document.getElementById('fontSizeValue').textContent = randomSize + 'px';
        this.fontSize = randomSize;
        
        document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
        document.querySelector(`.color-btn[data-color="${randomColor}"]`).classList.add('active');
        this.textColor = randomColor;
        
        this.render();
        this.showToast('🎲 Случайный мем создан!');
    }
    
    showToast(message) {
        // Remove existing toast
        const existing = document.querySelector('.toast');
        if (existing) existing.remove();
        
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        document.body.appendChild(toast);
        
        // Show
        requestAnimationFrame(() => {
            toast.classList.add('show');
        });
        
        // Hide after 3 seconds
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    new MemeGenerator();
});