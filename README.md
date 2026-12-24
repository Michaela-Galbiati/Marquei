# Marquei | Agenda digital para salões e clínicas de estética

**Case técnico full-stack de Michaela Galbiati.** O Marquei reúne agendamentos, catálogo de serviços e gestão operacional em uma aplicação web com três perfis de acesso.

> Projeto demonstrativo, não destinado ao tratamento de dados reais ou à operação em produção. Use exclusivamente dados fictícios.

## O problema

Salões precisam conciliar disponibilidade de profissionais, duração de serviços e demandas de clientes. O objetivo do case é demonstrar uma aplicação que centraliza esse fluxo e aplica regras de negócio no backend, sem depender apenas da validação da interface.

| Perfil | Jornada |
| --- | --- |
| Cliente | Consultar serviços, profissionais e horários; agendar, cancelar ou remarcar |
| Profissional | Consultar sua agenda e atualizar o status de atendimento |
| Gestor | Acompanhar indicadores, organizar usuários, serviços, horários e importações CSV |

## Navegação e acompanhamento

As três jornadas mantêm seus fluxos anteriores e têm novas telas de consulta, específicas para cada perfil:

| Tela | Rota | Funcionalidades |
| --- | --- | --- |
| Meus horários (cliente) | `/customer/history` | Linha do tempo, pesquisa por profissional/serviço, próximos horários, histórico e filtro por status |
| Calendário semanal (profissional) | `/professional/calendar` | Sete dias em UTC, navegação por semanas, atendimentos atribuídos ao próprio perfil, pesquisa e status |
| Visão operacional (gestor) | `/manager/operations` | Indicadores de quantidade por status, distribuição por serviço e lista semanal filtrável |

Essas telas são de consulta e usam exclusivamente o endpoint autenticado existente `GET /appointments`, cujo backend limita os dados por perfil. As consultas semanais enviam início e fim do período em UTC. Os totais são calculados sobre os resultados filtrados, não previsões nem histórico de alterações de status. Nenhuma nova API, migração ou credencial é necessária; agendamento, remarcação, cancelamento e alteração de status permanecem nas páginas anteriores. A atualização é explícita (não há polling ou coleta externa de dados).

## Arquitetura

```mermaid
flowchart LR
  UI["Vue 3 · Vite · Pinia · Tailwind"] -->|REST / JWT| API["NestJS · Controllers"]
  API --> S["Serviços de domínio"]
  S --> ORM["Prisma"]
  ORM --> DB[("PostgreSQL")]
  S --> E["Eventos de agendamento"]
  S --> Q["BullMQ"]
  Q --> R[("Redis")]
  R --> W["Worker de lembretes"]
  W --> DB
```

- **Backend:** NestJS e TypeScript, autenticação JWT, Prisma ORM, PostgreSQL, Swagger, EventEmitter e BullMQ/Redis.
- **Frontend:** Vue 3, Vite, Vue Router, Pinia, Axios e Tailwind CSS.
- **Decisões técnicas:** separação por domínio; validação de DTOs; consultas de agenda limitadas por perfil; verificação de sobreposição de horários e transação serializável na criação. A fila inclui lembretes com atraso e o registro de notificações é local, sem envio externo de e-mail ou SMS.

## Executar localmente

Pré-requisitos: Node.js 22.12+ (ou Node 24), npm, Docker com Compose v2. Use um banco de dados novo, exclusivamente para demonstração.

```bash
git clone https://github.com/Michaela-Galbiati/Marquei.git
cd Marquei/backend
cp .env.example .env
# Edite JWT_SECRET para um valor aleatório local.
docker compose up -d --wait
npm ci
npm run prisma:generate
npx prisma migrate deploy
npm run seed
npm run start:dev
```

O seed exige um banco vazio; não apaga registros. As credenciais abaixo são fictícias e apenas para instâncias locais.

Em outro terminal:

```bash
cd Marquei/frontend
cp .env.example .env
npm ci
npm run dev
```

No Windows PowerShell, substitua `cp` por `Copy-Item`, se necessário.

- Aplicação: http://localhost:5173
- API: http://localhost:3000
- Swagger: http://localhost:3000/docs

### Contas de demonstração (locais)

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Cliente | customer@marquei.com | 123456 |
| Profissional | pro@marquei.com | 123456 |
| Gestor | manager@marquei.com | 123456 |

Roteiro: entrar como cliente, selecionar o serviço e um horário futuro disponível de segunda a sexta, confirmar e consultar a agenda. A seguir, sair, entrar como profissional e conferir o atendimento. O painel do gestor demonstra a visão operacional e o gerenciamento de cadastro.

## Verificação

```bash
cd backend
npm run build
npm test -- --runInBand

cd ../frontend
npm run build
node --test tests/agenda.test.mjs
```

O teste de navegador do frontend usa respostas de API interceptadas e exclusivamente sintéticas, sem conexão ao banco ou à demonstração hospedada: build com `VITE_API_URL=http://localhost:3000 VITE_PUBLIC_DEMO_MODE=true npm run build`, inicie `npm run preview -- --host localhost --port 4173`, instale Playwright para Python e Chromium (`pip install playwright; playwright install chromium`) e execute `python tests/browser_smoke.py` na pasta frontend.

Os testes unitários usam dependências simuladas. Para executar testes de integração reais, são necessários PostgreSQL e Redis ativos e um JWT_SECRET configurado. Não há alegação de cobertura integral.

## Publicação e próximos passos

O frontend está preparado para receber a URL do backend por `VITE_API_URL`. Um hosting estático como Vercel precisa de uma API publicada por HTTPS em outro serviço, além de PostgreSQL e Redis. BullMQ pressupõe um processo de worker em execução; suspensão de instâncias gratuitas pode atrasar lembretes. A configuração Docker é local e não representa uma pilha de produção.

Para uma instância **demonstrativa** sem Redis, configure no backend:
- `PUBLIC_DEMO_MODE=true`: bloqueia cadastro de novas contas e envio de arquivos no servidor. O catálogo e a agenda requerem autenticação. Use somente contas fictícias privadas.
- `REMINDERS_ENABLED=false`: desativa somente a fila e o worker de lembretes; o fluxo de agenda e os registros de eventos no banco continuam disponíveis. Não representa entrega externa de notificações.
- `DATABASE_URL`: conexão TLS do PostgreSQL dedicado à demonstração (conforme o provedor).
- `JWT_SECRET`: segredo aleatório gerado para a instância.
- `FRONTEND_ORIGIN`: origem HTTPS exata do frontend publicado, sem barra final.
- `PORT`: porta injetada pelo provedor.
- `NODE_ENV=production` e senhas distintas, de pelo menos 12 caracteres, para `DEMO_MANAGER_PASSWORD`, `DEMO_PROFESSIONAL_PASSWORD` e `DEMO_CUSTOMER_PASSWORD` ao criar as contas iniciais privadas em banco vazio.

Com as dependências de desenvolvimento instaladas durante o build, execute `npm ci && npm run prisma:generate && npm run build`; aplique `npx prisma migrate deploy` uma vez no banco dedicado e use `npm run start:prod` para iniciar a aplicação. O seed é uma operação explícita e não deve rodar a cada inicialização. No frontend, informe `VITE_API_URL` e `VITE_PUBLIC_DEMO_MODE=true` durante o build. Não exponha as senhas dos gestores nas páginas ou no repositório. Não publique uma URL antes de verificar autorização, fluxo completo, isolamento do banco e limites do plano gratuito.

Antes de uma publicação pública: isolamento de dados fictícios, credenciais específicas da demonstração, limites de uso, verificação de fluxos completos em banco real, revisão de segurança, observabilidade e testes de concorrência. Também são melhorias futuras: suporte explícito a fuso horário (o cálculo de disponibilidade atual usa UTC), tratamento consistente de reagendamentos concorrentes e entrega de notificações externas.

### Alternativa Vercel + PostgreSQL gerenciado

Crie dois projetos Vercel separados no mesmo repositório, com os diretórios raiz `frontend` (Vite) e `backend` (NestJS). O frontend tem rewrites das rotas internas no `vercel.json`; o backend usa o ponto de entrada `src/main.ts`. A instalação do backend gera o cliente Prisma no postinstall.

Use um PostgreSQL dedicado à demonstração (por exemplo, Neon), com TLS e conexão agrupada conforme a documentação do provedor. Migre e semeie explicitamente o banco por um ambiente autorizado, usando somente as credenciais fictícias privadas. Configure `PUBLIC_DEMO_MODE=true`, `REMINDERS_ENABLED=false` e as demais variáveis no projeto backend. Configure o modo demo e a URL da API no projeto frontend. Nenhum worker permanente é executado neste modo serverless; a entrega de lembretes não faz parte da demonstração hospedada. Valide as rotas e o login antes de divulgar as URLs. Esta alternativa depende de limites e condições dos planos dos serviços e não é garantia de custo zero ou disponibilidade permanente.

**Autoria:** Michaela Galbiati
