<div align="center">

<img src="https://i.ibb.co/FkckmzVv/logo.png" alt="Logo do Manutec" class="logo">

<br>

![Status](https://img.shields.io/badge/status-em_desenvolvimento-1AA6D1?style=flat-square&labelColor=0D1A2B)
![HTML5](https://img.shields.io/badge/HTML5-estrutura-1AA6D1?style=flat-square&labelColor=0D1A2B&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-visual-1AA6D1?style=flat-square&labelColor=0D1A2B&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-puro-1AA6D1?style=flat-square&labelColor=0D1A2B&logo=javascript&logoColor=white)
![MockAPI](https://img.shields.io/badge/MockAPI-dados-1AA6D1?style=flat-square&labelColor=0D1A2B)
![Postman](https://img.shields.io/badge/Postman-docs-1AA6D1?style=flat-square&labelColor=0D1A2B&logo=postman&logoColor=white)

**Cadastre máquinas e acompanhe cada manutenção em uma única interface.**

[Sobre](#sobre) ·
[Funcionalidades](#funcionalidades) ·
[Tecnologias](#tecnologias) ·
[Estrutura](#estrutura-do-projeto) ·
[Tema e campos](#tema-e-campos) ·
[Como abrir](#como-abrir) ·
[API](#documentação-da-api) ·
[Roadmap](#roadmap)

</div>

---

## Sobre

O **Manutec** é um sistema web simples para **cadastrar máquinas** e **acompanhar suas manutenções**, reunindo todas as informações em uma única interface.

A primeira versão foca no essencial: o controle básico de máquinas e manutenções, com os dados salvos em uma API (MockAPI) e consumidos com `fetch` em JavaScript puro, sem frameworks.

> Projeto individual do curso Técnico em Informática para Internet, Módulo II
> (Codificação para Front-End e Interação com APIs).

---

## Funcionalidades

O sistema é estruturado em **3 módulos (abas)**:

| Módulo (Aba) | Especificação Funcional |
| :--- | :--- |

| **Dashboard** | Consolida indicadores operacionais, exibindo o total de máquinas cadastradas, o total de horas de máquinas paradas (`horasParadas`) e o custo acumulado das manutenções por setor. | <br>
| **Máquinas** | Gerencia o cadastro de ativos industriais de embalagem (`nome`, `codigo` e `setor`), permitindo operações completas de listagem, edição e exclusão via API. | <br>
| **Manutenções** | Controla ordens de serviço registrando a `maquina`, o `setor`, o `tipo` de intervenção (Preventiva, Corretiva ou Preditiva), as `horasParadas`, o `custo` (R$) e o `status` de execução, Inclui filtro por setor e cálculo de indicadores a partir dos registros de manutenção. |

---

## Tecnologias

| Tecnologia | Uso |
|---|---|
| **HTML** | Estrutura da página |
| **CSS** | Visual e responsividade |
| **JavaScript** | Lógica e interações, com `fetch` |
| **MockAPI** | Serviço de teste para salvar e recuperar os registros |
| **Postman** | Documentação e teste das requisições |

---

## Estrutura do projeto

```text
Manutec/
├── index.html          # página inicial (Dashboard)
├── dashboard.css       # estilos do dashboard
├── dashboard.js        # lógica e requisições do dashboard
├── maquinas.html       # página de gerenciamento de máquinas
├── maquinas.css        # estilos da página de máquinas
├── maquinas.js         # lógica e CRUD de máquinas via fetch
├── manutencoes.html    # página de ordens de manutenção
├── manutencoes.css     # estilos da página de manutenções
├── manutencoes.js      # lógica e CRUD de manutenções via fetch
├── docs/               # coleção do Postman (.json)
└── README.md           # documentação do projeto
```

---

## Tema e campos

**Tema:** Controle de máquinas industriais de embalagem e manutenções.

### Recurso `manutencoes`

| Campo | Tipo | Opções |
|---|---|---|
| maquina | Texto | Nome ou código da máquina de embalagem |
| setor | Categoria | Envase, Empacotamento, Selagem, Rotulagem, Encaixotamento, Expedição |
| tipo | Categoria | Preventiva, Corretiva, Preditiva |
| horasParadas | Número | Quantidade de horas em que a máquina ficou parada (não negativo) |
| custo | Número (R$) | Valor da manutenção em reais (não negativo) |
| status | Categoria | Agendada, Em Andamento, Concluída |

### Recurso `maquinas`

| Campo | Tipo | Opções |
|---|---|---|
| id | Automatico | Gerado pela API
| nome | Texto | Nome da máquina de embalagem |
| codigo | Texto | Código único de identificação |
| setor | Categoria | Envase, Empacotamento, Selagem, Rotulagem, Encaixotamento, Expedição |

> A API do MockAPI é pública. Todos os dados cadastrados são **fictícios**; nenhum dado pessoal ou sensível é utilizado.

**Projeto no MockAPI:** https://6b075f1558419b87a4382fcf.mockapi.io/manutec

---

## Como abrir

Não é preciso instalar nada. O projeto roda direto no navegador.

```bash
# 1. Clone o repositório
git clone https://github.com/kauasmiguel-a11y/Manutec.git

# 2. Entre na pasta
cd Manutec
```

3. Abra o arquivo `index.html` no navegador (duplo clique ou *Open with Live Server*, no VS Code).

---

## Documentação da API

A coleção do Postman está na pasta docs/, com as 5 requisições, cada uma com uma descrição e exemplos de corpo nas requisições POST e PUT.

| Operação | Método e rota | Uso |
|---|---|---|
| Listar tudo | `GET /manutencoes` | Carrega a lista de manutenções ao abrir a página |
| Buscar um | `GET /manutencoes/:id` | Preenche o formulário ao editar |
| Criar | `POST /manutencoes` | Cadastra uma manutenção |
| Atualizar | `PUT /manutencoes/:id` | Salva as alterações de uma manutenção (o MockAPI não aceita PATCH) |
| Excluir | `DELETE /manutencoes/:id` | Remove uma manutenção |

**Exemplo de corpo (POST e PUT em /maquinas):**
```json
{
  "id": 1,
  "nome": "Empacotadora 01",
  "codigo": "EMP-001",
  "setor": "Empacotamento"
}
```

**Exemplo de corpo (POST e PUT em /manutencoes):**

```json
{
  "id": 1,
  "maquina": "Envasadora 01",
  "setor": "Envase",
  "tipo": "Corretiva",
  "horasParadas": 6,
  "custo": 1800,
  "status": "Concluída"
}
```

**Fora da primeira versão**

- Login
- Notificações
- Gráficos complexos
- Relatórios avançados

---

## Autor

Feito por **Kauã Miguel** · [GitHub](https://github.com/kauasmiguel-a11y)

<br>

<img src="https://i.ibb.co/9H9tn9jp/manutec.png" alt="Manutec" width="100%">
