// =======================================================
// ELEMENTOS
// =======================================================

window.addEventListener("DOMContentLoaded", () => {

const etapa1 = document.getElementById("etapa1");
const etapa2 = document.getElementById("etapa2");
const etapa3 = document.getElementById("etapa3");

const btnEtapa1 = document.getElementById("btn-etapa1");
const btnEtapa2 = document.getElementById("btn-etapa2");
const btnVoltar = document.getElementById("voltar");

const btnCopiar = document.getElementById("copiar");
const btnGerar = document.getElementById("gerar");

const modelo = document.getElementById("modelo");
const entrada = document.getElementById("entrada");
const erro = document.getElementById("erro");

const assistente = document.getElementById("assistente");
const pagina = document.getElementById("pagina");

const container = document.getElementById("questoes-container");

// =======================================================
// NAVEGAÇÃO
// =======================================================

function mostrar(etapa){
    document.querySelectorAll(".etapa").forEach(e=>{
        e.classList.remove("ativa");
    });
    etapa.classList.add("ativa");
}

btnEtapa1.onclick = () => mostrar(etapa2);
btnEtapa2.onclick = () => mostrar(etapa3);
btnVoltar.onclick = () => mostrar(etapa2);

// =======================================================
// COPIAR MODELO
// =======================================================

btnCopiar.onclick = () => {
    navigator.clipboard.writeText(modelo.value);

    btnCopiar.innerText = "✔ Copiado";

    setTimeout(()=>{
        btnCopiar.innerText = "📋 Copiar Estrutura";
    },1500);
};

// =======================================================
// VALIDAR PROVA
// =======================================================

function validarProva(p){

    if(!p){
        return "Prova não encontrada.";
    }

    if(!p.questoes || !Array.isArray(p.questoes)){
        return "Questões inválidas.";
    }

    if(p.questoes.length === 0){
        return "Nenhuma questão encontrada.";
    }

    return null;
}

// =======================================================
// CONVERSÃO SEGURA (SEM QUEBRAR SCRIPT)
// =======================================================

function parseProva(texto){

    try {

        texto = texto.trim();

        // remove "const prova =" se existir
        texto = texto.replace("const prova =", "").trim();

        // remove ponto e vírgula final
        if(texto.endsWith(";")){
            texto = texto.slice(0,-1);
        }

        // converte com Function (mais seguro que eval)
        return Function("return (" + texto + ")")();

    } catch (e) {
        return null;
    }
}

// =======================================================
// GERAR PROVA
// =======================================================

btnGerar.onclick = () => {

    erro.innerText = "";

    let texto = entrada.value.trim();

    if(!texto){
        erro.innerText = "Cole a prova do ChatGPT.";
        return;
    }

    const prova = parseProva(texto);

    if(!prova){
        erro.innerText = "Erro ao ler a estrutura.";
        return;
    }

    const erroValidacao = validarProva(prova);

    if(erroValidacao){
        erro.innerText = erroValidacao;
        return;
    }

    // ===================================================
    // CABEÇALHO
    // ===================================================

    document.getElementById("data").innerText = prova.data || "";
    document.getElementById("docente").innerText = prova.docente || "";
    document.getElementById("curso").innerText = prova.curso || "";
    document.getElementById("unidade").innerText = prova.unidade || "";
    document.getElementById("turma").innerText = prova.turma || "";
    document.getElementById("titulo").innerText = prova.titulo || "";
    document.getElementById("descricao").innerText = prova.descricao || "";

    assistente.style.display = "none";
    pagina.style.display = "block";

    container.innerHTML = "";

    // ===================================================
    // PROTEÇÃO DOS DADOS
    // ===================================================

    prova.questoes = prova.questoes.map(q => ({
        capacidade: q.capacidade || "",
        contexto: q.contexto || "",
        pergunta: q.pergunta || "",
        alternativas: Array.isArray(q.alternativas)
            ? q.alternativas
            : ["", "", "", ""],
        correta: q.correta ?? 0,
        imagem: q.imagem || ""
    }));

    // ===================================================
    // RENDER
    // ===================================================

    prova.questoes.forEach((q,i)=>{

        const div = document.createElement("div");
        div.className = "item";

        div.innerHTML = `
            <div class="item-titulo">ITEM ${i+1}</div>

            <div class="item-capacidade">
                CAPACIDADE: ${q.capacidade}
            </div>

            <div class="item-contexto">
                ${q.contexto}
            </div>

            ${q.imagem ? `
                <div class="item-imagem">
                    <img src="${q.imagem}" onerror="this.style.display='none'">
                </div>
            ` : ""}

            <div class="item-pergunta">
                ${q.pergunta}
            </div>

            <div class="item-alternativas">
                ${q.alternativas.map((alt,j)=>
                    `<p>${String.fromCharCode(65+j)}) ${alt}</p>`
                ).join("")}
            </div>
        `;

        container.appendChild(div);
    });

    window.scrollTo({top:0,behavior:"smooth"});

    const btnImprimir = document.getElementById("btn-imprimir");

    if(btnImprimir){
        btnImprimir.onclick = () => window.print();
    }

    console.log("Prova gerada com sucesso:", prova);
};

});