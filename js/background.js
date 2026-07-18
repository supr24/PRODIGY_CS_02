/* -----------------------------------------------------------------
   iCrypt – Subtle Particle‑Field Background Animation
   ----------------------------------------------------------------- */
(() => {
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas.getContext('2d');
    let width, height;
    const particles = [];
    const COUNT = 60;
    const MAX_SPEED = 0.4;
    const RADIUS = 2.4;

    // Resize canvas to viewport size
    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    class Particle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * MAX_SPEED;
            this.vy = (Math.random() - 0.5) * MAX_SPEED;
            this.opacity = Math.random() * 0.4 + 0.2;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < 0 || this.x > width) this.vx *= -1;
            if (this.y < 0 || this.y > height) this.vy *= -1;
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, RADIUS, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(180,180,210,${this.opacity})`;
            ctx.fill();
        }
    }

    for (let i = 0; i < COUNT; i++) particles.push(new Particle());

    function animate() {
        ctx.clearRect(0, 0, width, height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animate);
    }
    animate();
})();