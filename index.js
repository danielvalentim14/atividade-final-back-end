const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const NOME_PROJETO = 'Floricultura - Projeto do grupo de Daniel, Denilson, Mikelvis, Guilherme'; // TROQUE pelo nome do grupo
const PORTA = 3000;
const OCASIOES = ['aniversário', 'casamento', 'romântico', 'formatura'];

const arquivo = (nome) => path.join(__dirname, 'data', nome);
const ler = (nome) => JSON.parse(fs.readFileSync(arquivo(nome), 'utf-8'));
const salvar = (nome, dados) => fs.writeFileSync(arquivo(nome), JSON.stringify(dados, null, 2));
const novoId = (lista) => Math.max(0, ...lista.map((i) => i.id)) + 1;
const textoValido = (v) => typeof v === 'string' && v.trim() !== '';

const app = express();

// ---------- Middlewares globais ----------
app.use(cors());
app.use((req, res, next) => {
    console.log(`[${NOME_PROJETO}] [${new Date().toLocaleTimeString('pt-BR')}] ${req.method} ${req.url}`);
    next();
});
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---------- Middlewares de rota ----------
const verificarArquivo = (req, res, next) => {
    if (!fs.existsSync(arquivo('buques.json'))) {
        return res.status(500).json({ erro: 'Arquivo buques.json não encontrado' });
    }
    next();
};

const validarId = (req, res, next) => {
    if (!/^\d+$/.test(req.params.id)) {
        return res.status(400).json({ erro: 'ID deve ser numérico' });
    }
    next();
};

const validarItem = (req, res, next) => {
    const { nome, preco } = req.body ?? {};
    if (!textoValido(nome)) return res.status(400).json({ erro: 'Nome é obrigatório' });
    if (typeof preco !== 'number' || preco <= 0) {
        return res.status(400).json({ erro: 'Preço deve ser um número maior que 0' });
    }
    next();
};

// Regra de negócio do tema: limite de flores por buquê e ocasiões atendidas
const validarBuque = (req, res, next) => {
    const { quantidadeFlores, ocasiao } = req.body ?? {};
    if (!Number.isInteger(quantidadeFlores) || quantidadeFlores < 3 || quantidadeFlores > 60) {
        return res.status(400).json({ erro: 'quantidadeFlores deve ser um inteiro entre 3 e 60' });
    }
    if (!OCASIOES.includes(ocasiao)) {
        return res.status(400).json({ erro: `ocasiao deve ser: ${OCASIOES.join(', ')}` });
    }
    next();
};

const validarUsuario = (req, res, next) => {
    const { nome, email, senha } = req.body ?? {};
    if (!textoValido(nome) || !textoValido(email) || !textoValido(senha)) {
        return res.status(400).json({ erro: 'Nome, e-mail e senha são obrigatórios' });
    }
    if (!email.includes('@')) return res.status(400).json({ erro: 'E-mail precisa ter @' });
    next();
};

const validarLogin = (req, res, next) => {
    const { email, senha } = req.body ?? {};
    if (!email || !senha) return res.status(400).json({ erro: 'E-mail e senha são obrigatórios' });
    next();
};

const montarBuque = (id, { nome, preco, quantidadeFlores, ocasiao }) =>
    ({ id, nome: nome.trim(), preco, quantidadeFlores, ocasiao });

// ---------- Buquês ----------
app.get('/buques', verificarArquivo, (req, res) => {
    res.status(200).json(ler('buques.json'));
});

app.get('/buques/:id', validarId, (req, res) => {
    const item = ler('buques.json').find((t) => t.id === Number(req.params.id));
    if (!item) return res.status(404).json({ erro: 'Buquê não encontrado' });
    res.status(200).json(item);
});

app.post('/buques', validarItem, validarBuque, (req, res) => {
    const lista = ler('buques.json');
    const item = montarBuque(novoId(lista), req.body);
    lista.push(item);
    salvar('buques.json', lista);
    res.status(201).json(item);
});

app.put('/buques/:id', validarId, validarItem, validarBuque, (req, res) => {
    const lista = ler('buques.json');
    const i = lista.findIndex((t) => t.id === Number(req.params.id));
    if (i === -1) return res.status(404).json({ erro: 'Buquê não encontrado' });
    lista[i] = montarBuque(lista[i].id, req.body);
    salvar('buques.json', lista);
    res.status(200).json(lista[i]);
});

app.delete('/buques/:id', validarId, (req, res) => {
    const lista = ler('buques.json');
    const i = lista.findIndex((t) => t.id === Number(req.params.id));
    if (i === -1) return res.status(404).json({ erro: 'Buquê não encontrado' });
    lista.splice(i, 1);
    salvar('buques.json', lista);
    res.status(204).send();
});

// ---------- Usuários e login ----------
app.post('/usuarios', validarUsuario, (req, res) => {
    const { nome, email, senha } = req.body;
    const usuarios = ler('usuarios.json');
    if (usuarios.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
        return res.status(409).json({ erro: 'E-mail já cadastrado' });
    }
    const usuario = { id: novoId(usuarios), nome, email, senha };
    usuarios.push(usuario);
    salvar('usuarios.json', usuarios);
    res.status(201).json({ id: usuario.id, nome, email });
});

app.post('/login', validarLogin, (req, res) => {
    const { email, senha } = req.body;
    const u = ler('usuarios.json').find((x) => x.email === email && x.senha === senha);
    if (!u) return res.status(401).json({ erro: 'E-mail ou senha inválidos' });
    res.status(200).json({ mensagem: `Bem-vindo(a), ${u.nome}!`, usuario: { id: u.id, nome: u.nome, email } });
});

app.listen(PORTA, () => console.log(`${NOME_PROJETO} em http://localhost:${PORTA}`));
