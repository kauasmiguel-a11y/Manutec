/* =========================
   CONFIGURAÇÃO DA API
========================= */

const API_BASE_URL = "https://6b075f1558419b87a4382fcf.mockapi.io/manutec";
const API_MAQUINAS_URL = `${API_BASE_URL}/maquinas`;
const API_MANUTENCOES_URL = `${API_BASE_URL}/manutencoes`;

const SETORES_PADRAO = [
    "Envase",
    "Empacotamento",
    "Selagem",
    "Rotulagem",
    "Encaixotamento",
    "Expedição"
];

/* =========================
   ELEMENTOS DO HTML
========================= */

const statusApi = document.querySelector(".status-api");
const erroDashboard = document.getElementById("erro-dashboard");
const btnAtualizarDashboard = document.getElementById("btn-atualizar-dashboard");
const filtros = document.querySelectorAll(".filtro");

const indTotalMaquinas = document.getElementById("ind-total-maquinas");
const subTotalMaquinas = document.getElementById("sub-total-maquinas");
const indHorasParadas = document.getElementById("ind-horas-paradas");
const subHorasParadas = document.getElementById("sub-horas-paradas");
const indCustoTotal = document.getElementById("ind-custo-total");
const subCustoTotal = document.getElementById("sub-custo-total");
const indEmAberto = document.getElementById("ind-em-aberto");
const subEmAberto = document.getElementById("sub-em-aberto");

const tabelaSetores = document.getElementById("tabela-setores");
const resumoSetorAtivo = document.getElementById("resumo-setor-ativo");

const listaRecentes = document.getElementById("lista-recentes");
const estadoVazioRecentes = document.getElementById("estado-vazio-recentes");
const totalRecentes = document.getElementById("total-recentes");

const resumoTipos = document.getElementById("resumo-tipos");
const totalOrdensTipos = document.getElementById("total-ordens-tipos");


/* =========================
   ESTADO DA INTERFACE
========================= */

let setorSelecionado = "Todos";


/* =========================
   FORMATAÇÃO E NORMALIZAÇÃO
========================= */

function normalizarTexto(texto) {
    return String(texto ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

function formatarMoeda(valor) {
    const numero = Number(valor) || 0;
    return numero.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function formatarHoras(valor) {
    const numero = Number(valor) || 0;
    return `${numero} h`;
}

function obterClasseStatus(status) {
    const s = normalizarTexto(status);

    if (s === "concluida") return "badge badge-concluida";
    if (s === "em andamento") return "badge badge-andamento";
    return "badge badge-agendada";
}


/* =========================
   REQUISIÇÕES E STATUS DA API
========================= */

async function requisicaoApi(url) {
    const resposta = await fetch(url);

    if (!resposta.ok) {
        throw new Error(`A API retornou um erro: ${resposta.status}`);
    }

    const texto = await resposta.text();
    return texto ? JSON.parse(texto) : [];
}

function atualizarStatus(conectada) {
    if (!statusApi) return;

    const textoStatus = statusApi.querySelector("span:last-child");
    const pontoStatus = statusApi.querySelector(".status-ponto");

    if (textoStatus) {
        textoStatus.textContent = conectada
            ? "MockAPI conectada"
            : "Erro na conexão";
    }

    if (pontoStatus) {
        pontoStatus.style.backgroundColor = conectada
            ? "#28785b"
            : "#c0392b";
    }
}

function mostrarErroTela(mensagem) {
    if (!erroDashboard) return;

    if (!mensagem) {
        erroDashboard.hidden = true;
        erroDashboard.textContent = "";
        return;
    }

    erroDashboard.hidden = false;
    erroDashboard.textContent = mensagem;
}


/* =========================
   FILTRAGEM POR SETOR
========================= */

function filtrarPorSetor(lista, setor) {
    if (setor === "Todos") {
        return lista;
    }

    const alvo = normalizarTexto(setor);
    return lista.filter(function (item) {
        return normalizarTexto(item.setor) === alvo;
    });
}


/* =========================
   ATUALIZAR INDICADORES (KPIs)
========================= */

function renderizarIndicadores(listaMaquinas, listaManutencoes) {
    const totalMaquinas = listaMaquinas.length;

    const totalHoras = listaManutencoes.reduce(function (soma, item) {
        return soma + (Number(item.horasParadas) || 0);
    }, 0);

    const totalCusto = listaManutencoes.reduce(function (soma, item) {
        return soma + (Number(item.custo) || 0);
    }, 0);

    const emAberto = listaManutencoes.filter(function (item) {
        return normalizarTexto(item.status) !== "concluida";
    }).length;

    const sufixoSetor =
        setorSelecionado === "Todos"
            ? "em toda a fábrica"
            : `no setor ${setorSelecionado}`;

    if (indTotalMaquinas) indTotalMaquinas.textContent = totalMaquinas;
    if (subTotalMaquinas) subTotalMaquinas.textContent = `Cadastradas ${sufixoSetor}`;

    if (indHorasParadas) indHorasParadas.textContent = formatarHoras(totalHoras);
    if (subHorasParadas) subHorasParadas.textContent = `Paradas ${sufixoSetor}`;

    if (indCustoTotal) indCustoTotal.textContent = formatarMoeda(totalCusto);
    if (subCustoTotal) subCustoTotal.textContent = `Acumulado ${sufixoSetor}`;

    if (indEmAberto) indEmAberto.textContent = emAberto;
    if (subEmAberto) subEmAberto.textContent = `Pendentes ${sufixoSetor}`;
}


/* =========================
   CONSOLIDADO POR SETOR
========================= */

function renderizarTabelaSetores(todasMaquinas, todasManutencoes) {
    if (!tabelaSetores) return;

    tabelaSetores.innerHTML = "";

    const custoGeral = todasManutencoes.reduce(function (soma, item) {
        return soma + (Number(item.custo) || 0);
    }, 0);

    SETORES_PADRAO.forEach(function (setor) {
        const maquinasSetor = filtrarPorSetor(todasMaquinas, setor);
        const manutencoesSetor = filtrarPorSetor(todasManutencoes, setor);

        const horasSetor = manutencoesSetor.reduce(function (soma, item) {
            return soma + (Number(item.horasParadas) || 0);
        }, 0);

        const custoSetor = manutencoesSetor.reduce(function (soma, item) {
            return soma + (Number(item.custo) || 0);
        }, 0);

        const percentualCusto =
            custoGeral > 0 ? Math.round((custoSetor / custoGeral) * 100) : 0;

        const linha = document.createElement("tr");

        if (
            setorSelecionado !== "Todos" &&
            normalizarTexto(setorSelecionado) === normalizarTexto(setor)
        ) {
            linha.className = "linha-destaque";
        }

        const colSetor = document.createElement("td");
        const colMaquinas = document.createElement("td");
        const colOrdens = document.createElement("td");
        const colHoras = document.createElement("td");
        const colCusto = document.createElement("td");
        const colParticipacao = document.createElement("td");

        colSetor.textContent = setor;
        colMaquinas.textContent = maquinasSetor.length;
        colOrdens.textContent = manutencoesSetor.length;
        colHoras.textContent = formatarHoras(horasSetor);
        colCusto.textContent = formatarMoeda(custoSetor);

        colParticipacao.innerHTML = `
            <div class="progresso-grupo">
                <div class="progresso-trilha">
                    <div class="progresso-barra" style="width: ${percentualCusto}%"></div>
                </div>
                <span class="progresso-valor">${percentualCusto}%</span>
            </div>
        `;

        linha.append(
            colSetor,
            colMaquinas,
            colOrdens,
            colHoras,
            colCusto,
            colParticipacao
        );

        tabelaSetores.appendChild(linha);
    });

    if (resumoSetorAtivo) {
        resumoSetorAtivo.textContent =
            setorSelecionado === "Todos"
                ? "Exibindo indicadores consolidados de todos os 6 setores"
                : `Indicadores superiores filtrados pelo setor: ${setorSelecionado}`;
    }
}


/* =========================
   MANUTENÇÕES RECENTES
========================= */

function renderizarRecentes(listaManutencoes) {
    if (!listaRecentes) return;

    listaRecentes.innerHTML = "";

    const recentes = listaManutencoes.slice(-5).reverse();

    recentes.forEach(function (item) {
        const linha = document.createElement("tr");

        const colMaquina = document.createElement("td");
        const colSetor = document.createElement("td");
        const colTipo = document.createElement("td");
        const colHoras = document.createElement("td");
        const colCusto = document.createElement("td");
        const colStatus = document.createElement("td");

        colMaquina.textContent = item.maquina || "—";
        colSetor.textContent = item.setor || "—";
        colTipo.textContent = item.tipo || "—";
        colHoras.textContent = formatarHoras(item.horasParadas);
        colCusto.textContent = formatarMoeda(item.custo);

        const badge = document.createElement("span");
        badge.className = obterClasseStatus(item.status);
        badge.textContent = item.status || "Agendada";
        colStatus.appendChild(badge);

        linha.append(
            colMaquina,
            colSetor,
            colTipo,
            colHoras,
            colCusto,
            colStatus
        );

        listaRecentes.appendChild(linha);
    });

    const semRegistros = recentes.length === 0;

    if (estadoVazioRecentes) {
        estadoVazioRecentes.hidden = !semRegistros;
    }

    if (totalRecentes) {
        totalRecentes.textContent = semRegistros
            ? "Nenhuma ordem no filtro atual"
            : `Mostrando ${recentes.length} de ${listaManutencoes.length} ordens`;
    }
}


/* =========================
   RESUMO POR TIPO
========================= */

function renderizarResumoTipos(listaManutencoes) {
    if (!resumoTipos) return;

    resumoTipos.innerHTML = "";

    const tipos = [
        { nome: "Preventiva", classeBarra: "barra-preventiva" },
        { nome: "Corretiva", classeBarra: "barra-corretiva" },
        { nome: "Preditiva", classeBarra: "barra-preditiva" }
    ];

    const totalOrdens = listaManutencoes.length;

    tipos.forEach(function (tipoInfo) {
        const itensTipo = listaManutencoes.filter(function (item) {
            return normalizarTexto(item.tipo) === normalizarTexto(tipoInfo.nome);
        });

        const quantidade = itensTipo.length;
        const horas = itensTipo.reduce(function (soma, item) {
            return soma + (Number(item.horasParadas) || 0);
        }, 0);
        const custo = itensTipo.reduce(function (soma, item) {
            return soma + (Number(item.custo) || 0);
        }, 0);

        const percentual =
            totalOrdens > 0 ? Math.round((quantidade / totalOrdens) * 100) : 0;

        const bloco = document.createElement("article");
        bloco.className = "item-tipo";
        bloco.innerHTML = `
            <div class="item-tipo-topo">
                <strong>${tipoInfo.nome}</strong>
                <span>${quantidade} ${quantidade === 1 ? "ordem" : "ordens"} (${percentual}%)</span>
            </div>

            <div class="progresso-trilha">
                <div class="progresso-barra ${tipoInfo.classeBarra}" style="width: ${percentual}%"></div>
            </div>

            <div class="item-tipo-detalhes">
                <span>Parada: ${formatarHoras(horas)}</span>
                <span>Custo: ${formatarMoeda(custo)}</span>
            </div>
        `;

        resumoTipos.appendChild(bloco);
    });

    if (totalOrdensTipos) {
        totalOrdensTipos.textContent =
            `Total de ${totalOrdens} ${totalOrdens === 1 ? "ordem analisada" : "ordens analisadas"}`;
    }
}


/* =========================
   CARREGAR DADOS DA API
========================= */

async function carregarDashboard() {
    if (btnAtualizarDashboard) {
        btnAtualizarDashboard.disabled = true;
    }

    try {
        const resultados = await Promise.all([
            requisicaoApi(API_MAQUINAS_URL),
            requisicaoApi(API_MANUTENCOES_URL)
        ]);

        const todasMaquinas = Array.isArray(resultados[0]) ? resultados[0] : [];
        const todasManutencoes = Array.isArray(resultados[1]) ? resultados[1] : [];

        atualizarStatus(true);
        mostrarErroTela("");

        const maquinasFiltradas = filtrarPorSetor(todasMaquinas, setorSelecionado);
        const manutencoesFiltradas = filtrarPorSetor(todasManutencoes, setorSelecionado);

        renderizarIndicadores(maquinasFiltradas, manutencoesFiltradas);
        renderizarTabelaSetores(todasMaquinas, todasManutencoes);
        renderizarRecentes(manutencoesFiltradas);
        renderizarResumoTipos(manutencoesFiltradas);

    } catch (erro) {
        console.error("Erro ao carregar dashboard:", erro);

        atualizarStatus(false);
        mostrarErroTela(
            "Não foi possível carregar os indicadores da MockAPI. Verifique sua conexão e tente novamente."
        );
    } finally {
        if (btnAtualizarDashboard) {
            btnAtualizarDashboard.disabled = false;
        }
    }
}

/* =========================
   EVENTOS
========================= */

filtros.forEach(function (filtro) {
    filtro.addEventListener("click", function (evento) {
        evento.preventDefault();

        setorSelecionado = filtro.dataset.setor;

        filtros.forEach(function (item) {
            item.classList.remove("ativo");
        });

        filtro.classList.add("ativo");

        carregarDashboard();
    });
});

if (btnAtualizarDashboard) {
    btnAtualizarDashboard.addEventListener("click", function () {
        carregarDashboard();
    });
}

carregarDashboard();