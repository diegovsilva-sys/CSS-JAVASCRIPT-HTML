const sonic = document.getElementById('sonic');
const inimigo = document.getElementById('inimigo');
const textoPontuacao = document.getElementById('pontuacao');
const textoRecorde = document.getElementById('recorde');

let posX = 120;
let posY = 0;
let velocidadePulo = 0;
let noChao = true;
let jogoAtivo = true;

let indoDireita = false;
let indoEsquerda = false;

let pontuacao = 0;
let recorde = 0;

document.addEventListener('keydown', function(event) {
    if (event.key === 'ArrowRight') {
        indoDireita = true;
    }
    if (event.key === 'ArrowLeft') {
        indoEsquerda = true;
    }
    if (event.key === 'ArrowUp' && noChao && jogoAtivo) {
        velocidadePulo = 22;
        noChao = false;
    }
    if (event.key === ' ' && !jogoAtivo) {
        reiniciarJogo();
    }
});

document.addEventListener('keyup', function(event) {
    if (event.key === 'ArrowRight') {
        indoDireita = false;
    }
    if (event.key === 'ArrowLeft') {
        indoEsquerda = false;
    }
});

function atualizarJogo() {
    if (!jogoAtivo) {
        return;
    }

    if (indoDireita) {
        posX = posX + 10;
        sonic.style.transform = 'scaleX(1)';
    }

    if (indoEsquerda) {
        posX = posX - 10;
        sonic.style.transform = 'scaleX(-1)';
    }

    if (posX < 10) {
        posX = 10;
    }

    if (posX > window.innerWidth - 125) {
        posX = window.innerWidth - 125;
    }

    if (!noChao) {
        posY = posY + velocidadePulo;
        velocidadePulo = velocidadePulo - 1.2;

        if (posY <= 0) {
            posY = 0;
            velocidadePulo = 0;
            noChao = true;
        }
    }

    sonic.style.left = posX + 'px';
    sonic.style.marginBottom = posY + 'px';

    pontuacao = pontuacao + 0.3;
    let pontosAtuais = Math.floor(pontuacao);
    textoPontuacao.innerText = pontosAtuais;

    if (pontosAtuais > recorde) {
        recorde = pontosAtuais;
        textoRecorde.innerText = recorde;
    }

    let posInimigo = inimigo.offsetLeft;

    if (posInimigo < posX + 85 && posInimigo + 50 > posX + 25 && posY < 45) {
        jogoAtivo = false;
        inimigo.style.animationPlayState = 'paused';
    }
}

function reiniciarJogo() {
    posX = 120;
    posY = 0;
    velocidadePulo = 0;
    noChao = true;
    pontuacao = 0;
    jogoAtivo = true;

    sonic.style.left = posX + 'px';
    sonic.style.marginBottom = '0px';
    sonic.style.transform = 'scaleX(1)';

    textoPontuacao.innerText = '0';

    inimigo.classList.remove('animar');
    inimigo.style.animationPlayState = 'running';

    setTimeout(function() {
        inimigo.classList.add('animar');
    }, 10);
}

setInterval(atualizarJogo, 20);