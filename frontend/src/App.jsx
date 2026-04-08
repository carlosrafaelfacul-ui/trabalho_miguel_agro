import { useEffect, useMemo, useState } from 'react';
import './App.css';

const API_URL = '/startups';

const formularioInicial = {
  nome: '',
  especialidade: '',
  cidade: '',
  estagio: 'Em validacao no campo',
  destaque: false,
};

const estagios = [
  'Em validacao no campo',
  'Operacao piloto',
  'Escalando clientes',
  'Pronta para investimento',
];

function App() {
  const [startups, setStartups] = useState([]);
  const [formulario, setFormulario] = useState(formularioInicial);
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState('Todas');
  const [startupEmEdicao, setStartupEmEdicao] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  const obterMensagemErro = async (resposta, mensagemPadrao) => {
    const conteudo = await resposta.text();

    if (!conteudo) {
      return mensagemPadrao;
    }

    try {
      const dados = JSON.parse(conteudo);
      return dados.erro || dados.mensagem || mensagemPadrao;
    } catch {
      return conteudo || mensagemPadrao;
    }
  };

  const carregarStartups = async () => {
    setCarregando(true);
    setErro('');

    try {
      const resposta = await fetch(API_URL);

      if (!resposta.ok) {
        throw new Error(
          await obterMensagemErro(
            resposta,
            'Nao foi possivel carregar os dados da API.',
          ),
        );
      }

      const dados = await resposta.json();
      setStartups(dados);
    } catch (error) {
      setErro(
        error instanceof TypeError
          ? 'Nao foi possivel conectar ao servidor. Verifique se o backend esta rodando na porta 3000.'
          : error.message,
      );
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarStartups();
  }, []);

  const startupsFiltradas = useMemo(() => {
    return startups.filter((startup) => {
      const combinaBusca = [startup.nome, startup.especialidade, startup.cidade]
        .join(' ')
        .toLowerCase()
        .includes(busca.toLowerCase());

      const combinaFiltro =
        filtro === 'Todas' ? true : startup.estagio === filtro;

      return combinaBusca && combinaFiltro;
    });
  }, [busca, filtro, startups]);

  const indicadores = useMemo(
    () => [
      {
        rotulo: 'Startups mapeadas',
        valor: startups.length,
        apoio: 'Base atual da vitrine AgroTech',
      },
      {
        rotulo: 'Em destaque',
        valor: startups.filter((startup) => startup.destaque).length,
        apoio: 'Projetos com maior potencial de conexao',
      },
      {
        rotulo: 'Resultados da busca',
        valor: startupsFiltradas.length,
        apoio: 'Lista visivel no painel',
      },
    ],
    [startups, startupsFiltradas.length],
  );

  const atualizarFormulario = (campo, valor) => {
    setFormulario((estadoAtual) => ({
      ...estadoAtual,
      [campo]: valor,
    }));
  };

  const limparMensagens = () => {
    setMensagem('');
    setErro('');
  };

  const resetarFormulario = () => {
    setFormulario(formularioInicial);
    setStartupEmEdicao(null);
  };

  const salvarStartup = async (evento) => {
    evento.preventDefault();
    setSalvando(true);
    limparMensagens();

    const metodo = startupEmEdicao ? 'PUT' : 'POST';
    const url = startupEmEdicao ? `${API_URL}/${startupEmEdicao.id}` : API_URL;

    try {
      const resposta = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formulario),
      });

      if (!resposta.ok) {
        throw new Error(
          await obterMensagemErro(
            resposta,
            'Nao foi possivel salvar a startup.',
          ),
        );
      }

      const dados = await resposta.json();

      if (startupEmEdicao) {
        setStartups((estadoAtual) =>
          estadoAtual.map((startup) =>
            startup.id === startupEmEdicao.id ? dados : startup,
          ),
        );
        setMensagem('Startup atualizada com sucesso.');
      } else {
        setStartups((estadoAtual) => [...estadoAtual, dados]);
        setMensagem('Startup cadastrada com sucesso.');
      }

      resetarFormulario();
    } catch (error) {
      setErro(
        error instanceof TypeError
          ? 'Nao foi possivel conectar ao servidor. Inicie o backend para cadastrar a startup.'
          : error.message,
      );
    } finally {
      setSalvando(false);
    }
  };

  const prepararEdicao = (startup) => {
    limparMensagens();
    setStartupEmEdicao(startup);
    setFormulario({
      nome: startup.nome,
      especialidade: startup.especialidade,
      cidade: startup.cidade,
      estagio: startup.estagio,
      destaque: startup.destaque,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const excluirStartup = async (id) => {
    limparMensagens();

    try {
      const resposta = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });

      if (!resposta.ok) {
        throw new Error(
          await obterMensagemErro(
            resposta,
            'Nao foi possivel excluir a startup.',
          ),
        );
      }

      await resposta.json();

      setStartups((estadoAtual) =>
        estadoAtual.filter((startup) => startup.id !== id),
      );

      if (startupEmEdicao?.id === id) {
        resetarFormulario();
      }

      setMensagem('Startup removida do painel.');
    } catch (error) {
      setErro(
        error instanceof TypeError
          ? 'Nao foi possivel conectar ao servidor. Inicie o backend para excluir a startup.'
          : error.message,
      );
    }
  };

  return (
    <main className="page-shell">
      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow">Projeto final ADS | AgroTech Connect</span>
          <h1>Painel de conexao entre produtores rurais e startups do agro</h1>
          <p>
            Um painel simples para cadastrar, acompanhar e destacar startups que
            oferecem inovacao para o campo.
          </p>

          <div className="hero-tags">
            <span>CRUD completo</span>
            <span>React + API local</span>
            <span>Visual organizado</span>
          </div>
        </div>

        <aside className="hero-card">
          <p className="hero-card-label">Resumo do painel</p>
          <strong>Organizacao focada em ADS</strong>
          <p>
            Estrutura clara, componentes enxutos e interface apresentavel sem
            exagerar no visual.
          </p>
          <div className="hero-card-grid">
            <div>
              <span>Segmento</span>
              <strong>AgroTech</strong>
            </div>
            <div>
              <span>Status</span>
              <strong>Pronto para demonstracao</strong>
            </div>
          </div>
        </aside>
      </section>

      <section className="stats-grid">
        {indicadores.map((indicador) => (
          <article className="stat-card" key={indicador.rotulo}>
            <span>{indicador.rotulo}</span>
            <strong>{indicador.valor}</strong>
            <p>{indicador.apoio}</p>
          </article>
        ))}
      </section>

      <section className="content-grid">
        <div className="panel panel-form">
          <div className="section-header">
            <div>
              <span className="section-kicker">Cadastro</span>
              <h2>
                {startupEmEdicao
                  ? 'Editar startup do painel'
                  : 'Cadastrar nova startup'}
              </h2>
            </div>
            {startupEmEdicao && (
              <button
                className="button button-ghost"
                type="button"
                onClick={resetarFormulario}
              >
                Cancelar edicao
              </button>
            )}
          </div>

          <form className="startup-form" onSubmit={salvarStartup}>
            <label>
              Nome da startup
              <input
                type="text"
                value={formulario.nome}
                onChange={(evento) =>
                  atualizarFormulario('nome', evento.target.value)
                }
                placeholder="Ex.: CampoVision"
                required
              />
            </label>

            <label>
              Especialidade
              <input
                type="text"
                value={formulario.especialidade}
                onChange={(evento) =>
                  atualizarFormulario('especialidade', evento.target.value)
                }
                placeholder="Ex.: Sensoriamento remoto"
                required
              />
            </label>

            <label>
              Cidade / Estado
              <input
                type="text"
                value={formulario.cidade}
                onChange={(evento) =>
                  atualizarFormulario('cidade', evento.target.value)
                }
                placeholder="Ex.: Cascavel - PR"
                required
              />
            </label>

            <label>
              Estagio atual
              <select
                value={formulario.estagio}
                onChange={(evento) =>
                  atualizarFormulario('estagio', evento.target.value)
                }
              >
                {estagios.map((estagio) => (
                  <option key={estagio} value={estagio}>
                    {estagio}
                  </option>
                ))}
              </select>
            </label>

            <label className="checkbox-field">
              <input
                type="checkbox"
                checked={formulario.destaque}
                onChange={(evento) =>
                  atualizarFormulario('destaque', evento.target.checked)
                }
              />
              <span>Marcar como startup em destaque</span>
            </label>

            <button className="button button-primary" type="submit">
              {salvando
                ? 'Salvando...'
                : startupEmEdicao
                  ? 'Salvar alteracoes'
                  : 'Cadastrar startup'}
            </button>
          </form>

          {(mensagem || erro) && (
            <div className={erro ? 'feedback feedback-error' : 'feedback'}>
              {erro || mensagem}
            </div>
          )}
        </div>

        <div className="panel panel-list">
          <div className="section-header">
            <div>
              <span className="section-kicker">Consulta</span>
              <h2>Startups cadastradas</h2>
            </div>
          </div>

          <div className="toolbar">
            <input
              type="search"
              value={busca}
              onChange={(evento) => setBusca(evento.target.value)}
              placeholder="Buscar por nome, cidade ou especialidade"
            />

            <select
              value={filtro}
              onChange={(evento) => setFiltro(evento.target.value)}
            >
              <option value="Todas">Todos os estagios</option>
              {estagios.map((estagio) => (
                <option key={estagio} value={estagio}>
                  {estagio}
                </option>
              ))}
            </select>
          </div>

          {carregando ? (
            <div className="empty-state">Carregando startups...</div>
          ) : startupsFiltradas.length === 0 ? (
            <div className="empty-state">
              Nenhuma startup encontrada com os filtros atuais.
            </div>
          ) : (
            <div className="startup-grid">
              {startupsFiltradas.map((startup) => (
                <article className="startup-card" key={startup.id}>
                  <div className="card-top">
                    <span className="chip">{startup.estagio}</span>
                    {startup.destaque && (
                      <span className="chip chip-highlight">Destaque</span>
                    )}
                  </div>

                  <h3>{startup.nome}</h3>
                  <p>{startup.especialidade}</p>

                  <dl className="card-meta">
                    <div>
                      <dt>Cidade</dt>
                      <dd>{startup.cidade}</dd>
                    </div>
                    <div>
                      <dt>ID</dt>
                      <dd>#{startup.id}</dd>
                    </div>
                  </dl>

                  <div className="card-actions">
                    <button
                      className="button button-secondary"
                      type="button"
                      onClick={() => prepararEdicao(startup)}
                    >
                      Editar
                    </button>
                    <button
                      className="button button-danger"
                      type="button"
                      onClick={() => excluirStartup(startup.id)}
                    >
                      Excluir
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default App;
