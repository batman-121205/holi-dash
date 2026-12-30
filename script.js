
// ==========================================
// HOLI DASH - THE ULTIMATE COLOUR BATTLE
// Complete JavaScript
// ==========================================


// 1. HTML ELEMENTS

const opponentSelect = document.getElementById("opponentSelect");
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const timerElement = document.getElementById("timer");
const scoreElement = document.getElementById("score");
const opponentsElement = document.getElementById("opponents");
const healthBar = document.getElementById("healthBar");
const healthText = document.getElementById("healthText");

const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const pauseButton = document.getElementById("pauseButton");

const landingScreen = document.getElementById("landingScreen");
const gameScreen = document.getElementById("gameScreen");


// 2. GAME SETTINGS

const canvasWidth = canvas.width;
const canvasHeight = canvas.height;

const playerSpeed = 3.5;
const enemySpeed = 1.2;

const projectileSpeed = 7;
const playerShootCooldown = 300;
const enemyShootCooldown = 1200;


// 3. GAME VARIABLES

let gameRunning = false;
let gameOver = false;

let gameTime = 90;
let score = 0;
let playerHealth = 100;

let animationId = null;
let lastFrameTime = 0;
let timerAccumulator = 0;


// 4. PLAYER

let player = {
    x: canvasWidth / 2,
    y: canvasHeight / 2,
    radius: 22,
    angle: 0,
    color: "#e53935"
};


// 5. ARRAYS

let enemies = [];
let projectiles = [];
let enemyProjectiles = [];
let splashParticles = [];


// 6. KEYBOARD CONTROLS

const keys = {};

document.addEventListener("keydown", function(event) {

    const key = event.key.toLowerCase();

    if (
        key === "arrowup" ||
        key === "arrowdown" ||
        key === "arrowleft" ||
        key === "arrowright" ||
        key === " "
    ) {
        event.preventDefault();
    }

    keys[key] = true;

    if (!gameRunning || gameOver) return;

    if (key === "l") {
        throwGulal("silver");
    }

    if (key === "p") {
        throwGulal("gold");
    }

});

document.addEventListener("keyup", function(event) {
    keys[event.key.toLowerCase()] = false;
});


// 7. SHOOTING COOLDOWNS

let lastSilverShot = 0;
let lastGoldShot = 0;


// 8. CREATE ENEMIES

function createEnemies() {

    enemies = [];

    const enemyCount = Number(opponentSelect.value);

    const enemyColors = [
        "#9c27b0",
        "#4caf50",
        "#2196f3",
        "#ff9800",
        "#e91e63",
        "#795548"
    ];

    for (let i = 0; i < enemyCount; i++) {

        let x;
        let y;

        do {
            x = Math.random() * (canvasWidth - 100) + 50;
            y = Math.random() * (canvasHeight - 100) + 50;
        } while (
            Math.hypot(x - player.x, y - player.y) < 150
        );

        enemies.push({
            x: x,
            y: y,
            radius: 22,
            health: 100,
            angle: 0,
            color: enemyColors[i],
            type: i % 2 === 0 ? "chase" : "random",
            direction: Math.random() * Math.PI * 2,
            randomTimer: 0,
            lastShot: 0,
            shotColor: "silver"
        });

    }

}


// 9. RESET GAME

function resetGame() {

    player.x = canvasWidth / 2;
    player.y = canvasHeight / 2;
    player.angle = 0;

    playerHealth = 100;
    score = 0;
    gameTime = 90;

    projectiles = [];
    enemyProjectiles = [];
    splashParticles = [];

    lastSilverShot = 0;
    lastGoldShot = 0;

    timerAccumulator = 0;
    lastFrameTime = 0;

    gameOver = false;

    createEnemies();

    updateHUD();
    drawGame();

}


// 10. START GAME

function startGame() {

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    landingScreen.hidden = true;
    gameScreen.hidden = false;

    gameRunning = true;
    gameOver = false;

    pauseButton.textContent = "Ⅱ PAUSE GAME";
    pauseButton.disabled = false;

    resetGame();

    animationId = requestAnimationFrame(gameLoop);

}


// 11. RESTART GAME

function restartGame() {
    startGame();
}


// 12. PAUSE / RESUME GAME

function togglePauseGame() {

    if (gameOver) return;

    if (gameRunning) {

        // PAUSE GAME

        gameRunning = false;

        if (animationId !== null) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }

        // Clear all currently pressed keys
        Object.keys(keys).forEach(key => {
            keys[key] = false;
        });

        pauseButton.textContent = "▶ RESUME GAME";

        // Draw paused screen
        drawGame();

        ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "bold 64px Arial";

        ctx.fillText(
            "PAUSED",
            canvasWidth / 2,
            canvasHeight / 2
        );

    } else {

        // RESUME GAME

        gameRunning = true;

        pauseButton.textContent = "Ⅱ PAUSE GAME";

        lastFrameTime = 0;

        animationId = requestAnimationFrame(gameLoop);

    }

}


// 13. BUTTON EVENT LISTENERS

startButton.addEventListener("click", startGame);

restartButton.addEventListener("click", restartGame);

pauseButton.addEventListener("click", togglePauseGame);


// 14. UPDATE HUD

function updateHUD() {

    timerElement.textContent = gameTime;
    scoreElement.textContent = score;
    opponentsElement.textContent = enemies.length;

    healthBar.style.width = playerHealth + "%";
    healthText.textContent = playerHealth + "%";

    if (playerHealth <= 30) {
        healthBar.style.backgroundColor = "#e53935";
    } else {
        healthBar.style.backgroundColor = "#4caf50";
    }

}


// 15. PLAYER MOVEMENT

function movePlayer() {

    let dx = 0;
    let dy = 0;

    if (keys["w"] || keys["arrowup"]) dy -= 1;
    if (keys["s"] || keys["arrowdown"]) dy += 1;
    if (keys["a"] || keys["arrowleft"]) dx -= 1;
    if (keys["d"] || keys["arrowright"]) dx += 1;

    if (dx !== 0 || dy !== 0) {

        const magnitude = Math.hypot(dx, dy);

        dx /= magnitude;
        dy /= magnitude;

        player.x += dx * playerSpeed;
        player.y += dy * playerSpeed;

        player.angle = Math.atan2(dy, dx);

    }

    player.x = Math.max(
        player.radius,
        Math.min(canvasWidth - player.radius, player.x)
    );

    player.y = Math.max(
        player.radius,
        Math.min(canvasHeight - player.radius, player.y)
    );

}


// 16. CHARACTER HAND POSITION

function getWorldHandPosition(x, y, angle, color) {

    const localX = color === "silver" ? -20 : 20;
    const localY = 8;

    const worldX =
        x + localX * Math.cos(angle) - localY * Math.sin(angle);

    const worldY =
        y + localX * Math.sin(angle) + localY * Math.cos(angle);

    return {
        x: worldX,
        y: worldY
    };

}


// 17. THROW PLAYER GULAL

function throwGulal(color) {

    const now = Date.now();

    if (color === "silver") {

        if (now - lastSilverShot < playerShootCooldown) return;

        lastSilverShot = now;

    } else {

        if (now - lastGoldShot < playerShootCooldown) return;

        lastGoldShot = now;

    }

    const hand = getWorldHandPosition(
        player.x,
        player.y,
        player.angle,
        color
    );

    projectiles.push({

        x: hand.x,
        y: hand.y,

        vx: Math.cos(player.angle) * projectileSpeed,
        vy: Math.sin(player.angle) * projectileSpeed,

        color: color,
        radius: 7

    });

}


// 18. ENEMY SHOOTING

function enemyThrowGulal(enemy) {

    const now = Date.now();

    if (now - enemy.lastShot < enemyShootCooldown) return;

    enemy.lastShot = now;

    const angle = Math.atan2(
        player.y - enemy.y,
        player.x - enemy.x
    );

    enemy.angle = angle;

    const color = enemy.shotColor;

    enemy.shotColor =
        color === "silver" ? "gold" : "silver";

    const hand = getWorldHandPosition(
        enemy.x,
        enemy.y,
        angle,
        color
    );

    enemyProjectiles.push({

        x: hand.x,
        y: hand.y,

        vx: Math.cos(angle) * projectileSpeed,
        vy: Math.sin(angle) * projectileSpeed,

        color: color,
        radius: 7

    });

}


// 19. UPDATE PLAYER PROJECTILES

function updateProjectiles() {

    for (let i = projectiles.length - 1; i >= 0; i--) {

        const p = projectiles[i];

        p.x += p.vx;
        p.y += p.vy;

        if (
            p.x < -20 ||
            p.x > canvasWidth + 20 ||
            p.y < -20 ||
            p.y > canvasHeight + 20
        ) {
            projectiles.splice(i, 1);
        }

    }

}


// 20. UPDATE ENEMY PROJECTILES

function updateEnemyProjectiles() {

    for (let i = enemyProjectiles.length - 1; i >= 0; i--) {

        const p = enemyProjectiles[i];

        p.x += p.vx;
        p.y += p.vy;

        if (
            p.x < -20 ||
            p.x > canvasWidth + 20 ||
            p.y < -20 ||
            p.y > canvasHeight + 20
        ) {
            enemyProjectiles.splice(i, 1);
        }

    }

}


// 21. CREATE GULAL SPLASH

function createGulalSplash(x, y, color) {

    const particleColor = color === "silver"
        ? "#C0C0C0"
        : "#FFD700";

    for (let i = 0; i < 15; i++) {

        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 3 + 1;

        splashParticles.push({

            x: x,
            y: y,

            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,

            radius: Math.random() * 3 + 2,
            alpha: 1,
            color: particleColor

        });

    }

}


// 22. UPDATE SPLASH PARTICLES

function updateSplashParticles() {

    for (let i = splashParticles.length - 1; i >= 0; i--) {

        const particle = splashParticles[i];

        particle.x += particle.vx;
        particle.y += particle.vy;

        particle.alpha -= 0.025;
        particle.radius *= 0.98;

        if (particle.alpha <= 0) {
            splashParticles.splice(i, 1);
        }

    }

}


// 23. DRAW SPLASH PARTICLES

function drawSplashParticles() {

    for (const particle of splashParticles) {

        ctx.save();

        ctx.globalAlpha = particle.alpha;
        ctx.fillStyle = particle.color;
        ctx.shadowColor = particle.color;
        ctx.shadowBlur = 10;

        ctx.beginPath();

        ctx.arc(
            particle.x,
            particle.y,
            particle.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.restore();

    }

}


// 24. MOVE ENEMIES

function moveEnemies() {

    for (const enemy of enemies) {

        let dx = 0;
        let dy = 0;

        if (enemy.type === "chase") {

            dx = player.x - enemy.x;
            dy = player.y - enemy.y;

            const distance = Math.hypot(dx, dy);

            if (distance > 0) {
                dx /= distance;
                dy /= distance;
            }

        } else {

            enemy.randomTimer++;

            if (enemy.randomTimer > 60) {

                enemy.direction = Math.random() * Math.PI * 2;
                enemy.randomTimer = 0;

            }

            dx = Math.cos(enemy.direction);
            dy = Math.sin(enemy.direction);

        }

        enemy.x += dx * enemySpeed;
        enemy.y += dy * enemySpeed;

        enemy.angle = Math.atan2(dy, dx);

        if (
            enemy.x < enemy.radius ||
            enemy.x > canvasWidth - enemy.radius
        ) {
            enemy.direction = Math.PI - enemy.direction;
        }

        if (
            enemy.y < enemy.radius ||
            enemy.y > canvasHeight - enemy.radius
        ) {
            enemy.direction = -enemy.direction;
        }

        enemy.x = Math.max(
            enemy.radius,
            Math.min(canvasWidth - enemy.radius, enemy.x)
        );

        enemy.y = Math.max(
            enemy.radius,
            Math.min(canvasHeight - enemy.radius, enemy.y)
        );

        enemyThrowGulal(enemy);

    }

}


// 25. CHECK COLLISION

function checkCollision(object1, object2) {

    const distance = Math.hypot(
        object1.x - object2.x,
        object1.y - object2.y
    );

    return distance < object1.radius + object2.radius;

}


// 26. PLAYER PROJECTILE COLLISIONS

function checkPlayerProjectileCollisions() {

    for (let i = projectiles.length - 1; i >= 0; i--) {

        const projectile = projectiles[i];

        for (let j = enemies.length - 1; j >= 0; j--) {

            const enemy = enemies[j];

            if (checkCollision(projectile, enemy)) {

                createGulalSplash(
                    projectile.x,
                    projectile.y,
                    projectile.color
                );

                if (projectile.color === "silver") {

                    enemy.health -= 10;
                    score += 10;

                } else {

                    enemy.health -= 20;
                    score += 20;

                }

                projectiles.splice(i, 1);

                if (enemy.health <= 0) {
                    enemies.splice(j, 1);
                }

                break;

            }

        }

    }

}


// 27. ENEMY PROJECTILE COLLISIONS

function checkEnemyProjectileCollisions() {

    for (let i = enemyProjectiles.length - 1; i >= 0; i--) {

        const projectile = enemyProjectiles[i];

        if (checkCollision(projectile, player)) {

            createGulalSplash(
                projectile.x,
                projectile.y,
                projectile.color
            );

            if (projectile.color === "silver") {
                playerHealth -= 5;
            } else {
                playerHealth -= 10;
            }

            playerHealth = Math.max(0, playerHealth);

            enemyProjectiles.splice(i, 1);

        }

    }

}


// 28. DRAW CHARACTER

function drawCharacter(character, isPlayer = false) {

    ctx.save();

    ctx.translate(character.x, character.y);
    ctx.rotate(character.angle);

    // Legs
    ctx.fillStyle = isPlayer ? "#1565c0" : "#263238";

    ctx.fillRect(-12, 8, 10, 18);
    ctx.fillRect(3, 8, 10, 18);

    // Shoes
    ctx.fillStyle = "#ffffff";

    ctx.fillRect(-14, 23, 13, 6);
    ctx.fillRect(3, 23, 13, 6);

    // Body / T-shirt
    ctx.fillStyle = character.color;

    ctx.beginPath();
    ctx.roundRect(-15, -13, 30, 27, 7);
    ctx.fill();

    // Arms
    ctx.strokeStyle = "#ffcc99";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";

    ctx.beginPath();

    ctx.moveTo(-13, -6);
    ctx.lineTo(-21, 8);

    ctx.moveTo(13, -6);
    ctx.lineTo(21, 8);

    ctx.stroke();

    // Head
    ctx.fillStyle = "#ffcc99";

    ctx.beginPath();
    ctx.arc(0, -23, 10, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = "#2b1b12";

    ctx.beginPath();
    ctx.arc(0, -27, 9, Math.PI, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = "#000000";

    ctx.beginPath();
    ctx.arc(4, -23, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Silver gulal hand
    ctx.fillStyle = "#c0c0c0";

    ctx.beginPath();
    ctx.arc(-20, 8, 5, 0, Math.PI * 2);
    ctx.fill();

    // Golden gulal hand
    ctx.fillStyle = "#ffd700";

    ctx.beginPath();
    ctx.arc(20, 8, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

}


// 29. DRAW ENEMY HEALTH BAR

function drawEnemyHealthBar(enemy) {

    const barWidth = 40;
    const barHeight = 5;

    const x = enemy.x - barWidth / 2;
    const y = enemy.y - 38;

    ctx.fillStyle = "#444444";

    ctx.fillRect(
        x,
        y,
        barWidth,
        barHeight
    );

    ctx.fillStyle = "#4caf50";

    ctx.fillRect(
        x,
        y,
        barWidth * Math.max(0, enemy.health / 100),
        barHeight
    );

}


// 30. DRAW PLAYER PROJECTILES

function drawProjectiles() {

    for (const p of projectiles) {

        const color = p.color === "silver"
            ? "#C0C0C0"
            : "#FFD700";

        ctx.save();

        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 15;

        ctx.beginPath();

        ctx.arc(
            p.x,
            p.y,
            p.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.restore();

    }

}


// 31. DRAW ENEMY PROJECTILES

function drawEnemyProjectiles() {

    for (const p of enemyProjectiles) {

        const color = p.color === "silver"
            ? "#C0C0C0"
            : "#FFD700";

        ctx.save();

        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 15;

        ctx.beginPath();

        ctx.arc(
            p.x,
            p.y,
            p.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.restore();

    }

}


// 32. DRAW ARENA

function drawArena() {

    // Arena background
    ctx.fillStyle = "#fff8e7";

    ctx.fillRect(
        0,
        0,
        canvasWidth,
        canvasHeight
    );

    // Decorative background dots
    const colors = [
        "rgba(255, 0, 100, 0.12)",
        "rgba(255, 190, 0, 0.12)",
        "rgba(0, 180, 100, 0.12)",
        "rgba(0, 120, 255, 0.12)"
    ];

    let colorIndex = 0;

    for (let x = 30; x < canvasWidth; x += 60) {

        for (let y = 30; y < canvasHeight; y += 60) {

            ctx.fillStyle = colors[colorIndex % colors.length];

            ctx.beginPath();

            ctx.arc(
                x,
                y,
                4,
                0,
                Math.PI * 2
            );

            ctx.fill();

            colorIndex++;

        }

    }

    // Decorative Holi powder splashes in corners
    drawHoliSplash(45, 45, "#ff4081");

    drawHoliSplash(
        canvasWidth - 45,
        45,
        "#ffca28"
    );

    drawHoliSplash(
        45,
        canvasHeight - 45,
        "#66bb6a"
    );

    drawHoliSplash(
        canvasWidth - 45,
        canvasHeight - 45,
        "#42a5f5"
    );

    // Colourful arena border
    const borderColors = [
        "#ff4081",
        "#ffca28",
        "#66bb6a",
        "#42a5f5"
    ];

    ctx.lineWidth = 6;

    for (let i = 0; i < borderColors.length; i++) {

        ctx.strokeStyle = borderColors[i];

        ctx.strokeRect(
            4 + i * 3,
            4 + i * 3,
            canvasWidth - 8 - i * 6,
            canvasHeight - 8 - i * 6
        );

    }

}


// 33. DRAW DECORATIVE HOLI SPLASH

function drawHoliSplash(x, y, color) {

    ctx.save();

    ctx.fillStyle = color;

    for (let i = 0; i < 12; i++) {

        const angle = (Math.PI * 2 / 12) * i;
        const distance = 15 + (i % 3) * 5;

        const particleX = x + Math.cos(angle) * distance;
        const particleY = y + Math.sin(angle) * distance;

        ctx.globalAlpha = 0.55;

        ctx.beginPath();

        ctx.arc(
            particleX,
            particleY,
            5 + (i % 3) * 2,
            0,
            Math.PI * 2
        );

        ctx.fill();

    }

    // Central powder spot
    ctx.globalAlpha = 0.35;

    ctx.beginPath();

    ctx.arc(
        x,
        y,
        13,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.restore();

}


// 34. DRAW GAME

function drawGame() {

    ctx.clearRect(
        0,
        0,
        canvasWidth,
        canvasHeight
    );

    drawArena();

    drawProjectiles();
    drawEnemyProjectiles();

    for (const enemy of enemies) {

        drawEnemyHealthBar(enemy);
        drawCharacter(enemy);

    }

    drawCharacter(player, true);

    drawSplashParticles();

}


// 35. CHECK GAME STATUS

function checkGameStatus() {

    if (playerHealth <= 0) {

        playerHealth = 0;

        updateHUD();

        endGame("defeat");

        return true;

    }

    if (enemies.length === 0) {

        endGame("elimination");

        return true;

    }

    if (gameTime <= 0) {

        gameTime = 0;

        updateHUD();

        endGame("victory");

        return true;

    }

    return false;

}


// 36. END GAME SCREEN

function endGame(result) {

    gameRunning = false;
    gameOver = true;

    if (animationId !== null) {

        cancelAnimationFrame(animationId);
        animationId = null;

    }

    // Disable pause after game ends
    pauseButton.textContent = "GAME FINISHED";
    pauseButton.disabled = true;

    drawGame();

    ctx.fillStyle = "rgba(0, 0, 0, 0.75)";

    ctx.fillRect(
        0,
        0,
        canvasWidth,
        canvasHeight
    );

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    let message;
    let messageColor;
    let fontSize = 72;

    if (result === "defeat") {

        message = "GAME OVER!";
        messageColor = "#ff3333";

    } else if (result === "elimination") {

        message = "ALL OPPONENTS ELIMINATED!";
        messageColor = "#ffd700";
        fontSize = 38;

    } else {

        message = "YOU WIN!";
        messageColor = "#ffd700";

    }

    ctx.save();

    ctx.fillStyle = messageColor;
    ctx.shadowColor = messageColor;
    ctx.shadowBlur = 25;

    ctx.font = `bold ${fontSize}px Arial`;

    ctx.fillText(
        message,
        canvasWidth / 2,
        canvasHeight / 2 - 35
    );

    ctx.restore();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 25px Arial";

    ctx.fillText(
        "Final Score: " + score,
        canvasWidth / 2,
        canvasHeight / 2 + 35
    );

    ctx.font = "20px Arial";

    ctx.fillText(
        "Remaining Health: " + playerHealth + "%",
        canvasWidth / 2,
        canvasHeight / 2 + 75
    );

}


// 37. UPDATE GAME TIMER

function updateTimer(deltaTime) {

    timerAccumulator += deltaTime;

    while (timerAccumulator >= 1000 && gameTime > 0) {

        gameTime--;
        timerAccumulator -= 1000;

    }

    updateHUD();

}


// 38. MAIN GAME LOOP

function gameLoop(timestamp) {

    if (!gameRunning) return;

    if (lastFrameTime === 0) {
        lastFrameTime = timestamp;
    }

    const deltaTime = Math.min(
        timestamp - lastFrameTime,
        100
    );

    lastFrameTime = timestamp;

    updateTimer(deltaTime);

    if (checkGameStatus()) return;

    movePlayer();
    moveEnemies();

    updateProjectiles();
    updateEnemyProjectiles();

    updateSplashParticles();

    checkPlayerProjectileCollisions();
    checkEnemyProjectileCollisions();

    updateHUD();

    if (checkGameStatus()) return;

    drawGame();

    animationId = requestAnimationFrame(gameLoop);

}


// ==========================================
// GAME INITIALIZATION
// ==========================================

// Show landing screen when the page loads
landingScreen.hidden = false;
gameScreen.hidden = true;

// Prepare the game without starting it
gameRunning = false;
gameOver = false;

resetGame();
