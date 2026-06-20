// index.js - Landing Page Interactive Animations & Canvas Simulations

document.addEventListener('DOMContentLoaded', () => {
    initScrollRevels();
    initNavbarHighlight();
    
    // Initialize Canvas Visualizations
    const rippleCanvas = document.getElementById('rippleCanvas');
    const cascadeCanvas = document.getElementById('cascadeCanvas');
    const neuralCanvas = document.getElementById('neuralCanvas');
    const pipelineCanvas = document.getElementById('pipelineCanvas');
    const confidenceCanvas = document.getElementById('confidenceCanvas');
    const learningCanvas = document.getElementById('learningCanvas');

    if (rippleCanvas) initRippleVisualization(rippleCanvas);
    if (cascadeCanvas) initCascadeVisualization(cascadeCanvas);
    if (neuralCanvas) initNeuralVisualization(neuralCanvas);
    if (pipelineCanvas) initPipelineVisualization(pipelineCanvas);
    if (confidenceCanvas) initConfidenceVisualization(confidenceCanvas);
    if (learningCanvas) initLearningVisualization(learningCanvas);
});

// Helper: Setup canvas size with device pixel ratio scaling to ensure crisp rendering on high-DPI displays
function setupCanvas(canvas) {
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    
    return { ctx, width: rect.width, height: rect.height };
}

// -------------------------------------------------------------
// Scroll Reveal Animations
// -------------------------------------------------------------
function initScrollRevels() {
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealOnScroll = () => {
        const triggerBottom = window.innerHeight * 0.85;
        
        revealElements.forEach(el => {
            const elTop = el.getBoundingClientRect().top;
            if (elTop < triggerBottom) {
                el.classList.add('active');
            }
        });
    };
    
    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll(); // Initial check
}

// -------------------------------------------------------------
// Navbar Link Active State Tracking
// -------------------------------------------------------------
function initNavbarHighlight() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    
    const highlightNav = () => {
        let scrollY = window.pageYOffset;
        
        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 200;
            const sectionId = current.getAttribute('id');
            
            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    };
    
    window.addEventListener('scroll', highlightNav);
}

// -------------------------------------------------------------
// 1. Hero: Congestion Ripple Visualization
// -------------------------------------------------------------
function initRippleVisualization(canvas) {
    const { ctx, width, height } = setupCanvas(canvas);
    let ripples = [];
    let frame = 0;
    
    // Resize handler
    window.addEventListener('resize', () => {
        if (!canvas.isConnected) return;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * (window.devicePixelRatio || 1);
        canvas.height = rect.height * (window.devicePixelRatio || 1);
        canvas.getContext('2d').scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
    });

    function animate() {
        const w = canvas.width / (window.devicePixelRatio || 1);
        const h = canvas.height / (window.devicePixelRatio || 1);
        
        ctx.clearRect(0, 0, w, h);
        
        // Add new ripples periodically
        if (frame % 120 === 0) {
            ripples.push({
                x: w / 2,
                y: h - 50,
                radius: 10,
                maxRadius: Math.max(w, h) * 0.9,
                opacity: 0.45,
                speed: 1.8
            });
        }
        
        ripples.forEach((r, idx) => {
            r.radius += r.speed;
            r.opacity = Math.max(0, 0.45 * (1 - r.radius / r.maxRadius));
            
            // Draw concentric glowing ring
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(99, 102, 241, ${r.opacity})`;
            ctx.lineWidth = 1.5;
            ctx.stroke();
            
            // Draw secondary outer ring
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.radius * 0.85, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(59, 130, 246, ${r.opacity * 0.5})`;
            ctx.lineWidth = 1;
            ctx.stroke();

            // Inner core glow dot
            ctx.beginPath();
            ctx.arc(r.x, r.y, 4, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(99, 102, 241, 0.3)`;
            ctx.fill();
        });
        
        // Filter out completed ripples
        ripples = ripples.filter(r => r.radius < r.maxRadius);
        
        frame++;
        requestAnimationFrame(animate);
    }
    
    animate();
}

// -------------------------------------------------------------
// 2. Problem: Cascading Bottleneck Simulation
// -------------------------------------------------------------
function initCascadeVisualization(canvas) {
    const { ctx, width, height } = setupCanvas(canvas);
    
    // Define a simplified network grid
    const nodes = [
        { id: 0, x: 80, y: 150 },
        { id: 1, x: 220, y: 150 },
        { id: 2, x: 360, y: 150 },
        { id: 3, x: 150, y: 240 },
        { id: 4, x: 290, y: 240 },
        { id: 5, x: 220, y: 60 }
    ];
    
    const links = [
        { from: 0, to: 1, congestion: 0 },
        { from: 1, to: 2, congestion: 0 },
        { from: 0, to: 3, congestion: 0 },
        { from: 3, to: 4, congestion: 0 },
        { from: 4, to: 2, congestion: 0 },
        { from: 1, to: 5, congestion: 0 },
        { from: 5, to: 2, congestion: 0 }
    ];
    
    let timer = 0;
    
    function animate() {
        const w = canvas.width / (window.devicePixelRatio || 1);
        const h = canvas.height / (window.devicePixelRatio || 1);
        ctx.clearRect(0, 0, w, h);
        
        // Incidents logic (cyclical congestion cascading)
        timer = (timer + 1) % 450;
        
        if (timer < 80) {
            // Normal state
            links.forEach(l => l.congestion = 0.05);
        } else if (timer < 180) {
            // Accident triggers at node 0 -> 1 link
            links[0].congestion = Math.min(1, (timer - 80) * 0.02);
        } else if (timer < 280) {
            // Backpressure spreads to links 2 (0->3) and 5 (1->5)
            links[0].congestion = 1;
            links[2].congestion = Math.min(0.8, (timer - 180) * 0.015);
            links[5].congestion = Math.min(0.7, (timer - 180) * 0.012);
        } else if (timer < 380) {
            // Spreads further down the road grid
            links[0].congestion = 1;
            links[2].congestion = 0.8;
            links[5].congestion = 0.7;
            links[3].congestion = Math.min(0.9, (timer - 280) * 0.02);
            links[1].congestion = Math.min(0.75, (timer - 280) * 0.018);
        } else {
            // Fading reset
            const fade = 1 - (timer - 380) / 70;
            links.forEach(l => l.congestion *= fade);
        }
        
        // Draw links
        links.forEach(l => {
            const nFrom = nodes[l.from];
            const nTo = nodes[l.to];
            
            ctx.beginPath();
            ctx.moveTo(nFrom.x, nFrom.y);
            ctx.lineTo(nTo.x, nTo.y);
            
            // Choose color based on congestion
            let color = 'rgba(59, 130, 246, 0.4)'; // Blue/Green normal
            if (l.congestion > 0.8) {
                color = 'rgba(239, 68, 68, 0.85)'; // Red critical
            } else if (l.congestion > 0.4) {
                color = 'rgba(245, 158, 11, 0.7)'; // Orange medium
            } else if (l.congestion > 0.1) {
                color = 'rgba(99, 102, 241, 0.5)'; // Indigo warning
            }
            
            ctx.strokeStyle = color;
            ctx.lineWidth = l.congestion > 0.4 ? 4 : 2.5;
            ctx.stroke();
            
            // Render small animated dots moving on links representing traffic particles
            const speed = 1 - l.congestion * 0.8; // Slow down as congestion grows
            const progress = ((Date.now() / 20) * speed) % 100;
            const px = nFrom.x + (nTo.x - nFrom.x) * (progress / 100);
            const py = nFrom.y + (nTo.y - nFrom.y) * (progress / 100);
            
            ctx.beginPath();
            ctx.arc(px, py, l.congestion > 0.6 ? 3.5 : 2.5, 0, Math.PI * 2);
            ctx.fillStyle = l.congestion > 0.6 ? 'rgba(239, 68, 68, 1)' : 'rgba(255, 255, 255, 0.9)';
            ctx.fill();
        });
        
        // Draw nodes
        nodes.forEach(n => {
            ctx.beginPath();
            ctx.arc(n.x, n.y, 6, 0, Math.PI * 2);
            ctx.fillStyle = '#090f1f';
            ctx.fill();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
        });
        
        // Draw incident warning at breakdown node (link 0 center)
        if (timer >= 80 && timer < 380) {
            const midpointX = (nodes[0].x + nodes[1].x) / 2;
            const midpointY = (nodes[0].y + nodes[1].y) / 2;
            
            ctx.beginPath();
            ctx.arc(midpointX, midpointY, 12 + Math.sin(timer / 4) * 4, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            
            ctx.beginPath();
            ctx.arc(midpointX, midpointY, 4, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(239, 68, 68, 1)';
            ctx.fill();
        }
        
        requestAnimationFrame(animate);
    }
    
    animate();
}

// -------------------------------------------------------------
// 3. Intelligence: GNN (Graph Neural Network) Nodes
// -------------------------------------------------------------
function initNeuralVisualization(canvas) {
    const { ctx, width, height } = setupCanvas(canvas);
    
    // Create points
    const points = [];
    const count = 18;
    for (let i = 0; i < count; i++) {
        points.push({
            x: 60 + Math.random() * (width - 120),
            y: 50 + Math.random() * (height - 100),
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.4,
            radius: 3 + Math.random() * 4,
            pulseOffset: Math.random() * 100
        });
    }
    
    function animate() {
        const w = canvas.width / (window.devicePixelRatio || 1);
        const h = canvas.height / (window.devicePixelRatio || 1);
        ctx.clearRect(0, 0, w, h);
        
        // Update & Draw connections
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.08)';
        ctx.lineWidth = 1;
        
        for (let i = 0; i < count; i++) {
            for (let j = i + 1; j < count; j++) {
                const dist = Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
                if (dist < 100) {
                    ctx.beginPath();
                    ctx.moveTo(points[i].x, points[i].y);
                    ctx.lineTo(points[j].x, points[j].y);
                    ctx.strokeStyle = `rgba(99, 102, 241, ${0.15 * (1 - dist / 100)})`;
                    ctx.stroke();
                }
            }
        }
        
        // Draw points
        points.forEach(p => {
            // Move points
            p.x += p.vx;
            p.y += p.vy;
            
            // Bounce
            if (p.x < 20 || p.x > w - 20) p.vx *= -1;
            if (p.y < 20 || p.y > h - 20) p.vy *= -1;
            
            // Pulse size
            const size = p.radius + Math.sin(Date.now() / 400 + p.pulseOffset) * 1.5;
            
            // Halo glow
            ctx.beginPath();
            ctx.arc(p.x, p.y, size * 2.5, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(59, 130, 246, 0.05)';
            ctx.fill();
            
            // Core
            ctx.beginPath();
            ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(99, 102, 241, 0.8)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
        });
        
        requestAnimationFrame(animate);
    }
    
    animate();
}

// -------------------------------------------------------------
// 4. Pipeline: Telemetry Pipeline
// -------------------------------------------------------------
function initPipelineVisualization(canvas) {
    const { ctx, width, height } = setupCanvas(canvas);
    
    const stages = [
        { label: 'INGEST', desc: 'Cellular telemetry', x: 0.15 },
        { label: 'SIMULATE', desc: 'Cascade bottleneck', x: 0.38 },
        { label: 'RESOLVE', desc: 'AI playbook', x: 0.62 },
        { label: 'DEPLOY', desc: 'Active execution', x: 0.85 }
    ];
    
    let waveOffset = 0;
    
    function animate() {
        const w = canvas.width / (window.devicePixelRatio || 1);
        const h = canvas.height / (window.devicePixelRatio || 1);
        ctx.clearRect(0, 0, w, h);
        
        const cy = h / 2 - 20;
        
        // Draw Connecting pipeline tube
        ctx.beginPath();
        ctx.moveTo(w * 0.08, cy);
        ctx.lineTo(w * 0.92, cy);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 8;
        ctx.stroke();
        
        // Flow wave animation
        waveOffset = (waveOffset + 0.8) % (w * 0.84);
        const pulseX = w * 0.08 + waveOffset;
        
        // Draw pulsing flow on pipeline
        const grad = ctx.createLinearGradient(pulseX - 60, cy, pulseX + 60, cy);
        grad.addColorStop(0, 'rgba(99, 102, 241, 0)');
        grad.addColorStop(0.5, 'rgba(59, 130, 246, 0.8)');
        grad.addColorStop(1, 'rgba(99, 102, 241, 0)');
        
        ctx.beginPath();
        ctx.moveTo(w * 0.08, cy);
        ctx.lineTo(w * 0.92, cy);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 4;
        ctx.stroke();
        
        // Draw stages
        stages.forEach(s => {
            const sx = w * s.x;
            const isHighlighted = Math.abs(pulseX - sx) < 80;
            
            // Stage node circular glow
            ctx.beginPath();
            ctx.arc(sx, cy, isHighlighted ? 12 : 8, 0, Math.PI * 2);
            ctx.fillStyle = isHighlighted ? 'rgba(99, 102, 241, 0.3)' : 'rgba(7, 11, 20, 0.8)';
            ctx.fill();
            ctx.strokeStyle = isHighlighted ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.2)';
            ctx.lineWidth = 2;
            ctx.stroke();
            
            // Text values
            ctx.font = 'bold 11px Inter, sans-serif';
            ctx.fillStyle = isHighlighted ? 'rgba(255,255,255,1)' : 'rgba(255,255,255,0.4)';
            ctx.textAlign = 'center';
            ctx.fillText(s.label, sx, cy + 30);
            
            ctx.font = '500 9px Inter, sans-serif';
            ctx.fillStyle = isHighlighted ? 'rgba(99, 102, 241, 0.9)' : 'rgba(255,255,255,0.2)';
            ctx.fillText(s.desc, sx, cy + 45);
        });
        
        requestAnimationFrame(animate);
    }
    
    animate();
}

// -------------------------------------------------------------
// 5. Trust: Confidence Band Bounding Graph
// -------------------------------------------------------------
function initConfidenceVisualization(canvas) {
    const { ctx, width, height } = setupCanvas(canvas);
    
    const points = [];
    const count = 25;
    for (let i = 0; i < count; i++) {
        points.push({
            x: i,
            val: 50 + Math.sin(i * 0.4) * 20 + Math.random() * 5
        });
    }
    
    let timer = 0;
    
    function animate() {
        const w = canvas.width / (window.devicePixelRatio || 1);
        const h = canvas.height / (window.devicePixelRatio || 1);
        ctx.clearRect(0, 0, w, h);
        
        timer += 0.05;
        
        // Grid lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
        ctx.lineWidth = 1;
        for (let i = 1; i < 5; i++) {
            const gy = (h / 5) * i;
            ctx.beginPath();
            ctx.moveTo(30, gy);
            ctx.lineTo(w - 30, gy);
            ctx.stroke();
        }
        
        const pxRange = w - 60;
        const xStep = pxRange / (count - 1);
        
        // Confidence band paths (top & bottom bounds)
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
            const x = 30 + i * xStep;
            const baseVal = 70 + Math.sin(i * 0.3 + timer) * 25 + Math.cos(i * 0.5) * 8;
            const variance = 15 + Math.sin(i * 0.2) * 8; // variance changes along time
            
            const py = h - (baseVal + variance) * (h / 140);
            
            if (i === 0) ctx.moveTo(x, py);
            else ctx.lineTo(x, py);
        }
        
        for (let i = count - 1; i >= 0; i--) {
            const x = 30 + i * xStep;
            const baseVal = 70 + Math.sin(i * 0.3 + timer) * 25 + Math.cos(i * 0.5) * 8;
            const variance = 15 + Math.sin(i * 0.2) * 8;
            
            const py = h - (baseVal - variance) * (h / 140);
            ctx.lineTo(x, py);
        }
        
        ctx.fillStyle = 'rgba(99, 102, 241, 0.06)';
        ctx.fill();
        
        // Confidence band border lines
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
            const x = 30 + i * xStep;
            const baseVal = 70 + Math.sin(i * 0.3 + timer) * 25 + Math.cos(i * 0.5) * 8;
            const variance = 15 + Math.sin(i * 0.2) * 8;
            const py = h - (baseVal + variance) * (h / 140);
            
            if (i === 0) ctx.moveTo(x, py);
            else ctx.lineTo(x, py);
        }
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.25)';
        ctx.lineWidth = 1;
        ctx.stroke();
        
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
            const x = 30 + i * xStep;
            const baseVal = 70 + Math.sin(i * 0.3 + timer) * 25 + Math.cos(i * 0.5) * 8;
            const variance = 15 + Math.sin(i * 0.2) * 8;
            const py = h - (baseVal - variance) * (h / 140);
            
            if (i === 0) ctx.moveTo(x, py);
            else ctx.lineTo(x, py);
        }
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.25)';
        ctx.stroke();
        
        // Central Predicted Flow Line
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
            const x = 30 + i * xStep;
            const baseVal = 70 + Math.sin(i * 0.3 + timer) * 25 + Math.cos(i * 0.5) * 8;
            const py = h - baseVal * (h / 140);
            
            if (i === 0) ctx.moveTo(x, py);
            else ctx.lineTo(x, py);
        }
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        
        // Dot at current forecasting front
        const currentFrontIdx = Math.floor(count * 0.6);
        const fx = 30 + currentFrontIdx * xStep;
        const fy = h - (70 + Math.sin(currentFrontIdx * 0.3 + timer) * 25 + Math.cos(currentFrontIdx * 0.5) * 8) * (h / 140);
        
        ctx.beginPath();
        ctx.arc(fx, fy, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.strokeStyle = 'rgba(59, 130, 246, 1)';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        requestAnimationFrame(animate);
    }
    
    animate();
}

// -------------------------------------------------------------
// 6. Learning: Feedback Loop Animation
// -------------------------------------------------------------
function initLearningVisualization(canvas) {
    const { ctx, width, height } = setupCanvas(canvas);
    
    function animate() {
        const w = canvas.width / (window.devicePixelRatio || 1);
        const h = canvas.height / (window.devicePixelRatio || 1);
        ctx.clearRect(0, 0, w, h);
        
        const cx = w / 2;
        const cy = h / 2;
        const radius = Math.min(w, h) * 0.3;
        
        // Draw the circular loop path
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.lineWidth = 8;
        ctx.stroke();
        
        // Rotating flow indicators
        const time = Date.now() / 1500;
        
        ctx.beginPath();
        ctx.arc(cx, cy, radius, time, time + Math.PI * 0.5);
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.7)';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        ctx.beginPath();
        ctx.arc(cx, cy, radius, time + Math.PI, time + Math.PI * 1.5);
        ctx.strokeStyle = 'rgba(167, 139, 250, 0.7)';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // Loop Nodes (Data Ingestion, AI Forecast, Deployment Feedback, Optimization)
        const nodes = [
            { label: 'DATA', angle: 0 },
            { label: 'FORECAST', angle: Math.PI / 2 },
            { label: 'PLAYBOOK', angle: Math.PI },
            { label: 'REINFORCE', angle: (3 * Math.PI) / 2 }
        ];
        
        nodes.forEach(n => {
            const nx = cx + Math.cos(n.angle + time * 0.3) * radius;
            const ny = cy + Math.sin(n.angle + time * 0.3) * radius;
            
            // Draw Node Dot
            ctx.beginPath();
            ctx.arc(nx, ny, 6, 0, Math.PI * 2);
            ctx.fillStyle = '#070b14';
            ctx.fill();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            
            // Label
            ctx.font = 'bold 9px Inter, sans-serif';
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.textAlign = 'center';
            ctx.fillText(n.label, nx, ny - 12);
        });
        
        // Center text (System accuracy indicator)
        ctx.font = 'bold 12px JetBrains Mono, monospace';
        ctx.fillStyle = 'rgba(99, 102, 241, 1)';
        ctx.textAlign = 'center';
        ctx.fillText('Twin Drift', cx, cy - 8);
        
        ctx.font = '500 10px Inter, sans-serif';
        ctx.fillStyle = '#fff';
        const progressVal = (96.4 + Math.sin(Date.now() / 1000) * 0.2).toFixed(1);
        ctx.fillText(`${progressVal}% Acc`, cx, cy + 12);
        
        requestAnimationFrame(animate);
    }
    
    animate();
}
