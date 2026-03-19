document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('visualizerCanvas');
    const ctx = canvas.getContext('2d');
    const audio = document.getElementById('myAudio');
    const playBtn = document.getElementById('playBtn');

    let audioCtx, analyser, dataArray, bufferLength;
    let particles = [];
    let isPlaying = false;

    // Canvas Setup
    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    // Particle System (Reaktif terhadap audio)
    class Particle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.baseX = Math.random() * 0.5 - 0.25;
            this.baseY = Math.random() * 0.5 - 0.25;
        }
        update(intensity) {
            let mult = 1 + (intensity / 50); // Kecepatan bereaksi terhadap audio
            this.x += this.baseX * mult;
            this.y += this.baseY * mult;
            if (this.x > canvas.width || this.x < 0 || this.y > canvas.height || this.y < 0) this.reset();
        }
        draw() {
            ctx.fillStyle = 'rgba(0, 255, 204, 0.4)';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    for (let i = 0; i < 80; i++) particles.push(new Particle());

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let intensity = 0;
        if (isPlaying && analyser) {
            analyser.getByteFrequencyData(dataArray);
            intensity = dataArray.reduce((a, b) => a + b) / bufferLength;
        }
        particles.forEach(p => { p.update(intensity); p.draw(); });
        requestAnimationFrame(animate);
    }
    animate();

    // Audio Logic
    playBtn.addEventListener('click', () => {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            analyser = audioCtx.createAnalyser();
            const source = audioCtx.createMediaElementSource(audio);
            source.connect(analyser);
            analyser.connect(audioCtx.destination);
            analyser.fftSize = 64; // Analisis frekuensi dasar
            bufferLength = analyser.frequencyBinCount;
            dataArray = new Uint8Array(bufferLength);
        }
        if (audio.paused) {
            audio.play();
            isPlaying = true;
            playBtn.innerHTML = '<i class="fas fa-pause"></i>';
            document.querySelector('.visualizer-mini').classList.add('playing');
        } else {
            audio.pause();
            isPlaying = false;
            playBtn.innerHTML = '<i class="fas fa-play"></i>';
            document.querySelector('.visualizer-mini').classList.remove('playing');
        }
    });

    // Custom Cursor
    const dot = document.querySelector('.cursor-dot');
    document.addEventListener('mousemove', (e) => {
        dot.style.left = e.clientX + 'px';
        dot.style.top = e.clientY + 'px';
    });

    // Reveal Animation on Scroll
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('active'); });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal, .reveal-up').forEach(el => observer.observe(el));
});