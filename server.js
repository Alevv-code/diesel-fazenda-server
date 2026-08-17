const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Arquivo de armazenamento de dados
const DATA_FILE = path.join(__dirname, 'data.json');

// Função para ler dados
function lerDados() {
    try {
        if (fs.existsSync(DATA_FILE)) {
            const dados = fs.readFileSync(DATA_FILE, 'utf8');
            return JSON.parse(dados);
        }
    } catch (error) {
        console.log('Erro ao ler dados:', error);
    }
    return { movimentos: [], maquinas: [] };
}

// Função para salvar dados
function salvarDados(dados) {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(dados, null, 2));
        return true;
    } catch (error) {
        console.log('Erro ao salvar dados:', error);
        return false;
    }
}

// ROTAS

// GET - Retornar todos os dados
app.get('/api/dados', (req, res) => {
    const dados = lerDados();
    res.json(dados);
});

// GET - Retornar movimentos
app.get('/api/movimentos', (req, res) => {
    const dados = lerDados();
    res.json(dados.movimentos);
});

// GET - Retornar máquinas
app.get('/api/maquinas', (req, res) => {
    const dados = lerDados();
    res.json(dados.maquinas);
});

// POST - Adicionar movimento
app.post('/api/movimentos', (req, res) => {
    const dados = lerDados();
    const novoMovimento = req.body;
    
    if (!novoMovimento.id) {
        novoMovimento.id = Date.now();
    }
    
    dados.movimentos.push(novoMovimento);
    
    if (salvarDados(dados)) {
        res.status(201).json(novoMovimento);
    } else {
        res.status(500).json({ erro: 'Erro ao salvar movimento' });
    }
});

// POST - Adicionar máquina
app.post('/api/maquinas', (req, res) => {
    const dados = lerDados();
    const novaMaquina = req.body;
    
    if (!novaMaquina.id) {
        novaMaquina.id = Date.now();
    }
    
    dados.maquinas.push(novaMaquina);
    
    if (salvarDados(dados)) {
        res.status(201).json(novaMaquina);
    } else {
        res.status(500).json({ erro: 'Erro ao salvar máquina' });
    }
});

// PUT - Atualizar máquina (para atualizar horas/km)
app.put('/api/maquinas/:id', (req, res) => {
    const dados = lerDados();
    const id = parseInt(req.params.id);
    const index = dados.maquinas.findIndex(m => m.id === id);
    
    if (index !== -1) {
        dados.maquinas[index] = { ...dados.maquinas[index], ...req.body };
        
        if (salvarDados(dados)) {
            res.json(dados.maquinas[index]);
        } else {
            res.status(500).json({ erro: 'Erro ao atualizar máquina' });
        }
    } else {
        res.status(404).json({ erro: 'Máquina não encontrada' });
    }
});

// DELETE - Deletar movimento
app.delete('/api/movimentos/:id', (req, res) => {
    const dados = lerDados();
    const id = parseInt(req.params.id);
    const index = dados.movimentos.findIndex(m => m.id === id);
    
    if (index !== -1) {
        const deletado = dados.movimentos.splice(index, 1);
        
        if (salvarDados(dados)) {
            res.json(deletado[0]);
        } else {
            res.status(500).json({ erro: 'Erro ao deletar movimento' });
        }
    } else {
        res.status(404).json({ erro: 'Movimento não encontrado' });
    }
});

// DELETE - Deletar máquina
app.delete('/api/maquinas/:id', (req, res) => {
    const dados = lerDados();
    const id = parseInt(req.params.id);
    const index = dados.maquinas.findIndex(m => m.id === id);
    
    if (index !== -1) {
        const deletada = dados.maquinas.splice(index, 1);
        
        if (salvarDados(dados)) {
            res.json(deletada[0]);
        } else {
            res.status(500).json({ erro: 'Erro ao deletar máquina' });
        }
    } else {
        res.status(404).json({ erro: 'Máquina não encontrada' });
    }
});

// PUT - Sincronizar todos os dados (para atualizar em bulk)
app.put('/api/sincronizar', (req, res) => {
    const { movimentos, maquinas } = req.body;
    
    if (salvarDados({ movimentos, maquinas })) {
        res.json({ sucesso: true });
    } else {
        res.status(500).json({ erro: 'Erro ao sincronizar' });
    }
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Inicializar com dados padrão se arquivo não existir
if (!fs.existsSync(DATA_FILE)) {
    const dadosPadrao = {
        movimentos: [],
        maquinas: [
            { id: 1, nome: 'Trator John Deere', tipo: 'Trator', horasKm: 0, unidade: 'horas' },
            { id: 2, nome: 'Colheitadeira', tipo: 'Colheitadeira', horasKm: 0, unidade: 'horas' },
            { id: 3, nome: 'Pulverizador', tipo: 'Pulverizador', horasKm: 0, unidade: 'horas' }
        ]
    };
    salvarDados(dadosPadrao);
}

app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em porta ${PORT}`);
    console.log(`⛽ Controle Diesel - Servidor`);
});
