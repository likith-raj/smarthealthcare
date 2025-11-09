// Particle/Node Setup
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
let w = canvas.width = window.innerWidth;
let h = canvas.height = window.innerHeight;

const mouse = { x: null, y: null, radius: 120 };
window.addEventListener('mousemove', e => { mouse.x = e.x; mouse.y = e.y; });

// Node class
class Node {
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
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < mouse.radius) {
        const angle = Math.atan2(dy, dx);
        const repel = (mouse.radius - dist) / mouse.radius;
        this.x += Math.cos(angle) * repel * 5;
        this.y += Math.sin(angle) * repel * 5;
      }
    }
  }
  draw() {
    ctx.beginPath();
    ctx.fillStyle = this.color;
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Initialize nodes
let nodes = [];
function initNodes(num = 120) {
  nodes = [];
  for (let i = 0; i < num; i++) nodes.push(new Node());
}
initNodes(120);

// Multiple icons
let iconSources = [
  'https://img.icons8.com/ios-filled/50/000000/artificial-intelligence.png',
  'https://img.icons8.com/ios-filled/50/000000/data-sheet.png',
  'https://img.icons8.com/ios-filled/50/000000/cloud-computing.png',
  'https://img.icons8.com/ios-filled/50/000000/machine-learning.png',
  'https://img.icons8.com/ios-filled/50/000000/big-data.png',
  'https://img.icons8.com/ios-filled/50/000000/server.png',
  'https://img.icons8.com/ios-filled/50/000000/network.png',
  'https://img.icons8.com/ios-filled/50/000000/database.png'
];

let icons = iconSources.map(src => {
  const img = new Image();
  img.src = src;
  return {
    img,
    node: nodes[Math.floor(Math.random() * nodes.length)],
    offsetX: Math.random() * 50 - 25,
    offsetY: Math.random() * 50 - 25,
    size: 40
  };
});

// Connect nodes
function connectNodes() {
  for (let a = 0; a < nodes.length; a++) {
    for (let b = a + 1; b < nodes.length; b++) {
      const dx = nodes[a].x - nodes[b].x;
      const dy = nodes[a].y - nodes[b].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        ctx.strokeStyle = `rgba(255,255,255,${0.2 - dist / 600})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(nodes[a].x, nodes[a].y);
        ctx.lineTo(nodes[b].x, nodes[b].y);
        ctx.stroke();
      }
    }
  }
}

// Draw icons
function drawIcons() {
  icons.forEach(icon => {
    if (!icon.node) return;
    const pulse = icon.size + Math.sin(Date.now() * 0.005) * 10;
    ctx.drawImage(
      icon.img,
      icon.node.x + icon.offsetX - pulse / 2,
      icon.node.y + icon.offsetY - pulse / 2,
      pulse,
      pulse
    );
  });
}

// Animate everything
function animateNetwork() {
  ctx.clearRect(0, 0, w, h);
  nodes.forEach(node => { node.update(); node.draw(); });
  connectNodes();
  drawIcons();
  requestAnimationFrame(animateNetwork);
}
animateNetwork();

// Resize canvas
window.addEventListener('resize', () => {
  w = canvas.width = window.innerWidth;
  h = canvas.height = window.innerHeight;
  initNodes(120);
});

// Floating icons animation
const floatingIcons = document.querySelectorAll('.floating-icon');
floatingIcons.forEach(icon => {
  let direction = 1;
  const speed = 0.2 + Math.random() * 0.3;
  function float() {
    let top = parseFloat(icon.style.top);
    if (top >= 80) direction = -1;
    if (top <= 0) direction = 1;
    icon.style.top = top + direction * speed + '%';
    requestAnimationFrame(float);
  }
  float();
});
// Select all elements you want to animate
const animatedElements = document.querySelectorAll('.animate-on-scroll');

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      // Add animation class when element enters viewport
      entry.target.classList.add('animate');
    } else {
      // Remove animation class when element leaves viewport
      // This allows animation to repeat on scroll up/down
      entry.target.classList.remove('animate');
    }
  });
}, {
  threshold: 0.2 // trigger when 20% of element is visible
});

// Observe each element
animatedElements.forEach(el => observer.observe(el));
// Get Started button fade-out transition
const getStartedBtn = document.querySelector('a[href="/dashboard"]');
if (getStartedBtn) {
  getStartedBtn.addEventListener('click', function(e) {
    e.preventDefault();
    document.body.classList.remove('animate__fadeIn');
    document.body.classList.add('animate__fadeOut');
    setTimeout(() => {
      window.location.href = this.href;
    }, 800);
  });
}
const checkHealthBtn = document.getElementById('checkHealth');
if (checkHealthBtn) {
  checkHealthBtn.addEventListener('click', function(e) {
    e.preventDefault();
    document.body.classList.remove('animate__fadeIn');
    document.body.classList.add('animate__fadeOut');
    setTimeout(() => {
      window.location.href = this.href;
    }, 800);
  });
}
