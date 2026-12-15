// ==========================================
// IDENTIFICAÇÃO DO GRUPO
// ==========================================

// Informe o número do grupo:
const grupo = 'GRUPO 05';

// Informe os nomes completos dos integrantes:
const integrantes = [
  'Antonio Airlon da Silva Filho - 2025016882',
  'Antonio Lucas da Costa Pereira - 2025019042',
  'Everton Lucas Fernandes - 2025017020',
  'Felipe Alves Bezerra Neto - 2025017048',
  'Joenio Borges de Araújo - 2025017084',
  'Rubens Paulo Rodrigues Parente - 2025017262'
];

console.log(`Executando testes do ${grupo}`);
console.log(`Integrantes: ${integrantes.join(', ')}`);

// ==========================================
// TESTES AUTOMATIZADOS
// ==========================================

jest.mock('../src/consultaCliente');

const { consultarInadimplencia } = require('../src/consultaCliente');
const { solicitarCartao } = require('../src/solicitaCartao');

const nome = 'Ana Silva';
const cpf = '12345678901';

beforeEach(() => {
  consultarInadimplencia.mockReset();
  consultarInadimplencia.mockReturnValue(false);
});

describe('Validação da idade', () => {
  test.each([17, 18.5])(
    'rejeita a idade %s sem consultar inadimplência',
    (idade) => {
      expect(() => solicitarCartao(nome, idade, cpf, 5000)).toThrow(
        new Error('Idade inválida')
      );
      expect(consultarInadimplencia).not.toHaveBeenCalled();
    }
  );

  test('permite a análise de um solicitante com exatamente 18 anos', () => {
    expect(solicitarCartao(nome, 18, cpf, 1500)).toEqual({
      nome,
      modalidade: 'Padrão',
      limite: 1500,
      motivo: 'Solicitação aprovada'
    });
    expect(consultarInadimplencia).toHaveBeenCalledTimes(1);
    expect(consultarInadimplencia).toHaveBeenCalledWith(cpf);
  });
});

describe('Consulta de inadimplência', () => {
  test.each([1500, 6000])(
    'nega a solicitação de cliente inadimplente com renda de %s',
    (renda) => {
      consultarInadimplencia.mockReturnValue(true);

      expect(solicitarCartao(nome, 30, cpf, renda)).toEqual({
        nome,
        modalidade: 'Não aprovado',
        limite: 0,
        motivo: 'Cliente possui inadimplência'
      });
    }
  );

  test('encaminha o CPF informado uma única vez para a consulta', () => {
    const cpfInformado = '98765432100';

    solicitarCartao(nome, 30, cpfInformado, 5000);

    expect(consultarInadimplencia).toHaveBeenCalledTimes(1);
    expect(consultarInadimplencia).toHaveBeenCalledWith(cpfInformado);
  });
});

describe('Análise da renda de clientes adimplentes', () => {
  test.each([
    [1499.99, 'Não aprovado', 0, 'Renda insuficiente'],
    [1500, 'Padrão', 1500, 'Solicitação aprovada'],
    [4999.99, 'Padrão', 1500, 'Solicitação aprovada'],
    [5000, 'Premium', 10000, 'Solicitação aprovada'],
    [6000, 'Premium', 10000, 'Solicitação aprovada']
  ])(
    'para renda de %s retorna modalidade %s e limite %s',
    (renda, modalidade, limite, motivo) => {
      expect(solicitarCartao(nome, 30, cpf, renda)).toEqual({
        nome,
        modalidade,
        limite,
        motivo
      });
    }
  );
});

describe('Retorno da função', () => {
  test.each([
    [true, 6000, 'Não aprovado', 0, 'Cliente possui inadimplência'],
    [false, 1499.99, 'Não aprovado', 0, 'Renda insuficiente'],
    [false, 1500, 'Padrão', 1500, 'Solicitação aprovada'],
    [false, 5000, 'Premium', 10000, 'Solicitação aprovada']
  ])(
    'retorna os campos esperados e remove espaços do nome: inadimplência %s e renda %s',
    (inadimplente, renda, modalidade, limite, motivo) => {
      consultarInadimplencia.mockReturnValue(inadimplente);

      const resultado = solicitarCartao('  Ana Silva  ', 30, cpf, renda);

      expect(resultado).toStrictEqual({
        nome: 'Ana Silva',
        modalidade,
        limite,
        motivo
      });
    }
  );
});
