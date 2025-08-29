class Player {
    constructor(canvas) {
        this.x = canvas.width / 2 - 25;
        this.y = canvas.height - 100;
        this.width = 50;
        this.height = 70;
        this.speed = 8;
    }
    
    draw(ctx) {
        ctx.fillStyle = '#4a86e8';
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y);
        ctx.lineTo(this.x + this.width, this.y + this.height);
        ctx.lineTo(this.x, this.y + this.height);
        ctx.closePath();
        ctx.fill();
        
        // Add details to the ship
        ctx.fillStyle = '#6aa8ff';
        ctx.fillRect(this.x + this.width / 2 - 10, this.y + 10, 20, 30);
        
        // Engine glow
        ctx.fillStyle = '#ff9900';
        ctx.beginPath();
        ctx.ellipse(this.x + this.width / 2, this.y + this.height + 5, 8, 15, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    
    update(keys, canvas) {
        if (keys['ArrowLeft'] && this.x > 0) {
            this.x -= this.speed;
        }
        if (keys['ArrowRight'] && this.x + this.width < canvas.width) {
            this.x += this.speed;
        }
        if (keys['ArrowUp'] && this.y > 0) {
            this.y -= this.speed;
        }
        if (keys['ArrowDown'] && this.y + this.height < canvas.height) {
            this.y += this.speed;
        }
    }
    
    shoot() {
        return new Bullet(this.x + this.width / 2 - 3, this.y);
    }
}

class Bullet {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 6;
        this.height = 20;
        this.speed = 10;
    }
    
    draw(ctx) {
        ctx.fillStyle = '#ffcc00';
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
    
    update() {
        this.y -= this.speed;
    }
    
    isOffScreen(canvas) {
        return this.y + this.height < 0;
    }
}

class Enemy {
    constructor(canvas, level) {
        this.x = Math.random() * (canvas.width - 50);
        this.y = -50;
        this.width = 50;
        this.height = 50;
        this.speed = 2 + Math.random() * 2 + level * 0.2;
    }
    
    draw(ctx) {
        ctx.fillStyle = '#ff5252';
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y + this.height);
        ctx.lineTo(this.x + this.width, this.y);
        ctx.lineTo(this.x, this.y);
        ctx.closePath();
        ctx.fill();
        
        // Draw enemy details
        ctx.fillStyle = '#ff7b7b';
        ctx.fillRect(this.x + 10, this.y + 15, 30, 10);
    }
    
    update() {
        this.y += this.speed;
    }
    
    isOffScreen(canvas) {
        return this.y > canvas.height;
    }
    
    collidesWith(object) {
        return (
            this.x < object.x + object.width &&
            this.x + this.width > object.x &&
            this.y < object.y + object.height &&
            this.y + this.height > object.y
        );
    }
}

class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = Math.random() * 5 + 2;
        this.color = `hsl(${Math.random() * 60 + 10}, 100%, 50%)`;
        this.speedX = Math.random() * 6 - 3;
        this.speedY = Math.random() * 6 - 3;
        this.life = 30;
    }
    
    draw(ctx) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
    }
    
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life--;
    }
    
    isDead() {
        return this.life <= 0;
    }
}

class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.keys = {};
        this.player = new Player(canvas);
        this.bullets = [];
        this.enemies = [];
        this.particles = [];
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.enemySpawnRate = 1000;
        this.running = false;
        this.lastEnemySpawn = 0;
        
        // UI elements
        this.scoreElement = document.getElementById('score');
        this.livesElement = document.getElementById('lives');
        this.levelElement = document.getElementById('level');
        this.restartBtn = document.getElementById('restartBtn');
        this.gameOverScreen = document.getElementById('gameOver');
        this.finalScoreElement = document.getElementById('finalScore');
        this.restartGameBtn = document.getElementById('restartGameBtn');
        this.startScreen = document.getElementById('startScreen');
        this.startBtn = document.getElementById('startBtn');
        
        this.setupEventListeners();
        this.createStars();
    }
    
    setupEventListeners() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            
            // Spacebar to shoot
            if (e.key === ' ' && this.running) {
                this.bullets.push(this.player.shoot());
                e.preventDefault(); // Prevent scrolling
            }
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
        
        this.restartBtn.addEventListener('click', () => this.reset());
        this.restartGameBtn.addEventListener('click', () => {
            this.reset();
            this.start();
        });
        
        this.startBtn.addEventListener('click', () => {
            this.startScreen.classList.add('hidden');
            this.reset();
            this.start();
        });
    }
    
    createStars() {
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
    
    start() {
        this.running = true;
        this.lastEnemySpawn = Date.now();
        this.gameLoop();
    }
    
    reset() {
        this.player = new Player(this.canvas);
        this.bullets = [];
        this.enemies = [];
        this.particles = [];
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.enemySpawnRate = 1000;
        
        this.scoreElement.textContent = this.score;
        this.livesElement.textContent = this.lives;
        this.levelElement.textContent = this.level;
        
        this.gameOverScreen.classList.add('hidden');
        this.restartBtn.classList.add('hidden');
    }
    
    spawnEnemy() {
        this.enemies.push(new Enemy(this.canvas, this.level));
    }
    
    checkCollisions() {
        // Bullet-enemy collisions
        for (let i = 0; i < this.bullets.length; i++) {
            for (let j = 0; j < this.enemies.length; j++) {
                if (this.enemies[j].collidesWith(this.bullets[i])) {
                    // Collision detected
                    this.createExplosion(
                        this.enemies[j].x + this.enemies[j].width / 2, 
                        this.enemies[j].y + this.enemies[j].height / 2
                    );
                    this.bullets.splice(i, 1);
                    i--;
                    this.enemies.splice(j, 1);
                    j--;
                    
                    // Increase score
                    this.score += 10;
                    this.scoreElement.textContent = this.score;
                    
                    // Check for level up
                    if (this.score >= this.level * 100) {
                        this.level++;
                        this.levelElement.textContent = this.level;
                        
                        // Increase difficulty
                        if (this.enemySpawnRate > 300) {
                            this.enemySpawnRate -= 100;
                        }
                    }
                    break;
                }
            }
        }
        
        // Player-enemy collisions
        for (let i = 0; i < this.enemies.length; i++) {
            if (this.enemies[i].collidesWith(this.player)) {
                // Collision detected
                this.createExplosion(
                    this.enemies[i].x + this.enemies[i].width / 2, 
                    this.enemies[i].y + this.enemies[i].height / 2
                );
                this.enemies.splice(i, 1);
                i--;
                
                // Decrease lives
                this.lives--;
                this.livesElement.textContent = this.lives;
                
                // Check for game over
                if (this.lives <= 0) {
                    this.gameOver();
                }
            }
        }
    }
    
    createExplosion(x, y) {
        for (let i = 0; i < 15; i++) {
            this.particles.push(new Particle(x, y));
        }
    }
    
    gameOver() {
        this.running = false;
        this.finalScoreElement.textContent = this.score;
        this.gameOverScreen.classList.remove('hidden');
        this.restartBtn.classList.remove('hidden');
    }
    
    update() {
        // Update player
        this.player.update(this.keys, this.canvas);
        
        // Update bullets
        for (let i = 0; i < this.bullets.length; i++) {
            this.bullets[i].update();
            
            // Remove bullets that go off screen
            if (this.bullets[i].isOffScreen(this.canvas)) {
                this.bullets.splice(i, 1);
                i--;
            }
        }
        
        // Update enemies
        for (let i = 0; i < this.enemies.length; i++) {
            this.enemies[i].update();
            
            // Remove enemies that go off screen
            if (this.enemies[i].isOffScreen(this.canvas)) {
                this.enemies.splice(i, 1);
                i--;
                this.score -= 5;
                if (this.score < 0) this.score = 0;
                this.scoreElement.textContent = this.score;
            }
        }
        
        // Update particles
        for (let i = 0; i < this.particles.length; i++) {
            this.particles[i].update();
            
            if (this.particles[i].isDead()) {
                this.particles.splice(i, 1);
                i--;
            }
        }
        
        // Spawn new enemies
        const now = Date.now();
        if (now - this.lastEnemySpawn > this.enemySpawnRate) {
            this.spawnEnemy();
            this.lastEnemySpawn = now;
        }
        
        // Check for collisions
        this.checkCollisions();
    }
    
    draw() {
        // Clear canvas
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw starry background
        this.ctx.fillStyle = 'white';
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * this.canvas.width;
            const y = Math.random() * this.canvas.height;
            const size = Math.random() * 2;
            this.ctx.fillRect(x, y, size, size);
        }
        
        // Draw player
        this.player.draw(this.ctx);
        
        // Draw bullets
        for (const bullet of this.bullets) {
            bullet.draw(this.ctx);
        }
        
        // Draw enemies
        for (const enemy of this.enemies) {
            enemy.draw(this.ctx);
        }
        
        // Draw particles
        for (const particle of this.particles) {
            particle.draw(this.ctx);
        }
    }
    
    gameLoop() {
        if (!this.running) return;
        
        this.update();
        this.draw();
        
        // Request next frame
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Initialize game when page loads
window.addEventListener('load', () => {
    const canvas = document.getElementById('canvas1');
    canvas.width = 800;
    canvas.height = 500;
    const game = new Game(canvas);
});