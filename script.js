document.addEventListener('DOMContentLoaded', () => {
    // ---- Elementos ----
    const campoSenha = document.getElementById('campo-senha');
    const textoNumero = document.getElementById('numero-caracteres');
    const btnDiminuir = document.getElementById('btn-diminuir');
    const btnAumentar = document.getElementById('btn-aumentar');
    const btnGerar = document.getElementById('btn-gerar');
    const btnCopiar = document.getElementById('btn-copiar');
    const avisoCopiado = document.getElementById('aviso-copiado');

    const opcaoMaiusculas = document.getElementById('opcao-maiusculas');
    const opcaoMinusculas = document.getElementById('opcao-minusculas');
    const opcaoNumeros = document.getElementById('opcao-numeros');
    const opcaoSimbolos = document.getElementById('opcao-simbolos');

    const forcaPreenchimento = document.getElementById('forca-preenchimento');
    const forcaTexto = document.getElementById('forca-texto');

    // ---- Conjuntos de caracteres ----
    const CONJUNTOS = {
        minusculas: 'abcdefghijklmnopqrstuvwxyz',
        maiusculas: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        numeros: '0123456789',
        simbolos: '!@#$%^&*()_+-=[]{}|;:,.<>?'
    };

    const TAMANHO_MIN = 6;
    const TAMANHO_MAX = 32;
    let tamanho = 12;

    // ---- Utilitário: número aleatório seguro no intervalo [0, max) ----
    function indiceAleatorio(max) {
        const array = new Uint32Array(1);
        crypto.getRandomValues(array);
        return array[0] % max;
    }

    function embaralhar(caracteres) {
        const array = caracteres.split('');
        for (let i = array.length - 1; i > 0; i--) {
            const j = indiceAleatorio(i + 1);
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array.join('');
    }

    // ---- Gera a senha a partir das opções marcadas ----
    function gerarSenha() {
        const gruposAtivos = [];
        if (opcaoMaiusculas.checked) gruposAtivos.push(CONJUNTOS.maiusculas);
        if (opcaoMinusculas.checked) gruposAtivos.push(CONJUNTOS.minusculas);
        if (opcaoNumeros.checked) gruposAtivos.push(CONJUNTOS.numeros);
        if (opcaoSimbolos.checked) gruposAtivos.push(CONJUNTOS.simbolos);

        // Se nada estiver marcado, força letras minúsculas para não travar
        if (gruposAtivos.length === 0) {
            opcaoMinusculas.checked = true;
            gruposAtivos.push(CONJUNTOS.minusculas);
        }

        const todosCaracteres = gruposAtivos.join('');
        let senha = '';

        // Garante ao menos 1 caractere de cada grupo selecionado
        gruposAtivos.forEach(grupo => {
            senha += grupo[indiceAleatorio(grupo.length)];
        });

        // Preenche o restante aleatoriamente
        for (let i = senha.length; i < tamanho; i++) {
            senha += todosCaracteres[indiceAleatorio(todosCaracteres.length)];
        }

        senha = embaralhar(senha).slice(0, tamanho);

        campoSenha.value = senha;
        atualizarForca(senha, gruposAtivos.length);
        esconderAvisoCopiado();
    }

    // ---- Calcula e exibe a força da senha ----
    function atualizarForca(senha, quantidadeGrupos) {
        let pontuacao = 0;

        if (senha.length >= 8) pontuacao++;
        if (senha.length >= 12) pontuacao++;
        if (senha.length >= 16) pontuacao++;
        pontuacao += Math.max(0, quantidadeGrupos - 1);

        let nivel, cor, largura;
        if (pontuacao <= 1) {
            nivel = 'Fraca'; cor = 'var(--fraca)'; largura = '25%';
        } else if (pontuacao <= 3) {
            nivel = 'Média'; cor = 'var(--media)'; largura = '50%';
        } else if (pontuacao <= 5) {
            nivel = 'Forte'; cor = 'var(--forte)'; largura = '75%';
        } else {
            nivel = 'Muito forte'; cor = 'var(--muito-forte)'; largura = '100%';
        }

        forcaTexto.textContent = nivel;
        forcaPreenchimento.style.width = largura;
        forcaPreenchimento.style.backgroundColor = cor;
    }

    // ---- Controles de tamanho ----
    function atualizarBotoesTamanho() {
        btnDiminuir.disabled = tamanho <= TAMANHO_MIN;
        btnAumentar.disabled = tamanho >= TAMANHO_MAX;
    }

    btnDiminuir.addEventListener('click', () => {
        if (tamanho > TAMANHO_MIN) {
            tamanho--;
            textoNumero.textContent = tamanho;
            atualizarBotoesTamanho();
            gerarSenha();
        }
    });

    btnAumentar.addEventListener('click', () => {
        if (tamanho < TAMANHO_MAX) {
            tamanho++;
            textoNumero.textContent = tamanho;
            atualizarBotoesTamanho();
            gerarSenha();
        }
    });

    btnGerar.addEventListener('click', gerarSenha);

    [opcaoMaiusculas, opcaoMinusculas, opcaoNumeros, opcaoSimbolos].forEach(opcao => {
        opcao.addEventListener('change', gerarSenha);
    });

    // ---- Copiar senha ----
    function esconderAvisoCopiado() {
        avisoCopiado.classList.remove('visivel');
        avisoCopiado.textContent = '';
    }

    async function copiarSenha() {
        const senha = campoSenha.value;
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(senha);
            } else {
                // Fallback para contextos sem Clipboard API (ex.: abrir via file://)
                campoSenha.removeAttribute('readonly');
                campoSenha.select();
                document.execCommand('copy');
                campoSenha.setAttribute('readonly', true);
            }
            avisoCopiado.textContent = 'Senha copiada!';
            avisoCopiado.classList.add('visivel');
            setTimeout(esconderAvisoCopiado, 1800);
        } catch (erro) {
            avisoCopiado.textContent = 'Não foi possível copiar automaticamente. Selecione e copie manualmente.';
            avisoCopiado.classList.add('visivel');
        }
    }

    btnCopiar.addEventListener('click', copiarSenha);

    // ---- Estado inicial ----
    atualizarBotoesTamanho();
    gerarSenha();
});
