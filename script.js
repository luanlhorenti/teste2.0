/**
 * Sistema de Gerenciamento de Entregas
 * Controla login, permissões e lista de entregas com persistência em localStorage
 */

// ==================== ELEMENTOS DO DOM ====================
const elements = {
    lista: document.getElementById("lista"),
    formEntrega: document.getElementById("formEntrega"),
    formNovaEntrega: document.getElementById("formNovaEntrega"),
    inputCliente: document.getElementById("cliente"),
    inputRua: document.getElementById("rua"),
    inputValor: document.getElementById("valor"),
    inputPagamento: document.getElementById("pagamento"),
    btnLogout: document.getElementById("btnLogout")
};

// ==================== CONSTANTES ====================
const CONFIG = {
    STORAGE_KEYS: {
        TIPO_USUARIO: "tipo",
        ENTREGAS: "entregas"
    },
    TIPOS_USUARIO: {
        ADMIN: "admin",
        ENTREGADOR: "entregador"
    },
    URLs: {
        LOGIN: "login.html"
    }
};

// ==================== ESTADO DA APLICAÇÃO ====================
let tipoUsuario = localStorage.getItem(CONFIG.STORAGE_KEYS.TIPO_USUARIO);
let entregas = [];

// ==================== INICIALIZAÇÃO ====================
function init() {
    verificarAutenticacao();
    configurarPermissoes();
    carregarEntregas();
    anexarEventListeners();
    renderizar();
}

/**
 * Verifica se o usuário está autenticado
 */
function verificarAutenticacao() {
    if (!tipoUsuario) {
        window.location.href = CONFIG.URLs.LOGIN;
    }
}

/**
 * Configura permissões baseado no tipo de usuário
 */
function configurarPermissoes() {
    if (tipoUsuario !== CONFIG.TIPOS_USUARIO.ADMIN) {
        elements.formEntrega.style.display = "none";
    }
}

/**
 * Carrega entregas do localStorage
 */
function carregarEntregas() {
    try {
        const dados = localStorage.getItem(CONFIG.STORAGE_KEYS.ENTREGAS);
        entregas = dados ? JSON.parse(dados) : [];
    } catch (erro) {
        console.error("Erro ao carregar entregas:", erro);
        entregas = [];
    }
}

/**
 * Anexa event listeners aos elementos do DOM
 */
function anexarEventListeners() {
    // Formulário de nova entrega
    elements.formNovaEntrega.addEventListener("submit", handleFormSubmit);
    
    // Delegação de eventos para a lista
    elements.lista.addEventListener("click", handleListaClick);
    
    // Botão de logout
    elements.btnLogout.addEventListener("click", logout);
}

/**
 * Handler do submit do formulário
 */
function handleFormSubmit(event) {
    event.preventDefault();
    adicionarEntrega();
}

/**
 * Handler centralizado para cliques na lista
 */
function handleListaClick(event) {
    const botao = event.target.closest("button");
    if (!botao) return;

    const item = botao.closest("li");
    const index = Array.from(elements.lista.children).indexOf(item);

    if (botao.classList.contains("btn-remover")) {
        removerEntrega(index);
    } else if (botao.classList.contains("btn-marcar")) {
        marcarComoEntregue(index);
    }
}

// ==================== PERSISTÊNCIA ====================
/**
 * Salva entregas no localStorage
 */
function salvarDados() {
    try {
        localStorage.setItem(CONFIG.STORAGE_KEYS.ENTREGAS, JSON.stringify(entregas));
    } catch (erro) {
        console.error("Erro ao salvar dados:", erro);
        mostrarErro("Erro ao salvar os dados. Tente novamente.");
    }
}

// ==================== VALIDAÇÃO ====================
/**
 * Valida dados da entrega
 */
function validarEntrega(cliente, rua, valor) {
    const erros = [];

    if (!cliente?.trim()) {
        erros.push("Nome do cliente é obrigatório");
    }
    if (!rua?.trim()) {
        erros.push("Rua é obrigatória");
    }
    if (!valor?.trim()) {
        erros.push("Valor é obrigatório");
    } else if (isNaN(parseFloat(valor)) || parseFloat(valor) <= 0) {
        erros.push("Valor deve ser um número positivo");
    }

    return { valido: erros.length === 0, erros };
}

// ==================== CRUD ====================
/**
 * Adiciona uma nova entrega
 */
function adicionarEntrega() {
    const cliente = elements.inputCliente.value;
    const rua = elements.inputRua.value;
    const valor = elements.inputValor.value;
    const pagamento = elements.inputPagamento.value;

    const validacao = validarEntrega(cliente, rua, valor);
    if (!validacao.valido) {
        mostrarErro(validacao.erros.join("\n"));
        return;
    }

    entregas.push({
        id: Date.now(),
        cliente: cliente.trim(),
        rua: rua.trim(),
        valor: parseFloat(valor),
        pagamento: pagamento || "Não especificado",
        entregue: false,
        dataCriacao: new Date().toISOString()
    });

    salvarDados();
    limparFormulario();
    renderizar();
    mostrarSucesso("Entrega adicionada com sucesso!");
}

/**
 * Remove uma entrega
 */
function removerEntrega(index) {
    if (index < 0 || index >= entregas.length) {
        console.warn("Índice inválido");
        return;
    }

    if (!confirm("Tem certeza que deseja remover esta entrega?")) {
        return;
    }

    entregas.splice(index, 1);
    salvarDados();
    renderizar();
    mostrarSucesso("Entrega removida!");
}

/**
 * Marca uma entrega como entregue/não entregue
 */
function marcarComoEntregue(index) {
    if (index < 0 || index >= entregas.length) {
        console.warn("Índice inválido");
        return;
    }

    entregas[index].entregue = !entregas[index].entregue;
    salvarDados();
    renderizar();
}

// ==================== RENDERIZAÇÃO ====================
/**
 * Renderiza a lista de entregas no DOM
 */
function renderizar() {
    elements.lista.innerHTML = "";

    if (entregas.length === 0) {
        elements.lista.innerHTML = '<li class="vazia">Nenhuma entrega cadastrada</li>';
        return;
    }

    entregas.forEach((entrega, index) => {
        const item = document.createElement("li");
        item.className = entrega.entregue ? "entregue" : "pendente";
        item.innerHTML = `
            <div class="info-entrega">
                <span class="cliente">${escapeHTML(entrega.cliente)}</span>
                <span class="endereco">${escapeHTML(entrega.rua)}</span>
                <span class="valor">R$ ${entrega.valor.toFixed(2)}</span>
                <span class="pagamento">${escapeHTML(entrega.pagamento)}</span>
            </div>
            <div class="acoes">
                ${tipoUsuario === CONFIG.TIPOS_USUARIO.ADMIN 
                    ? `<button class="btn-remover" title="Remover">❌</button>` 
                    : ""}
                <button class="btn-marcar" title="${entrega.entregue ? 'Desmarcar' : 'Marcar como entregue'}">
                    ${entrega.entregue ? "✔️" : "○"}
                </button>
            </div>
        `;
        elements.lista.appendChild(item);
    });
}

// ==================== UTILIDADES ====================
/**
 * Escapa caracteres HTML para evitar XSS
 */
function escapeHTML(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
}

/**
 * Limpa os campos do formulário
 */
function limparFormulario() {
    elements.formNovaEntrega.reset();
    elements.inputCliente.focus();
}

/**
 * Mostra mensagem de erro
 */
function mostrarErro(mensagem) {
    console.error(mensagem);
    alert("❌ " + mensagem);
}

/**
 * Mostra mensagem de sucesso
 */
function mostrarSucesso(mensagem) {
    console.log(mensagem);
    // Aqui você pode adicionar um toast notification mais elegante
}

/**
 * Logout do usuário
 */
function logout() {
    if (confirm("Deseja sair da aplicação?")) {
        localStorage.removeItem(CONFIG.STORAGE_KEYS.TIPO_USUARIO);
        window.location.href = CONFIG.URLs.LOGIN;
    }
}

// ==================== INICIAR APLICAÇÃO ====================
document.addEventListener("DOMContentLoaded", init);