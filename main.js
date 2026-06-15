document.addEventListener('DOMContentLoaded', () => {
    // ---- 1. Loader Animation Logic (Perfectly Balanced Async Geometry) ----
    const canvas = document.getElementById('loader-canvas');
    const ctx = canvas.getContext('2d');
    
    let width, height;
    let startTime = null;

    // Timing constants
    const holdTime = 3500; // time the fully drawn pattern stays on screen
    const completeTime = 13000; // allow enough time for the 3.5s hold + erase phase

    // Elegant thin line colors
    const lineColor = 'rgba(0, 0, 0, 0.18)';
    const markerColor = 'rgba(255, 120, 100, 0.4)';

    let elements = [];

    function resizeLoader() {
        width = window.innerWidth;
        height = window.innerHeight;
        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);
        initElements();
    }

    function initElements() {
        elements = [];
        const R = Math.min(width, height) * 0.38;
        const cx = width / 2;
        const cy = height / 2;

        function addEl(el) {
            // Pre-calculate path length for the dash array animation
            if (el.type === 'line') {
                el.length = Math.hypot(el.x2 - el.x1, el.y2 - el.y1);
            } else if (el.type === 'circle') {
                el.length = 2 * Math.PI * el.r;
            } else if (el.type === 'rect') {
                el.length = 2 * (el.w + el.h);
            } else if (el.type === 'arc') {
                el.length = Math.abs(el.endAngle - el.startAngle) * el.r;
            } else if (el.type === 'marker') {
                el.length = 0; // Handled manually
            }
            elements.push(el);
        }

        // 1. Mirrored Construction Lines
        addEl({ type: 'line', x1: cx, y1: cy, x2: 0, y2: cy, delay: 100, duration: 2500 });
        addEl({ type: 'line', x1: cx, y1: cy, x2: width, y2: cy, delay: 100, duration: 2500 });
        addEl({ type: 'line', x1: cx, y1: cy, x2: cx, y2: 0, delay: 300, duration: 2500 });
        addEl({ type: 'line', x1: cx, y1: cy, x2: cx, y2: height, delay: 300, duration: 2500 });
        
        const vOffsets = [R/2, 1.5*R];
        vOffsets.forEach(off => {
            let delay = 600 + off;
            addEl({ type: 'line', x1: cx - off, y1: cy, x2: cx - off, y2: 0, delay: delay, duration: 2000 });
            addEl({ type: 'line', x1: cx - off, y1: cy, x2: cx - off, y2: height, delay: delay, duration: 2000 });
            addEl({ type: 'line', x1: cx + off, y1: cy, x2: cx + off, y2: 0, delay: delay, duration: 2000 });
            addEl({ type: 'line', x1: cx + off, y1: cy, x2: cx + off, y2: height, delay: delay, duration: 2000 });
        });

        const hOffsets = [R/2];
        hOffsets.forEach(off => {
            addEl({ type: 'line', x1: cx, y1: cy - off, x2: 0, y2: cy - off, delay: 800, duration: 2000 });
            addEl({ type: 'line', x1: cx, y1: cy - off, x2: width, y2: cy - off, delay: 800, duration: 2000 });
            addEl({ type: 'line', x1: cx, y1: cy + off, x2: 0, y2: cy + off, delay: 800, duration: 2000 });
            addEl({ type: 'line', x1: cx, y1: cy + off, x2: width, y2: cy + off, delay: 800, duration: 2000 });
        });

        // 2. Six Big Circles
        const circleCenters = [
            { x: cx - R, y: 0, pos: 'top', delay: 1000, startAngle: 0, direction: 1 },
            { x: cx + R, y: 0, pos: 'top', delay: 1000, startAngle: Math.PI, direction: -1 },
            { x: cx - R, y: height, pos: 'bottom', delay: 1000, startAngle: 0, direction: -1 },
            { x: cx + R, y: height, pos: 'bottom', delay: 1000, startAngle: Math.PI, direction: 1 },
            { x: 0, y: cy, pos: 'side', delay: 1300, startAngle: -Math.PI / 2, direction: 1 },
            { x: width, y: cy, pos: 'side', delay: 1300, startAngle: -Math.PI / 2, direction: -1 }
        ];
        
        circleCenters.forEach((c) => {
            addEl({
                type: 'circle',
                x: c.x, y: c.y, r: R * 1.2,
                startAngle: c.startAngle, 
                delay: c.delay,
                duration: 3000,
                direction: c.direction
            });
        });

        // 3. Fibonacci Spirals
        const fibScale = R / 2;
        
        function addFibonacci(startX, startY, isMirrored, startDelay) {
            let x = startX;
            let y = startY;
            let size = fibScale;
            let dir = 0; 
            
            const sequence = [13, 8, 5, 3, 2, 1, 1];
            const scale = size / 13;
            
            let tempElements = [];

            for (let i = 0; i < sequence.length; i++) {
                let s = sequence[i] * scale;
                let rx = isMirrored ? x - s : x;
                let ry = y;
                
                tempElements.push({
                    type: 'rect', x: rx, y: ry, w: s, h: s,
                    duration: 1000,
                    isMirrored: isMirrored
                });

                let arcCx, arcCy, startAngle, endAngle;
                
                if (dir === 0) {
                    arcCx = isMirrored ? rx : rx + s; 
                    arcCy = ry + s;
                    startAngle = isMirrored ? 0 : Math.PI; 
                    endAngle = isMirrored ? -Math.PI/2 : Math.PI*1.5;
                } else if (dir === 1) {
                    arcCx = isMirrored ? rx + s : rx; 
                    arcCy = ry + s;
                    startAngle = isMirrored ? -Math.PI/2 : Math.PI*1.5; 
                    endAngle = isMirrored ? -Math.PI : Math.PI*2;
                } else if (dir === 2) {
                    arcCx = isMirrored ? rx + s : rx; 
                    arcCy = ry;
                    startAngle = isMirrored ? -Math.PI : 0; 
                    endAngle = isMirrored ? -Math.PI*1.5 : Math.PI*0.5;
                } else if (dir === 3) {
                    arcCx = isMirrored ? rx : rx + s; 
                    arcCy = ry;
                    startAngle = isMirrored ? -Math.PI*1.5 : Math.PI*0.5; 
                    endAngle = isMirrored ? -Math.PI*2 : Math.PI;
                }

                tempElements.push({
                    type: 'arc', cx: arcCx, cy: arcCy, r: s,
                    startAngle: startAngle, endAngle: endAngle,
                    duration: 1000,
                    direction: isMirrored ? -1 : 1
                });

                if (i < sequence.length - 1) {
                    let nextS = sequence[i+1] * scale;
                    if (dir === 0) { x = isMirrored ? x - s : x + s; y = y; } 
                    else if (dir === 1) { x = isMirrored ? x - s + nextS : x + s - nextS; y = y + s; } 
                    else if (dir === 2) { x = isMirrored ? x + nextS : x - nextS; y = y + s - nextS; } 
                    else if (dir === 3) { x = x; y = y - nextS; } 
                    dir = (dir + 1) % 4;
                }
            }

            // Reverse order to draw and erase inside-out, vanishing at the outer edge
            let currentDelay = startDelay;
            for (let i = tempElements.length - 2; i >= 0; i -= 2) {
                let rectEl = tempElements[i];
                let arcEl = tempElements[i+1];
                
                rectEl.delay = currentDelay;
                
                // Swap angles to trace arc backwards
                let tempStart = arcEl.startAngle;
                arcEl.startAngle = arcEl.endAngle;
                arcEl.endAngle = tempStart;
                arcEl.direction *= -1; 
                
                arcEl.delay = currentDelay + 200; 
                
                addEl(rectEl);
                addEl(arcEl);
                
                currentDelay += 350;
            }
        }

        addFibonacci(cx + R/2, cy, false, 2000);
        addFibonacci(cx - R/2, cy, true, 2000);

        // 4. Technical Markers
        const markerPositions = [
            { x: cx - R, y: cy - R },
            { x: cx + R, y: cy - R },
            { x: cx - R, y: cy + R },
            { x: cx + R, y: cy + R },
            { x: cx, y: cy - 1.5*R },
            { x: cx, y: cy + 1.5*R }
        ];

        markerPositions.forEach((m, i) => {
            let mirrorIndex = i < 4 ? Math.floor(i / 2) : 2; 
            addEl({
                type: 'marker', x: m.x, y: m.y,
                delay: 2500 + mirrorIndex * 200, duration: 800
            });
        });
    }

    window.addEventListener('resize', resizeLoader);
    resizeLoader();

    function easeInOutCubic(x) {
        return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    }

    function animateLoader(timestamp) {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;

        ctx.clearRect(0, 0, width, height);
        ctx.lineWidth = 1.5;

        elements.forEach(el => {
            // Draw Phase
            let drawT = Math.min(Math.max((elapsed - el.delay) / el.duration, 0), 1);
            // Erase Phase (starts after draw finishes + hold time)
            let eraseStart = el.delay + el.duration + holdTime;
            let eraseT = Math.min(Math.max((elapsed - eraseStart) / el.duration, 0), 1);
            
            let p2 = easeInOutCubic(drawT);   // head of the line
            let p1 = easeInOutCubic(eraseT);  // tail of the line

            // If not started yet, or fully erased, skip
            if (p2 <= 0 || p1 >= 1) return;

            ctx.beginPath();
            if (el.type === 'marker') {
                ctx.strokeStyle = markerColor;
                // Fade marker opacity based on progress instead of dash offset
                let opacity = Math.min(p2 * 2, (1 - p1) * 2, 1);
                ctx.globalAlpha = opacity;
                const h = 12;
                const w = 4;
                ctx.moveTo(el.x, el.y - h/2);
                ctx.lineTo(el.x, el.y + h/2);
                ctx.moveTo(el.x - w/2, el.y - h/2);
                ctx.lineTo(el.x + w/2, el.y - h/2);
                ctx.moveTo(el.x - w/2, el.y + h/2);
                ctx.lineTo(el.x + w/2, el.y + h/2);
                ctx.stroke();
                ctx.globalAlpha = 1.0;
                return;
            } 
            
            // For continuous paths, use strokeDasharray to draw the exact segment [p1, p2]
            ctx.strokeStyle = lineColor;
            let L = el.length;
            let dashLength = (p2 - p1) * L;
            
            ctx.setLineDash([Math.max(dashLength, 0), L]);
            ctx.lineDashOffset = -(p1 * L);

            if (el.type === 'line') {
                ctx.moveTo(el.x1, el.y1);
                ctx.lineTo(el.x2, el.y2);
            } 
            else if (el.type === 'circle') {
                const endAngle = el.startAngle + (Math.PI * 2 * el.direction);
                ctx.arc(el.x, el.y, el.r, el.startAngle, endAngle, el.direction < 0);
            }
            else if (el.type === 'rect') {
                if (el.isMirrored) {
                    ctx.moveTo(el.x + el.w, el.y);
                    ctx.lineTo(el.x, el.y);
                    ctx.lineTo(el.x, el.y + el.h);
                    ctx.lineTo(el.x + el.w, el.y + el.h);
                    ctx.closePath();
                } else {
                    ctx.moveTo(el.x, el.y);
                    ctx.lineTo(el.x + el.w, el.y);
                    ctx.lineTo(el.x + el.w, el.y + el.h);
                    ctx.lineTo(el.x, el.y + el.h);
                    ctx.closePath();
                }
            }
            else if (el.type === 'arc') {
                ctx.arc(el.cx, el.cy, el.r, el.startAngle, el.endAngle, el.direction < 0);
            }

            ctx.stroke();
            ctx.setLineDash([]); // reset for next element
        });

        if (elapsed < completeTime) {
            requestAnimationFrame(animateLoader);
        } else if (!canvas.classList.contains('fade-out')) {
            canvas.classList.add('fade-out');
        }
    }

    requestAnimationFrame(animateLoader);

});
