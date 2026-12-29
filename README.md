# Calculadora em Python

Calculadora de quatro operações que começou como um programa de terminal e ganhou uma interface web responsiva. O navegador envia os operandos e a operação ao servidor Python, responsável pelo cálculo.

## Funcionalidades

- Soma, subtração, multiplicação e divisão (com tratamento de divisão por zero).
- Números decimais, inversão de sinal, porcentagem (divisão por 100) e limpeza do visor.
- Tema claro e escuro, suporte a teclado e histórico dos últimos 30 cálculos, salvo no navegador.
- Reutilização dos resultados do histórico.
- Operações encadeadas no estilo de uma calculadora básica, da esquerda para a direita.

## Executar localmente

É necessário Python 3.10 ou superior. Não há dependências externas.

```bash
git clone https://github.com/GuiCrispim07/Calculadora-em-Python.git
cd Calculadora-em-Python
python app.py
```

Abra **http://localhost:8000**. Para executar o programa original em terminal, use `python Python.py`.

### Atalhos

Números, ponto ou vírgula, `+`, `-`, `*`, `/`, `%`, Enter (calcular), Backspace (apagar) e Esc (limpar).

## Estrutura

- `Python.py`: versão original de terminal, preservada.
- `calculator.py`: lógica matemática, com Decimal e validação.
- `logic.py`: adaptação dos dados da API.
- `app.py`: aplicação WSGI e servidor local.
- `public/`: HTML, CSS e JavaScript.
- `test_app.py`: testes das operações, validação e rotas.

O projeto usa HTML, CSS e JavaScript sem frameworks, além da biblioteca padrão do Python. O cálculo tem precisão de 16 algarismos significativos.

## Testes

```bash
python -m unittest -v
```

## Publicação

Importe este repositório na Vercel (se a interface estiver em uma branch de revisão, selecione essa branch ou faça merge primeiro). O arquivo `pyproject.toml` define a entrada WSGI `app:app`; os arquivos estáticos ficam em `public/`. Não são necessárias variáveis de ambiente para a calculadora.

A configuração foi preparada seguindo a [documentação do runtime Python da Vercel](https://vercel.com/docs/functions/runtimes/python), mas o deploy precisa ser realizado e validado na plataforma.

## Autor

Guilherme Crispim — [GitHub](https://github.com/GuiCrispim07).
