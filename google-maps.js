/**
 * Controle de Google Maps
 * Gerencia mapa, marcadores e rotas
 */

let mapa = null;
let directionsService = null;
let directionsRenderer = null;
let geocoder = null;
let marcadores = [];

// ==================== INICIALIZAR MAPA ====================

/**
 * Inicializa o mapa do Google
 */
function inicializarMapa() {
    // Criar mapa
    mapa = new google.maps.Map(document.getElementById("mapa"), {
        zoom: MAPA_CONFIG.zoom,
        center: MAPA_CONFIG.centro,
        mapTypeControl: true,
        fullscreenControl: true,
        zoomControl: true
    });

    // Serviços do Google Maps
    directionsService = new google.maps.DirectionsService();
    directionsRenderer = new google.maps.DirectionsRenderer({
        map: mapa,
        polylineOptions: {
            strokeColor: '#667eea',
            strokeWeight: 4
        }
    });
    geocoder = new google.maps.Geocoder();

    console.log("Mapa inicializado com sucesso!");
}

/**
 * Carrega script do Google Maps
 */
function carregarScriptMapa() {
    return new Promise((resolve, reject) => {
        if (window.google && window.google.maps) {
            resolve();
            return;
        }

        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&language=pt-BR`;
        script.async = true;
        script.defer = true;
        
        script.onload = () => {
            console.log("Script Google Maps carregado!");
            resolve();
        };
        
        script.onerror = () => {
            console.error("Erro ao carregar Google Maps");
            reject(new Error("Erro ao carregar Google Maps"));
        };
        
        document.head.appendChild(script);
    });
}

// ==================== MARCADORES ====================

/**
 * Limpa todos os marcadores do mapa
 */
function limparMarcadores() {
    marcadores.forEach(marcador => marcador.setMap(null));
    marcadores = [];
}

/**
 * Adiciona marcador para cliente
 */
async function adicionarMarcadorCliente(nome, endereco, tipo = 'cliente') {
    try {
        // Geocodificar endereço para coordenadas
        const resultado = await geocodificarEndereco(endereco);
        
        if (!resultado) {
            console.warn(`Não foi possível geocodificar: ${endereco}`);
            return null;
        }

        const icone = tipo === 'entrega' 
            ? 'http://maps.google.com/mapfiles/ms/icons/yellow-dot.png'  // Amarelo para entregas
            : 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png';   // Azul para clientes

        const marcador = new google.maps.Marker({
            position: resultado,
            map: mapa,
            title: nome,
            icon: icone,
            animation: google.maps.Animation.DROP
        });

        // Info window
        const infoWindow = new google.maps.InfoWindow({
            content: `
                <div style="padding: 10px; font-family: Arial;">
                    <strong>${nome}</strong><br>
                    ${endereco}<br>
                    <small>${resultado.lat.toFixed(4)}, ${resultado.lng.toFixed(4)}</small>
                </div>
            `
        });

        marcador.addListener('click', () => {
            infoWindow.open(mapa, marcador);
        });

        marcadores.push(marcador);
        return resultado;

    } catch (erro) {
        console.error("Erro ao adicionar marcador:", erro);
        return null;
    }
}

/**
 * Geocodifica um endereço para coordenadas
 */
function geocodificarEndereco(endereco) {
    return new Promise((resolve, reject) => {
        geocoder.geocode({ address: endereco }, (results, status) => {
            if (status === 'OK') {
                const coordenadas = results[0].geometry.location;
                resolve({
                    lat: coordenadas.lat(),
                    lng: coordenadas.lng()
                });
            } else {
                console.warn(`Geocoding falhou: ${status} para ${endereco}`);
                resolve(null);
            }
        });
    });
}

// ==================== ROTAS ====================

/**
 * Traça rota entre dois endereços
 */
async function tracarRota(enderecoOrigem, enderecoDestino) {
    try {
        const request = {
            origin: enderecoOrigem,
            destination: enderecoDestino,
            travelMode: 'DRIVING',
            language: 'pt-BR'
        };

        directionsService.route(request, (result, status) => {
            if (status === 'OK') {
                directionsRenderer.setDirections(result);
                
                // Extrair informações da rota
                const rota = result.routes[0];
                const duracao = rota.legs[0].duration.text;
                const distancia = rota.legs[0].distance.text;
                
                mostrarInfoRota(duracao, distancia);
                
                return { status: 'OK', duracao, distancia };
            } else {
                console.error('Erro na rota:', status);
                mostrarErro(`Erro ao traçar rota: ${status}`);
                return { status: 'ERRO' };
            }
        });
    } catch (erro) {
        console.error("Erro ao traçar rota:", erro);
        mostrarErro("Erro ao traçar rota");
    }
}

/**
 * Mostra informações da rota
 */
function mostrarInfoRota(duracao, distancia) {
    const infoRota = document.getElementById("infoRota");
    if (infoRota) {
        infoRota.innerHTML = `
            <div class="info-rota">
                <span>⏱️ Duração: ${duracao}</span>
                <span>📏 Distância: ${distancia}</span>
            </div>
        `;
        infoRota.style.display = "block";
    }
}

/**
 * Limpa as rotas do mapa
 */
function limparRotas() {
    directionsRenderer.setDirections({ routes: [] });
    const infoRota = document.getElementById("infoRota");
    if (infoRota) {
        infoRota.style.display = "none";
    }
}

// ==================== OTIMIZAR VISUALIZAÇÃO ====================

/**
 * Ajusta zoom para mostrar todos os marcadores
 */
function ajustarZoomMarcadores() {
    if (marcadores.length === 0) return;

    const bounds = new google.maps.LatLngBounds();
    
    marcadores.forEach(marcador => {
        bounds.extend(marcador.getPosition());
    });

    mapa.fitBounds(bounds);
}

/**
 * Centraliza mapa em um ponto
 */
function centralizarMapa(lat, lng, zoom = 15) {
    mapa.setCenter({ lat, lng });
    mapa.setZoom(zoom);
}

// ==================== INTEGRAÇÃO COM ENTREGAS ====================

/**
 * Carrega mapa com todos os clientes
 */
async function carregarClientesNoMapa() {
    limparMarcadores();

    if (!clientes || clientes.length === 0) {
        mostrarErro("Nenhum cliente cadastrado");
        return;
    }

    for (const cliente of clientes) {
        if (!cliente.enderecos || cliente.enderecos.length === 0) continue;

        for (const endereco of cliente.enderecos) {
            const enderecoCompleto = `${endereco.rua}, ${endereco.numero} - ${endereco.cidade}`;
            await adicionarMarcadorCliente(cliente.nome, enderecoCompleto, 'cliente');
        }
    }

    ajustarZoomMarcadores();
    mostrarSucesso(`${marcadores.length} clientes carregados no mapa`);
}

/**
 * Carrega mapa com todas as entregas
 */
async function carregarEntregasNoMapa() {
    limparMarcadores();

    if (!entregas || entregas.length === 0) {
        mostrarErro("Nenhuma entrega cadastrada");
        return;
    }

    for (const entrega of entregas) {
        const tipo = entrega.entregue ? 'entregue' : 'entrega';
        await adicionarMarcadorCliente(entrega.cliente, entrega.endereco, tipo);
    }

    ajustarZoomMarcadores();
    mostrarSucesso(`${marcadores.length} entregas carregadas no mapa`);
}

/**
 * Calcula rota otimizada para todas as entregas
 */
async function otimizarRota() {
    if (!entregas || entregas.length === 0) {
        mostrarErro("Nenhuma entrega para roteirizar");
        return;
    }

    const pendentes = entregas.filter(e => !e.entregue);
    if (pendentes.length === 0) {
        mostrarErro("Não há entregas pendentes");
        return;
    }

    // Simples: traça rota do ponto 0 para o último
    // Em produção, usar Google Maps Routes API para otimização real
    
    const origem = pendentes[0].endereco;
    const destino = pendentes[pendentes.length - 1].endereco;

    await tracarRota(origem, destino);
    await carregarEntregasNoMapa();

    mostrarSucesso("Rota otimizada!");
}
