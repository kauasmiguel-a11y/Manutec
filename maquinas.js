/* =========================
   CONFIGURAÇÃO DA API
========================= */

const API_URL =
    "https://6b075f1558419b87a4382fcf.mockapi.io/manutec/maquinas";


/* =========================
   ELEMENTOS DO HTML
========================= */

const listaMaquinas = document.getElementById("lista-maquinas");
const estadoVazio = document.getElementById("estado-vazio");
const totalMaquinas = document.getElementById("total-maquinas");
const formBusca = document.getElementById("form-busca");
const campoBusca = document.getElementById("buscar-maquina");
const btnBuscarMaquina = document.getElementById("btn-buscar-maquina");
const btnLimparBusca = document.getElementById("btn-limpar-busca");
const resultadoBusca = document.getElementById("resultado-busca");
const statusApi = document.querySelector(".status-api");
const filtros = document.querySelectorAll(".filtro");
const btnCadastrarVazio = document.getElementById("btn-cadastrar-vazio");

const botoesCadastro = [
    document.getElementById("btn-nova-maquina"),
    document.getElementById("btn-cadastrar-maquina"),
    btnCadastrarVazio
];


/* =========================
   VARIÁVEIS DO SISTEMA
========================= */

let maquinas = [];
let setorSelecionado = "Todos";
let termoBuscaAtivo = "";
let modoFormulario = "criar";
let maquinaSelecionada = null;


/* =========================
   NORMALIZAR TEXTO
========================= */

function normalizarTexto(texto) {
    return String(texto ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}


/* =========================
   CRIAR FORMULÁRIO
========================= */

function criarFormulario() {
    const modal = document.createElement("div");

    modal.className = "modal";
    modal.id = "modal-maquina";

    modal.innerHTML = `
        <div class="modal-conteudo"
             role="dialog"
             aria-modal="true"
             aria-labelledby="titulo-modal">

            <header class="modal-cabecalho">
                <h2 id="titulo-modal">Cadastrar máquina</h2>

                <button type="button"
                        id="fechar-modal"
                        class="botao-fechar"
                        aria-label="Fechar formulário">
                    &times;
                </button>
            </header>

            <form id="form-maquina">

                <div class="campo-formulario" id="grupo-id">
                    <label for="id-maquina">ID da máquina</label>

                    <input type="text"
                           id="id-maquina"
                           maxlength="50"
                           placeholder="Ex.: 1 (opcional, gerado automaticamente)">
                </div>

                <div class="campo-formulario" id="grupo-nome">
                    <label for="nome-maquina">Nome da máquina</label>

                    <input type="text"
                           id="nome-maquina"
                           maxlength="100"
                           placeholder="Ex.: Empacotadora 01">
                </div>

                <div class="campo-formulario" id="grupo-codigo">
                    <label for="codigo-maquina">Código</label>

                    <input type="text"
                           id="codigo-maquina"
                           maxlength="50"
                           placeholder="Ex.: EMP-001">
                </div>

                <div class="campo-formulario" id="grupo-setor">
                    <label for="setor-maquina">Setor</label>

                    <select id="setor-maquina">
                        <option value="">Selecione um setor</option>
                        <option value="Envase">Envase</option>
                        <option value="Empacotamento">Empacotamento</option>
                        <option value="Selagem">Selagem</option>
                        <option value="Rotulagem">Rotulagem</option>
                        <option value="Encaixotamento">Encaixotamento</option>
                        <option value="Expedição">Expedição</option>
                    </select>
                </div>

                <div class="campo-formulario" id="grupo-campo">
                    <label for="campo-atualizar">
                        Campo que deseja atualizar
                    </label>

                    <select id="campo-atualizar">
                        <option value="id">ID</option>
                        <option value="nome">Nome da máquina</option>
                        <option value="codigo">Código</option>
                        <option value="setor">Setor</option>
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
                            id="salvar-maquina"
                            class="botao botao-principal">
                        Cadastrar máquina
                    </button>
                </footer>

            </form>
        </div>
    `;

    document.body.appendChild(modal);

    modal.querySelector("#form-maquina")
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

function abrirFormulario(modo, maquina = null) {
    modoFormulario = modo;
    maquinaSelecionada = maquina;

    const formulario = modal.querySelector("#form-maquina");
    const titulo = modal.querySelector("#titulo-modal");
    const botaoSalvar = modal.querySelector("#salvar-maquina");
    const inputId = modal.querySelector("#id-maquina");

    formulario.reset();
    mostrarMensagem("");

    const modoCompleto = modo === "criar" || modo === "editar";

    modal.querySelector("#grupo-id").hidden = !modoCompleto;
    modal.querySelector("#grupo-nome").hidden = !modoCompleto;
    modal.querySelector("#grupo-codigo").hidden = !modoCompleto;
    modal.querySelector("#grupo-setor").hidden = !modoCompleto;

    modal.querySelector("#grupo-campo").hidden = modo !== "patch";
    modal.querySelector("#grupo-novo-valor").hidden = modo !== "patch";

    inputId.required = false;
    modal.querySelector("#nome-maquina").required = modoCompleto;
    modal.querySelector("#codigo-maquina").required = modoCompleto;
    modal.querySelector("#setor-maquina").required = modoCompleto;

    if (modo === "criar") {
        titulo.textContent = "Cadastrar máquina";
        botaoSalvar.textContent = "Cadastrar máquina";
        inputId.placeholder = "Ex.: 1 (opcional, gerado automaticamente)";
    }

    if (modo === "editar") {
        titulo.textContent = "Editar máquina";
        botaoSalvar.textContent = "Salvar alterações";

        inputId.value = maquina.id || "";
        inputId.placeholder = "ID da máquina";

        modal.querySelector("#nome-maquina").value =
            maquina.nome || "";

        modal.querySelector("#codigo-maquina").value =
            maquina.codigo || "";

        selecionarSetor(maquina.setor);
    }

    if (modo === "patch") {
        titulo.textContent = "Atualizar um campo";
        botaoSalvar.textContent = "Atualizar campo";

        modal.querySelector("#campo-atualizar").value = "nome";

        ajustarCampoPatch();
    }

    modal.classList.add("modal-aberto");

    if (modo === "patch") {
        modal.querySelector("#campo-atualizar").focus();
    } else if (modo === "criar") {
        inputId.focus();
    } else {
        modal.querySelector("#nome-maquina").focus();
    }
}


/* =========================
   FECHAR FORMULÁRIO
========================= */

function fecharFormulario() {
    modal.classList.remove("modal-aberto");
    maquinaSelecionada = null;
    mostrarMensagem("");
}


/* =========================
   SELECIONAR SETOR
========================= */

function selecionarSetor(setor) {
    const select = modal.querySelector("#setor-maquina");

    const opcaoExiste = Array.from(select.options).some(
        function (opcao) {
            return opcao.value === setor;
        }
    );

    if (setor && !opcaoExiste) {
        const opcao = document.createElement("option");

        opcao.value = setor;
        opcao.textContent = setor;

        select.appendChild(opcao);
    }

    select.value = setor || "";
}


/* =========================
   CAMPOS DO PATCH
========================= */

function ajustarCampoPatch() {
    const campo = modal.querySelector("#campo-atualizar").value;

    const grupoSetor = modal.querySelector("#grupo-setor");
    const grupoNovoValor = modal.querySelector("#grupo-novo-valor");

    const inputNovoValor = modal.querySelector("#novo-valor");
    const selectSetor = modal.querySelector("#setor-maquina");

    const atualizarSetor = campo === "setor";

    grupoSetor.hidden = !atualizarSetor;
    grupoNovoValor.hidden = atualizarSetor;

    selectSetor.required = atualizarSetor;
    inputNovoValor.required = !atualizarSetor;

    if (maquinaSelecionada) {
        if (atualizarSetor) {
            selecionarSetor(maquinaSelecionada.setor);
        } else {
            inputNovoValor.value = maquinaSelecionada[campo] || "";

            const placeholders = {
                id: "Digite o novo ID da máquina",
                nome: "Digite o nome da máquina",
                codigo: "Digite o código da máquina"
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
   LISTAR MÁQUINAS - GET
========================= */

async function buscarMaquinas() {
    try {
        const dados = await requisicaoApi(API_URL);

        maquinas = Array.isArray(dados) ? dados : [];

        atualizarStatus(true);
        atualizarTabela();

    } catch (erro) {
        console.error("Erro ao buscar máquinas:", erro);

        atualizarStatus(false);

        if (totalMaquinas) {
            totalMaquinas.textContent = "Não foi possível carregar as máquinas.";
        }

        if (listaMaquinas) {
            listaMaquinas.innerHTML = "";
        }

        if (estadoVazio) {
            estadoVazio.hidden = true;
        }

        alert(
            "Não foi possível carregar as máquinas. Verifique a conexão com a API."
        );
    }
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
        const m = filtradas[0];

        resultadoBusca.innerHTML = `
            <div class="resultado-busca-dados">
                <span><strong>ID:</strong> ${m.id || "—"}</span>
                <span><strong>Máquina:</strong> ${m.nome || "—"}</span>
                <span><strong>Código:</strong> ${m.codigo || "—"}</span>
                <span><strong>Setor:</strong> ${m.setor || "—"}</span>
            </div>
        `;
    } else if (filtradas.length > 1) {
        resultadoBusca.innerHTML = `
            <div class="resultado-busca-dados">
                <span><strong>${filtradas.length} máquinas</strong> encontradas para "${campoBusca.value.trim()}".</span>
            </div>
        `;
    } else {
        resultadoBusca.innerHTML = `
            <div class="resultado-busca-dados">
                <span>Nenhuma máquina encontrada para "<strong>${campoBusca.value.trim()}</strong>".</span>
            </div>
        `;
    }
}


/* =========================
   EXECUTAR BUSCA (BOTÃO / ENTER)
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
    if (!listaMaquinas) return;

    listaMaquinas.innerHTML = "";

    const busca = normalizarTexto(termoBuscaAtivo);

    const filtradas = maquinas.filter(function (maquina) {
        const id = normalizarTexto(maquina.id);
        const nome = normalizarTexto(maquina.nome);
        const codigo = normalizarTexto(maquina.codigo);
        const setor = normalizarTexto(maquina.setor);

        const correspondeBusca =
            busca === "" ||
            id.includes(busca) ||
            nome.includes(busca) ||
            codigo.includes(busca) ||
            setor.includes(busca);

        const correspondeSetor =
            setorSelecionado === "Todos" ||
            setor === normalizarTexto(setorSelecionado);

        return correspondeBusca && correspondeSetor;
    });

    atualizarResumoBusca(busca, filtradas);

    filtradas.forEach(function (maquina) {
        const linha = document.createElement("tr");

        const colunaId = document.createElement("td");
        const colunaNome = document.createElement("td");
        const colunaCodigo = document.createElement("td");
        const colunaSetor = document.createElement("td");
        const colunaAcoes = document.createElement("td");

        colunaId.textContent = maquina.id || "—";
        colunaNome.textContent = maquina.nome || "—";
        colunaCodigo.textContent = maquina.codigo || "—";
        colunaSetor.textContent = maquina.setor || "—";

        colunaAcoes.className = "acoes-tabela";

        const botaoEditar = criarBotao("Editar", "botao-claro");
        const botaoPatch = criarBotao("Atualizar campo", "botao-claro");
        const botaoExcluir = criarBotao("Excluir", "botao-excluir");

        botaoEditar.addEventListener("click", function () {
            abrirFormulario("editar", maquina);
        });

        botaoPatch.addEventListener("click", function () {
            abrirFormulario("patch", maquina);
        });

        botaoExcluir.addEventListener("click", function () {
            excluirMaquina(maquina.id);
        });

        colunaAcoes.append(
            botaoEditar,
            botaoPatch,
            botaoExcluir
        );

        linha.append(
            colunaId,
            colunaNome,
            colunaCodigo,
            colunaSetor,
            colunaAcoes
        );

        listaMaquinas.appendChild(linha);
    });

    const semResultados = filtradas.length === 0;

    if (estadoVazio) {
        estadoVazio.hidden = !semResultados;

        const tituloVazio = estadoVazio.querySelector("h3");
        const descricaoVazia = estadoVazio.querySelector("p");

        if (maquinas.length > 0 && semResultados) {
            if (tituloVazio) tituloVazio.textContent = "Nenhuma máquina encontrada";
            if (descricaoVazia) {
                descricaoVazia.textContent =
                    "Altere a busca ou selecione outro setor.";
            }
            if (btnCadastrarVazio) btnCadastrarVazio.hidden = true;
        } else {
            if (tituloVazio) tituloVazio.textContent = "Nenhuma máquina cadastrada";
            if (descricaoVazia) {
                descricaoVazia.textContent =
                    "Cadastre o primeiro ativo industrial de embalagem.";
            }
            if (btnCadastrarVazio) btnCadastrarVazio.hidden = false;
        }
    }

    if (totalMaquinas) {
        totalMaquinas.textContent =
            filtradas.length +
            (filtradas.length === 1
                ? " máquina encontrada"
                : " máquinas encontradas");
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

    const botaoSalvar = modal.querySelector("#salvar-maquina");

    botaoSalvar.disabled = true;
    mostrarMensagem("");

    try {
        if (modoFormulario === "criar") {
            await cadastrarMaquina();

        } else if (modoFormulario === "editar") {
            await editarMaquina();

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

async function cadastrarMaquina() {
    const id = modal.querySelector("#id-maquina").value.trim();
    const nome = modal.querySelector("#nome-maquina").value.trim();
    const codigo = modal.querySelector("#codigo-maquina").value.trim();
    const setor = modal.querySelector("#setor-maquina").value;

    if (!nome || !codigo || !setor) {
        mostrarMensagem("Preencha os campos obrigatórios.");
        return;
    }

    const novaMaquina = {
        nome: nome,
        codigo: codigo,
        setor: setor
    };

    if (id) {
        novaMaquina.id = id;
    }

    await requisicaoApi(
        API_URL,
        opcoesJson("POST", novaMaquina)
    );

    fecharFormulario();
    await buscarMaquinas();
}


/* =========================
   EDITAR COMPLETAMENTE - PUT
========================= */

async function editarMaquina() {
    if (!maquinaSelecionada) {
        mostrarMensagem("Nenhuma máquina foi selecionada.");
        return;
    }

    const id = modal.querySelector("#id-maquina").value.trim();
    const nome = modal.querySelector("#nome-maquina").value.trim();
    const codigo = modal.querySelector("#codigo-maquina").value.trim();
    const setor = modal.querySelector("#setor-maquina").value;

    if (!nome || !codigo || !setor) {
        mostrarMensagem("Preencha todos os campos.");
        return;
    }

    const dados = {
        id: id || maquinaSelecionada.id,
        nome: nome,
        codigo: codigo,
        setor: setor
    };

    await requisicaoApi(
        `${API_URL}/${maquinaSelecionada.id}`,
        opcoesJson("PUT", dados)
    );

    fecharFormulario();
    await buscarMaquinas();
}


/* =========================
   ATUALIZAR UM CAMPO - PATCH
========================= */

async function atualizarCampo() {
    if (!maquinaSelecionada) {
        mostrarMensagem("Nenhuma máquina foi selecionada.");
        return;
    }

    const campo = modal.querySelector("#campo-atualizar").value;

    let valor;

    if (campo === "setor") {
        valor = modal.querySelector("#setor-maquina").value;
    } else {
        valor = modal.querySelector("#novo-valor").value.trim();
    }

    if (!valor) {
        mostrarMensagem("Informe o novo valor.");
        return;
    }

    const dados = {
        id: maquinaSelecionada.id,
        nome: maquinaSelecionada.nome,
        codigo: maquinaSelecionada.codigo,
        setor: maquinaSelecionada.setor,
        [campo]: valor
    };

    await requisicaoApi(
        `${API_URL}/${maquinaSelecionada.id}`,
        opcoesJson("PUT", dados)
    );

    fecharFormulario();
    await buscarMaquinas();
}


/* =========================
   EXCLUIR - DELETE
========================= */

async function excluirMaquina(id) {
    const confirmar = confirm(
        "Tem certeza de que deseja excluir esta máquina?"
    );

    if (!confirmar) {
        return;
    }

    try {
        await requisicaoApi(
            `${API_URL}/${id}`,
            { method: "DELETE" }
        );

        await buscarMaquinas();

    } catch (erro) {
        console.error("Erro ao excluir:", erro);

        alert(
            erro.message || "Não foi possível excluir a máquina."
        );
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

if (btnBuscarMaquina) {
    btnBuscarMaquina.addEventListener("click", function (evento) {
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


/* =========================
   INICIAR O SISTEMA
========================= */

buscarMaquinas();