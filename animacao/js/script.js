const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('highScore');

let score = 0;
let highScore = localStorage.getItem('bird_survivor_record') || 0;
highScoreEl.innerText = highScore;

let gameFrame = 0;
let animationId;
let isGameOver = false;

// Controle (Bater as asas)
function flap() {
    if (!isGameOver) {
        bird.vy = bird.jumpStrength; // Dá o impulso para cima
    } else {
        resetGame(); // Reinicia se estiver na tela de Game Over
    }
}

window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w') {
        flap();
    }
});
canvas.addEventListener('mousedown', flap); // Permite jogar pelo mouse

// Objeto do Pássaro
const bird = {
    x: 150, 
    y: 250,
    radius: 15,
    vy: 0,
    gravity: 0.5,
    jumpStrength: -8, // Força do pulo
    
    update() {
        this.vy += this.gravity;
        this.y += this.vy;

        // Bateu no chão ou no teto = Fim de Jogo
        if (this.y + this.radius >= canvas.height || this.y - this.radius <= 0) {
            gameOver();
        }
    },
    
    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Inclina o pássaro baseado se está subindo ou caindo
        let rotation = Math.min(Math.PI / 4, Math.max(-Math.PI / 4, (this.vy * 0.1)));
        ctx.rotate(rotation);

        // Corpo do Pássaro (Amarelo)
        ctx.fillStyle = "#f1c40f";
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // Olho (Branco e Preto)
        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.arc(5, -5, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(7, -5, 2, 0, Math.PI * 2);
        ctx.fill();

        // Bico (Laranja)
        ctx.fillStyle = "#e67e22";
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(25, 5);
        ctx.lineTo(10, 10);
        ctx.fill();

        // Asa
        ctx.fillStyle = "#f39c12";
        ctx.beginPath();
        ctx.ellipse(-5, 5, 8, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
};

let walls = [];

// Objeto da Parede (Canos)
class Wall {
    constructor() {
        this.x = canvas.width;
        this.width = 60;
        this.gap = 140; // Espaço para o pássaro passar
        // Calcula altura aleatória para a parede de cima
        this.topHeight = Math.random() * (canvas.height - this.gap - 100) + 50; 
        this.bottomY = this.topHeight + this.gap;
        this.speed = 3.5;
        this.passed = false;
    
    update() {
        this.x -= this.speed;
    }
    
    draw() {
        ctx.fillStyle = "#2ecc71";
        ctx.fillRect(this.x, 0, this.width, this.topHeight);
        ctx.fillRect(this.x - 5, this.topHeight - 20, this.width + 10, 20);
        ctx.fillRect(this.x, this.bottomY, this.width, canvas.height - this.bottomY);
        ctx.fillRect(this.x - 5, this.bottomY, this.width + 10, 20);
        
        ctx.strokeStyle = "#27ae60";
        ctx.lineWidth = 4;
        ctx.strokeRect(this.x, 0, this.width, this.topHeight);
        ctx.strokeRect(this.x, this.bottomY, this.width, canvas.height - this.bottomY);
    }
}

let floorX = 0;
function drawFloor() {
    ctx.fillStyle = "#ded895";
    ctx.fillRect(floorX, canvas.height - 20, canvas.width + 20, 20);
    ctx.fillRect(floorX + canvas.width, canvas.height - 20, canvas.width + 20, 20);
    
    ctx.fillStyle = "#73bf2e";
    ctx.fillRect(floorX, canvas.height - 30, canvas.width + 20, 10);
    ctx.fillRect(floorX + canvas.width, canvas.height - 30, canvas.width + 20, 10);
    
    floorX -= 3.5;
    if (floorX <= -canvas.width) floorX = 0;
}

function handleWalls() {

    if (gameFrame % 100 === 0) {
        walls.push(new Wall());
    }

    for (let i = 0; i < walls.length; i++) {
        let wall = walls[i];
        wall.update();
        wall.draw();

        if (bird.x + bird.radius - 2 > wall.x && bird.x - bird.radius + 2 < wall.x + wall.width) {
            if (bird.y - bird.radius + 2 < wall.topHeight || bird.y + bird.radius - 2 > wall.bottomY) {
                gameOver();
            }
        }

        if (wall.x + wall.width < bird.x && !wall.passed) {
            score++;
            scoreEl.innerText = score;
            wall.passed = true;
        }

        if (wall.x + wall.width < 0) {
            walls.splice(i, 1);
            i--;
        }
    }
}

function gameOver() {
    isGameOver = true;
    
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('bird_survivor_record', highScore);
        highScoreEl.innerText = highScore;
    }

    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = "white";
    ctx.font = "40px Arial";
    ctx.textAlign = "center";
    ctx.fillText("VOCÊ BATEU!", canvas.width / 2, canvas.height / 2 - 20);
    ctx.font = "20px Arial";
    ctx.fillText("Pressione espaço ou clique para reiniciar", canvas.width / 2, canvas.height / 2 + 20);
    
    cancelAnimationFrame(animationId);
}

function resetGame() {
    walls = [];
    score = 0;
    scoreEl.innerText = score;
    gameFrame = 0;
    bird.y = 250;
    bird.vy = 0;
    isGameOver = false;
    gameLoop();
}

function gameLoop() {
    if (!isGameOver) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        handleWalls();
        drawFloor();
        
        bird.update();
        bird.draw();
        
        gameFrame++;
        animationId = requestAnimationFrame(gameLoop);
    }
}

gameLoop();