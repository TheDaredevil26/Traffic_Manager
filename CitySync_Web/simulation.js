// simulation.js - Operations Console Engine

document.addEventListener('DOMContentLoaded', () => {
    initSimulation();
});

function initSimulation() {
    // -------------------------------------------------------------
    // Core Simulation State
    // -------------------------------------------------------------
    const state = {
        incidents: [
            {
                id: 'inc-1',
                type: 'Vehicle Breakdown',
                location: 'Tumkur Road (Seg 4B)',
                roadId: 'road-tumkur-b',
                severity: 'medium',
                expectedDuration: 0.7,
                forecastRange: '0.2 - 1.7',
                urgency: 41,
                strategy: 'Playbook Delta-4: Signal Offsets & Shoulder',
                status: 'Unmitigated',
                steps: [
                    { id: 'step-1', text: 'Recalibrate signal offsets on Segments 4A & 4C (+12s green phase)', done: false },
                    { id: 'step-2', text: 'Open emergency shoulder lanes on Tumkur Rd Northbound', done: false },
                    { id: 'step-3', text: 'Deploy 2 traffic response officers for clearance vehicle dispatch', done: false }
                ]
            },
            {
                id: 'inc-2',
                type: 'Minor Flooding',
                location: 'Outer Ring Road (Seg 1A)',
                roadId: 'road-orr-a',
                severity: 'high',
                expectedDuration: 2.8,
                forecastRange: '1.5 - 4.0',
                urgency: 72,
                strategy: 'Playbook Sigma-2: Tidal Flow & Diversion',
                status: 'Unmitigated',
                steps: [
                    { id: 'step-1', text: 'Initiate dynamic tidal flow lanes on Segment 1B', done: false },
                    { id: 'step-2', text: 'Divert heavy trucks to Outer Bypass bypass segment', done: false },
                    { id: 'step-3', text: 'Adjust stormwater discharge pumps at Junction 12', done: false }
                ]
            }
        ],
        selectedIncidentId: null,
        activeIncidentRoadId: null,
        congestionCascadeLevel: 0, // 0 to 1 (how much it has spread)
        isDeploying: false,
        isMitigated: false,
        
        // Base system telemetry
        telemetry: {
            cascadeRisk: 4,
            avgVelocity: 42,
            activeJams: 1,
            signalDelay: 2.1
        }
    };

    // -------------------------------------------------------------
    // Map Topology Definition
    // -------------------------------------------------------------
    // Defining 2D coordinates for city corridors
    const mapTopology = {
        nodes: {
            'n0': { x: 100, y: 100, label: 'Jct 1 (West)' },
            'n1': { x: 250, y: 100, label: 'Jct 2 (Central)' },
            'n2': { x: 450, y: 100, label: 'Jct 3 (East)' },
            'n3': { x: 600, y: 100, label: 'Jct 4 (Airport)' },
            'n4': { x: 100, y: 250, label: 'Jct 5 (Industrial)' },
            'n5': { x: 250, y: 250, label: 'Jct 6 (CBD)' },
            'n6': { x: 450, y: 250, label: 'Jct 7 (Tech Park)' },
            'n7': { x: 600, y: 250, label: 'Jct 8 (Airport S)' },
            'n8': { x: 250, y: 400, label: 'Jct 9 (South)' },
            'n9': { x: 450, y: 400, label: 'Jct 10 (Residential)' }
        },
        roads: [
            { id: 'road-tumkur-a', name: 'Tumkur Road (Seg 4A)', from: 'n0', to: 'n1', normalSpeed: 50, speed: 50, particles: [] },
            { id: 'road-tumkur-b', name: 'Tumkur Road (Seg 4B)', from: 'n1', to: 'n2', normalSpeed: 50, speed: 50, particles: [] },
            { id: 'road-tumkur-c', name: 'Tumkur Road (Seg 4C)', from: 'n2', to: 'n3', normalSpeed: 55, speed: 55, particles: [] },
            
            { id: 'road-orr-a', name: 'Outer Ring Road (Seg 1A)', from: 'n0', to: 'n4', normalSpeed: 45, speed: 45, particles: [] },
            { id: 'road-orr-b', name: 'Outer Ring Road (Seg 1B)', from: 'n4', to: 'n5', normalSpeed: 45, speed: 45, particles: [] },
            { id: 'road-orr-c', name: 'Outer Ring Road (Seg 1C)', from: 'n5', to: 'n8', normalSpeed: 40, speed: 40, particles: [] },
            
            { id: 'road-cbd-express', name: 'CBD Expressway', from: 'n1', to: 'n5', normalSpeed: 60, speed: 60, particles: [] },
            { id: 'road-tech-a', name: 'Tech Corridor (Seg 2A)', from: 'n5', to: 'n6', normalSpeed: 48, speed: 48, particles: [] },
            { id: 'road-tech-b', name: 'Tech Corridor (Seg 2B)', from: 'n6', to: 'n7', normalSpeed: 48, speed: 48, particles: [] },
            
            { id: 'road-bypass-a', name: 'Bypass Seg A', from: 'n2', to: 'n6', normalSpeed: 55, speed: 55, particles: [] },
            { id: 'road-bypass-b', name: 'Bypass Seg B', from: 'n6', to: 'n9', normalSpeed: 50, speed: 50, particles: [] },
            { id: 'road-south-connect', name: 'South Arterial', from: 'n8', to: 'n9', normalSpeed: 38, speed: 38, particles: [] }
        ]
    };

    // Initialize particles on roads
    mapTopology.roads.forEach(r => {
        const count = 8;
        for (let i = 0; i < count; i++) {
            r.particles.push({
                progress: (i / count) + Math.random() * 0.05
            });
        }
    });

    // -------------------------------------------------------------
    // UI Elements
    // -------------------------------------------------------------
    const incidentsFeed = document.getElementById('incidents-feed-list');
    const playbookDefaultMsg = document.getElementById('playbook-default-msg');
    const playbookDetails = document.getElementById('playbook-details');
    const activeStrategyLbl = document.getElementById('lbl-active-strategy');
    const playbookStepsList = document.getElementById('playbook-steps-list');
    const deployBtn = document.getElementById('btn-deploy-response');
    
    // Telemetry Values
    const cascadeRiskVal = document.getElementById('val-cascade-risk');
    const avgVelocityVal = document.getElementById('val-avg-velocity');
    const activeJamsVal = document.getElementById('val-active-jams');
    const signalDelayVal = document.getElementById('val-signal-delay');

    // Canvas elements
    const trafficMapCanvas = document.getElementById('trafficMapCanvas');
    const forecastChart = document.getElementById('forecastChart');

    // -------------------------------------------------------------
    // Rendering Incidents Feed
    // -------------------------------------------------------------
    function renderIncidentsFeed() {
        incidentsFeed.innerHTML = '';
        state.incidents.forEach(inc => {
            const card = document.createElement('div');
            card.className = `feed-card ${inc.severity === 'high' ? 'danger' : 'warning'} ${state.selectedIncidentId === inc.id ? 'active' : ''}`;
            
            card.innerHTML = `
                <div class="feed-card-header">
                    <span class="feed-card-title">${inc.type}</span>
                    <span class="feed-card-status" style="color: ${inc.status === 'Mitigated' ? 'var(--accent-emerald)' : (inc.severity === 'high' ? 'var(--accent-red)' : 'var(--accent-amber)')}">
                        ${inc.status}
                    </span>
                </div>
                <div style="font-size: 0.8rem; margin: 0.25rem 0;">${inc.location}</div>
                <div class="feed-card-header feed-card-meta">
                    <span>Urgency: ${inc.urgency}/100</span>
                    <span>${inc.expectedDuration} hrs</span>
                </div>
            `;
            
            card.addEventListener('click', () => selectIncident(inc.id));
            incidentsFeed.appendChild(card);
        });
    }

    // -------------------------------------------------------------
    // Select Incident
    // -------------------------------------------------------------
    function selectIncident(id) {
        state.selectedIncidentId = id;
        const inc = state.incidents.find(i => i.id === id);
        
        if (inc) {
            state.activeIncidentRoadId = inc.roadId;
            state.congestionCascadeLevel = inc.status === 'Mitigated' ? 0 : 0.2; // trigger spread if unmitigated
            state.isMitigated = inc.status === 'Mitigated';
            
            // Show playbook block
            playbookDefaultMsg.style.display = 'none';
            playbookDetails.style.display = 'flex';
            activeStrategyLbl.innerText = inc.strategy;
            
            // Build checklist
            renderPlaybookSteps(inc.steps);
            
            // Update Deploy Button
            updateDeployButtonState();
            
            // Recalculate telemetry based on this incident
            updateTelemetry(inc);
        }
        
        renderIncidentsFeed();
    }

    function renderPlaybookSteps(steps) {
        playbookStepsList.innerHTML = '';
        steps.forEach((step, idx) => {
            const li = document.createElement('li');
            li.className = `step-item ${step.done ? 'checked' : ''}`;
            
            li.innerHTML = `
                <div class="step-checkbox">${step.done ? '✓' : ''}</div>
                <div class="step-content">
                    <span class="step-title">Stage ${idx + 1}</span>
                    <span class="step-desc">${step.text}</span>
                </div>
            `;
            
            li.addEventListener('click', () => {
                if (state.isDeploying) return; // block modifications during deployment
                step.done = !step.done;
                li.classList.toggle('checked');
                li.querySelector('.step-checkbox').innerText = step.done ? '✓' : '';
                
                // If all steps checked, auto-enable deploy if not already
                updateDeployButtonState();
            });
            
            playbookStepsList.appendChild(li);
        });
    }

    function updateDeployButtonState() {
        if (state.isMitigated) {
            deployBtn.innerText = 'PLAYBOOK ACTIVE (MITIGATED)';
            deployBtn.className = 'deploy-btn deployed';
            deployBtn.disabled = true;
        } else if (state.isDeploying) {
            deployBtn.innerText = 'DEPLOYING PLANS...';
            deployBtn.className = 'deploy-btn';
            deployBtn.disabled = true;
        } else {
            deployBtn.innerText = 'DEPLOY MITIGATION PLAYBOOK';
            deployBtn.className = 'deploy-btn';
            deployBtn.disabled = false;
        }
    }

    function updateTelemetry(inc) {
        if (inc.status === 'Mitigated') {
            state.telemetry.cascadeRisk = 4;
            state.telemetry.avgVelocity = 44;
            state.telemetry.activeJams = 0;
            state.telemetry.signalDelay = 1.2;
        } else {
            // Unmitigated speeds / risks
            if (inc.severity === 'high') {
                state.telemetry.cascadeRisk = 68;
                state.telemetry.avgVelocity = 18;
                state.telemetry.activeJams = 2;
                state.telemetry.signalDelay = 8.4;
            } else {
                state.telemetry.cascadeRisk = 35;
                state.telemetry.avgVelocity = 28;
                state.telemetry.activeJams = 1;
                state.telemetry.signalDelay = 4.2;
            }
        }
        
        // Push state updates to DOM
        animateTelemetryCounter(cascadeRiskVal, state.telemetry.cascadeRisk, '%');
        animateTelemetryCounter(avgVelocityVal, state.telemetry.avgVelocity, ' km/h');
        animateTelemetryCounter(activeJamsVal, state.telemetry.activeJams, '');
        animateTelemetryCounter(signalDelayVal, state.telemetry.signalDelay, 's', true);
    }

    function animateTelemetryCounter(element, target, unit, isFloat = false) {
        let current = parseFloat(element.innerText) || 0;
        const speed = 15; // steps
        const stepVal = (target - current) / speed;
        let count = 0;
        
        const interval = setInterval(() => {
            current += stepVal;
            count++;
            
            if (isFloat) {
                element.innerHTML = `${current.toFixed(1)}<span>${unit}</span>`;
            } else {
                element.innerHTML = `${Math.round(current)}<span>${unit}</span>`;
            }
            
            if (count >= speed) {
                clearInterval(interval);
                if (isFloat) {
                    element.innerHTML = `${target.toFixed(1)}<span>${unit}</span>`;
                } else {
                    element.innerHTML = `${target}<span>${unit}</span>`;
                }
            }
        }, 30);
    }

    // -------------------------------------------------------------
    // Deploy Playbook Actions
    // -------------------------------------------------------------
    deployBtn.addEventListener('click', () => {
        if (state.selectedIncidentId && !state.isDeploying && !state.isMitigated) {
            state.isDeploying = true;
            updateDeployButtonState();
            
            // Trigger check on all playbook items
            const activeInc = state.incidents.find(i => i.id === state.selectedIncidentId);
            activeInc.steps.forEach(s => s.done = true);
            renderPlaybookSteps(activeInc.steps);

            // Simulation of resolving traffic anomaly
            let progress = 0;
            const interval = setInterval(() => {
                progress += 10;
                
                // Gradually restore velocities, risk and delays
                state.congestionCascadeLevel = Math.max(0, state.congestionCascadeLevel - 0.05);
                
                if (progress >= 100) {
                    clearInterval(interval);
                    state.isDeploying = false;
                    state.isMitigated = true;
                    activeInc.status = 'Mitigated';
                    
                    // Update layout
                    selectIncident(activeInc.id);
                }
            }, 300);
        }
    });

    // -------------------------------------------------------------
    // Traffic Map Canvas Logic (Center Panel)
    // -------------------------------------------------------------
    const dpr = window.devicePixelRatio || 1;
    const ctxMap = trafficMapCanvas.getContext('2d');
    
    function resizeMap() {
        const rect = trafficMapCanvas.parentNode.getBoundingClientRect();
        trafficMapCanvas.width = rect.width * dpr;
        trafficMapCanvas.height = rect.height * dpr;
        ctxMap.scale(dpr, dpr);
    }
    
    window.addEventListener('resize', resizeMap);
    resizeMap();

    // Map Interactivity - Click on segments to trigger incident
    trafficMapCanvas.addEventListener('click', (e) => {
        const rect = trafficMapCanvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;
        
        // Find if a road was clicked
        let clickedRoad = null;
        let minDist = 15; // click threshold
        
        mapTopology.roads.forEach(r => {
            const fromNode = mapTopology.nodes[r.from];
            const toNode = mapTopology.nodes[r.to];
            
            // Calc distance from point to line segment
            const dist = getDistanceToSegment(clickX, clickY, fromNode.x, fromNode.y, toNode.x, toNode.y);
            if (dist < minDist) {
                minDist = dist;
                clickedRoad = r;
            }
        });
        
        if (clickedRoad) {
            // Trigger a new custom incident on this corridor!
            const newIncId = `inc-custom-${Date.now()}`;
            const newIncident = {
                id: newIncId,
                type: 'Local Gridlock Anomaly',
                location: clickedRoad.name,
                roadId: clickedRoad.id,
                severity: Math.random() > 0.5 ? 'high' : 'medium',
                expectedDuration: parseFloat((1.0 + Math.random() * 2).toFixed(1)),
                forecastRange: '0.5 - 3.5',
                urgency: Math.floor(30 + Math.random() * 60),
                strategy: `Playbook Custom-Alpha: Divert ${clickedRoad.name}`,
                status: 'Unmitigated',
                steps: [
                    { id: 's-1', text: `Recalibrate upstream junctions on ${clickedRoad.name}`, done: false },
                    { id: 's-2', text: 'Broadcast visual message boards alerting traffic grid', done: false }
                ]
            };
            
            state.incidents.unshift(newIncident);
            selectIncident(newIncId);
        }
    });

    function getDistanceToSegment(px, py, x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const l2 = dx * dx + dy * dy;
        if (l2 === 0) return Math.hypot(px - x1, py - y1);
        
        let t = ((px - x1) * dx + (py - y1) * dy) / l2;
        t = Math.max(0, Math.min(1, t));
        return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    }

    // -------------------------------------------------------------
    // Traffic Map Animation Loop
    // -------------------------------------------------------------
    function renderMapLoop() {
        const w = trafficMapCanvas.width / dpr;
        const h = trafficMapCanvas.height / dpr;
        ctxMap.clearRect(0, 0, w, h);
        
        // Slowly propagate cascade bottleneck if unmitigated incident is active
        if (state.activeIncidentRoadId && !state.isMitigated && state.congestionCascadeLevel > 0) {
            state.congestionCascadeLevel = Math.min(1, state.congestionCascadeLevel + 0.001);
        }
        
        // Draw links (roads)
        mapTopology.roads.forEach(r => {
            const fromNode = mapTopology.nodes[r.from];
            const toNode = mapTopology.nodes[r.to];
            
            // Congestion simulation math for colors
            let congestion = 0;
            if (state.activeIncidentRoadId && !state.isMitigated) {
                if (r.id === state.activeIncidentRoadId) {
                    congestion = 1.0; // center of incident
                } else {
                    // Check distance in topology to simulate cascading
                    const isAdjacent = (r.from === mapTopology.roads.find(road => road.id === state.activeIncidentRoadId).from ||
                                       r.to === mapTopology.roads.find(road => road.id === state.activeIncidentRoadId).to ||
                                       r.from === mapTopology.roads.find(road => road.id === state.activeIncidentRoadId).to ||
                                       r.to === mapTopology.roads.find(road => road.id === state.activeIncidentRoadId).from);
                    
                    if (isAdjacent) {
                        congestion = state.congestionCascadeLevel * 0.7; // adjacent spreads sluggish congestion
                    }
                }
            }
            
            r.speed = r.normalSpeed * (1 - congestion * 0.85); // slower speed
            
            // Choose color representation
            let strokeColor = 'rgba(16, 185, 129, 0.35)'; // emerald normal
            if (congestion > 0.8) {
                strokeColor = 'rgba(239, 68, 68, 0.8)'; // red gridlock
            } else if (congestion > 0.3) {
                strokeColor = 'rgba(245, 158, 11, 0.65)'; // orange slow
            }
            
            ctxMap.beginPath();
            ctxMap.moveTo(fromNode.x, fromNode.y);
            ctxMap.lineTo(toNode.x, toNode.y);
            ctxMap.strokeStyle = strokeColor;
            ctxMap.lineWidth = congestion > 0.4 ? 6 : 4;
            ctxMap.stroke();
            
            // Animate traffic particles along this link
            const flowSpeed = (r.speed / 50) * 0.004; // scale particle speed
            r.particles.forEach(p => {
                p.progress = (p.progress + flowSpeed) % 1.0;
                
                const px = fromNode.x + (toNode.x - fromNode.x) * p.progress;
                const py = fromNode.y + (toNode.y - fromNode.y) * p.progress;
                
                ctxMap.beginPath();
                ctxMap.arc(px, py, congestion > 0.6 ? 3.5 : 2.5, 0, Math.PI * 2);
                ctxMap.fillStyle = congestion > 0.6 ? 'rgba(239, 68, 68, 1)' : 'rgba(255, 255, 255, 0.85)';
                ctxMap.fill();
            });
        });
        
        // Draw nodes (junctions)
        Object.keys(mapTopology.nodes).forEach(key => {
            const n = mapTopology.nodes[key];
            ctxMap.beginPath();
            ctxMap.arc(n.x, n.y, 6, 0, Math.PI * 2);
            ctxMap.fillStyle = '#070b14';
            ctxMap.fill();
            ctxMap.strokeStyle = 'rgba(255, 255, 255, 0.3)';
            ctxMap.lineWidth = 2;
            ctxMap.stroke();
            
            // Small junction label
            ctxMap.font = '500 8px Inter, sans-serif';
            ctxMap.fillStyle = 'rgba(255,255,255,0.4)';
            ctxMap.fillText(n.label, n.x - 15, n.y - 12);
        });
        
        // Draw warning pulse at the active incident site
        if (state.activeIncidentRoadId && !state.isMitigated) {
            const activeRoad = mapTopology.roads.find(road => road.id === state.activeIncidentRoadId);
            const nFrom = mapTopology.nodes[activeRoad.from];
            const nTo = mapTopology.nodes[activeRoad.to];
            const midX = (nFrom.x + nTo.x) / 2;
            const midY = (nFrom.y + nTo.y) / 2;
            
            const pulseRadius = 15 + Math.sin(Date.now() / 150) * 5;
            ctxMap.beginPath();
            ctxMap.arc(midX, midY, pulseRadius, 0, Math.PI * 2);
            ctxMap.strokeStyle = 'rgba(239, 68, 68, 0.4)';
            ctxMap.lineWidth = 1.5;
            ctxMap.stroke();
            
            ctxMap.beginPath();
            ctxMap.arc(midX, midY, 6, 0, Math.PI * 2);
            ctxMap.fillStyle = '#fff';
            ctxMap.fill();
            ctxMap.strokeStyle = 'rgba(239, 68, 68, 1)';
            ctxMap.lineWidth = 2.5;
            ctxMap.stroke();
        }
        
        requestAnimationFrame(renderMapLoop);
    }

    // -------------------------------------------------------------
    // Operations Forecast Chart (Right Panel)
    // -------------------------------------------------------------
    const ctxForecast = forecastChart.getContext('2d');
    let forecastFrame = 0;
    
    function resizeForecast() {
        const rect = forecastChart.parentNode.getBoundingClientRect();
        forecastChart.width = rect.width * dpr;
        forecastChart.height = rect.height * dpr;
        ctxForecast.scale(dpr, dpr);
    }
    
    window.addEventListener('resize', resizeForecast);
    resizeForecast();

    function renderForecastLoop() {
        const w = forecastChart.width / dpr;
        const h = forecastChart.height / dpr;
        ctxForecast.clearRect(0, 0, w, h);
        
        forecastFrame += 0.02;
        
        // Draw gridlines
        ctxForecast.strokeStyle = 'rgba(255,255,255,0.03)';
        ctxForecast.lineWidth = 1;
        for (let i = 1; i < 4; i++) {
            const gy = (h / 4) * i;
            ctxForecast.beginPath();
            ctxForecast.moveTo(20, gy);
            ctxForecast.lineTo(w - 20, gy);
            ctxForecast.stroke();
        }
        
        const count = 30;
        const xStep = (w - 40) / (count - 1);
        
        // Draw Confidence bounds (shaded zone)
        ctxForecast.beginPath();
        for (let i = 0; i < count; i++) {
            const x = 20 + i * xStep;
            
            // Baseline wave
            let base = 40 + Math.sin(i * 0.2) * 12;
            
            // Spike at forecast front if incident is unmitigated
            if (state.activeIncidentRoadId && !state.isMitigated) {
                const peakFactor = Math.max(0, 1 - Math.abs(i - 15) / 8); // peak at middle of graph
                base += peakFactor * (state.telemetry.cascadeRisk * 0.6);
            }
            
            const variance = 10 + Math.sin(i * 0.1) * 3;
            const y = h - (base + variance) * (h / 90);
            
            if (i === 0) ctxForecast.moveTo(x, y);
            else ctxForecast.lineTo(x, y);
        }
        
        for (let i = count - 1; i >= 0; i--) {
            const x = 20 + i * xStep;
            let base = 40 + Math.sin(i * 0.2) * 12;
            if (state.activeIncidentRoadId && !state.isMitigated) {
                const peakFactor = Math.max(0, 1 - Math.abs(i - 15) / 8);
                base += peakFactor * (state.telemetry.cascadeRisk * 0.6);
            }
            const variance = 10 + Math.sin(i * 0.1) * 3;
            const y = h - (base - variance) * (h / 90);
            ctxForecast.lineTo(x, y);
        }
        
        ctxForecast.fillStyle = 'rgba(99, 102, 241, 0.05)';
        ctxForecast.fill();
        
        // Draw core prediction line
        ctxForecast.beginPath();
        for (let i = 0; i < count; i++) {
            const x = 20 + i * xStep;
            let base = 40 + Math.sin(i * 0.2) * 12;
            if (state.activeIncidentRoadId && !state.isMitigated) {
                const peakFactor = Math.max(0, 1 - Math.abs(i - 15) / 8);
                base += peakFactor * (state.telemetry.cascadeRisk * 0.6);
            }
            const y = h - base * (h / 90);
            
            if (i === 0) ctxForecast.moveTo(x, y);
            else ctxForecast.lineTo(x, y);
        }
        
        ctxForecast.strokeStyle = state.activeIncidentRoadId && !state.isMitigated ? 'rgba(239, 68, 68, 0.8)' : 'rgba(59, 130, 246, 0.8)';
        ctxForecast.lineWidth = 2.5;
        ctxForecast.stroke();
        
        // Draw timeline center mark (Now)
        const centerX = 20 + 12 * xStep;
        ctxForecast.beginPath();
        ctxForecast.moveTo(centerX, 0);
        ctxForecast.lineTo(centerX, h);
        ctxForecast.strokeStyle = 'rgba(255,255,255,0.15)';
        ctxForecast.setLineDash([4, 4]);
        ctxForecast.stroke();
        ctxForecast.setLineDash([]); // reset
        
        // Label "NOW"
        ctxForecast.font = 'bold 8px Inter, sans-serif';
        ctxForecast.fillStyle = 'rgba(255,255,255,0.4)';
        ctxForecast.fillText('NOW', centerX - 10, 15);
        
        requestAnimationFrame(renderForecastLoop);
    }

    // -------------------------------------------------------------
    // Bootstrapping
    // -------------------------------------------------------------
    renderIncidentsFeed();
    // Auto select first incident on load to populate UI
    selectIncident('inc-1');
    
    // Start animation loopers
    renderMapLoop();
    renderForecastLoop();
}
