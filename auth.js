/**
 * Autenticação com Firebase
 * Gerencia login, cadastro e logout
 */

// ==================== ELEMENTOS DO DOM ====================
const elements = {
    formLogin: document.getElementById("formLogin"),
    formCadastro: document.getElementById("formCadastro"),
    loginEmail: document.getElementById("loginEmail"),
    loginSenha: document.getElementById("loginSenha"),
    cadastroNome: document.getElementById("cadastroNome"),
    cadastroEmail: document.getElementById("cadastroEmail"),
    cadastroSenha: document.getElementById("cadastroSenha"),
    cadastroTipo: document.getElementById("cadastroTipo"),
    mensagem: document.getElementById("mensagem")
};

// ==================== EVENT LISTENERS ====================
document.addEventListener("DOMContentLoaded", () => {
    // Verificar se usuário já está autenticado
    auth.onAuthStateChanged((usuario) => {
        if (usuario) {
            // Usuário já está logado, ir para dashboard
            window.location.href = "index-firebase.html";
        }
    });

    // Formulário de Login
    elements.formLogin.addEventListener("submit", handleLogin);

    // Formulário de Cadastro
    elements.formCadastro.addEventListener("submit", handleCadastro);
});

// ==================== FUNÇÕES DE AUTENTICAÇÃO ====================

/**
 * Alterna entre formulários de login e cadastro
 */
function toggleForms(event) {
    event.preventDefault();
    
    elements.formLogin.classList.toggle("form-ativo");
    elements.formLogin.classList.toggle("form-inativo");
    
    elements.formCadastro.classList.toggle("form-inativo");
    elements.formCadastro.classList.toggle("form-ativo");

    limparFormularios();
    limparMensagem();
}

/**
 * Handler do formulário de login
 */
async function handleLogin(event) {
    event.preventDefault();

    const email = elements.loginEmail.value.trim();
    const senha = elements.loginSenha.value;

    if (!validarEmail(email)) {
        mostrarErro("Email inválido");
        return;
    }

    try {
        mostrarCarregando("Entrando...");
        
        const resultado = await auth.signInWithEmailAndPassword(email, senha);
        
        mostrarSucesso("Login realizado com sucesso!");
        
        // Aguardar e redirecionar
        setTimeout(() => {
            window.location.href = "index-firebase.html";
        }, 1000);

    } catch (erro) {
        console.error("Erro no login:", erro);
        tratarErroAuth(erro);
    }
}

/**
 * Handler do formulário de cadastro
 */
async function handleCadastro(event) {
    event.preventDefault();

    const nome = elements.cadastroNome.value.trim();
    const email = elements.cadastroEmail.value.trim();
    const senha = elements.cadastroSenha.value;
    const tipo = elements.cadastroTipo.value;

    // Validações
    if (nome.length < 3) {
        mostrarErro("Nome deve ter pelo menos 3 caracteres");
        return;
    }

    if (!validarEmail(email)) {
        mostrarErro("Email inválido");
        return;
    }

    if (senha.length < 6) {
        mostrarErro("Senha deve ter pelo menos 6 caracteres");
        return;
    }

    try {
        mostrarCarregando("Criando conta...");

        // Criar usuário no Firebase Auth
        const resultado = await auth.createUserWithEmailAndPassword(email, senha);
        const usuarioId = resultado.user.uid;

        // Salvar dados do usuário no Firestore
        await db.collection("usuarios").doc(usuarioId).set({
            nome: nome,
            email: email,
            tipo: tipo,
            dataCadastro: new Date().toISOString(),
            ativo: true
        });

        mostrarSucesso("Conta criada com sucesso! Redirecionando...");

        // Aguardar e redirecionar
        setTimeout(() => {
            window.location.href = "index-firebase.html";
        }, 1500);

    } catch (erro) {
        console.error("Erro no cadastro:", erro);
        tratarErroAuth(erro);
    }
}

/**
 * Trata erros de autenticação do Firebase
 */
function tratarErroAuth(erro) {
    const mensagens = {
        "auth/user-not-found": "Usuário não encontrado",
        "auth/wrong-password": "Senha incorreta",
        "auth/email-already-in-use": "Email já cadastrado",
        "auth/weak-password": "Senha muito fraca",
        "auth/invalid-email": "Email inválido",
        "auth/invalid-credential": "Email ou senha inválido"
    };

    const mensagem = mensagens[erro.code] || erro.message;
    mostrarErro(mensagem);
}

// ==================== VALIDAÇÕES ====================

/**
 * Valida formato de email
 */
function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// ==================== MENSAGENS ====================

/**
 * Mostra mensagem de erro
 */
function mostrarErro(mensagem) {
    elements.mensagem.className = "mensagem mensagem-erro";
    elements.mensagem.textContent = "❌ " + mensagem;
    elements.mensagem.style.display = "block";
}

/**
 * Mostra mensagem de sucesso
 */
function mostrarSucesso(mensagem) {
    elements.mensagem.className = "mensagem mensagem-sucesso";
    elements.mensagem.textContent = "✅ " + mensagem;
    elements.mensagem.style.display = "block";
}

/**
 * Mostra mensagem de carregamento
 */
function mostrarCarregando(mensagem) {
    elements.mensagem.className = "mensagem mensagem-carregando";
    elements.mensagem.textContent = "⏳ " + mensagem;
    elements.mensagem.style.display = "block";
}

/**
 * Limpa mensagem
 */
function limparMensagem() {
    elements.mensagem.textContent = "";
    elements.mensagem.style.display = "none";
}

/**
 * Limpa os formulários
 */
function limparFormularios() {
    elements.formLogin.reset();
    elements.formCadastro.reset();
}
