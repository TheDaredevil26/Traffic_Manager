import React, { useState, useEffect } from 'react';
import './index.css';


export default function CitySyncLanding({ onLaunchSimulation }) {
  const phrases = [
    "Deploy the playbook.",
    "Restore the flow.",
    "Mitigate the queue.",
    "Orchestrate response."
  ];
  
  const [currentPhraseIdx, setCurrentPhraseIdx] = useState(0);
  const [typedText, setTypedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let timer;
    const currentPhrase = phrases[currentPhraseIdx];
    
    if (isDeleting) {
      timer = setTimeout(() => {
        setTypedText(prev => prev.slice(0, -1));
      }, 35); // deleting speed
    } else {
      timer = setTimeout(() => {
        setTypedText(currentPhrase.slice(0, typedText.length + 1));
      }, 75); // typing speed
    }

    if (!isDeleting && typedText === currentPhrase) {
      timer = setTimeout(() => {
        setIsDeleting(true);
      }, 2500); // hold time
    } else if (isDeleting && typedText === "") {
      setIsDeleting(false);
      setCurrentPhraseIdx(prev => (prev + 1) % phrases.length);
    }

    return () => clearTimeout(timer);
  }, [typedText, isDeleting, currentPhraseIdx]);

  useEffect(() => {

    // Set Document title and meta tag for SEO
    document.title = "CitySync Command | AI-Powered Traffic Operations Intelligence";
    
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = "description";
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = "CitySync Command helps metropolitan traffic operations centers forecast cascading disruption impact, map bottlenecks, and deploy automated response playbooks before congestion spreads.";

    const animFrameIds = [];
    const eventListeners = [];

    // Helper: register event listener with auto-cleanup
    const addListener = (target, type, listener, options) => {
      target.addEventListener(type, listener, options);
      eventListeners.push({ target, type, listener });
    };

    // Helper: Setup canvas size with device pixel ratio scaling
    function setupCanvas(canvas) {
      const ctx = canvas.getContext('2d');
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
      
      return { ctx, width: rect.width, height: rect.height };
    }

    // Scroll Reveal Animations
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
      
      addListener(window, 'scroll', revealOnScroll);
      revealOnScroll(); // Initial check
    }

    // Navbar Link Active State Tracking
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
      
      addListener(window, 'scroll', highlightNav);
    }

    // 1. Hero: Congestion Ripple Visualization
    function initRippleVisualization(canvas) {
      const { ctx } = setupCanvas(canvas);
      let ripples = [];
      let frame = 0;
      
      const handleResize = () => {
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * (window.devicePixelRatio || 1);
        canvas.height = rect.height * (window.devicePixelRatio || 1);
        const c = canvas.getContext('2d');
        if (c) c.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
      };
      addListener(window, 'resize', handleResize);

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
        
        ripples.forEach((r) => {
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
        const id = requestAnimationFrame(animate);
        animFrameIds.push(id);
      }
      
      animate();
    }

    // 2. Problem: Cascading Bottleneck Simulation
    function initCascadeVisualization(canvas) {
      const { ctx } = setupCanvas(canvas);
      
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
        
        const id = requestAnimationFrame(animate);
        animFrameIds.push(id);
      }
      
      animate();
    }

    // 3. Intelligence: GNN Nodes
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
        
        const id = requestAnimationFrame(animate);
        animFrameIds.push(id);
      }
      
      animate();
    }

    // 4. Pipeline: Telemetry Pipeline
    function initPipelineVisualization(canvas) {
      const { ctx } = setupCanvas(canvas);
      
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
        
        const id = requestAnimationFrame(animate);
        animFrameIds.push(id);
      }
      
      animate();
    }

    // 5. Trust: Confidence Band Bounding Graph
    function initConfidenceVisualization(canvas) {
      const { ctx } = setupCanvas(canvas);
      
      const count = 25;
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
          const variance = 15 + Math.sin(i * 0.2) * 8;
          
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
        
        const id = requestAnimationFrame(animate);
        animFrameIds.push(id);
      }
      
      animate();
    }

    // 6. Learning: Feedback Loop Animation
    function initLearningVisualization(canvas) {
      const { ctx } = setupCanvas(canvas);
      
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
        
        const id = requestAnimationFrame(animate);
        animFrameIds.push(id);
      }
      
      animate();
    }

    // Bootstrap
    initScrollRevels();
    initNavbarHighlight();
    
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

    // Clean up
    return () => {
      animFrameIds.forEach(id => cancelAnimationFrame(id));
      eventListeners.forEach(({ target, type, listener }) => {
        target.removeEventListener(type, listener);
      });
    };
  }, []);

  const handleLaunchClick = (e) => {
    e.preventDefault();
    if (onLaunchSimulation) {
      onLaunchSimulation();
    }
  };

  return (
    <div className="citysync-landing-wrapper">
      {/* Ambient Gradients in Background */}
      <div className="bg-ambient-glows">
        <div className="glow-1"></div>
        <div className="glow-2"></div>
        <div className="glow-3"></div>
      </div>

      {/* Floating Navigation Pill */}
      <div className="nav-wrapper">
        <nav className="floating-nav">
          <a href="#" className="nav-logo" id="nav-logo-link">
            <div className="logo-dot"></div>
            <span>CITYSYNC <span style={{ fontWeight: 300, opacity: 0.8 }}>COMMAND</span></span>
          </a>
          <div className="nav-links">
            <a href="#overview" className="nav-link active" id="lnk-overview">Overview</a>
            <a href="#architecture" className="nav-link" id="lnk-architecture">Architecture</a>
            <a href="#capabilities" className="nav-link" id="lnk-capabilities">Capabilities</a>
          </div>
          <a href="simulation.html" className="nav-btn" id="nav-launch-btn" onClick={handleLaunchClick}>Launch Simulation</a>
        </nav>
      </div>

      {/* Hero Section */}
      <section className="hero-section" id="overview">
        <span className="hero-label">Next-Generation Traffic Intelligence</span>
        <h1 className="hero-headline text-gradient-primary">
          Predict the cascade.<br />
          <span style={{ display: 'inline-block', minWidth: '320px' }}>
            {typedText}
            <span className="typewriter-cursor">|</span>
          </span>
        </h1>
        <p className="hero-supporting">
          Traffic incidents do not create congestion. <span>Response delays do.</span>
          CitySync helps command centers forecast disruption impact, identify cascading bottlenecks, and deploy the right response before the network breaks down.
        </p>
        <div className="hero-ctas">
          <a href="simulation.html" className="btn-primary" id="hero-cta-launch" onClick={handleLaunchClick}>
            Launch Live Simulation
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </a>
          <a href="#problem" className="btn-secondary" id="hero-cta-explore">Explore Capabilities</a>
        </div>
        
        {/* Ripple Visual Container */}
        <div className="ripple-visualization-container">
          <canvas id="rippleCanvas" className="ripple-canvas"></canvas>
        </div>
      </section>

      <main className="container">
        
        {/* Section 1: Problem */}
        <section className="story-section reveal" id="problem">
          <div className="section-grid">
            <div className="text-block">
              <div className="section-tag">The Problem</div>
              <h2 className="section-title text-gradient-primary">The Cascade Effect</h2>
              <p className="section-desc">
                A single stalled vehicle blocks a lane. Within minutes, backpressure slows down adjacent ramps. Within half an hour, secondary bottlenecks lock down parallel arterials. 
              </p>
              <p className="section-desc" style={{ opacity: 0.85 }}>
                Traditional sensors only tell you what is already jammed. By the time operators notice, congestion has mutated from a local incident into a citywide crisis.
              </p>
              <div className="metrics-subgrid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1.5rem' }}>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.04)' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Discovery Gap</span>
                  <h4 style={{ fontSize: '1.25rem', color: 'var(--accent-red)', fontWeight: 700, marginTop: '0.25rem' }}>14.2 min</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Average time traditional loops take to flag a lane blockage.</p>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.04)' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Spillback Speed</span>
                  <h4 style={{ fontSize: '1.25rem', color: 'var(--accent-amber)', fontWeight: 700, marginTop: '0.25rem' }}>1.8 km/h</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Speed at which physical queue pressure propagates upstream.</p>
                </div>
              </div>
            </div>
            <div className="visual-block">
              <div className="visual-glow-background"></div>
              <div className="visual-canvas-container">
                <canvas id="cascadeCanvas" style={{ width: "100%", height: "100%", display: "block" }}></canvas>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Intelligence */}
        <section className="story-section reveal" id="intelligence">
          <div className="section-grid reverse">
            <div className="text-block">
              <div className="section-tag">Intelligence</div>
              <h2 className="section-title text-gradient-primary">How CitySync Thinks</h2>
              <p className="section-desc">
                CitySync parses real-time cellular telemetry, transit coordinates, loop detectors, and weather forecasts. It projects them onto a spatial-temporal graph neural network (GNN).
              </p>
              <div className="section-list">
                <div className="section-list-item">
                  <div className="list-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                  </div>
                  <div className="list-text">
                    <h4>Proactive Prediction Window</h4>
                    <p>Simulates urban traffic flows up to 90 minutes into the future to identify invisible bottlenecks before they form.</p>
                  </div>
                </div>
                <div className="section-list-item">
                  <div className="list-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
                  </div>
                  <div className="list-text">
                    <h4>Graph Topology Modeling</h4>
                    <p>Maps relationships between intersections to trace congestion leakages and overflow paths.</p>
                  </div>
                </div>
                <div className="section-list-item">
                  <div className="list-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                  </div>
                  <div className="list-text">
                    <h4>Multi-Agent Optimization</h4>
                    <p>Co-optimizes hundreds of independent traffic signals simultaneously, maximizing corridor throughput.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="visual-block">
              <div className="visual-glow-background" style={{ background: "radial-gradient(circle, rgba(139, 92, 246, 0.08) 0%, transparent 70%)" }}></div>
              <div className="visual-canvas-container">
                <canvas id="neuralCanvas" style={{ width: "100%", height: "100%", display: "block" }}></canvas>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Pipeline */}
        <section className="story-section reveal" id="architecture">
          <div className="section-grid">
            <div className="text-block">
              <div className="section-tag">Operations Pipeline</div>
              <h2 className="section-title text-gradient-primary">Telemetry to Action</h2>
              <p className="section-desc">
                Urban intelligence is only valuable if it drives rapid, coordinated operations. CitySync compresses the response loop into four distinct pipeline stages.
              </p>
              <div className="section-list">
                <div className="section-list-item">
                  <div className="list-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
                  </div>
                  <div className="list-text">
                    <h4>1. Continuous Ingestion</h4>
                    <p>Pulls millions of geospatial GPS telemetry updates per second, aggregating lane velocity feeds.</p>
                  </div>
                </div>
                <div className="section-list-item">
                  <div className="list-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>
                  </div>
                  <div className="list-text">
                    <h4>2. Cascade Simulation</h4>
                    <p>Models pressure buildup on adjacent roads. Predicts exactly when gridlock will cross critical thresholds.</p>
                  </div>
                </div>
                <div className="section-list-item">
                  <div className="list-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline></svg>
                  </div>
                  <div className="list-text">
                    <h4>3. Actionable Resolution</h4>
                    <p>Synthesizes adaptive signal offsets, temporary flow reversions, and tactical dispatches.</p>
                  </div>
                </div>
                <div className="section-list-item">
                  <div className="list-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                  </div>
                  <div className="list-text">
                    <h4>4. Dynamic Deployment</h4>
                    <p>Pushes playbooks to digital road signs, field officers, and connected mapping APIs instantly.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="visual-block">
              <div className="visual-glow-background"></div>
              <div className="visual-canvas-container">
                <canvas id="pipelineCanvas" style={{ width: "100%", height: "100%", display: "block" }}></canvas>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Action */}
        <section className="story-section reveal" id="capabilities">
          <div className="section-grid reverse">
            <div className="text-block">
              <div className="section-tag">Actionable Playbooks</div>
              <h2 className="section-title text-gradient-primary">Orchestrate the Response</h2>
              <p className="section-desc">
                Instead of reading dashboard maps and guessing, operators receive clear, ranked response plans. 
              </p>
              <p className="section-desc" style={{ opacity: 0.85 }}>
                Whether shifting dynamic signals, opening emergency shoulders, or broadcasting navigation diversions, CitySync provides a unified control console.
              </p>
            </div>
            <div className="visual-block">
              <div className="visual-glow-background" style={{ background: "radial-gradient(circle, rgba(239, 68, 68, 0.05) 0%, transparent 70%)" }}></div>
              <div className="incident-showcase-wrapper">
                {/* Premium Operational Card */}
                <div className="glass-panel incident-card">
                  <div className="card-glowing-edge"></div>
                  
                  <div className="card-header">
                    <div className="card-title-group">
                      <h3>Vehicle Breakdown</h3>
                      <p>Tumkur Road • Corridor Segment 4B</p>
                    </div>
                    <div className="severity-indicator">
                      <div className="indicator-pulse"></div>
                      <span>SHORT → MEDIUM</span>
                    </div>
                  </div>
                  
                  <div className="metrics-grid">
                    <div className="metric-item">
                      <span className="metric-label">EXPECTED DURATION</span>
                      <span className="metric-val">0.7 <span>hrs</span></span>
                    </div>
                    <div className="metric-item">
                      <span className="metric-label">FORECAST RANGE</span>
                      <span className="metric-val">0.2 - 1.7 <span>hrs</span></span>
                    </div>
                    <div className="metric-item urgency-container">
                      <div className="urgency-header">
                        <span className="metric-label">URGENCY SCORE</span>
                        <span className="metric-val" style={{ fontSize: "1rem", color: "var(--accent-amber)" }}>41 / 100</span>
                      </div>
                      <div className="urgency-bar-track">
                        <div className="urgency-bar-fill"></div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="playbook-container">
                    <div className="playbook-header">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                      <span>Recommended Action</span>
                    </div>
                    <ul className="playbook-actions">
                      <li className="playbook-action-item completed">
                        <div className="action-checkbox">✓</div>
                        <span>Deploy 2 traffic officers to bottleneck site</span>
                      </li>
                      <li className="playbook-action-item completed">
                        <div className="action-checkbox">✓</div>
                        <span>Monitor corridor flow via secondary feeds</span>
                      </li>
                      <li className="playbook-action-item">
                        <div className="action-checkbox"></div>
                        <span>Divert arterials: No diversion required</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Trust */}
        <section className="story-section reveal" id="trust">
          <div className="section-grid">
            <div className="text-block">
              <div className="section-tag">Trust & Bounding</div>
              <h2 className="section-title text-gradient-primary">Failsafe Predictions</h2>
              <p className="section-desc">
                A system that is wrong twice is never used again. CitySync quantifies its own prediction uncertainties. 
              </p>
              <p className="section-desc" style={{ opacity: 0.85 }}>
                Instead of predicting a single timeline, we calculate confidence bounds. Operators see best-case, worst-case, and expected outcomes, ensuring complete operational safety.
              </p>
              <div style={{ display: 'flex', gap: '2rem', marginTop: '2rem', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '1.5rem' }}>
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Coverage Probability</span>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-indigo)', marginTop: '0.2rem' }}>95.2%</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Forecast Horizon</span>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.2rem' }}>90 min</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Update Frequency</span>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-emerald)', marginTop: '0.2rem' }}>30s</div>
                </div>
              </div>
            </div>
            <div className="visual-block">
              <div className="visual-glow-background"></div>
              <div className="visual-canvas-container">
                <canvas id="confidenceCanvas" style={{ width: "100%", height: "100%", display: "block" }}></canvas>
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: Learning */}
        <section className="story-section reveal" id="learning">
          <div className="section-grid reverse">
            <div className="text-block">
              <div className="section-tag">Continuous Learning</div>
              <h2 className="section-title text-gradient-primary">Every Incident Makes Us Smarter</h2>
              <p className="section-desc">
                CitySync doesn't just evaluate traffic; it evaluates its own recommendations. By analyzing operator adjustments, officer arrival times, and road recovery curves, the platform refines its prediction weightings.
              </p>
              <p className="section-desc" style={{ opacity: 0.85 }}>
                The system acts as a digital twin, getting progressively more accurate for your city's specific topology every day.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '2rem', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-blue)' }}></div>
                  <span>Signal Coordination Optimization</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-blue)' }}></div>
                  <span>Incident Clearance Estimation</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-blue)' }}></div>
                  <span>Operator Feedback Adaptation</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-blue)' }}></div>
                  <span>Dynamic Queue Recovery Curves</span>
                </div>
              </div>
            </div>
            <div className="visual-block">
              <div className="visual-glow-background" style={{ background: "radial-gradient(circle, rgba(59, 130, 246, 0.06) 0%, transparent 70%)" }}></div>
              <div className="visual-canvas-container">
                <canvas id="learningCanvas" style={{ width: "100%", height: "100%", display: "block" }}></canvas>
              </div>
            </div>
          </div>
        </section>

        {/* Live Simulation CTA Section */}
        <section className="simulation-cta-section reveal">
          <div className="cta-glow-bg"></div>
          <div className="glass-panel cta-box">
            <h2 className="text-gradient-primary">See the technology in action.</h2>
            <p>Launch our live traffic control simulator to stress-test corridors, trigger artificial incidents, and deploy AI playbooks.</p>
            <a href="simulation.html" className="btn-primary" style={{ fontSize: "1.1rem", padding: "1.2rem 2.8rem" }} id="cta-box-launch" onClick={handleLaunchClick}>
              Launch Interactive Simulator
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </a>
          </div>
        </section>

      </main>
    </div>
  );
}
