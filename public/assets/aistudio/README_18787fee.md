# MÉTODO ID360 — Demonstração Vercel

## Publicação
1. Descompacte o ZIP.
2. Crie um repositório privado no GitHub e envie os arquivos desta pasta para a raiz do repositório.
3. Em https://vercel.com/new, selecione Import Git Repository e conecte o repositório.
4. Em Framework Preset, selecione **Other**. Root Directory: `./`. Não há build command nem variáveis de ambiente.
5. Clique Deploy e teste o endereço `*.vercel.app`.
6. Para domínio próprio: Project > Settings > Domains. Configure os registros DNS conforme a Vercel solicitar.

## Limites de segurança
- Este é um protótipo estático para dados fictícios, **não adequado para coletar respostas pessoais reais**.
- As respostas são processadas na memória do navegador, sem servidor ou banco de dados. Atualizar a página pode apagar o progresso.
- A exportação JSON salva um arquivo local no dispositivo; guarde-o com cuidado.
- A função de imprimir permite salvar o relatório como PDF pelo navegador.
- A política CSP bloqueia conexões externas do aplicativo. A hospedagem pode manter logs técnicos de acesso.
- `robots.txt` e `noindex` desencorajam indexação, mas **não restringem acesso**. Um link publicado pode ser aberto por terceiros.
- Não há login, controle de participantes, IA, envio automático de relatórios, nem validação psicométrica.
- Antes de uso real: autenticação, controle de acesso, banco protegido, política LGPD, revisão profissional e validação do instrumento.

## Testes
- Confirmar que as etapas têm 64 itens cada e que não é possível avançar com respostas incompletas.
- Concluir ambas com respostas fictícias e verificar os dois relatórios.
- Testar em celular e desktop, impressão em PDF e exportação JSON.
