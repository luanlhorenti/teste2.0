/**
 * Dashboard com Firebase
 * Gerencia entregas e clientes com banco de dados na nuvem
 */

// ==================== ESTADO GLOBAL ====================
let usuarioAtual = null;
let clientes = [];
let entregas = [];
let filtroAtual = "todas";
let enderecoCounter = 0;

// ==================== ELEMENTOS DO DOM ====================
const elements = {
    nomeUsuario: document.getElementById("nomeUsuario"),
    btnLogout: document.getElementById("btnLogout"),
    
    // Abas
    abaBtns: document.querySelectorAll(".aba-btn"),
    abaConteudos: document.querySelectorAll(".aba-conteudo"),
    
    // Entregas
    formNovaEntrega: document.getElementById("formNovaEntrega"),
    cliente: document.getElementById("cliente"),
    enderecoEntrega: document.getElementById("enderecoEntrega"),
    valor: document.getElementById("valor"),
    pagamento: document.getElementById("pagamento"),
    listaEntregas: document.getElementById("listaEntregas"),
    filtros: document.querySelectorAll(".btn-filtro"),
    
    // Clientes
    formNovoCliente: document.getElementById("formNovoCliente"),
    clienteNome: document.getElementById("clienteNome"),
    clienteTelefone: document.getElementById("clienteTelefone"),
    listadoEnderecos: document.getElementById("listadoEnderecos"),
    listaClientes: document.getElementById("listaClientes"),
    
    // Mensagens
    mensagem: document.getElementById("mensagem")
};

// ==================== INICIALIZAÇÃO ====================
document.addEventListener("DOMContentLoaded", () => {
    verificarAutenticacao();
    anexarEventListeners();
});

/**
 * Verifica autenticação do usuário
 */
function verificarAutenticacao() {
    auth.onAuthStateChanged(async (usuario) => {
        if (!usuario) {
            window.location.href = "login-firebase.html";
            return;
        }

        usuarioAtual = usuario;
        
        // Carregar dados do usuário
        try {
            const docUsuario = await db.collection("usuarios").doc(usuario.uid).get();
            if (docUsuario.exists) {
                elements.nomeUsuario.textContent = `${docUsuario.data().nome} (${docUsuario.data().tipo})`;
            }
        } catch (erro) {
            console.error("Erro ao carregar dados do usuário:", erro);
        }

        // Carregar dados
        carregarClientes();
        carregarEntregas();
    });
}

/**
 * Anexa event listeners
 */
function anexarEventListeners() {
    // Logout
    elements.btnLogout.addEventListener("click", logout);
    
    // Abas
    elements.abaBtns.forEach(btn => {
        btn.addEventListener("click", () => abrirAba(btn.dataset.aba));
    });

    // Formulários
    elements.formNovaEntrega.addEventListener("submit", handleNovaEntrega);
    elements.formNovoCliente.addEventListener("submit", handleNovoCliente);

    // Seletor de cliente
    elements.cliente.addEventListener("change", atualizarEnderecos);

    // Filtros
    elements.filtros.forEach(btn => {
        btn.addEventListener("click", () => {
            elements.filtros.forEach(b => b.classList.remove("ativo"));
            btn.classList.add("ativo");
            filtroAtual = btn.dataset.filtro;
            renderizarEntregas();
        });
    });
}

// ==================== NAVEGAÇÃO ====================

/**
 * Abre uma aba
 */
function abrirAba(nomeAba) {
    elements.abaConteudos.forEach(c => c.classList.remove("aba-ativa"));
    elements.abaBtns.forEach(b => b.classList.remove("aba-ativa"));
    
    const abaId = `aba${nomeAba.charAt(0).toUpperCase() + nomeAba.slice(1)}`;
    const abaElemento = document.getElementById(abaId);
    
    if (abaElemento) {
        abaElemento.classList.add("aba-ativa");
    }
    
    document.querySelector(`[data-aba="${nomeAba}"]`).classList.add("aba-ativa");

    // Inicializar mapa se abrir a aba de mapa
    if (nomeAba === "mapa") {
        setTimeout(() => {
            if (!mapa) {
                carregarScriptMapa().then(() => {
                    inicializarMapa();
                    mostrarSucesso("Mapa carregado!");
                }).catch(erro => {
                    mostrarErro("Erro ao carregar mapa: " + erro.message);
                });
            }
        }, 100);
    }
}

/**
 * Abre aba com evento
 */
function abrirAbas(nomeAba, event) {
    event.preventDefault();
    abrirAba(nomeAba);
}

/**
 * Logout
 */
function logout() {
    if (confirm("Deseja sair da aplicação?")) {
        auth.signOut().then(() => {
            window.location.href = "login-firebase.html";
        });
    }
}

// ==================== CLIENTES ====================

/**
 * Carrega clientes do Firestore
 */
async function carregarClientes() {
    try {
        const snapshot = await db.collection("usuarios")
            .doc(usuarioAtual.uid)
            .collection("clientes")
            .orderBy("dataCadastro", "desc")
            .onSnapshot((snapshot) => {
                clientes = [];
                snapshot.forEach((doc) => {
                    clientes.push({
                        id: doc.id,
                        ...doc.data()
                    });
                });
                
                atualizarSelectClientes();
                renderizarClientes();
            });
    } catch (erro) {
        console.error("Erro ao carregar clientes:", erro);
        mostrarErro("Erro ao carregar clientes");
    }
}

/**
 * Atualiza select de clientes
 */
function atualizarSelectClientes() {
    const htmlSelect = `<option value="">-- Selecione um cliente --</option>`;
    const clientesHtml = clientes.map(c => 
        `<option value="${c.id}">${c.nome}</option>`
    ).join("");
    
    elements.cliente.innerHTML = htmlSelect + clientesHtml;
}

/**
 * Carrega endereços do cliente selecionado
 */
function atualizarEnderecos() {
    const clienteId = elements.cliente.value;
    if (!clienteId) {
        elements.enderecoEntrega.innerHTML = '<option value="">-- Selecione um endereço --</option>';
        return;
    }

    const cliente = clientes.find(c => c.id === clienteId);
    if (!cliente || !cliente.enderecos) {
        elements.enderecoEntrega.innerHTML = '<option value="">-- Nenhum endereço --</option>';
        return;
    }

    const htmlSelect = `<option value="">-- Selecione um endereço --</option>`;
    const enderecosHtml = cliente.enderecos.map((e, i) => 
        `<option value="${i}">${e.rua}, ${e.numero} - ${e.cidade}</option>`
    ).join("");
    
    elements.enderecoEntrega.innerHTML = htmlSelect + enderecosHtml;
}

/**
 * Handler: Novo cliente
 */
async function handleNovoCliente(event) {
    event.preventDefault();

    const nome = elements.clienteNome.value.trim();
    const telefone = elements.clienteTelefone.value.trim();
    const enderecos = obterEnderecos();

    if (!nome) {
        mostrarErro("Nome do cliente é obrigatório");
        return;
    }

    if (enderecos.length === 0) {
        mostrarErro("Adicione pelo menos um endereço");
        return;
    }

    try {
        mostrarCarregando("Salvando cliente...");

        await db.collection("usuarios")
            .doc(usuarioAtual.uid)
            .collection("clientes")
            .add({
                nome: nome,
                telefone: telefone,
                enderecos: enderecos,
                dataCadastro: new Date().toISOString(),
                ativo: true
            });

        mostrarSucesso("Cliente adicionado com sucesso!");
        elements.formNovoCliente.reset();
        limparCamposEndereco();
        enderecoCounter = 0;

    } catch (erro) {
        console.error("Erro ao adicionar cliente:", erro);
        mostrarErro("Erro ao adicionar cliente");
    }
}

/**
 * Renderiza lista de clientes
 */
function renderizarClientes() {
    if (clientes.length === 0) {
        elements.listaClientes.innerHTML = '<div class="vazia">Nenhum cliente cadastrado</div>';
        return;
    }

    const html = clientes.map(cliente => `
        <div class="cliente-card">
            <div class="cliente-info">
                <h3>${escapeHTML(cliente.nome)}</h3>
                <p>📞 ${escapeHTML(cliente.telefone || "Sem telefone")}</p>
                <div class="enderecos-lista">
                    <strong>Endereços:</strong>
                    <ul>
                        ${cliente.enderecos ? cliente.enderecos.map(e => 
                            `<li>${escapeHTML(e.rua)}, ${e.numero} - ${escapeHTML(e.cidade)}</li>`
                        ).join("") : "<li>Sem endereços</li>"}
                    </ul>
                </div>
            </div>
            <div class="cliente-acoes">
                <button class="btn-secundario" onclick="editarCliente('${cliente.id}')">Editar</button>
                <button class="btn-perigo" onclick="deletarCliente('${cliente.id}')">Deletar</button>
            </div>
        </div>
    `).join("");

    elements.listaClientes.innerHTML = html;
}

/**
 * Deleta um cliente
 */
async function deletarCliente(clienteId) {
    if (!confirm("Tem certeza que deseja deletar este cliente?")) return;

    try {
        mostrarCarregando("Deletando cliente...");

        await db.collection("usuarios")
            .doc(usuarioAtual.uid)
            .collection("clientes")
            .doc(clienteId)
            .delete();

        mostrarSucesso("Cliente deletado!");

    } catch (erro) {
        console.error("Erro ao deletar cliente:", erro);
        mostrarErro("Erro ao deletar cliente");
    }
}

/**
 * Editar cliente (função base)
 */
function editarCliente(clienteId) {
    console.log("Editar cliente:", clienteId);
    // TODO: Implementar edição de cliente
}

// ==================== ENDEREÇOS ====================

/**
 * Adiciona campo de endereço
 */
function adicionarCampoEndereco() {
    enderecoCounter++;
    const html = `
        <div class="endereco-grupo" id="endereco-${enderecoCounter}">
            <div class="form-row">
                <div class="form-group">
                    <label>Rua</label>
                    <input type="text" class="endereco-rua" placeholder="Nome da rua" required>
                </div>
                <div class="form-group">
                    <label>Número</label>
                    <input type="text" class="endereco-numero" placeholder="Nº" required>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Cidade</label>
                    <input type="text" class="endereco-cidade" placeholder="Nome da cidade" required>
                </div>
                <div class="form-group">
                    <label>CEP</label>
                    <input type="text" class="endereco-cep" placeholder="12345-678">
                </div>
            </div>
            <button type="button" class="btn-perigo" onclick="removerCampoEndereco(${enderecoCounter})">
                ❌ Remover
            </button>
        </div>
    `;

    elements.listadoEnderecos.insertAdjacentHTML("beforeend", html);
}

/**
 * Remove campo de endereço
 */
function removerCampoEndereco(id) {
    const elemento = document.getElementById(`endereco-${id}`);
    if (elemento) {
        elemento.remove();
    }
}

/**
 * Limpa campos de endereço
 */
function limparCamposEndereco() {
    elements.listadoEnderecos.innerHTML = "";
    enderecoCounter = 0;
}

/**
 * Obtém dados dos endereços
 */
function obterEnderecos() {
    const enderecosElements = document.querySelectorAll(".endereco-grupo");
    const enderecos = [];

    enderecosElements.forEach((grupo) => {
        const rua = grupo.querySelector(".endereco-rua").value.trim();
        const numero = grupo.querySelector(".endereco-numero").value.trim();
        const cidade = grupo.querySelector(".endereco-cidade").value.trim();
        const cep = grupo.querySelector(".endereco-cep").value.trim();

        if (rua && numero && cidade) {
            enderecos.push({ rua, numero, cidade, cep });
        }
    });

    return enderecos;
}

// ==================== ENTREGAS ====================

/**
 * Carrega entregas do Firestore
 */
async function carregarEntregas() {
    try {
        db.collection("usuarios")
            .doc(usuarioAtual.uid)
            .collection("entregas")
            .orderBy("dataCriacao", "desc")
            .onSnapshot((snapshot) => {
                entregas = [];
                snapshot.forEach((doc) => {
                    entregas.push({
                        id: doc.id,
                        ...doc.data()
                    });
                });
                
                renderizarEntregas();
            });
    } catch (erro) {
        console.error("Erro ao carregar entregas:", erro);
        mostrarErro("Erro ao carregar entregas");
    }
}

/**
 * Handler: Nova entrega
 */
async function handleNovaEntrega(event) {
    event.preventDefault();

    const clienteId = elements.cliente.value;
    const enderecoIndex = elements.enderecoEntrega.value;
    const valor = parseFloat(elements.valor.value);
    const pagamento = elements.pagamento.value;

    if (!clienteId || enderecoIndex === "") {
        mostrarErro("Selecione cliente e endereço");
        return;
    }

    if (isNaN(valor) || valor <= 0) {
        mostrarErro("Valor inválido");
        return;
    }

    try {
        mostrarCarregando("Adicionando entrega...");

        const cliente = clientes.find(c => c.id === clienteId);
        const endereco = cliente.enderecos[enderecoIndex];

        await db.collection("usuarios")
            .doc(usuarioAtual.uid)
            .collection("entregas")
            .add({
                clienteId: clienteId,
                cliente: cliente.nome,
                endereco: `${endereco.rua}, ${endereco.numero} - ${endereco.cidade}`,
                valor: valor,
                pagamento: pagamento,
                entregue: false,
                dataCriacao: new Date().toISOString()
            });

        mostrarSucesso("Entrega adicionada!");
        elements.formNovaEntrega.reset();

    } catch (erro) {
        console.error("Erro ao adicionar entrega:", erro);
        mostrarErro("Erro ao adicionar entrega");
    }
}

/**
 * Renderiza lista de entregas
 */
function renderizarEntregas() {
    let entregasFiltered = entregas;

    if (filtroAtual === "pendente") {
        entregasFiltered = entregas.filter(e => !e.entregue);
    } else if (filtroAtual === "entregue") {
        entregasFiltered = entregas.filter(e => e.entregue);
    }

    if (entregasFiltered.length === 0) {
        elements.listaEntregas.innerHTML = '<li class="vazia">Nenhuma entrega</li>';
        return;
    }

    const html = entregasFiltered.map(entrega => `
        <li class="${entrega.entregue ? "entregue" : "pendente"}">
            <div class="info-entrega">
                <span class="cliente">${escapeHTML(entrega.cliente)}</span>
                <span class="endereco">${escapeHTML(entrega.endereco)}</span>
                <span class="valor">R$ ${entrega.valor.toFixed(2)}</span>
                <span class="pagamento">${escapeHTML(entrega.pagamento)}</span>
            </div>
            <div class="acoes">
                <button class="btn-remover" title="Remover" onclick="deletarEntrega('${entrega.id}')">
                    ❌
                </button>
                <button class="btn-marcar" title="${entrega.entregue ? 'Desmarcar' : 'Marcar como entregue'}" 
                        onclick="marcarEntregue('${entrega.id}', ${!entrega.entregue})">
                    ${entrega.entregue ? "✔️" : "○"}
                </button>
            </div>
        </li>
    `).join("");

    elements.listaEntregas.innerHTML = html;
}

/**
 * Marca entrega como entregue/pendente
 */
async function marcarEntregue(entregaId, entregue) {
    try {
        await db.collection("usuarios")
            .doc(usuarioAtual.uid)
            .collection("entregas")
            .doc(entregaId)
            .update({
                entregue: entregue
            });

        mostrarSucesso(entregue ? "Marcado como entregue!" : "Marcado como pendente!");

    } catch (erro) {
        console.error("Erro ao atualizar entrega:", erro);
        mostrarErro("Erro ao atualizar entrega");
    }
}

/**
 * Deleta uma entrega
 */
async function deletarEntrega(entregaId) {
    if (!confirm("Tem certeza?")) return;

    try {
        await db.collection("usuarios")
            .doc(usuarioAtual.uid)
            .collection("entregas")
            .doc(entregaId)
            .delete();

        mostrarSucesso("Entrega removida!");

    } catch (erro) {
        console.error("Erro ao deletar entrega:", erro);
        mostrarErro("Erro ao deletar entrega");
    }
}

// ==================== UTILIDADES ====================

/**
 * Escapa HTML para evitar XSS
 */
function escapeHTML(texto) {
    if (!texto) return "";
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
}

/**
 * Mostra mensagem de erro
 */
function mostrarErro(mensagem) {
    elements.mensagem.className = "mensagem mensagem-erro";
    elements.mensagem.textContent = "❌ " + mensagem;
    elements.mensagem.style.display = "block";
    setTimeout(() => {
        elements.mensagem.style.display = "none";
    }, 4000);
}

/**
 * Mostra mensagem de sucesso
 */
function mostrarSucesso(mensagem) {
    elements.mensagem.className = "mensagem mensagem-sucesso";
    elements.mensagem.textContent = "✅ " + mensagem;
    elements.mensagem.style.display = "block";
    setTimeout(() => {
        elements.mensagem.style.display = "none";
    }, 3000);
}

/**
 * Mostra mensagem de carregamento
 */
function mostrarCarregando(mensagem) {
    elements.mensagem.className = "mensagem mensagem-carregando";
    elements.mensagem.textContent = "⏳ " + mensagem;
    elements.mensagem.style.display = "block";
}
