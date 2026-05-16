📌 Marquei - Plataforma de Agendamento

Sistema de agendamento online para salões de beleza e clínicas de estética, desenvolvido como case técnico full stack.

🚀 Stack utilizada
Backend
NestJS (Node.js)
Prisma ORM
PostgreSQL
TypeScript
Frontend
Vue 3
TailwindCSS
Pinia
📌 Justificativa da stack

O NestJS foi escolhido por sua arquitetura modular baseada em injeção de dependência, facilitando escalabilidade e organização do domínio.

O Prisma ORM foi utilizado para garantir produtividade no acesso ao banco de dados, com migrations simples e tipagem forte, reduzindo erros em tempo de execução.

O PostgreSQL foi adotado por sua robustez, confiabilidade e excelente suporte a transações, sendo ideal para regras críticas de agendamento, concorrência e integridade de dados.

⚙️ Como rodar o projeto localmente

1. Clonar o repositório
git clone <repo-url>
cd backend

OBS: Subir dependências externas (Docker)
docker-compose up -d
Isso irá subir:
PostgreSQL
Redis

2. Instalar dependências
npm install

3. Configurar banco de dados
Crie um banco PostgreSQL local e configure o arquivo .env:
DATABASE_URL="postgresql://root:postgres@localhost:5432/marquei"
PORT=3000
JWT_SECRET=your_secret_key

4. Rodar migrations
npx prisma migrate dev

5. Popular banco com dados iniciais (seed)
npx prisma db seed

6. Rodar aplicação
npm run start:dev

🔐 Variáveis de ambiente
Crie um arquivo .env baseado no .env.example:

DATABASE_URL="postgresql://root:password@localhost:5432/marquei"
PORT=3000
JWT_SECRET=your_secret_key

👤 Credenciais de teste (seed)
Cliente
email: customer@marquei.com
senha: 123456
Profissional
email: pro@marquei.com
senha: 123456
Gestor
email: manager@marquei.com
senha: 123456

🧠 Decisões de arquitetura
O projeto foi estruturado utilizando arquitetura modular no NestJS, separando claramente as camadas de controller, service e repository (Prisma).
As regras de negócio foram centralizadas na camada de service, especialmente no módulo de agendamentos, garantindo consistência em validações críticas como conflito de horários, duração de serviços e disponibilidade de profissionais.
Foi adotado um modelo transacional para operações críticas, evitando inconsistências em cenários de concorrência, especialmente na criação de agendamentos.

❌ O que ficou de fora
Sistema de filas (BullMQ) para processamento assíncrono de eventos
Notificações (email, SMS e push)
Observabilidade (logs estruturados e tracing distribuído)
Controle avançado de concorrência com Redis
Dashboard analítico mais avançado com BI completo

🔮 O que faria com mais tempo (melhorias importantes)
Implementação de arquitetura orientada a eventos (Event-Driven Architecture)
Uso de BullMQ para filas de notificações e importações
Workers separados para processamento assíncrono
Redis para controle de lock em horários de agendamento
Dashboard com métricas avançadas (ocupação, no-show, faturamento)
Melhoria do domínio aplicando conceitos mais rigorosos de DDD
Testes automatizados (unitários e integração)
Observabilidade completa com logs estruturados e tracing

⭐ Status do projeto
Agendamento funcional
Validação de conflito de horários
Controle de duração de serviços
Seed de dados para testes
Regras de negócio consistentes
Estrutura pronta para evolução (escala horizontal)