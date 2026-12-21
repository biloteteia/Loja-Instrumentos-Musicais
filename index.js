const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const NOME_PROJETO = 'Loja de Instrumentos Musicais';

// Caminhos dos arquivos JSON
const caminhoInstrumentos = path.join(__dirname, 'data', 'instrumentos.json');
const caminhoUsuarios = path.join(__dirname, 'data', 'usuarios.json');

// Categorias aceitas pela loja (regra de negócio do tema)
const CATEGORIAS_VALIDAS = ['Cordas', 'Teclas', 'Percussão', 'Sopro', 'Eletrônicos'];

// Funções auxiliares simples para ler e salvar JSON
function lerJson(caminho) {
    const conteudo = fs.readFileSync(caminho, 'utf-8');
    return JSON.parse(conteudo);
}

function salvarJson(caminho, dados) {
    fs.writeFileSync(caminho, JSON.stringify(dados, null, 2), 'utf-8');
}

// ==========================================
// MIDDLEWARES GLOBAIS
// ==========================================
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Log global exigindo nome do projeto/grupo, horário, método e rota
app.use((req, res, next) => {
    const hora = new Date().toLocaleTimeString('pt-BR');
    console.log(`[${NOME_PROJETO}] [${hora}] ${req.method} ${req.url}`);
    next();
});

// ==========================================
// MIDDLEWARES ESPECÍFICOS (DE ROTA)
// ==========================================

// Checa se o arquivo de instrumentos existe no disco (retorna 500 se não existir)
const verificarArquivo = (req, res, next) => {
    if (!fs.existsSync(caminhoInstrumentos)) {
        return res.status(500).json({ erro: 'Arquivo de dados instrumentos.json não encontrado no servidor.' });
    }
    next();
};

// Bloqueia IDs que não sejam numéricos inteiros positivos (retorna 400)
const validarId = (req, res, next) => {
    if (!/^\d+$/.test(req.params.id)) {
        return res.status(400).json({ erro: 'ID inválido. Informe apenas números.' });
    }
    next();
};

// Validação padrão dos campos obrigatórios do item (retorna 400)
const validarInstrumento = (req, res, next) => {
    const { nome, preco } = req.body || {};

    if (!nome || typeof nome !== 'string' || nome.trim() === '') {
        return res.status(400).json({ erro: 'O campo nome é obrigatório.' });
    }

    if (preco === undefined || typeof preco !== 'number' || preco <= 0) {
        return res.status(400).json({ erro: 'O campo preco deve ser um número maior que 0.' });
    }

    next();
};

// Middleware exclusivo do tema: valida categoria e marca do instrumento (retorna 400)
const validarCategoria = (req, res, next) => {
    const { categoria, marca } = req.body || {};

    if (!categoria || typeof categoria !== 'string' || !CATEGORIAS_VALIDAS.includes(categoria)) {
        return res.status(400).json({
            erro: `Categoria inválida. Use uma das opções: ${CATEGORIAS_VALIDAS.join(', ')}.`
        });
    }

    if (!marca || typeof marca !== 'string' || marca.trim() === '') {
        return res.status(400).json({ erro: 'O campo marca é obrigatório.' });
    }

    next();
};

// Validação de cadastro de usuário (retorna 400)
const validarUsuario = (req, res, next) => {
    const { nome, email, senha } = req.body || {};

    if (!nome || typeof nome !== 'string' || nome.trim() === '') {
        return res.status(400).json({ erro: 'O campo nome é obrigatório.' });
    }

    if (!email || typeof email !== 'string' || !email.includes('@')) {
        return res.status(400).json({ erro: 'Informe um e-mail válido contendo @.' });
    }

    if (!senha || String(senha).length < 4) {
        return res.status(400).json({ erro: 'A senha é obrigatória e deve ter pelo menos 4 caracteres.' });
    }

    next();
};

// Validação de login (retorna 400)
const validarLogin = (req, res, next) => {
    const { email, senha } = req.body || {};

    if (!email || !senha) {
        return res.status(400).json({ erro: 'E-mail e senha são obrigatórios.' });
    }

    next();
};

// ==========================================
// ROTA INFORMATIVA DA API
// ==========================================
app.get('/api', (req, res) => {
    res.status(200).json({
        mensagem: `API ${NOME_PROJETO} rodando!`,
        rotas: [
            'GET /instrumentos',
            'GET /instrumentos/:id',
            'POST /instrumentos',
            'PUT /instrumentos/:id',
            'DELETE /instrumentos/:id',
            'POST /usuarios',
            'POST /login'
        ]
    });
});

// ==========================================
// ROTAS DE INSTRUMENTOS
// ==========================================

// 2. Listagem — GET /instrumentos
app.get('/instrumentos', verificarArquivo, (req, res) => {
    const instrumentos = lerJson(caminhoInstrumentos);
    res.status(200).json(instrumentos);
});

// 3. Busca por ID — GET /instrumentos/:id
app.get('/instrumentos/:id', validarId, (req, res) => {
    const idBuscado = parseInt(req.params.id, 10);
    const instrumentos = lerJson(caminhoInstrumentos);
    const instrumento = instrumentos.find(item => item.id === idBuscado);

    if (!instrumento) {
        return res.status(404).json({ erro: 'Instrumento não encontrado.' });
    }

    res.status(200).json(instrumento);
});

// 4. Cadastro — POST /instrumentos
app.post('/instrumentos', validarInstrumento, validarCategoria, (req, res) => {
    const instrumentos = lerJson(caminhoInstrumentos);
    const { nome, preco, categoria, marca } = req.body;

    const novoId = instrumentos.length > 0
        ? Math.max(...instrumentos.map(item => item.id)) + 1
        : 1;

    const novoInstrumento = {
        id: novoId,
        nome: nome.trim(),
        preco,
        categoria,
        marca: marca.trim()
    };

    instrumentos.push(novoInstrumento);
    salvarJson(caminhoInstrumentos, instrumentos);

    res.status(201).json({
        mensagem: 'Instrumento cadastrado com sucesso!',
        instrumento: novoInstrumento
    });
});

// 5. Edição — PUT /instrumentos/:id
app.put('/instrumentos/:id', validarId, validarInstrumento, validarCategoria, (req, res) => {
    const idBuscado = parseInt(req.params.id, 10);
    const instrumentos = lerJson(caminhoInstrumentos);
    const index = instrumentos.findIndex(item => item.id === idBuscado);

    if (index === -1) {
        return res.status(404).json({ erro: 'Instrumento não encontrado.' });
    }

    const { nome, preco, categoria, marca } = req.body;
    instrumentos[index] = {
        id: idBuscado,
        nome: nome.trim(),
        preco,
        categoria,
        marca: marca.trim()
    };

    salvarJson(caminhoInstrumentos, instrumentos);

    res.status(200).json({
        mensagem: 'Instrumento atualizado com sucesso!',
        instrumento: instrumentos[index]
    });
});

// 6. Exclusão — DELETE /instrumentos/:id
app.delete('/instrumentos/:id', validarId, (req, res) => {
    const idBuscado = parseInt(req.params.id, 10);
    const instrumentos = lerJson(caminhoInstrumentos);
    const index = instrumentos.findIndex(item => item.id === idBuscado);

    if (index === -1) {
        return res.status(404).json({ erro: 'Instrumento não encontrado.' });
    }

    instrumentos.splice(index, 1);
    salvarJson(caminhoInstrumentos, instrumentos);

    res.status(200).json({ mensagem: 'Instrumento removido com sucesso!' });
});

// ==========================================
// ROTAS DE USUÁRIOS E LOGIN
// ==========================================

// 7. Cadastro de Usuários — POST /usuarios
app.post('/usuarios', validarUsuario, (req, res) => {
    const usuarios = lerJson(caminhoUsuarios);
    const { nome, email, senha } = req.body;

    const jaExiste = usuarios.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (jaExiste) {
        return res.status(409).json({ erro: 'E-mail já cadastrado.' });
    }

    const novoId = usuarios.length > 0
        ? Math.max(...usuarios.map(u => u.id || 0)) + 1
        : 1;

    const novoUsuario = {
        id: novoId,
        nome: nome.trim(),
        email: email.trim(),
        senha: String(senha)
    };

    usuarios.push(novoUsuario);
    salvarJson(caminhoUsuarios, usuarios);

    res.status(201).json({
        mensagem: 'Usuário cadastrado com sucesso!',
        usuario: {
            id: novoUsuario.id,
            nome: novoUsuario.nome,
            email: novoUsuario.email
        }
    });
});

// 8. Login — POST /login
app.post('/login', validarLogin, (req, res) => {
    const usuarios = lerJson(caminhoUsuarios);
    const { email, senha } = req.body;

    const usuario = usuarios.find(
        u => u.email.toLowerCase() === String(email).toLowerCase() && String(u.senha) === String(senha)
    );

    if (!usuario) {
        return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    }

    res.status(200).json({
        mensagem: `Bem-vindo(a), ${usuario.nome}!`,
        usuario: {
            id: usuario.id,
            nome: usuario.nome,
            email: usuario.email
        },
        token: `token-instrumentos-${usuario.id}`
    });
});

// Inicialização do servidor
app.listen(PORT, () => {
    console.log(`[${NOME_PROJETO}] Servidor rodando em http://localhost:${PORT}`);
});
