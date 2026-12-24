
import React, { useEffect, useRef } from "react";

const AnimatedNeuralBackground = () => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        let width;
        let height;
        let animationId;
        let particles = [];

        const particleCount = 65;

        const resizeCanvas = () => {
            width = canvas.clientWidth;
            height = canvas.clientHeight;

            const dpr = Math.min(window.devicePixelRatio || 1, 2);

            canvas.width = width * dpr;
            canvas.height = height * dpr;

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            particles = Array.from({ length: particleCount }, () => ({
                x: Math.random() * width,
                y: Math.random() * height,
                z: Math.random() * 1,
                vx: (Math.random() - 0.5) * 0.35,
                vy: (Math.random() - 0.5) * 0.35,
                radius: Math.random() * 2 + 1
            }));
        };

        const draw = () => {
            ctx.clearRect(0, 0, width, height);

            particles.forEach((particle, index) => {
                particle.x += particle.vx;
                particle.y += particle.vy;

                if (particle.x < 0 || particle.x > width) {
                    particle.vx *= -1;
                }

                if (particle.y < 0 || particle.y > height) {
                    particle.vy *= -1;
                }

                const depth = 0.35 + particle.z * 0.65;
                const radius = particle.radius * depth;

                particles.slice(index + 1).forEach((other) => {
                    const dx = particle.x - other.x;
                    const dy = particle.y - other.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < 150) {
                        const opacity = (1 - distance / 150) * 0.32;

                        ctx.beginPath();
                        ctx.moveTo(particle.x, particle.y);
                        ctx.lineTo(other.x, other.y);

                        ctx.strokeStyle = `rgba(139, 92, 246, ${opacity})`;
                        ctx.lineWidth = 0.8;
                        ctx.stroke();
                    }
                });

                ctx.beginPath();
                ctx.arc(particle.x, particle.y, radius, 0, Math.PI * 2);

                ctx.fillStyle = "rgba(167, 139, 250, 0.9)";
                ctx.shadowBlur = 12;
                ctx.shadowColor = "#8b5cf6";
                ctx.fill();
                ctx.shadowBlur = 0;
            });

            animationId = requestAnimationFrame(draw);
        };

        resizeCanvas();
        draw();

        window.addEventListener("resize", resizeCanvas);

        return () => {
            cancelAnimationFrame(animationId);
            window.removeEventListener("resize", resizeCanvas);
        };
    }, []);

    return <canvas ref={canvasRef} className="neural-network-canvas" />;
};

export default AnimatedNeuralBackground;
