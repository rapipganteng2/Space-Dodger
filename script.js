const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');
const overlay = document.getElementById('overlay');
const titleEl = document.getElementById('title');
const subtitleEl = document.getElementById('subtitle');
const startBtn = document.getElementById('start-btn');

let score = 0;
let highScore = localStorage.getItem('spaceDodgerHigh') || 0;
highScoreEl.textContent = highScore;

let gameRunning = false;
let animationId;
let frames = 0;

const player = {
    x: canvas.width / 2 - 20,
    y: canvas.height - 70,
    width: 40,
    height: 45,
    speed: 6,
    dx: 0
};

let obstacles = [];
let stars = [];

for (let i = 0; i < 40; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 1,
        speed: Math.random() * 1.5 + 0.5
    });
}

function drawPlayer() {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2, player.y);
    ctx.lineTo(player.x + player.width, player.y + player.height);
    ctx.lineTo(player.x + player.width / 2, player.y + player.height - 10);
    ctx.lineTo(player.x, player.y + player.height);
    ctx.closePath();
    ctx.fill();

    // Api pendorong
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(player.x + 14, player.y + player.height - 5);
    ctx.lineTo(player.x + 26, player.y + player.height - 5);
    ctx.lineTo(player.x + 20, player.y + player.height + (frames % 10 < 5 ? 10 : 5));
    ctx.closePath();
    ctx.fill();
}

function drawStars() {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    stars.forEach(star => {
        ctx.fillRect(star.x, star.y, star.size, star.size);
        star.y += star.speed;
        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
    });
}

function spawnObstacle() {
    const size = Math.random() * 25 + 20;
    obstacles.push({
        x: Math.random() * (canvas.width - size),
        y: -size,
        size: size,
        speed: 3 + Math.min(score * 0.05, 6)
    });
}

function drawObstacles() {
    obstacles.forEach((obs, index) => {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(obs.x + obs.size / 2, obs.y + obs.size / 2, obs.size / 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#991b1b';
        ctx.lineWidth = 2;
        ctx.stroke();

        obs.y += obs.speed;

        // Cek tabrakan
        if (
            player.x + 6 < obs.x + obs.size &&
            player.x + player.width - 6 > obs.x &&
            player.y + 6 < obs.y + obs.size &&
            player.y + player.height - 6 > obs.y
        ) {
            gameOver();
        }

        // Hapus meteor yang lewat & tambah skor
        if (obs.y > canvas.height) {
            obstacles.splice(index, 1);
            score++;
            scoreEl.textContent = score;
        }
    });
}

function update() {
    if (!gameRunning) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawStars();

    player.x += player.dx;
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;

    drawPlayer();

    frames++;
    const spawnRate = Math.max(25, 55 - Math.floor(score / 3));
    if (frames % spawnRate === 0) {
        spawnObstacle();
    }

    drawObstacles();
    animationId = requestAnimationFrame(update);
}

function startGame() {
    score = 0;
    frames = 0;
    obstacles = [];
    player.x = canvas.width / 2 - player.width / 2;
    player.dx = 0;
    scoreEl.textContent = score;
    gameRunning = true;
    overlay.classList.add('hidden');
    update();
}

function gameOver() {
    gameRunning = false;
    cancelAnimationFrame(animationId);
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('spaceDodgerHigh', highScore);
        highScoreEl.textContent = highScore;
    }
    titleEl.textContent = 'GAME OVER';
    subtitleEl.textContent = `Skor akhir kamu: ${score}`;
    startBtn.textContent = 'Main Lagi';
    overlay.classList.remove('hidden');
}

document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'a') player.dx = -player.speed;
    if (e.key === 'ArrowRight' || e.key === 'd') player.dx = player.speed;
});

document.addEventListener('keyup', e => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'ArrowRight' || e.key === 'd') {
        player.dx = 0;
    }
});

canvas.addEventListener('touchstart', e => {
    const touchX = e.touches[0].clientX;
    const rect = canvas.getBoundingClientRect();
    if (touchX - rect.left < rect.width / 2) {
        player.dx = -player.speed;
    } else {
        player.dx = player.speed;
    }
});

canvas.addEventListener('touchend', () => {
    player.dx = 0;
});

startBtn.addEventListener('click', startGame);
