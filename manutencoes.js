const API_URL =
    "https://6b075f1558419b87a4382fcf.mockapi.io/manutec/manutencoes";

/* =========================
   ELEMENTOS DO HTML
========================= */

const listaManutencoes = document.getElementById("lista-manutencoes");
const estadoVazio = document.getElementById("estado-vazio");
const totalManutencoes = document.getElementById("total-manutencoes");
const formBusca = document.getElementById("form-busca");
const campoBusca = document.getElementById("buscar-manutencao");
const btnBuscarManutencao = document.getElementById("btn-buscar-manutencao");
const btnLimparBusca = document.getElementById("btn-limpar-busca");
const resultadoBusca = document.getElementById("resultado-busca");
const statusApi = document.querySelector(".status-api");
const filtros = document.querySelectorAll(".filtro");
const btnCadastrarVazio = document.getElementById("btn-cadastrar-vazio");

const indTotalOrdens = document.getElementById("ind-total-ordens");
const indHorasParadas = document.getElementById("ind-horas-paradas");
const indCustoTotal = document.getElementById("ind-custo-total");
const indEmAberto = document.getElementById("ind-em-aberto");

const botoesCadastro = [
    document.getElementById("btn-nova-manutencao"),
    document.getElementById("btn-cadastrar-manutencao"),
    btnCadastrarVazio
];


/* =========================
   VARIÁVEIS DO SISTEMA
========================= */

let manutencoes = [];
let setorSelecionado = "Todos";
let termoBuscaAtivo = "";
let modoFormulario = "criar";
let manutencaoSelecionada = null;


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
   EXIBIR ERRO GERAL NA TELA
========================= */

function mostrarErroTela(mensagem) {
    if (!resultadoBusca) return;

    if (!mensagem) {
        resultadoBusca.hidden = true;
        resultadoBusca.innerHTML = "";
        return;
    }

    resultadoBusca.hidden = false;
    resultadoBusca.innerHTML = `
        <div class="resultado-busca-dados">
            <span style="color: var(--vermelho, #c0392b);"><strong>Erro:</strong> ${mensagem}</span>
        </div>
    `;
}


/* =========================
   CRIAR FORMULÁRIO MODAL
========================= */

function criarFormulario() {
    const modal = document.createElement("div");

    modal.className = "modal";
    modal.id = "modal-manutencao";

    modal.innerHTML = `
        <div class="modal-conteudo"
             role="dialog"
             aria-modal="true"
             aria-labelledby="titulo-modal">

            <header class="modal-cabecalho">
                <h2 id="titulo-modal">Registrar manutenção</h2>

                <button type="button"
                        id="fechar-modal"
                        class="botao-fechar"
                        aria-label="Fechar formulário">
                    &times;
                </button>
            </header>

            <form id="form-manutencao">

                <div class="campo-formulario" id="grupo-id">
                    <label for="id-manutencao">ID da ordem</label>

                    <input type="text"
                           id="id-manutencao"
                           maxlength="50"
                           placeholder="Ex.: 1 (opcional, gerado automaticamente)">
                </div>

                <div class="campo-formulario" id="grupo-maquina">
                    <label for="maquina-manutencao">Máquina</label>

                    <input type="text"
                           id="maquina-manutencao"
                           maxlength="100"
                           placeholder="Ex.: Envasadora 01 ou ENV-001">
                </div>

                <div class="linha-formulario" id="grupo-setor-tipo">
                    <div class="campo-formulario" id="grupo-setor">
                        <label for="setor-manutencao">Setor</label>

                        <select id="setor-manutencao">
                            <option value="">Selecione um setor</option>
                            <option value="Envase">Envase</option>
                            <option value="Empacotamento">Empacotamento</option>
                            <option value="Selagem">Selagem</option>
                            <option value="Rotulagem">Rotulagem</option>
                            <option value="Encaixotamento">Encaixotamento</option>
                            <option value="Expedição">Expedição</option>
                        </select>
                    </div>

                    <div class="campo-formulario" id="grupo-tipo">
                        <label for="tipo-manutencao">Tipo</label>

                        <select id="tipo-manutencao">
                            <option value="">Selecione o tipo</option>
                            <option value="Preventiva">Preventiva</option>
                            <option value="Corretiva">Corretiva</option>
                            <option value="Preditiva">Preditiva</option>
                        </select>
                    </div>
                </div>

                <div class="linha-formulario" id="grupo-valores">
                    <div class="campo-formulario" id="grupo-horas">
                        <label for="horas-manutencao">Horas paradas</label>

                        <input type="number"
                               id="horas-manutencao"
                               min="0"
                               step="0.5"
                               placeholder="Ex.: 6">
                    </div>

                    <div class="campo-formulario" id="grupo-custo">
                        <label for="custo-manutencao">Custo (R$)</label>

                        <input type="number"
                               id="custo-manutencao"
                               min="0"
                               step="0.01"
                               placeholder="Ex.: 1800">
                    </div>
                </div>

                <div class="campo-formulario" id="grupo-status">
                    <label for="status-manutencao">Status</label>

                    <select id="status-manutencao">
                        <option value="">Selecione o status</option>
                        <option value="Agendada">Agendada</option>
                        <option value="Em Andamento">Em Andamento</option>
                        <option value="Concluída">Concluída</option>
                    </select>
                </div>

                <div class="campo-formulario" id="grupo-campo">
                    <label for="campo-atualizar">
                        Campo que deseja atualizar
                    </label>

                    <select id="campo-atualizar">
                        <option value="maquina">Máquina</option>
                        <option value="setor">Setor</option>
                        <option value="tipo">Tipo</option>
                        <option value="horasParadas">Horas paradas</option>
                        <option value="custo">Custo (R$)</option>
                        <option value="status">Status</option>
                    </select>
                </div>

                <div class="campo-formulario" id="grupo-novo-valor">
                    <label for="novo-valor">Novo valor</label>

                    <input type="text"
                           id="novo-valor"
                           maxlength="100"
                           placeholder="Digite o novo valor">
                </div>

                <p id="mensagem-formulario"
                   class="mensagem-formulario"
                   role="alert"
                   hidden></p>

                <footer class="botoes-formulario">
                    <button type="button"
                            id="cancelar-modal"
                            class="botao botao-claro">
                        Cancelar
                    </button>

                    <button type="submit"
                            id="salvar-manutencao"
                            class="botao botao-principal">
                        Registrar manutenção
                    </button>
                </footer>

            </form>
        </div>
    `;

    document.body.appendChild(modal);

    modal.querySelector("#form-manutencao")
        .addEventListener("submit", salvarFormulario);

    modal.querySelector("#fechar-modal")
        .addEventListener("click", fecharFormulario);

    modal.querySelector("#cancelar-modal")
        .addEventListener("click", fecharFormulario);

    modal.querySelector("#campo-atualizar")
        .addEventListener("change", ajustarCampoPatch);

    modal.addEventListener("click", function (evento) {
        if (evento.target === modal) {
            fecharFormulario();
        }
    });

    document.addEventListener("keydown", function (evento) {
        if (
            evento.key === "Escape" &&
            modal.classList.contains("modal-aberto")
        ) {
            fecharFormulario();
        }
    });

    return modal;
}

const modal = criarFormulario();


/* =========================
   ABRIR FORMULÁRIO
========================= */

async function abrirFormulario(modo, manutencao = null) {
    modoFormulario = modo;
    manutencaoSelecionada = manutencao;

    const formulario = modal.querySelector("#form-manutencao");
    const titulo = modal.querySelector("#titulo-modal");
    const botaoSalvar = modal.querySelector("#salvar-manutencao");
    const inputId = modal.querySelector("#id-manutencao");

    formulario.reset();
    mostrarMensagem("");
    mostrarErroTela("");

    const modoCompleto = modo === "criar" || modo === "editar";

    modal.querySelector("#grupo-id").hidden = !modoCompleto;
    modal.querySelector("#grupo-maquina").hidden = !modoCompleto;
    modal.querySelector("#grupo-setor-tipo").hidden = !modoCompleto;
    modal.querySelector("#grupo-setor").hidden = !modoCompleto;
    modal.querySelector("#grupo-tipo").hidden = !modoCompleto;
    modal.querySelector("#grupo-valores").hidden = !modoCompleto;
    modal.querySelector("#grupo-status").hidden = !modoCompleto;

    modal.querySelector("#grupo-campo").hidden = modo !== "patch";
    modal.querySelector("#grupo-novo-valor").hidden = modo !== "patch";

    inputId.required = false;
    modal.querySelector("#maquina-manutencao").required = modoCompleto;
    modal.querySelector("#setor-manutencao").required = modoCompleto;
    modal.querySelector("#tipo-manutencao").required = modoCompleto;
    modal.querySelector("#horas-manutencao").required = modoCompleto;
    modal.querySelector("#custo-manutencao").required = modoCompleto;
    modal.querySelector("#status-manutencao").required = modoCompleto;

    if (modo === "criar") {
        titulo.textContent = "Registrar manutenção";
        botaoSalvar.textContent = "Registrar manutenção";
        inputId.placeholder = "Ex.: 1 (opcional, gerado automaticamente)";
    }

    if (modo === "editar") {
        if (!manutencao || !manutencao.id) {
            mostrarErroTela("ID da manutenção inválido para edição.");
            return;
        }

        try {
            const dadosAtualizados = await requisicaoApi(
                `${API_URL}/${manutencao.id}`
            );

            manutencaoSelecionada = dadosAtualizados;

            titulo.textContent = "Editar manutenção";
            botaoSalvar.textContent = "Salvar alterações";

            inputId.value = dadosAtualizados.id || "";
            inputId.placeholder = "ID da ordem";

            modal.querySelector("#maquina-manutencao").value =
                dadosAtualizados.maquina || "";

            selecionarOpcao("#setor-manutencao", dadosAtualizados.setor);
            selecionarOpcao("#tipo-manutencao", dadosAtualizados.tipo);

            modal.querySelector("#horas-manutencao").value =
                dadosAtualizados.horasParadas ?? 0;

            modal.querySelector("#custo-manutencao").value =
                dadosAtualizados.custo ?? 0;

            selecionarOpcao("#status-manutencao", dadosAtualizados.status);
        } catch (erro) {
            console.error("Erro ao buscar manutenção por ID:", erro);
            mostrarErroTela(
                "Não foi possível carregar os dados desta manutenção para edição."
            );
            return;
        }
    }

    if (modo === "patch") {
        titulo.textContent = "Atualizar um campo";
        botaoSalvar.textContent = "Atualizar campo";

        modal.querySelector("#campo-atualizar").value = "status";

        ajustarCampoPatch();
    }

    modal.classList.add("modal-aberto");

    if (modo === "patch") {
        modal.querySelector("#campo-atualizar").focus();
    } else {
        modal.querySelector("#maquina-manutencao").focus();
    }
}


/* =========================
   FECHAR FORMULÁRIO
========================= */

function fecharFormulario() {
    modal.classList.remove("modal-aberto");
    manutencaoSelecionada = null;
    mostrarMensagem("");
}


/* =========================
   SELECIONAR OPÇÃO EM SELECT
========================= */

function selecionarOpcao(seletor, valor) {
    const select = modal.querySelector(seletor);

    const opcaoExiste = Array.from(select.options).some(
        function (opcao) {
            return opcao.value === valor;
        }
    );

    if (valor && !opcaoExiste) {
        const opcao = document.createElement("option");
        opcao.value = valor;
        opcao.textContent = valor;
        select.appendChild(opcao);
    }

    select.value = valor || "";
}


/* =========================
   AJUSTAR CAMPOS DO PATCH
========================= */

function ajustarCampoPatch() {
    const campo = modal.querySelector("#campo-atualizar").value;

    const grupoSetorTipo = modal.querySelector("#grupo-setor-tipo");
    const grupoSetor = modal.querySelector("#grupo-setor");
    const grupoTipo = modal.querySelector("#grupo-tipo");
    const grupoStatus = modal.querySelector("#grupo-status");
    const grupoNovoValor = modal.querySelector("#grupo-novo-valor");

    const selectSetor = modal.querySelector("#setor-manutencao");
    const selectTipo = modal.querySelector("#tipo-manutencao");
    const selectStatus = modal.querySelector("#status-manutencao");
    const inputNovoValor = modal.querySelector("#novo-valor");

    const ehSetor = campo === "setor";
    const ehTipo = campo === "tipo";
    const ehStatus = campo === "status";
    const ehNumero = campo === "horasParadas" || campo === "custo";
    const ehTextoOuNumero = !ehSetor && !ehTipo && !ehStatus;

    grupoSetorTipo.hidden = !ehSetor && !ehTipo;
    grupoSetor.hidden = !ehSetor;
    grupoTipo.hidden = !ehTipo;
    grupoStatus.hidden = !ehStatus;
    grupoNovoValor.hidden = !ehTextoOuNumero;

    selectSetor.required = ehSetor;
    selectTipo.required = ehTipo;
    selectStatus.required = ehStatus;
    inputNovoValor.required = ehTextoOuNumero;

    if (ehNumero) {
        inputNovoValor.type = "number";
        inputNovoValor.min = "0";
        inputNovoValor.step = campo === "custo" ? "0.01" : "0.5";
    } else {
        inputNovoValor.type = "text";
        inputNovoValor.removeAttribute("min");
        inputNovoValor.removeAttribute("step");
    }

    if (manutencaoSelecionada) {
        if (ehSetor) {
            selecionarOpcao("#setor-manutencao", manutencaoSelecionada.setor);
        } else if (ehTipo) {
            selecionarOpcao("#tipo-manutencao", manutencaoSelecionada.tipo);
        } else if (ehStatus) {
            selecionarOpcao("#status-manutencao", manutencaoSelecionada.status);
        } else {
            inputNovoValor.value = manutencaoSelecionada[campo] ?? "";

            const placeholders = {
                maquina: "Digite o nome ou código da máquina",
                horasParadas: "Digite as horas paradas (ex.: 6)",
                custo: "Digite o custo em reais (ex.: 1800)"
            };

            inputNovoValor.placeholder =
                placeholders[campo] || "Digite o novo valor";
        }
    } else {
        inputNovoValor.value = "";
    }
}


/* =========================
   MENSAGENS DO FORMULÁRIO
========================= */

function mostrarMensagem(texto) {
    const mensagem = modal.querySelector("#mensagem-formulario");

    mensagem.textContent = texto;
    mensagem.hidden = !texto;
}


/* =========================
   REQUISIÇÕES DA API
========================= */

async function requisicaoApi(url, opcoes = {}) {
    const resposta = await fetch(url, opcoes);

    if (!resposta.ok) {
        throw new Error(
            "A API retornou um erro: " + resposta.status
        );
    }

    if (resposta.status === 204) {
        return null;
    }

    const texto = await resposta.text();

    return texto ? JSON.parse(texto) : null;
}

function opcoesJson(metodo, dados) {
    return {
        method: metodo,
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(dados)
    };
}


/* =========================
   STATUS DA API
========================= */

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


/* =========================
   LISTAR MANUTENÇÕES - GET
========================= */

async function buscarManutencoes() {
    try {
        const dados = await requisicaoApi(API_URL);

        manutencoes = Array.isArray(dados) ? dados : [];

        atualizarStatus(true);
        mostrarErroTela("");
        atualizarTabela();

    } catch (erro) {
        console.error("Erro ao buscar manutenções:", erro);

        atualizarStatus(false);

        if (totalManutencoes) {
            totalManutencoes.textContent =
                "Não foi possível carregar as manutenções.";
        }

        if (listaManutencoes) {
            listaManutencoes.innerHTML = "";
        }

        if (estadoVazio) {
            estadoVazio.hidden = true;
        }

        mostrarErroTela(
            "Não foi possível carregar as manutenções. Verifique a conexão com a API."
        );
    }
}


/* =========================
   INDICADORES
========================= */

function atualizarIndicadores(lista) {
    const total = lista.length;

    const totalHoras = lista.reduce(function (soma, item) {
        return soma + (Number(item.horasParadas) || 0);
    }, 0);

    const totalCusto = lista.reduce(function (soma, item) {
        return soma + (Number(item.custo) || 0);
    }, 0);

    const emAberto = lista.filter(function (item) {
        return normalizarTexto(item.status) !== "concluida";
    }).length;

    if (indTotalOrdens) indTotalOrdens.textContent = total;
    if (indHorasParadas) indHorasParadas.textContent = formatarHoras(totalHoras);
    if (indCustoTotal) indCustoTotal.textContent = formatarMoeda(totalCusto);
    if (indEmAberto) indEmAberto.textContent = emAberto;
}


/* =========================
   EXIBIR DETALHES DA BUSCA
========================= */

function atualizarResumoBusca(buscaNormalizada, filtradas) {
    if (!resultadoBusca) return;

    if (!buscaNormalizada) {
        resultadoBusca.hidden = true;
        resultadoBusca.innerHTML = "";
        return;
    }

    resultadoBusca.hidden = false;

    if (filtradas.length === 1) {
        const item = filtradas[0];

        resultadoBusca.innerHTML = `
            <div class="resultado-busca-dados">
                <span><strong>ID:</strong> ${item.id || "—"}</span>
                <span><strong>Máquina:</strong> ${item.maquina || "—"}</span>
                <span><strong>Setor:</strong> ${item.setor || "—"}</span>
                <span><strong>Tipo:</strong> ${item.tipo || "—"}</span>
                <span><strong>Parada:</strong> ${formatarHoras(item.horasParadas)}</span>
                <span><strong>Custo:</strong> ${formatarMoeda(item.custo)}</span>
                <span><strong>Status:</strong> ${item.status || "—"}</span>
            </div>
        `;
    } else if (filtradas.length > 1) {
        resultadoBusca.innerHTML = `
            <div class="resultado-busca-dados">
                <span><strong>${filtradas.length} manutenções</strong> encontradas para "${campoBusca.value.trim()}".</span>
            </div>
        `;
    } else {
        resultadoBusca.innerHTML = `
            <div class="resultado-busca-dados">
                <span>Nenhuma manutenção encontrada para "<strong>${campoBusca.value.trim()}</strong>".</span>
            </div>
        `;
    }
}


/* =========================
   EXECUTAR BUSCA
========================= */

function executarBusca() {
    termoBuscaAtivo = campoBusca ? campoBusca.value.trim() : "";

    if (btnLimparBusca) {
        btnLimparBusca.hidden = termoBuscaAtivo === "";
    }

    atualizarTabela();
}


/* =========================
   ATUALIZAR TABELA
========================= */

function atualizarTabela() {
    if (!listaManutencoes) return;

    listaManutencoes.innerHTML = "";

    const busca = normalizarTexto(termoBuscaAtivo);

    const filtradas = manutencoes.filter(function (item) {
        const id = normalizarTexto(item.id);
        const maquina = normalizarTexto(item.maquina);
        const setor = normalizarTexto(item.setor);
        const tipo = normalizarTexto(item.tipo);
        const status = normalizarTexto(item.status);

        const correspondeBusca =
            busca === "" ||
            id.includes(busca) ||
            maquina.includes(busca) ||
            setor.includes(busca) ||
            tipo.includes(busca) ||
            status.includes(busca);

        const correspondeSetor =
            setorSelecionado === "Todos" ||
            setor === normalizarTexto(setorSelecionado);

        return correspondeBusca && correspondeSetor;
    });

    atualizarIndicadores(filtradas);
    atualizarResumoBusca(busca, filtradas);

    filtradas.forEach(function (item) {
        const linha = document.createElement("tr");

        const colunaId = document.createElement("td");
        const colunaMaquina = document.createElement("td");
        const colunaSetor = document.createElement("td");
        const colunaTipo = document.createElement("td");
        const colunaHoras = document.createElement("td");
        const colunaCusto = document.createElement("td");
        const colunaStatus = document.createElement("td");
        const colunaAcoes = document.createElement("td");

        colunaId.textContent = item.id || "—";
        colunaMaquina.textContent = item.maquina || "—";
        colunaSetor.textContent = item.setor || "—";
        colunaTipo.textContent = item.tipo || "—";
        colunaHoras.textContent = formatarHoras(item.horasParadas);
        colunaCusto.textContent = formatarMoeda(item.custo);

        const badgeStatus = document.createElement("span");
        badgeStatus.className = obterClasseStatus(item.status);
        badgeStatus.textContent = item.status || "Agendada";
        colunaStatus.appendChild(badgeStatus);

        colunaAcoes.className = "acoes-tabela";

        const botaoEditar = criarBotao("Editar", "botao-claro");
        const botaoPatch = criarBotao("Atualizar campo", "botao-claro");
        const botaoExcluir = criarBotao("Excluir", "botao-excluir");

        botaoEditar.addEventListener("click", function () {
            abrirFormulario("editar", item);
        });

        botaoPatch.addEventListener("click", function () {
            abrirFormulario("patch", item);
        });

        botaoExcluir.addEventListener("click", function () {
            excluirManutencao(item.id);
        });

        colunaAcoes.append(
            botaoEditar,
            botaoPatch,
            botaoExcluir
        );

        linha.append(
            colunaId,
            colunaMaquina,
            colunaSetor,
            colunaTipo,
            colunaHoras,
            colunaCusto,
            colunaStatus,
            colunaAcoes
        );

        listaManutencoes.appendChild(linha);
    });

    const semResultados = filtradas.length === 0;

    if (estadoVazio) {
        estadoVazio.hidden = !semResultados;

        const tituloVazio = estadoVazio.querySelector("h3");
        const descricaoVazia = estadoVazio.querySelector("p");

        if (manutencoes.length > 0 && semResultados) {
            if (tituloVazio) tituloVazio.textContent = "Nenhuma manutenção encontrada";
            if (descricaoVazia) {
                descricaoVazia.textContent =
                    "Altere a busca ou selecione outro setor.";
            }
            if (btnCadastrarVazio) btnCadastrarVazio.hidden = true;
        } else {
            if (tituloVazio) tituloVazio.textContent = "Nenhuma manutenção registrada";
            if (descricaoVazia) {
                descricaoVazia.textContent =
                    "Cadastre a primeira ordem de manutenção das máquinas de embalagem.";
            }
            if (btnCadastrarVazio) btnCadastrarVazio.hidden = false;
        }
    }

    if (totalManutencoes) {
        totalManutencoes.textContent =
            filtradas.length +
            (filtradas.length === 1
                ? " manutenção encontrada"
                : " manutenções encontradas");
    }
}


/* =========================
   CRIAR BOTÕES DA TABELA
========================= */

function criarBotao(texto, classe) {
    const botao = document.createElement("button");

    botao.type = "button";
    botao.textContent = texto;
    botao.className = "botao botao-pequeno " + classe;

    return botao;
}


/* =========================
   SALVAR FORMULÁRIO
========================= */

async function salvarFormulario(evento) {
    evento.preventDefault();

    const botaoSalvar = modal.querySelector("#salvar-manutencao");

    botaoSalvar.disabled = true;
    mostrarMensagem("");

    try {
        if (modoFormulario === "criar") {
            await cadastrarManutencao();

        } else if (modoFormulario === "editar") {
            await editarManutencao();

        } else if (modoFormulario === "patch") {
            await atualizarCampo();
        }

    } catch (erro) {
        console.error("Erro ao salvar:", erro);

        mostrarMensagem(
            erro.message || "Não foi possível salvar os dados. Tente novamente."
        );

    } finally {
        botaoSalvar.disabled = false;
    }
}


/* =========================
   CADASTRAR - POST
========================= */

async function cadastrarManutencao() {
    const id = modal.querySelector("#id-manutencao").value.trim();
    const maquina = modal.querySelector("#maquina-manutencao").value.trim();
    const setor = modal.querySelector("#setor-manutencao").value;
    const tipo = modal.querySelector("#tipo-manutencao").value;
    const horasTexto = modal.querySelector("#horas-manutencao").value;
    const custoTexto = modal.querySelector("#custo-manutencao").value;
    const status = modal.querySelector("#status-manutencao").value;

    const horasParadas = Number(horasTexto);
    const custo = Number(custoTexto);

    if (
        !maquina ||
        !setor ||
        !tipo ||
        horasTexto === "" ||
        custoTexto === "" ||
        !status
    ) {
        mostrarMensagem("Preencha todos os campos obrigatórios.");
        return;
    }

    if (Number.isNaN(horasParadas) || horasParadas < 0 || Number.isNaN(custo) || custo < 0) {
        mostrarMensagem("Horas paradas e custo devem ser valores não negativos.");
        return;
    }

    const novaManutencao = {
        maquina: maquina,
        setor: setor,
        tipo: tipo,
        horasParadas: horasParadas,
        custo: custo,
        status: status
    };

    if (id) {
        novaManutencao.id = id;
    }

    await requisicaoApi(
        API_URL,
        opcoesJson("POST", novaManutencao)
    );

    fecharFormulario();
    await buscarManutencoes();
}


/* =========================
   EDITAR COMPLETAMENTE - PUT
========================= */

async function editarManutencao() {
    if (!manutencaoSelecionada) {
        mostrarMensagem("Nenhuma manutenção foi selecionada.");
        return;
    }

    const id = modal.querySelector("#id-manutencao").value.trim();
    const maquina = modal.querySelector("#maquina-manutencao").value.trim();
    const setor = modal.querySelector("#setor-manutencao").value;
    const tipo = modal.querySelector("#tipo-manutencao").value;
    const horasTexto = modal.querySelector("#horas-manutencao").value;
    const custoTexto = modal.querySelector("#custo-manutencao").value;
    const status = modal.querySelector("#status-manutencao").value;

    const horasParadas = Number(horasTexto);
    const custo = Number(custoTexto);

    if (
        !maquina ||
        !setor ||
        !tipo ||
        horasTexto === "" ||
        custoTexto === "" ||
        !status
    ) {
        mostrarMensagem("Preencha todos os campos.");
        return;
    }

    if (Number.isNaN(horasParadas) || horasParadas < 0 || Number.isNaN(custo) || custo < 0) {
        mostrarMensagem("Horas paradas e custo devem ser valores não negativos.");
        return;
    }

    const dados = {
        id: id || manutencaoSelecionada.id,
        maquina: maquina,
        setor: setor,
        tipo: tipo,
        horasParadas: horasParadas,
        custo: custo,
        status: status
    };

    await requisicaoApi(
        `${API_URL}/${manutencaoSelecionada.id}`,
        opcoesJson("PUT", dados)
    );

    fecharFormulario();
    await buscarManutencoes();
}


/* =========================
   ATUALIZAR UM CAMPO - PUT
========================= */

async function atualizarCampo() {
    if (!manutencaoSelecionada) {
        mostrarMensagem("Nenhuma manutenção foi selecionada.");
        return;
    }

    const campo = modal.querySelector("#campo-atualizar").value;

    let valor;

    if (campo === "setor") {
        valor = modal.querySelector("#setor-manutencao").value;
    } else if (campo === "tipo") {
        valor = modal.querySelector("#tipo-manutencao").value;
    } else if (campo === "status") {
        valor = modal.querySelector("#status-manutencao").value;
    } else if (campo === "horasParadas" || campo === "custo") {
        const valorTexto = modal.querySelector("#novo-valor").value;
        if (valorTexto === "") {
            mostrarMensagem("Informe o novo valor.");
            return;
        }
        valor = Number(valorTexto);
        if (Number.isNaN(valor) || valor < 0) {
            mostrarMensagem("O valor deve ser um número não negativo.");
            return;
        }
    } else {
        valor = modal.querySelector("#novo-valor").value.trim();
    }

    if (valor === "" || valor === null || valor === undefined) {
        mostrarMensagem("Informe o novo valor.");
        return;
    }

    const dados = {
        id: manutencaoSelecionada.id,
        maquina: manutencaoSelecionada.maquina,
        setor: manutencaoSelecionada.setor,
        tipo: manutencaoSelecionada.tipo,
        horasParadas: Number(manutencaoSelecionada.horasParadas) || 0,
        custo: Number(manutencaoSelecionada.custo) || 0,
        status: manutencaoSelecionada.status,
        [campo]: valor
    };

    await requisicaoApi(
        `${API_URL}/${manutencaoSelecionada.id}`,
        opcoesJson("PUT", dados)
    );

    fecharFormulario();
    await buscarManutencoes();
}


/* =========================
   EXCLUIR - DELETE
========================= */

async function excluirManutencao(id) {
    const confirmar = confirm(
        "Tem certeza de que deseja excluir esta manutenção?"
    );

    if (!confirmar) {
        return;
    }

    try {
        await requisicaoApi(
            `${API_URL}/${id}`,
            { method: "DELETE" }
        );

        mostrarErroTela("");
        await buscarManutencoes();

    } catch (erro) {
        console.error("Erro ao excluir:", erro);

        mostrarErroTela(
            erro.message || "Não foi possível excluir a manutenção."
        );

        if (totalManutencoes) {
            totalManutencoes.textContent =
                "Não foi possível excluir a manutenção.";
        }
    }
}

/* =========================
   PESQUISA
========================= */

if (formBusca) {
    formBusca.addEventListener("submit", function (evento) {
        evento.preventDefault();
        executarBusca();
    });
}

if (btnBuscarManutencao) {
    btnBuscarManutencao.addEventListener("click", function (evento) {
        evento.preventDefault();
        executarBusca();
    });
}

if (btnLimparBusca) {
    btnLimparBusca.addEventListener("click", function () {
        if (campoBusca) campoBusca.value = "";
        termoBuscaAtivo = "";
        btnLimparBusca.hidden = true;
        atualizarTabela();
    });
}

if (campoBusca) {
    campoBusca.addEventListener("search", function () {
        if (campoBusca.value.trim() === "") {
            executarBusca();
        }
    });
}


/* =========================
   FILTROS POR SETOR
========================= */

filtros.forEach(function (filtro) {
    filtro.addEventListener("click", function (evento) {
        evento.preventDefault();

        setorSelecionado = filtro.dataset.setor;

        filtros.forEach(function (item) {
            item.classList.remove("ativo");
        });

        filtro.classList.add("ativo");

        atualizarTabela();
    });
});


/* =========================
   BOTÕES DE CADASTRO
========================= */

botoesCadastro.forEach(function (botao) {
    if (botao) {
        botao.addEventListener("click", function () {
            abrirFormulario("criar");
        });
    }
});

buscarManutencoes();