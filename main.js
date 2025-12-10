/* Solución sin sprites
const canvas = document.getElementById("miCanvas");
const ctx = canvas.getContext("2d");

// --- 1. CONFIGURACIÓN DE IMÁGENES ---

// AQUÍ PONES TUS ARCHIVOS:
const rutasDeTusImagenes = [
    './assets/spaceship/1.png', // Frame 1
    './assets/spaceship/2.png', // Frame 2
    './assets/spaceship/3.png', // Frame 3
    './assets/spaceship/4.png', // Frame 4
    './assets/spaceship/5.png', // Frame 5
    './assets/spaceship/6.png', // Frame 6
    './assets/spaceship/7.png', // Frame 7
    './assets/spaceship/8.png', // Frame 8
];

const imagenesCargadas = []; // Aquí se guardarán los objetos imagen reales
let conteoCargas = 0;        // Para saber cuándo están listas

// Función para precargar todas las imágenes antes de jugar
function cargarRecursos() {
    rutasDeTusImagenes.forEach((ruta, index) => {
        const img = new Image();
        img.src = ruta;
        
        // Cuando una carga, sumamos al contador
        img.onload = () => {
            conteoCargas++;
            console.log(`Cargada imagen ${index + 1} de ${rutasDeTusImagenes.length}`);
            
            // Si ya cargaron TODAS (las 8), arrancamos el juego
            if (conteoCargas === rutasDeTusImagenes.length) {
                // Ordenamos el array para asegurar que el 1 es el 1 y el 2 es el 2
                // (A veces cargan en desorden por internet)
                loop(); 
            }
        };
        
        imagenesCargadas.push(img);
    });
}

// --- 2. OBJETOS ---

const Jugador = {
    x: canvas.width / 2 - 32,
    y: canvas.height - 100,
    ancho: 64,  // Tamaño visual en pantalla
    alto: 64,
    
    // ANIMACIÓN
    sprites: imagenesCargadas, // Referencia a nuestro array de fotos
    frameActual: 0,
    totalFrames: 8,            // Tienes 8 imágenes
    timerAnimacion: 0,
    velocidadAnimacion: 5      // Velocidad (menor = más rápido)
}

let bala = null;

function crearBala(x, y){
    return { color: "#ffff00", x: x, y: y, ancho: 5, alto: 15, active: true }
}

// --- 3. CONTROLES (Igual que antes) ---
const teclas = { Arriba: false, Abajo: false, Izquierda: false, Derecha: false }
let spaceKeyPressed = false;

window.addEventListener('keydown', (e) => { if(e.code === "Space") { e.preventDefault(); shoot(); } else moveOrStop(e.key, true) });
window.addEventListener('keyup', (e) => { if(e.code === "Space") spaceKeyPressed = false; else moveOrStop(e.key, false) });

function moveOrStop(key, move){
    switch(key) {
        case 'ArrowUp': case 'w': case 'W': teclas.Arriba = move; break;
        case 'ArrowDown': case 's': case 'S': teclas.Abajo = move; break;
        case 'ArrowLeft': case 'a': case 'A': teclas.Izquierda = move; break;
        case 'ArrowRight': case 'd': case 'D': teclas.Derecha = move; break;
    }
}

function shoot() {
    if(!spaceKeyPressed){
        // Ajustamos x + 32 (mitad de 64)
        bala = crearBala(Jugador.x + 32 - 2.5, Jugador.y);
        spaceKeyPressed = true;
    }
}

// --- 4. LÓGICA ---

function actualizar() {
    // Movimiento Jugador
    if(teclas.Arriba && Jugador.y > 0) Jugador.y -= 5
    if(teclas.Abajo && Jugador.y < (canvas.height - Jugador.alto)) Jugador.y += 5
    if(teclas.Izquierda && Jugador.x > 0) Jugador.x -=5
    if(teclas.Derecha && Jugador.x < canvas.width - Jugador.ancho) Jugador.x +=5
    
    // Movimiento Bala
    if(bala !== null && bala.active){
        bala.y -= 10;
        if (bala.y + bala.alto < 0) { bala.active = false; bala = null; }
    }

    // --- LÓGICA DE ANIMACIÓN ---
    Jugador.timerAnimacion++;
    if (Jugador.timerAnimacion > Jugador.velocidadAnimacion) {
        Jugador.frameActual++;
        
        // Si llegamos al final del array (8), volvemos a la imagen 0
        if (Jugador.frameActual >= Jugador.totalFrames) {
            Jugador.frameActual = 0;
        }
        Jugador.timerAnimacion = 0;
    }
}

function dibujar(){
    ctx.clearRect(0,0, canvas.width, canvas.height);
    
    // --- DIBUJAR SPRITE ACTUAL ---
    // 1. Seleccionamos la foto correspondiente al frame actual
    let imagenParaDibujar = Jugador.sprites[Jugador.frameActual];

    // 2. Usamos el drawImage simple (Imagen, X, Y, Ancho, Alto)
    // OJO: Asegúrate de que la imagen haya cargado antes de dibujarla (el onload lo garantiza)
    if (imagenParaDibujar) {
            ctx.drawImage(
            imagenParaDibujar, 
            Jugador.x, 
            Jugador.y, 
            Jugador.ancho, 
            Jugador.alto
        );
    }
    
    // Dibujar Bala
    if (bala !== null && bala.active) {
        ctx.fillStyle = bala.color;
        ctx.fillRect(bala.x, bala.y, bala.ancho, bala.alto);
    }
}

function loop(){
    actualizar();
    dibujar();
    requestAnimationFrame(loop)
}

// --- INICIO ---
// En lugar de llamar a loop(), llamamos al cargador
cargarRecursos();*/

/* Solución con sprites */
/* ===============================
   SPACE BLASTER - CÓDIGO COMPLETO
   (Basado en tu versión, completado)
   =============================== */

const canvas = document.getElementById("miCanvas");
const ctx = canvas.getContext("2d");

// Ajusta canvas al tamaño de la ventana (opcional)
canvas.width = Math.min(window.innerWidth, 900);
canvas.height = Math.min(window.innerHeight, 600);

// --- CONFIGURACIÓN DEL JUEGO ---
const imagenSprite = new Image();
imagenSprite.src = './assets/spaceship/space-ship_spritesheet.png';

const imagenEnemigoSprite = new Image();
imagenEnemigoSprite.src = './assets/spaceship/space-ship_spritesheet.png';

// --- SISTEMA DE PARTÍCULAS MEJORADO --- //
let particulas = [];

function crearParticula(x, y) {
    const angulo = Math.random() * Math.PI * 2; // dirección circular
    const velocidad = Math.random() * 6 + 2;   // más rápido y dinámico

    return {
        x,
        y,
        vx: Math.cos(angulo) * velocidad,
        vy: Math.sin(angulo) * velocidad,
        vida: Math.random() * 40 + 20, // partículas duran más
        tamaño: Math.random() * 6 + 3,
        // Colores neón cambiando gradualmente
        colorInicio: `hsl(${Math.random() * 360}, 100%, 50%)`,
        colorFin: `hsl(${Math.random() * 360}, 100%, 60%)`
    };
}

function crearExplosion(x, y, cantidad = 40) {
    for (let i = 0; i < cantidad; i++) {
        particulas.push(crearParticula(x, y));
    }
}

function dibujarParticulas(ctx) {
    for (let i = particulas.length - 1; i >= 0; i--) {
        const p = particulas[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vida -= 1;

        if (p.vida <= 0) {
            particulas.splice(i, 1);
            continue;
        }

        const alpha = p.vida / 60;
        ctx.save();
        ctx.globalAlpha = alpha; // fade out

        const gradiente = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.tamaño);
        gradiente.addColorStop(0, p.colorInicio);
        gradiente.addColorStop(1, p.colorFin);

        ctx.fillStyle = gradiente;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tamaño, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}


// --- CIELO ESTELAR MEJORADO --- //
let estrellas = [];

function crearEstrellas(cantidad = 150) {
    for (let i = 0; i < cantidad; i++) {
        estrellas.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            velocidad: Math.random() * 1.5 + 0.2, // más fluido
            tamaño: Math.random() * 2.2 + 0.8,
            alpha: Math.random() * 0.6 + 0.4, // parpadeo suave
            // Parallax: capas para profundidad real
            capa: Math.floor(Math.random() * 3) + 1 
        });
    }
}

crearEstrellas();

function dibujarEstrellas(ctx) {
    for (let estrella of estrellas) {
        // Movimiento hacia abajo
        estrella.y += estrella.velocidad * estrella.capa * 0.4;

        // Reinicio cuando salen del canvas
        if (estrella.y > canvas.height) {
            estrella.y = -2;
            estrella.x = Math.random() * canvas.width;
        }

        // Parpadeo: alpha oscilante
        estrella.alpha += (Math.random() * 0.05 - 0.025);
        estrella.alpha = Math.max(0.2, Math.min(estrella.alpha, 1));

        ctx.save();
        ctx.globalAlpha = estrella.alpha;

        let grad = ctx.createRadialGradient(
            estrella.x, estrella.y, 0,
            estrella.x, estrella.y, estrella.tamaño
        );
        grad.addColorStop(0, "rgba(255,255,255,1)");
        grad.addColorStop(1, "rgba(255,255,255,0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(estrella.x, estrella.y, estrella.tamaño, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}


// --- JUGADOR ---
const Jugador = {
    x: canvas.width / 2 - 40,
    y: canvas.height - 120,
    ancho: 80,
    alto: 80,

    sprite: imagenSprite,
    totalFrames: 8,
    frameActual: 0,

    anchoOriginalFrame: 0,
    altoOriginalFrame: 0,

    timerAnimacion: 0,
    velocidadAnimacion: 4,

    // Sistema de dash
    dashDisponible: true,
    dashCooldown: 0,
    enDash: false,
    dashDuracion: 0,
    dashVelocidad: 15,

    tipoDisparo: 'normal',
    tiempoUltimoDisparo: 0,
    cooldownDisparo: 10,
    duracionPowerUp: 0,

    // Escudo
    tieneEscudo: false,
    duracionEscudo: 0
};

// --- ENEMIGOS MÚLTIPLES ---
let enemigos = [];

function crearEnemigo(x, y, tipo = 'normal') {
    const tipos = {
        normal: { vida: 10, velocidad: 2, puntos: 100, color: '#ff4444' },
        rapido: { vida: 5, velocidad: 4, puntos: 150, color: '#44ff44' },
        tanque: { vida: 25, velocidad: 1.2, puntos: 300, color: '#4444ff' },
        jefe: { vida: 80, velocidad: 1.5, puntos: 1000, color: '#ff44ff' }
    };

    const config = tipos[tipo] || tipos.normal;

    return {
        x: x,
        y: y,
        ancho: tipo === 'jefe' ? 140 : 80,
        alto: tipo === 'jefe' ? 140 : 80,

        sprite: imagenEnemigoSprite,
        totalFrames: 8,
        frameActual: 0,

        anchoOriginalFrame: 0,
        altoOriginalFrame: 0,

        timerAnimacion: 0,
        velocidadAnimacion: 6,

        vida: config.vida,
        vidaMaxima: config.vida,

        velocidadX: config.velocidad,
        direccion: Math.random() > 0.5 ? 1 : -1,

        tiempoUltimoDisparo: 0,
        intervaloDisparo: tipo === 'jefe' ? 40 : 90,

        tipo: tipo,
        puntos: config.puntos,
        color: config.color
    };
}

// --- BALAS / POWERUPS / OTROS ---
let balasJugador = [];
let balasEnemigas = [];
let powerUps = [];
let comboActual = 0;
let tiempoCombo = 0;

// --- STATS DEL JUGADOR ---
const JugadorStats = {
    vida: 5,
    vidaMaxima: 5,
    invulnerable: false,
    tiempoInvulnerable: 0
};

// --- SISTEMA DE JUEGO ---
let puntuacion = 0;
let nivel = 1;
let framesTotales = 0;
let oleadaActual = 0;
let enemigosEliminados = 0;
let tiempoEntreOleadas = 0;
let juegoIniciado = false;
let mejorPuntuacion = parseInt(localStorage.getItem('bestScore')) || 0;

// --- SISTEMA DE LOGROS ---
let logros = {
    primeraMuerte: false,
    combo10: false,
    nivel5: false,
    sinDaño: true
};

// --- BALAS ---
function crearBala(x, y, tipo = 'normal', angulo = 0) {
    const configuraciones = {
        normal: { color: "#ffff00", ancho: 6, alto: 18, velocidad: 12, daño: 1 },
        triple: { color: "#00ffff", ancho: 5, alto: 15, velocidad: 12, daño: 1 },
        laser: { color: "#ff00ff", ancho: 8, alto: 30, velocidad: 15, daño: 2 },
        spread: { color: "#ff8800", ancho: 8, alto: 12, velocidad: 10, daño: 1 },
        plasma: { color: "#00ff00", ancho: 12, alto: 12, velocidad: 10, daño: 3 },
        enemigo: { color: "#ff0000", ancho: 6, alto: 18, velocidad: 7, daño: 1 }
    };

    const config = configuraciones[tipo] || configuraciones.normal;

    return {
        x: x,
        y: y,
        ancho: config.ancho,
        alto: config.alto,
        color: config.color,
        velocidad: config.velocidad,
        daño: config.daño,
        active: true,
        tipo: tipo,
        angulo: angulo,
        trail: [],
        rotacion: 0
    };
}

// --- POWER-UPS MEJORADOS ---
function crearPowerUp(x, y) {
    const tipos = ['triple', 'laser', 'spread', 'plasma', 'escudo', 'vida'];
    const tipoAleatorio = tipos[Math.floor(Math.random() * tipos.length)];

    return {
        x: x,
        y: y,
        ancho: 30,
        alto: 30,
        tipo: tipoAleatorio,
        velocidad: 2,
        activo: true,
        parpadeo: 0,
        rotacion: 0
    };
}

// --- CONTROLES ---
const teclas = { Arriba: false, Abajo: false, Izquierda: false, Derecha: false, Espacio: false, Shift: false };

window.addEventListener('keydown', (e) => {
    if(e.code === "Space") {
        e.preventDefault();
        teclas.Espacio = true;

        // Iniciar juego
        if(!juegoIniciado) {
            juegoIniciado = true;
            iniciarOleada();
        }
    } else if(e.code === "ShiftLeft" || e.code === "ShiftRight") {
        e.preventDefault();
        teclas.Shift = true;
    } else moveOrStop(e.key, true);
});

window.addEventListener('keyup', (e) => {
    if(e.code === "Space") {
        teclas.Espacio = false;
    } else if(e.code === "ShiftLeft" || e.code === "ShiftRight") {
        teclas.Shift = false;
    } else moveOrStop(e.key, false);
});

function moveOrStop(key, move){
    switch(key) {
        case 'ArrowUp': case 'w': case 'W': teclas.Arriba = move; break;
        case 'ArrowDown': case 's': case 'S': teclas.Abajo = move; break;
        case 'ArrowLeft': case 'a': case 'A': teclas.Izquierda = move; break;
        case 'ArrowRight': case 'd': case 'D': teclas.Derecha = move; break;
    }
}

// --- SISTEMA DE DISPARO ---
function disparar() {
    const centroX = Jugador.x + (Jugador.ancho / 2);
    const centroY = Jugador.y;

    switch(Jugador.tipoDisparo) {
        case 'normal':
            balasJugador.push(crearBala(centroX - 3, centroY, 'normal'));
            break;

        case 'triple':
            balasJugador.push(crearBala(centroX - 3, centroY, 'triple', 0));
            balasJugador.push(crearBala(centroX - 20, centroY, 'triple', -0.3));
            balasJugador.push(crearBala(centroX + 14, centroY, 'triple', 0.3));
            break;

        case 'laser':
            balasJugador.push(crearBala(centroX - 4, centroY - 10, 'laser'));
            break;

        case 'spread':
            for(let i = -2; i <= 2; i++) {
                let angulo = i * 0.35;
                balasJugador.push(crearBala(centroX - 4, centroY, 'spread', angulo));
            }
            break;

        case 'plasma':
            balasJugador.push(crearBala(centroX - 6, centroY - 5, 'plasma'));
            for(let i = 0; i < 8; i++) {
                particulas.push(crearParticula(centroX, centroY, '#00ff00', 2));
            }
            break;
    }
}

// --- INICIAR OLEADA ---
function iniciarOleada() {
    oleadaActual++;
    let cantidadEnemigos = Math.min(2 + oleadaActual, 8);

    // Oleada especial cada 5 niveles: JEFE
    if(oleadaActual % 5 === 0) {
        enemigos.push(crearEnemigo(canvas.width / 2 - 60, 50, 'jefe'));
    } else {
        for(let i = 0; i < cantidadEnemigos; i++) {
            let tipos = ['normal', 'normal', 'rapido', 'tanque'];
            let tipoAleatorio = tipos[Math.floor(Math.random() * tipos.length)];
            let x = Math.random() * (canvas.width - 120) + 40;
            let y = Math.random() * 100 + 20;
            let nuevoEnemigo = crearEnemigo(x, y, tipoAleatorio);
            // si la imagen está cargada, asignamos el tamaño original del frame
            if (imagenEnemigoSprite.width) {
                nuevoEnemigo.anchoOriginalFrame = imagenEnemigoSprite.width / nuevoEnemigo.totalFrames;
                nuevoEnemigo.altoOriginalFrame = imagenEnemigoSprite.height;
            }
            enemigos.push(nuevoEnemigo);
        }
    }
}

// --- COLISIONES ---
function hayColision(obj1, obj2) {
    return obj1.x < obj2.x + obj2.ancho &&
           obj1.x + obj1.ancho > obj2.x &&
           obj1.y < obj2.y + obj2.alto &&
           obj1.y + obj1.alto > obj2.y;
}

// ==========================
// CONFIGURACIÓN DE POWERUPS
// ==========================
const PowerUps = {
    vida: {
        aplicar() {
            JugadorStats.vida = Math.min(JugadorStats.vida + 1, JugadorStats.vidaMaxima);
        },
        mensaje: "Vida +1"
    },
    escudo: {
        aplicar() {
            Jugador.tieneEscudo = true;
            Jugador.duracionEscudo = 300; // 5s
        },
        mensaje: "Escudo activado"
    },
    // Cualquier powerup nuevo lo agregas aquí 👇
    triple: {
        aplicar() {
            Jugador.tipoDisparo = "triple";
            Jugador.duracionPowerUp = 600;
        },
        mensaje: "Power-Up: TRIPLE"
    },
    laser: {
        aplicar() {
            Jugador.tipoDisparo = "laser";
            Jugador.duracionPowerUp = 600;
        },
        mensaje: "Power-Up: LASER"
    }
};


// ==========================
// FUNCIÓN GENERAL
// ==========================
function aplicarPowerUp(tipo) {
    const power = PowerUps[tipo];

    if (!power) {
        console.warn("PowerUp no reconocido:", tipo);
        return;
    }

    power.aplicar();
    mostrarLogro(power.mensaje);
}


// --- MOSTRAR LOGRO SIMPLE ---
function mostrarLogro(texto) {
    const popup = document.getElementById("logro-popup");
    const txt = document.getElementById("logro-texto");

    txt.innerText = texto;

    popup.classList.add("show");

    // Ocultar después de 3 segundos
    setTimeout(() => {
        popup.classList.remove("show");
    }, 3000);
}

// --- GAME OVER ---
// --- GAME OVER ---
function gameOver() {
    if (puntuacion > mejorPuntuacion) {
        mejorPuntuacion = puntuacion;
        localStorage.setItem('bestScore', mejorPuntuacion);
    }

    const mensaje = `
        Puntuación: ${puntuacion}<br>
        Mejor: ${mejorPuntuacion}<br>
        Nivel alcanzado: ${nivel}<br>
        Oleadas completadas: ${oleadaActual}
    `;

    document.getElementById("gm-text").innerHTML = mensaje;

    const overlay = document.getElementById("gameover-overlay");
    overlay.style.display = "flex";

    setTimeout(() => {
        overlay.classList.add("show");
    }, 30);

    document.getElementById("btn-reiniciar").onclick = () => {
        location.reload();
    };
}


// --- ACTUALIZAR ---
function actualizar() {
    if(!juegoIniciado) return;

    framesTotales++;

    // Estrellas
    for(let estrella of estrellas) {
        estrella.y += estrella.velocidad;
        if(estrella.y > canvas.height) {
            estrella.y = 0;
            estrella.x = Math.random() * canvas.width;
        }
    }

    // Partículas
    for(let i = particulas.length - 1; i >= 0; i--) {
        let p = particulas[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vida--;
        if(p.vida <= 0) particulas.splice(i, 1);
    }

    // Combo
    if(tiempoCombo > 0) {
        tiempoCombo--;
        if(tiempoCombo <= 0) comboActual = 0;
    }

    // Invulnerabilidad
    if(JugadorStats.invulnerable) {
        JugadorStats.tiempoInvulnerable--;
        if(JugadorStats.tiempoInvulnerable <= 0) JugadorStats.invulnerable = false;
    }

    // Power-up y escudo
    if(Jugador.duracionPowerUp > 0) {
        Jugador.duracionPowerUp--;
        if(Jugador.duracionPowerUp <= 0) Jugador.tipoDisparo = 'normal';
    }
    if(Jugador.tieneEscudo) {
        Jugador.duracionEscudo--;
        if(Jugador.duracionEscudo <= 0) Jugador.tieneEscudo = false;
    }

    // Dash cooldown y duración
    if(Jugador.dashCooldown > 0) {
        Jugador.dashCooldown--;
        if(Jugador.dashCooldown <= 0) Jugador.dashDisponible = true;
    }
    if(Jugador.enDash) {
        Jugador.dashDuracion--;
        if(Jugador.dashDuracion <= 0) Jugador.enDash = false;
    }

    // Movimiento jugador + partículas de propulsor
    let velocidadMov = Jugador.enDash ? Jugador.dashVelocidad : 6;

    if(teclas.Arriba && Jugador.y > 0) {
        Jugador.y -= velocidadMov;
        particulas.push(crearParticula(Jugador.x + Jugador.ancho/2, Jugador.y + Jugador.alto, '#00aaff', 1.2));
    }
    if(teclas.Abajo && Jugador.y < (canvas.height - Jugador.alto)) {
        Jugador.y += velocidadMov;
        particulas.push(crearParticula(Jugador.x + Jugador.ancho/2, Jugador.y, '#00aaff', 1.2));
    }
    if(teclas.Izquierda && Jugador.x > 0) {
        Jugador.x -= velocidadMov;
        particulas.push(crearParticula(Jugador.x + Jugador.ancho, Jugador.y + Jugador.alto/2, '#00aaff', 1.2));
    }
    if(teclas.Derecha && Jugador.x < canvas.width - Jugador.ancho) {
        Jugador.x += velocidadMov;
        particulas.push(crearParticula(Jugador.x, Jugador.y + Jugador.alto/2, '#00aaff', 1.2));
    }

    // Activar dash
    if(teclas.Shift && Jugador.dashDisponible && !Jugador.enDash) {
        Jugador.enDash = true;
        Jugador.dashDuracion = 12;
        Jugador.dashDisponible = false;
        Jugador.dashCooldown = 120;
        JugadorStats.invulnerable = true;
        JugadorStats.tiempoInvulnerable = 12;
    }

    // Disparo continuo
    Jugador.tiempoUltimoDisparo++;
    if(teclas.Espacio && Jugador.tiempoUltimoDisparo >= Jugador.cooldownDisparo) {
        disparar();
        Jugador.tiempoUltimoDisparo = 0;
    }

    // Control simples para que siempre haya oleadas
    if(enemigos.length === 0 && tiempoEntreOleadas === 0) {
        tiempoEntreOleadas = 100;
    }
    if(tiempoEntreOleadas > 0) {
        tiempoEntreOleadas--;
        if(tiempoEntreOleadas === 0) iniciarOleada();
    }

    // Actualizar enemigos
    for(let enemigo of enemigos) {
        enemigo.x += enemigo.velocidadX * enemigo.direccion;
        // movimientos laterales y prevenir salida de pantalla
        if(enemigo.x <= 0) enemigo.direccion = 1;
        if(enemigo.x >= canvas.width - enemigo.ancho) enemigo.direccion = -1;

        // Disparo enemigo
        enemigo.tiempoUltimoDisparo++;
        if(enemigo.tiempoUltimoDisparo >= enemigo.intervaloDisparo) {
            balasEnemigas.push(crearBala(enemigo.x + enemigo.ancho/2 - 3, enemigo.y + enemigo.alto, 'enemigo'));
            enemigo.tiempoUltimoDisparo = 0;
        }

        // Animación enemigo
        enemigo.timerAnimacion++;
        if(enemigo.timerAnimacion > enemigo.velocidadAnimacion) {
            enemigo.frameActual++;
            if(enemigo.frameActual >= enemigo.totalFrames) enemigo.frameActual = 0;
            enemigo.timerAnimacion = 0;
        }
    }

    // --- BALAS DEL JUGADOR ---
    for(let i = balasJugador.length - 1; i >= 0; i--) {
        let bala = balasJugador[i];

        // trail
        bala.trail.push({x: bala.x, y: bala.y});
        if(bala.trail.length > 6) bala.trail.shift();

        bala.rotacion += 0.2;

        if(bala.angulo !== 0) {
            bala.x += Math.sin(bala.angulo) * bala.velocidad;
            bala.y -= Math.cos(bala.angulo) * bala.velocidad;
        } else {
            bala.y -= bala.velocidad;
        }

        // fuera de pantalla
        if (bala.y + bala.alto < 0 || bala.x < -50 || bala.x > canvas.width + 50) {
            balasJugador.splice(i, 1);
            continue;
        }

        // Colisión con enemigos
        for(let j = enemigos.length - 1; j >= 0; j--) {
            let enemigo = enemigos[j];
            if(hayColision(bala, enemigo)) {
                enemigo.vida -= bala.daño;
                // puntuación antes de eliminar bala
                puntuacion += 10 * bala.daño;
                crearExplosion(bala.x, bala.y, 6);

                // eliminar bala
                balasJugador.splice(i, 1);

                if(enemigo.vida <= 0) {
                    crearExplosion(enemigo.x + enemigo.ancho/2, enemigo.y + enemigo.alto/2, 30);
                    puntuacion += enemigo.puntos;
                    enemigosEliminados++;
                    comboActual++;
                    tiempoCombo = 180;

                    if(comboActual >= 10 && !logros.combo10) {
                        logros.combo10 = true;
                        mostrarLogro("¡COMBO x10!");
                    }

                    // Drop de power-up
                    if(Math.random() < 0.28) {
                        powerUps.push(crearPowerUp(enemigo.x + enemigo.ancho/2, enemigo.y + enemigo.alto/2));
                    }

                    enemigos.splice(j, 1);
                }
                break;
            }
        }
    }

    // --- POWER-UPS ---
    for(let i = powerUps.length - 1; i >= 0; i--) {
        let powerUp = powerUps[i];
        powerUp.y += powerUp.velocidad;
        powerUp.parpadeo++;
        powerUp.rotacion += 0.06;

        if(powerUp.y > canvas.height) {
            powerUps.splice(i, 1);
            continue;
        }

        if(hayColision(powerUp, Jugador)) {
            aplicarPowerUp(powerUp.tipo);
            powerUps.splice(i, 1);
        }
    }

    // --- BALAS ENEMIGAS ---
    for(let i = balasEnemigas.length - 1; i >= 0; i--) {
        let balaEnemiga = balasEnemigas[i];
        balaEnemiga.y += balaEnemiga.velocidad;

        if(balaEnemiga.y > canvas.height) {
            balasEnemigas.splice(i, 1);
            continue;
        }

        if(!JugadorStats.invulnerable && hayColision(balaEnemiga, Jugador)) {
            if(!Jugador.tieneEscudo) {
                JugadorStats.vida--;
                logros.sinDaño = false;
                JugadorStats.invulnerable = true;
                JugadorStats.tiempoInvulnerable = 60;
                crearExplosion(Jugador.x + Jugador.ancho/2, Jugador.y + Jugador.alto/2, 18);

                if(JugadorStats.vida <= 0) gameOver();
            } else {
                Jugador.tieneEscudo = false;
            }
            balasEnemigas.splice(i, 1);
            continue;
        }
    }

    // Animación Jugador
    Jugador.timerAnimacion++;
    if (Jugador.timerAnimacion > Jugador.velocidadAnimacion) {
        Jugador.frameActual++;
        if (Jugador.frameActual >= Jugador.totalFrames) {
            Jugador.frameActual = 0;
        }
        Jugador.timerAnimacion = 0;
    }

    // Nivelación simple
    if(enemigosEliminados >= oleadaActual * 5) {
        nivel++;
        enemigosEliminados = 0;
        if(nivel === 5 && !logros.nivel5) {
            logros.nivel5 = true;
            mostrarLogro("¡NIVEL 5 ALCANZADO!");
        }
    }
}

// --- DIBUJAR ---
function dibujar(){
    // Fondo degradado
    let gradiente = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradiente.addColorStop(0, '#000428');
    gradiente.addColorStop(1, '#004e92');
    ctx.fillStyle = gradiente;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Estrellas
    for(let estrella of estrellas) {
        ctx.globalAlpha = estrella.alpha;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(estrella.x, estrella.y, estrella.tamaño, estrella.tamaño);
    }
    ctx.globalAlpha = 1;

    // Partículas
    for(let p of particulas) {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(p.vida / 30, 0);
        ctx.fillRect(p.x, p.y, p.tamaño, p.tamaño);
    }
    ctx.globalAlpha = 1;

    // Enemigos
    for(let enemigo of enemigos) {
        if(enemigo.anchoOriginalFrame > 0) {
            let recorteX = Math.floor(enemigo.frameActual) * enemigo.anchoOriginalFrame;

            ctx.save();
            ctx.translate(enemigo.x + enemigo.ancho/2, enemigo.y + enemigo.alto/2);
            ctx.rotate(Math.PI); // los enemigos miran hacia abajo (opcional)

            if(enemigo.tipo === 'jefe') {
                ctx.shadowBlur = 20;
                ctx.shadowColor = enemigo.color;
            }

            ctx.drawImage(
                enemigo.sprite,
                recorteX, 0,
                enemigo.anchoOriginalFrame,
                enemigo.altoOriginalFrame,
                -enemigo.ancho/2, -enemigo.alto/2,
                enemigo.ancho, enemigo.alto
            );
            ctx.restore();
            ctx.shadowBlur = 0;

            // Barra de vida
            let barraAncho = enemigo.ancho;
            let vidaPorcentaje = Math.max(enemigo.vida / enemigo.vidaMaxima, 0);
            ctx.fillStyle = "#330000";
            ctx.fillRect(enemigo.x, enemigo.y - 10, barraAncho, 6);

            let colorVida = vidaPorcentaje > 0.5 ? "#00ff00" : vidaPorcentaje > 0.25 ? "#ffff00" : "#ff0000";
            ctx.fillStyle = colorVida;
            ctx.fillRect(enemigo.x, enemigo.y - 10, barraAncho * vidaPorcentaje, 6);
        } else {
            // temporal: dibujo placeholder si no hay spritesheet cargado
            ctx.fillStyle = enemigo.color;
            ctx.fillRect(enemigo.x, enemigo.y, enemigo.ancho, enemigo.alto);
        }
    }

    // Jugador
    if (Jugador.anchoOriginalFrame > 0) {
        let dibujar = true;
        if(JugadorStats.invulnerable) dibujar = Math.floor(framesTotales / 5) % 2 === 0;

        if(dibujar) {
            let recorteX = Jugador.frameActual * Jugador.anchoOriginalFrame;

            // Escudo visual
            if(Jugador.tieneEscudo) {
                ctx.strokeStyle = '#00ffff';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(Jugador.x + Jugador.ancho/2, Jugador.y + Jugador.alto/2, 50, 0, Math.PI * 2);
                ctx.stroke();
            }

            // Efecto dash
            if(Jugador.enDash) {
                ctx.shadowBlur = 18;
                ctx.shadowColor = '#00aaff';
            }

            ctx.drawImage(
                Jugador.sprite,
                recorteX, 0,
                Jugador.anchoOriginalFrame,
                Jugador.altoOriginalFrame,
                Jugador.x, Jugador.y,
                Jugador.ancho, Jugador.alto
            );
            ctx.shadowBlur = 0;
        }
    } else {
        // placeholder nave
        ctx.fillStyle = "#00aaff";
        ctx.fillRect(Jugador.x, Jugador.y, Jugador.ancho, Jugador.alto);
    }

    // Balas jugador (trail + glow)
    for(let bala of balasJugador) {
        // trail
        for(let i = 0; i < bala.trail.length; i++) {
            let t = bala.trail[i];
            let alpha = (i / bala.trail.length) * 0.5;
            // convertir alpha a hex para concatenar puede fallar; usamos rgba
            ctx.fillStyle = `rgba(255,255,255,${alpha})`;
            ctx.fillRect(t.x, t.y, bala.ancho, bala.alto);
        }

        // glow para láser/plasma
        if(bala.tipo === 'laser' || bala.tipo === 'plasma') {
            ctx.shadowBlur = 14;
            ctx.shadowColor = bala.color;
        }
        ctx.save();
        ctx.translate(bala.x + bala.ancho/2, bala.y + bala.alto/2);
        ctx.rotate(bala.rotacion);
        ctx.fillStyle = bala.color;
        ctx.fillRect(-bala.ancho/2, -bala.alto/2, bala.ancho, bala.alto);
        ctx.restore();
        ctx.shadowBlur = 0;
    }

    // Balas enemigas
    for(let bala of balasEnemigas) {
        ctx.fillStyle = bala.color;
        ctx.fillRect(bala.x, bala.y, bala.ancho, bala.alto);
    }

    // Power-ups (rotando)
    for(let powerUp of powerUps) {
        if(Math.floor(powerUp.parpadeo / 10) % 2 === 0) {
            const colores = {
                triple: '#00ffff',
                laser: '#ff00ff',
                spread: '#ff8800',
                plasma: '#00ff00',
                escudo: '#0088ff',
                vida: '#ff0088'
            };

            ctx.save();
            ctx.translate(powerUp.x + powerUp.ancho/2, powerUp.y + powerUp.alto/2);
            ctx.rotate(powerUp.rotacion);
            ctx.shadowBlur = 10;
            ctx.shadowColor = colores[powerUp.tipo] || '#ffffff';
            ctx.fillStyle = colores[powerUp.tipo] || '#ffffff';
            ctx.fillRect(-powerUp.ancho/2, -powerUp.alto/2, powerUp.ancho, powerUp.alto);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.strokeRect(-powerUp.ancho/2, -powerUp.alto/2, powerUp.ancho, powerUp.alto);

            ctx.shadowBlur = 0;
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(powerUp.tipo[0].toUpperCase(), 0, 6);
            ctx.restore();
        }
    }

    // HUD - vida
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(5, canvas.height - 35, 200, 30);

    ctx.fillStyle = "#ff0000";
    ctx.fillRect(10, canvas.height - 30, 190, 20);
    ctx.fillStyle = "#00ff00";
    ctx.fillRect(10, canvas.height - 30, 190 * (JugadorStats.vida / JugadorStats.vidaMaxima), 20);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.strokeRect(10, canvas.height - 30, 190, 20);

   // HUD completamente renovado (3D + estilo diferente)
ctx.save();

ctx.textAlign = "left";
ctx.font = "900 22px Georgia"; // letra diferente, estilo elegante fuerte
ctx.shadowBlur = 12;

// VIDA — gradiente metálico + emoji 3D
let vidaGrad = ctx.createLinearGradient(0, 0, 200, 0);
vidaGrad.addColorStop(0, "#8bf0ff");
vidaGrad.addColorStop(1, "#2bb0cc");

ctx.fillStyle = vidaGrad;
ctx.shadowColor = "rgba(0,180,250,0.7)";
ctx.fillText("🧊 Vida: " + JugadorStats.vida, 15, canvas.height - 40); // emoji 3D estilo glossy


// PUNTOS — dorado premium + emoji 3D
let puntosGrad = ctx.createLinearGradient(0, 0, 180, 0);
puntosGrad.addColorStop(0, "#ffe17a");
puntosGrad.addColorStop(1, "#d6a400");

ctx.fillStyle = puntosGrad;
ctx.shadowColor = "rgba(255,200,0,0.8)";
ctx.fillText("🏆 Puntos: " + puntuacion, 10, 25); // emoji trofeo en 3D


// NIVEL — degradado violeta + emoji 3D
let nivelGrad = ctx.createLinearGradient(0, 0, 180, 0);
nivelGrad.addColorStop(0, "#f27eff");
nivelGrad.addColorStop(1, "#9f00ff");

ctx.fillStyle = nivelGrad;
ctx.shadowColor = "rgba(220,0,255,0.7)";
ctx.fillText("💠 Nivel: " + nivel, 10, 50); // emoji 3D brillante


// OLEADA — rojo intenso 3D
let oleadaGrad = ctx.createLinearGradient(0, 0, 180, 0);
oleadaGrad.addColorStop(0, "#ff6b6b");
oleadaGrad.addColorStop(1, "#ff1a1a");

ctx.fillStyle = oleadaGrad;
ctx.shadowColor = "rgba(255,60,60,0.8)";
ctx.fillText("💥 Oleada: " + oleadaActual, 10, 75); // explosión 3D

ctx.restore();


    // Combo
    if(comboActual > 1) {
        ctx.font = "bold 24px Arial";
        ctx.fillStyle = comboActual >= 10 ? "#ff00ff" : "#ffff00";
        ctx.textAlign = "center";
        ctx.fillText("COMBO x" + comboActual + "!", canvas.width / 2, 50);
    }

    // Dash cooldown
    if(!Jugador.dashDisponible) {
        ctx.fillStyle = "rgba(0,0,0,0.5)";
        ctx.fillRect(canvas.width - 110, canvas.height - 35, 100, 25);
        ctx.fillStyle = "#ff0000";
        ctx.fillRect(canvas.width - 105, canvas.height - 30, 90, 15);
        ctx.fillStyle = "#00ff00";
        let dashProgress = 1 - (Jugador.dashCooldown / 120);
        ctx.fillRect(canvas.width - 105, canvas.height - 30, 90 * dashProgress, 15);
        ctx.fillStyle = "#ffffff";
        ctx.font = "12px Arial";
        ctx.textAlign = "center";
        ctx.fillText("DASH", canvas.width - 60, canvas.height - 40);
    } else {
        ctx.fillStyle = "#00ff00";
        ctx.font = "bold 14px Arial";
        ctx.textAlign = "center";
        ctx.fillText("✓ DASH LISTO", canvas.width - 60, canvas.height - 20);
    }
// =====================================
//   HUD HOLOGRÁFICO — ARMAS / ESCUDO / RECORD
// =====================================

// --- ARMA ESPECIAL ACTIVA ---
if (Jugador.tipoDisparo !== "normal") {

    const x = canvas.width - 220;
    const y = 10;

    ctx.save();
// Panel holográfico (versión renovada, colores rojos)
const grad = ctx.createLinearGradient(x, y, x + 200, y + 80);
grad.addColorStop(0, "rgba(255, 60, 60, 0.25)");   // rojo suave
grad.addColorStop(1, "rgba(150, 0, 0, 0.10)");     // oscuro quemado

ctx.fillStyle = grad;
ctx.strokeStyle = "rgba(255, 80, 80, 0.7)";        // borde rojo neon
ctx.lineWidth = 2;
ctx.roundRect(x, y, 210, 85, 12);                  // esquinas más redondeadas
ctx.fill();
ctx.stroke();

// Icono del arma (nuevo estilo)
ctx.font = "24px Arial";
ctx.fillStyle = "#ffaaaa";                          // rosa claro
ctx.fillText("🔥", x + 12, y + 32);                 // icono de arma más intenso

// Texto del arma
ctx.font = "bold 18px Arial";
ctx.fillStyle = "#ffeeee";
ctx.fillText(Jugador.tipoDisparo.toUpperCase(), x + 50, y + 32);

// Tiempo restante
const seg = Math.ceil(Jugador.duracionPowerUp / 60);
ctx.font = "14px Arial";
ctx.fillStyle = "#ffcaca";
ctx.fillText("Tiempo: " + seg + "s", x + 50, y + 55);

// Barra circular (renovada, estilo rojo → amarillo)
const progreso = Jugador.duracionPowerUp / 600;
const centerX = x + 180;
const centerY = y + 45;

// Fondo de círculo
ctx.beginPath();
ctx.lineWidth = 6;
ctx.strokeStyle = "rgba(100, 0, 0, 0.7)";          // gris rojizo
ctx.arc(centerX, centerY, 20, 0, Math.PI * 2);
ctx.stroke();

// Barra activa
ctx.beginPath();
ctx.strokeStyle = `hsl(${(1 - progreso) * 20}, 100%, 50%)`; // de rojo → amarillo cálido
ctx.lineWidth = 6;
ctx.arc(centerX, centerY, 20, -Math.PI / 2, (Math.PI * 2 * progreso) - Math.PI / 2);
ctx.stroke();

ctx.restore();
}


// --- ESCUDO ACTIVO (rojo neon) ---
if (Jugador.tieneEscudo) {
    ctx.save();

    ctx.textAlign = "right";
    ctx.font = "bold 20px Arial";
    
    ctx.shadowColor = "#ff4d4d";
    ctx.shadowBlur = 15;
    ctx.fillStyle = "#ff6666";
    ctx.fillText(
        "🛡 ESCUDO " + Math.ceil(Jugador.duracionEscudo / 60) + "s",
        canvas.width - 20,
        130
    );

    ctx.restore();
}



// --- MEJOR PUNTUACIÓN ---
ctx.save();
ctx.textAlign = "right";

ctx.font = "18px Arial";
ctx.fillStyle = "#ffe600";
ctx.shadowColor = "#ffbf00";
ctx.shadowBlur = 8;
ctx.fillText("🏆 Mejor: " + mejorPuntuacion, canvas.width - 20, 40);

ctx.restore();


  // Pantalla de inicio
if (!juegoIniciado) {

    // Fondo oscuro
    ctx.fillStyle = "rgba(0, 0, 0, 0.85)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Título del juego
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "bold 52px Arial";
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "#00ffff";
    ctx.shadowBlur = 15;
    ctx.fillText("SPACE BLASTER", canvas.width / 2, canvas.height / 2 - 110);
    ctx.restore();

    // Texto para empezar (parpadeo suave)
    ctx.save();
    ctx.font = "26px Arial";
    ctx.fillStyle = `rgba(0, 255, 255, ${0.6 + 0.4 * Math.sin(Date.now() / 350)})`;
    ctx.fillText("Presiona ESPACIO para empezar", canvas.width / 2, canvas.height / 2);
    ctx.restore();

    // Título de controles
    ctx.font = "20px Arial";
    ctx.fillStyle = "#ffff00";
    ctx.fillText("Controles:", canvas.width / 2, canvas.height / 2 + 55);

    // Lista de controles
    ctx.font = "18px Arial";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("WASD / Flechas - Mover",             canvas.width / 2, canvas.height / 2 + 90);
    ctx.fillText("ESPACIO - Disparar",                 canvas.width / 2, canvas.height / 2 + 120);
    ctx.fillText("SHIFT - Dash (esquiva rápida)",      canvas.width / 2, canvas.height / 2 + 150);
}

}

// --- LOOP PRINCIPAL ---
function loop(){
    actualizar();
    dibujar();
    requestAnimationFrame(loop);
}

// --- INICIALIZACIÓN / CARGA SPRITES ---
let spritesJugadorCargado = false;
let spritesEnemigoCargado = false;

imagenSprite.onload = function() {
    Jugador.anchoOriginalFrame = this.width / Jugador.totalFrames;
    Jugador.altoOriginalFrame = this.height;
    spritesJugadorCargado = true;

    // si enemy ya cargó, arrancamos
    if(spritesJugadorCargado && spritesEnemigoCargado) {
        // asignar anchoOriginalFrame de enemigos existentes
        for(let e of enemigos) {
            e.anchoOriginalFrame = imagenEnemigoSprite.width / e.totalFrames;
            e.altoOriginalFrame = imagenEnemigoSprite.height;
        }
        loop();
    }
};

imagenEnemigoSprite.onload = function() {
    spritesEnemigoCargado = true;

    // actualizar frames originales para enemigos actuales
    for(let e of enemigos) {
        e.anchoOriginalFrame = imagenEnemigoSprite.width / e.totalFrames;
        e.altoOriginalFrame = imagenEnemigoSprite.height;
    }

    if(spritesJugadorCargado && spritesEnemigoCargado) {
        loop();
    }
};

imagenSprite.onerror = function() {
    console.error("Error al cargar sprite del jugador.");
};

imagenEnemigoSprite.onerror = function() {
    console.error("Error al cargar sprite del enemigo.");
};

// arrancar loop de todas formas (si sprites tardan, el loop detecta placeholders)
loop();

/* Fin del archivo */
