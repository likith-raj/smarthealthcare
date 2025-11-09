AOS.init({ once: true });

// FAQ toggle
document.querySelectorAll('.faq-toggle').forEach(toggle => {
    toggle.addEventListener('click', () => {
        const content = toggle.nextElementSibling;
        content.classList.toggle('hidden');
        toggle.querySelector('.faq-icon').textContent = content.classList.contains('hidden') ? '+' : '-';
    });
});

// AI Demo form
const aiDemoForm = document.getElementById('aiDemoForm');
const aiResult = document.getElementById('aiResult');

aiDemoForm.addEventListener('submit', async e => {
    e.preventDefault();
    const inputData = document.getElementById('inputData').value;
    try {
        const response = await fetch('/api/ai-demo', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ inputData })
        });
        const data = await response.json();
        aiResult.textContent = `Predicted result for "${inputData}": ${data.result}`;
        aiDemoForm.reset();
    } catch (err) {
        aiResult.textContent = 'Error submitting data.';
    }
});

// Contact form
const contactForm = document.getElementById('contactForm');
contactForm.addEventListener('submit', async e => {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const message = document.getElementById('message').value;

    try {
        const response = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, message })
        });
        const data = await response.json();
        alert(data.message);
        contactForm.reset();
    } catch (err) {
        alert('Error sending message.');
    }
});

// Charts
const ctxArea = document.getElementById('gradientAreaChart').getContext('2d');
const gradient = ctxArea.createLinearGradient(0, 0, 0, 400);
gradient.addColorStop(0, 'rgba(59,130,246,0.5)');
gradient.addColorStop(1, 'rgba(59,130,246,0)');

new Chart(ctxArea, {
    type: 'line',
    data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
            label: 'Users Growth',
            data: [120, 200, 180, 220, 300, 350],
            backgroundColor: gradient,
            borderColor: '#3b82f6',
            fill: true,
            tension: 0.4,
            pointRadius: 5,
            pointHoverRadius: 8,
        }]
    },
    options: {
        responsive: true,
        plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false } },
        scales: { y: { beginAtZero: true, ticks: { stepSize: 50 } }, x: { grid: { display: false } } }
    }
});

const ctxDough = document.getElementById('doughnutChart').getContext('2d');
new Chart(ctxDough, {
    type: 'doughnut',
    data: {
        labels: ['Active', 'Inactive', 'Pending'],
        datasets: [{ data: [55, 25, 20], backgroundColor: ['#3b82f6', '#f97316', '#10b981'], hoverOffset: 15 }]
    },
    options: {
        responsive: true,
        plugins: { legend: { position: 'bottom', labels: { padding: 20, boxWidth: 20 } }, tooltip: { enabled: true } },
        cutout: '60%'
    }
});

// Counter Animation
document.querySelectorAll('.counter').forEach(counter => {
    counter.innerText = '0';
    const updateCounter = () => {
        const target = +counter.getAttribute('data-target');
        const current = +counter.innerText;
        const increment = target / 200;
        if (current < target) {
            counter.innerText = Math.ceil(current + increment);
            requestAnimationFrame(updateCounter);
        } else {
            counter.innerText = target;
        }
    };
    updateCounter();
});

// Particle Animation
const canvas = document.getElementById('particleCanvas');
const ctxP = canvas.getContext('2d');
let particlesArray = [];
let w = canvas.width = window.innerWidth;
let h = canvas.height = window.innerHeight;
const mouse = { x: null, y: null, radius: 120 };
window.addEventListener('mousemove', e => { mouse.x = e.x; mouse.y = e.y; });

class Particle {
    constructor() {
        this.x = Math.random() * w;
        this.y = Math.random() * h;
        this.size = Math.random() * 3 + 1;
        this.speedX = (Math.random() - 0.5) * 1.5;
        this.speedY = (Math.random() - 0.5) * 1.5;
        this.color = `rgba(255,255,255,${Math.random() * 0.5})`;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x > w) this.x = 0;
        if (this.x < 0) this.x = w;
        if (this.y > h) this.y = 0;
        if (this.y < 0) this.y = h;

        if (mouse.x && mouse.y) {
            let dx = this.x - mouse.x;
            let dy = this.y - mouse.y;
            let dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < mouse.radius) {
                let angle = Math.atan2(dy, dx);
                let repel = (mouse.radius - dist) / mouse.radius;
                this.x += Math.cos(angle) * repel * 5;
                this.y += Math.sin(angle) * repel * 5;
            }
        }
    }
    draw() {
        ctxP.fillStyle = this.color;
        ctxP.beginPath();
        ctxP.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctxP.fill();
    }
}

function initParticles(num = 120) {
    particlesArray = [];
    for (let i = 0; i < num; i++) {
        particlesArray.push(new Particle());
    }
}

function connectParticles() {
    for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a + 1; b < particlesArray.length; b++) {
            let dx = particlesArray[a].x - particlesArray[b].x;
            let dy = particlesArray[a].y - particlesArray[b].y;
            let dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 120) {
                ctxP.strokeStyle = `rgba(255,255,255,${0.2 - dist / 600})`;
                ctxP.lineWidth = 1;
                ctxP.beginPath();
                ctxP.moveTo(particlesArray[a].x, particlesArray[a].y);
                ctxP.lineTo(particlesArray[b].x, particlesArray[b].y);
                ctxP.stroke();
            }
        }
    }
}

function animateParticles() {
    ctxP.clearRect(0, 0, w, h);
    particlesArray.forEach(p => { p.update(); p.draw(); });
    connectParticles();
    requestAnimationFrame(animateParticles);
}

window.addEventListener('resize', () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; initParticles(120); });

initParticles(120);
animateParticles();
