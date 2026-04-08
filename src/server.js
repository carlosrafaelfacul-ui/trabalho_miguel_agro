import express from 'express';
import cors from 'cors';
import listaStartups from './startups.js';

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

const gerarNovoId = () => {
  if (listaStartups.length === 0) {
    return 1;
  }

  return Math.max(...listaStartups.map((startup) => startup.id)) + 1;
};

const encontrarIndiceStartup = (id) =>
  listaStartups.findIndex((startup) => startup.id === id);

const validarStartup = ({ nome, especialidade, cidade, estagio }) => {
  if (!nome?.trim() || !especialidade?.trim()) {
    return 'Nome e especialidade sao obrigatorios.';
  }

  if (!cidade?.trim() || !estagio?.trim()) {
    return 'Cidade e estagio sao obrigatorios.';
  }

  return null;
};

app.get('/', (req, res) => {
  res.send('AgroTech Connect: servidor ativo.');
});

app.get('/startups', (req, res) => {
  res.json(listaStartups);
});

app.post('/startups', (req, res) => {
  const erroValidacao = validarStartup(req.body);

  if (erroValidacao) {
    return res.status(400).json({ erro: erroValidacao });
  }

  const novaStartup = {
    id: gerarNovoId(),
    nome: req.body.nome.trim(),
    especialidade: req.body.especialidade.trim(),
    cidade: req.body.cidade.trim(),
    estagio: req.body.estagio.trim(),
    destaque: Boolean(req.body.destaque),
  };

  listaStartups.push(novaStartup);
  return res.status(201).json(novaStartup);
});

app.put('/startups/:id', (req, res) => {
  const idParaEditar = Number(req.params.id);
  const index = encontrarIndiceStartup(idParaEditar);
  const erroValidacao = validarStartup(req.body);

  if (erroValidacao) {
    return res.status(400).json({ erro: erroValidacao });
  }

  if (index === -1) {
    return res.status(404).json({ erro: 'Startup nao encontrada.' });
  }

  listaStartups[index] = {
    ...listaStartups[index],
    nome: req.body.nome.trim(),
    especialidade: req.body.especialidade.trim(),
    cidade: req.body.cidade.trim(),
    estagio: req.body.estagio.trim(),
    destaque: Boolean(req.body.destaque),
  };

  return res.status(200).json(listaStartups[index]);
});

app.delete('/startups/:id', (req, res) => {
  const idParaDeletar = Number(req.params.id);
  const index = encontrarIndiceStartup(idParaDeletar);

  if (index === -1) {
    return res.status(404).json({ erro: 'Startup nao encontrada.' });
  }

  listaStartups.splice(index, 1);
  return res.status(200).json({ mensagem: 'Startup removida com sucesso.' });
});

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});
