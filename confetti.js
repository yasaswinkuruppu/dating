/* ==========================================================================
   CONFETTI & FLOATING HEARTS ENGINE
   Supports background ambient hearts + burst explosion FX
   ========================================================================== */

class ParticleEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.ambientHearts = [];
    this.isBursting = false;
    
    this.resize();
    window.addEventListener('resize', () => this.resize());
    
    this.initAmbientHearts();
    this.animate();
  }
  
  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }
  
  initAmbientHearts() {
    const heartCount = 18;
    for (let i = 0; i < heartCount; i++) {
      this.ambientHearts.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        size: 10 + Math.random() * 18,
        speedY: 0.3 + Math.random() * 0.7,
        speedX: (Math.random() - 0.5) * 0.4,
        opacity: 0.2 + Math.random() * 0.35,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.02,
        color: ['#FF70A6', '#FF9770', '#FFD670', '#E9FF70', '#FF99C8'][Math.floor(Math.random() * 5)]
      });
    }
  }
  
  drawHeart(ctx, x, y, size, color, opacity, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = opacity;
    ctx.fillStyle = color;
    
    ctx.beginPath();
    const topCurveHeight = size * 0.3;
    ctx.moveTo(0, topCurveHeight);
    // top left curve
    ctx.bezierCurveTo(
      -size / 2, -size / 2,
      -size, topCurveHeight,
      0, size
    );
    // top right curve
    ctx.bezierCurveTo(
      size, topCurveHeight,
      size / 2, -size / 2,
      0, topCurveHeight
    );
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  
  burst(x, y, count = 120) {
    const colors = ['#FF1493', '#FF477E', '#FF85A1', '#FFC2D1', '#FFD000', '#FF8500', '#9B5DE5'];
    const shapes = ['heart', 'circle', 'star'];
    
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 12;
      
      this.particles.push({
        x: x || window.innerWidth / 2,
        y: y || window.innerHeight / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (2 + Math.random() * 4), // extra upward momentum
        size: 8 + Math.random() * 14,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.2,
        opacity: 1,
        gravity: 0.25 + Math.random() * 0.15,
        drag: 0.96 + Math.random() * 0.02,
        decay: 0.008 + Math.random() * 0.01
      });
    }
  }
  
  drawStar(ctx, x, y, size, color, opacity, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = opacity;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      ctx.lineTo(Math.cos((18 + i * 72) * Math.PI / 180) * size, -Math.sin((18 + i * 72) * Math.PI / 180) * size);
      ctx.lineTo(Math.cos((54 + i * 72) * Math.PI / 180) * (size / 2), -Math.sin((54 + i * 72) * Math.PI / 180) * (size / 2));
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  
  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Render Ambient Hearts
    for (let h of this.ambientHearts) {
      h.y -= h.speedY;
      h.x += Math.sin(h.y * 0.02) * 0.5 + h.speedX;
      h.rotation += h.rotSpeed;
      
      if (h.y < -30) {
        h.y = this.canvas.height + 20;
        h.x = Math.random() * this.canvas.width;
      }
      
      this.drawHeart(this.ctx, h.x, h.y, h.size, h.color, h.opacity, h.rotation);
    }
    
    // Render Burst Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.vy += p.gravity;
      
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.opacity -= p.decay;
      
      if (p.opacity <= 0 || p.y > this.canvas.height + 50) {
        this.particles.splice(i, 1);
        continue;
      }
      
      if (p.shape === 'heart') {
        this.drawHeart(this.ctx, p.x, p.y, p.size, p.color, p.opacity, p.rotation);
      } else if (p.shape === 'star') {
        this.drawStar(this.ctx, p.x, p.y, p.size, p.color, p.opacity, p.rotation);
      } else {
        this.ctx.save();
        this.ctx.globalAlpha = p.opacity;
        this.ctx.fillStyle = p.color;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
      }
    }
    
    requestAnimationFrame(() => this.animate());
  }
}

// Global instance handle
let globalParticles = null;
document.addEventListener('DOMContentLoaded', () => {
  globalParticles = new ParticleEngine('particle-canvas');
});
