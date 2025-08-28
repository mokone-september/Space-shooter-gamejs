// game.js
// Game variables
const canvas = document.getElementById('canvas1');
const ctx = canvas.getContext('2d');
canvas.width = 800;
canvas.height = 500;

const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const levelElement = document.getElementById('level');
const restartBtn = document.getElementById('restartBtn');
const gameOverScreen = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');
const restartGameBtn = document.getElementById('restartGameBtn');
const startScreen = document.getElementById('startScreen');
const startBtn = document.getElementById('startBtn');

// Game state
let game = {
    running: false,
    score: 0,
    lives: 3,
    level: 1,
    enemySpawnRate: 1000 // milliseconds
};

// Player object
const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 100,
    width: 50,
    height: 70,
    speed: 8,
    movingLeft: false,
    movingRight: false,
    movingUp: false,
    movingDown: false
};

// Arrays to store game objects
let bullets = [];
let enemies = [];
let particles = [];

// Key states
const keys = {};

// Draw player ship
function drawPlayer() {
    ctx.fillStyle = '#4a86e8';
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2, player.y);
    ctx.lineTo(player.x + player.width, player.y + player.height);
    ctx.lineTo(player.x, player.y + player.height);
    ctx.closePath();
    ctx.fill();
    
    // Add details to the ship
    ctx.fillStyle = '#6aa8ff';
    ctx.fillRect(player.x + player.width / 2 - 10, player.y + 10, 20, 30);
    
    // Engine glow
    ctx.fillStyle = '#ff9900';
    ctx.beginPath();
    ctx.ellipse(player.x + player.width / 2, player.y + player.height + 5, 8, 15, 0, 0, Math.PI * 2);
    ctx.fill();
}

// Create a bullet
function shoot() {
    bullets.push({
        x: player.x + player.width / 2 - 3,
        y: player.y,
        width: 6,
        height: 20,
        speed: 10
    });
}

// Draw and update bullets
function handleBullets() {
    for (let i = 0; i < bullets.length; i++) {
        const bullet = bullets[i];
        bullet.y -= bullet.speed;
        
        // Draw bullet
        ctx.fillStyle = '#ffcc00';
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        
        // Remove bullets that go off screen
        if (bullet.y + bullet.height < 0) {
            bullets.splice(i, 1);
            i--;
        }
    }
}

// Create enemy
function spawnEnemy() {
    const x = Math.random() * (canvas.width - 50);
    const speed = 2 + Math.random() * 2 + game.level * 0.2;
    
    enemies.push({
        x: x,
        y: -50,
        width: 50,
        height: 50,
        speed: speed
    });
}

// Draw and update enemies
function handleEnemies() {
    for (let i = 0; i < enemies.length; i++) {
        const enemy = enemies[i];
        enemy.y += enemy.speed;
        
        // Draw enemy
        ctx.fillStyle = '#ff5252';
        ctx.beginPath();
        ctx.moveTo(enemy.x + enemy.width / 2, enemy.y + enemy.height);
        ctx.lineTo(enemy.x + enemy.width, enemy.y);
        ctx.lineTo(enemy.x, enemy.y);
        ctx.closePath();
        ctx.fill();
        
        // Draw enemy details
        ctx.fillStyle = '#ff7b7b';
        ctx.fillRect(enemy.x + 10, enemy.y + 15, 30, 10);
        
        // Remove enemies that go off screen
        if (enemy.y > canvas.height) {
            enemies.splice(i, 1);
            i--;
            game.score -= 5;
            if (game.score < 0) game.score = 0;
            scoreElement.textContent = game.score;
        }
    }
}

// Check for collisions
function checkCollisions() {
    // Bullet-enemy collisions
    for (let i = 0; i < bullets.length; i++) {
        for (let j = 0; j < enemies.length; j++) {
            const bullet = bullets[i];
            const enemy = enemies[j];
            
            if (
                bullet.x < enemy.x + enemy.width &&
                bullet.x + bullet.width > enemy.x &&
                bullet.y < enemy.y + enemy.height &&
                bullet.y + bullet.height > enemy.y
            ) {
                // Collision detected
                createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
                bullets.splice(i, 1);
                i--;
                enemies.splice(j, 1);
                j--;
                
                // Increase score
                game.score += 10;
                scoreElement.textContent = game.score;
                
                // Check for level up
                if (game.score >= game.level * 100) {
                    game.level++;
                    levelElement.textContent = game.level;
                    
                    // Increase difficulty
                    if (game.enemySpawnRate > 300) {
                        game.enemySpawnRate -= 100;
                    }
                }
                break;
            }
        }
    }
    
    // Player-enemy collisions
    for (let i = 0; i < enemies.length; i++) {
        const enemy = enemies[i];
        
        if (
            player.x < enemy.x + enemy.width &&
            player.x + player.width > enemy.x &&
            player.y < enemy.y + enemy.height &&
            player.y + player.height > enemy.y
        ) {
            // Collision detected
            createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
            enemies.splice(i, 1);
            i--;
            
            // Decrease lives
            game.lives--;
            livesElement.textContent = game.lives;
            
            // Check for game over
            if (game.lives <= 0) {
                gameOver();
            }
        }
    }
}

// Create explosion effect
function createExplosion(x, y) {
    for (let i = 0; i < 15; i++) {
        particles.push({
            x: x,
            y: y,
            radius: Math.random() * 5 + 2,
            color: `hsl(${Math.random() * 60 + 10}, 100%, 50%)`,
            speedX: Math.random() * 6 - 3,
            speedY: Math.random() * 6 - 3,
            life: 30
        });
    }
}

// Draw and update particles
function handleParticles() {
    for (let i = 0; i < particles.length; i++) {
        const particle = particles[i];
        
        particle.x += particle.speedX;
        particle.y += particle.speedY;
        particle.life--;
        
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fillStyle = particle.color;
        ctx.fill();
        
        if (particle.life <= 0) {
            particles.splice(i, 1);
            i--;
        }
    }
}

// Game over function
function gameOver() {
    game.running = false;
    finalScoreElement.textContent = game.score;
    gameOverScreen.classList.remove('hidden');
    restartBtn.classList.remove('hidden');
}

// Reset game state
function resetGame() {
    game = {
        running: true,
        score: 0,
        lives: 3,
        level: 1,
        enemySpawnRate: 1000
    };
    
    scoreElement.textContent = game.score;
    livesElement.textContent = game.lives;
    levelElement.textContent = game.level;
    
    player.x = canvas.width / 2 - 25;
    player.y = canvas.height - 100;
    
    bullets = [];
    enemies = [];
    particles = [];
    
    gameOverScreen.classList.add('hidden');
    restartBtn.classList.add('hidden');
}

// Game loop
function gameLoop() {
    if (!game.running) return;
    
    // Clear canvas
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw starry background
    ctx.fillStyle = 'white';
    for (let i = 0; i < 50; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const size = Math.random() * 2;
        ctx.fillRect(x, y, size, size);
    }
    
    // Handle player movement
    if (keys['ArrowLeft'] && player.x > 0) {
        player.x -= player.speed;
    }
    if (keys['ArrowRight'] && player.x + player.width < canvas.width) {
        player.x += player.speed;
    }
    if (keys['ArrowUp'] && player.y > 0) {
        player.y -= player.speed;
    }
    if (keys['ArrowDown'] && player.y + player.height < canvas.height) {
        player.y += player.speed;
    }
    
    // Draw player
    drawPlayer();
    
    // Handle bullets
    handleBullets();
    
    // Handle enemies
    handleEnemies();
    
    // Handle particles
    handleParticles();
    
    // Check for collisions
    checkCollisions();
    
    // Request next frame
    requestAnimationFrame(gameLoop);
}

// Event listeners
window.addEventListener('keydown', function(e) {
    keys[e.key] = true;
    
    // Spacebar to shoot
    if (e.key === ' ' && game.running) {
        shoot();
        e.preventDefault(); // Prevent scrolling
    }
});

window.addEventListener('keyup', function(e) {
    keys[e.key] = false;
});

restartBtn.addEventListener('click', resetGame);
restartGameBtn.addEventListener('click', function() {
    resetGame();
    gameLoop();
});

startBtn.addEventListener('click', function() {
    startScreen.classList.add('hidden');
    resetGame();
    gameLoop();
    
    // Start enemy spawning
    setInterval(function() {
        if (game.running) {
            spawnEnemy();
        }
    }, game.enemySpawnRate);
});

// Create stars for background
function createStars() {
    const starsContainer = document.createElement('div');
    starsContainer.classList.add('stars');
    document.body.appendChild(starsContainer);
    
    for (let i = 0; i < 100; i++) {
        const star = document.createElement('div');
        star.classList.add('star');
        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${Math.random() * 100}%`;
        star.style.width = `${Math.random() * 3}px`;
        star.style.height = star.style.width;
        starsContainer.appendChild(star);
    }
}

// Initialize
createStars();