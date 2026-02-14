const sectionForm = document.getElementById('section-form');
const sectionList = document.getElementById('section-list');
const btnNavForm = document.getElementById('nav-form');
const btnNavList = document.getElementById('nav-list');
const mainApp = document.getElementById('main-app');
const sectionLogin = document.getElementById('section-login');
const btnLogoutGlobal = document.getElementById('global-logout');

// Contadores
let pendientes = 0;
let completadas = 0;

// --- FUNCIÓN PARA EL SONIDO ---
function playSuccessSound() {
    const sound = document.getElementById('success-sound');
    if (sound) {
        sound.currentTime = 0; 
        sound.play().catch(error => console.log("El audio requiere interacción previa"));
    }
}

// --- NUEVA FUNCIÓN: CONFETI ---
function lanzarConfeti() {
    confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#27ae60', '#3498db', '#f1c40f', '#ffffff']
    });
}

// --- NUEVA FUNCIÓN: MENSAJE MOTIVADOR ---
function mostrarMensajeFelicidades() {
    Swal.fire({
        title: '¡Increíble trabajo! 🏆',
        text: 'Has completado todas tus tareas. ¡Estás al día!',
        icon: 'success',
        confirmButtonText: '¡Genial!',
        confirmButtonColor: '#27ae60',
        backdrop: `rgba(39, 174, 96, 0.2)`
    });
}

// --- 2. FUNCIONES DE AUTENTICACIÓN Y VALIDACIÓN ---

function showSection(id) {
    document.querySelectorAll('.auth-container, .container').forEach(section => {
        section.classList.add('d-none');
    });
    document.getElementById(id).classList.remove('d-none');
    
    if(id === 'section-login' || id === 'section-register' || id === 'section-forgot') {
        btnLogoutGlobal.classList.add('d-none');
    }
}

function togglePassword(id) {
    const input = document.getElementById(id);
    const icon = document.getElementById('eye-' + id);
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.replace('fa-eye', 'fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.replace('fa-eye-slash', 'fa-eye');
    }
}

function register() {
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const pass = document.getElementById('reg-pass').value;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailRegex.test(email)) {
        Swal.fire('Error', 'Introduce un correo válido', 'error');
        return;
    }
    if (pass.length < 8) {
        Swal.fire('Seguridad', 'La contraseña debe tener al menos 8 caracteres', 'warning');
        return;
    }
    localStorage.setItem('userEmail', email);
    localStorage.setItem('userPass', pass);
    
    Swal.fire({
        title: '¡Excelente!',
        text: 'Cuenta creada con éxito. Ya puedes ingresar.',
        icon: 'success',
        confirmButtonColor: '#3498db'
    });
    showSection('section-login');
}

function login() {
    const email = document.getElementById('login-email').value;
    const pass = document.getElementById('login-pass').value;
    const storedEmail = localStorage.getItem('userEmail');
    const storedPass = localStorage.getItem('userPass');

    if (email === storedEmail && pass === storedPass && email !== null) {
        showSection('main-app');
        btnLogoutGlobal.classList.remove('d-none');
        cargarTareas();
    } else {
        Swal.fire('Acceso denegado', 'Correo o contraseña incorrectos', 'error');
    }
}

function logout() {
    Swal.fire({
        title: '¿Estás seguro?',
        text: "Tendrás que iniciar sesión de nuevo para acceder.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#e74c3c', // Color rojo para confirmar
        cancelButtonColor: '#95a5a6',  // Color gris para cancelar
        confirmButtonText: 'Sí, salir',
        cancelButtonText: 'No, quedarme'
    }).then((result) => {
        // Si el usuario hace clic en "Sí, salir"
        if (result.isConfirmed) {
            showSection('section-login');
            btnLogoutGlobal.classList.add('d-none');
            
            // Opcional: Limpiar campos de login para mayor seguridad
            document.getElementById('login-email').value = "";
            document.getElementById('login-pass').value = "";
            
            Swal.fire({
                title: 'Sesión cerrada',
                text: '¡Vuelve pronto!',
                icon: 'success',
                timer: 1500,
                showConfirmButton: false
            });
        }
    });
}

// --- 3. LÓGICA DE RECUPERACIÓN ---

function handleForgotStep1() {
    const email = document.getElementById('forgot-email').value;
    const storedEmail = localStorage.getItem('userEmail');
    if (email === storedEmail && email !== "") {
        document.getElementById('forgot-step-1').classList.add('d-none');
        document.getElementById('forgot-step-2').classList.remove('d-none');
    } else {
        Swal.fire('No encontrado', 'Este correo no está registrado', 'info');
    }
}

function handleForgotStep2() {
    const newPass = document.getElementById('new-pass').value;
    if (newPass.length < 8) {
        Swal.fire('Error', 'La nueva contraseña debe tener al menos 8 caracteres', 'warning');
        return;
    }
    localStorage.setItem('userPass', newPass);
    Swal.fire('¡Éxito!', 'Contraseña actualizada correctamente', 'success');
    showSection('section-login');
    document.getElementById('forgot-step-1').classList.remove('d-none');
    document.getElementById('forgot-step-2').classList.add('d-none');
}

// --- 4. PERSISTENCIA ---

function guardarTareas() {
    const tareas = [];
    document.querySelectorAll('.card').forEach(card => {
        tareas.push({
            materia: card.querySelector('h4').textContent,
            profesor: card.querySelectorAll('p')[0].innerText.replace('Profesor: ', ''),
            trabajo: card.querySelectorAll('p')[1].innerText.replace('Trabajo: ', ''),
            fecha: card.querySelectorAll('p')[2].innerText.replace('Fecha: ', ''),
            descripcion: card.querySelector('.desc-text').innerText,
            completada: card.classList.contains('completado')
        });
    });
    localStorage.setItem('tareasGuardadas', JSON.stringify(tareas));
}

function cargarTareas() {
    const datos = JSON.parse(localStorage.getItem('tareasGuardadas') || "[]");
    const container = document.getElementById('tasks-container');
    container.innerHTML = "";
    pendientes = 0; completadas = 0;
    datos.forEach(t => {
        crearTarjeta(t.materia, t.profesor, t.trabajo, t.fecha, t.descripcion, t.completada);
    });
    actualizarContadores();
}

// --- 5. LÓGICA DE LA APLICACIÓN ---

function actualizarContadores() {
    document.getElementById('count-pending').textContent = pendientes;
    document.getElementById('stat-p').textContent = pendientes;
    document.getElementById('stat-c').textContent = completadas;

    const total = pendientes + completadas;
    const barra = document.getElementById('main-progress-bar');
    
    if (total > 0) {
        const porcentaje = Math.round((completadas / total) * 100);
        barra.style.width = porcentaje + "%";
        barra.textContent = porcentaje + "%";
        
        // Efecto visual de brillo al 100%
        barra.style.filter = porcentaje === 100 ? "brightness(1.1)" : "none";

        // LANZAR CELEBRACIÓN SI LLEGA AL 100%
        if (porcentaje === 100 && completadas > 0) {
            lanzarConfeti();
            mostrarMensajeFelicidades();
        }
    } else {
        barra.style.width = "0%";
        barra.textContent = "0%";
    }
}

btnNavForm.addEventListener('click', () => {
    sectionForm.classList.remove('d-none');
    sectionList.classList.add('d-none');
});

btnNavList.addEventListener('click', () => {
    sectionForm.classList.add('d-none');
    sectionList.classList.remove('d-none');
});

document.getElementById('save-btn').addEventListener('click', () => {
    const materia = document.getElementById('materia').value;
    const profesor = document.getElementById('profesor').value;
    const trabajo = document.getElementById('trabajo').value;
    const fecha = document.getElementById('fecha').value;
    const descripcion = document.getElementById('descripcion').value;

    if (materia === "" || fecha === "") {
        Swal.fire('Campos incompletos', 'Por favor, rellena al menos la Materia y la Fecha', 'info');
        return;
    }

    crearTarjeta(materia, profesor, trabajo, fecha, descripcion, false);
    playSuccessSound(); 

    document.querySelectorAll('#section-form input, #section-form textarea').forEach(el => el.value = "");
    sectionForm.classList.add('d-none');
    sectionList.classList.remove('d-none');
    guardarTareas();
});

function crearTarjeta(materia, profesor, trabajo, fecha, descripcion, esCompletada) {
    const card = document.createElement('div');
    card.classList.add('card');
    if(esCompletada) card.classList.add('completado');
    
    card.innerHTML = `
        <span class="status-badge" style="${esCompletada ? 'background:#27ae60; color:white' : ''}">
            ${esCompletada ? 'Completado' : 'Pendiente'}
        </span>
        <h4>${materia}</h4>
        <p><strong>Profesor:</strong> ${profesor || 'No asignado'}</p>
        <p><strong>Trabajo:</strong> ${trabajo || 'General'}</p>
        <p><strong>Fecha:</strong> ${fecha}</p>
        <p class="desc-text"><em>${descripcion || 'Sin descripción'}</em></p>
        <div class="actions">
            <button class="btn-complete">${esCompletada ? 'Reabrir' : 'Completar'}</button>
            <button class="btn-delete">Eliminar</button>
        </div>
    `;

    if (esCompletada) completadas++; else pendientes++;

    card.querySelector('.btn-delete').addEventListener('click', () => {
        if (card.classList.contains('completado')) completadas--; else pendientes--;
        card.remove();
        actualizarContadores();
        guardarTareas();
    });

    card.querySelector('.btn-complete').addEventListener('click', function() {
        const badge = card.querySelector('.status-badge');
        if (!card.classList.contains('completado')) {
            card.classList.add('completado');
            badge.textContent = "Completado";
            badge.style.background = "#27ae60"; badge.style.color = "white";
            this.textContent = "Reabrir";
            pendientes--; completadas++;
            playSuccessSound(); 
        } else {
            card.classList.remove('completado');
            badge.textContent = "Pendiente";
            badge.style.background = "#f1c40f"; badge.style.color = "black";
            this.textContent = "Completar";
            pendientes++; completadas--;
        }
        actualizarContadores();
        guardarTareas();
    });

    document.getElementById('tasks-container').appendChild(card);
    actualizarContadores();
}