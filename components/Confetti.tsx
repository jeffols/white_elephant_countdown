import React, { useEffect, useRef } from 'react';

const Confetti: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const particles: any[] = [];
    const particleCount = 200; // Increased count for a denser single pop
    const colors = ['#ef4444', '#ffffff', '#fbbf24', '#3b82f6', '#10b981'];

    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
      particles.push(createParticle(canvas.width, canvas.height, colors));
    }

    function createParticle(w: number, h: number, colors: string[]) {
      return {
        x: w / 2,
        y: h / 2,
        vx: (Math.random() - 0.5) * 40, // Wider spread
        vy: (Math.random() - 0.5) * 40 - 15, // Higher upward velocity for the pop
        size: Math.random() * 10 + 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 15,
        gravity: 0.5, // Slightly heavier gravity for realistic fall
        drag: 0.95,
        delay: Math.random() * 5 // Minimal delay for instant burst
      };
    }

    let animationId: number;
    let frames = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      frames++;
      
      let activeParticles = 0;

      particles.forEach((p) => {
        // If delay passed, update physics
        if (frames > p.delay) {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.vx *= p.drag;
            p.vy *= p.drag;
            p.rotation += p.rotationSpeed;
        }

        // Draw particle if it's waiting or still on screen
        // We only count it as active if it hasn't fallen off the bottom
        if (p.y < canvas.height + 50) {
            activeParticles++;
            
            if (frames > p.delay) {
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
                ctx.restore();
            }
        }
      });

      // Only continue animation loop if there are visible particles
      if (activeParticles > 0) {
        animationId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-50" />;
};

export default Confetti;