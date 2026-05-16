Marquei - Plataforma de Agendamento

Sistema de agendamento online para salões de beleza e clínicas de estética, desenvolvido como case técnico full stack.

🚀 Stack utilizada
Backend
NestJS (Node.js)
Prisma ORM
PostgreSQL
TypeScript
Frontend
Vue 3 (Composition API)
Vite
TailwindCSS
Pinia
Axios

📌 Justificativa da stack

O NestJS foi escolhido por sua arquitetura modular baseada em injeção de dependência, facilitando escalabilidade e organização do domínio.

O Prisma ORM foi utilizado para garantir produtividade no acesso ao banco de dados, com migrations simples e tipagem forte, reduzindo erros em tempo de execução.

O PostgreSQL foi adotado por sua robustez, confiabilidade e excelente suporte a transações, sendo ideal para regras críticas de agendamento, concorrência e integridade de dados.

No frontend, o Vue 3 foi escolhido por sua simplicidade e reatividade eficiente com Composition API.

O Vite oferece performance superior no desenvolvimento.

O TailwindCSS acelera a criação de interfaces modernas.

O Pinia foi adotado para gerenciamento de estado leve e escalável.

⚙️ Como rodar o projeto localmente
📦 1. Clonar o repositório
git clone <repo-url>
cd marquei-app
🐳 2. Subir dependências externas (Docker)
docker-compose up -d

Isso irá subir:

PostgreSQL
Redis (se configurado)
🖥️ BACKEND
📂 Entrar no backend
cd backend
📦 Instalar dependências
npm install
🔐 Configurar variáveis de ambiente

Criar .env:

DATABASE_URL="postgresql://root:postgres@localhost:5432/marquei"
PORT=3000
JWT_SECRET=your_secret_key
🧱 Rodar migrations
npx prisma migrate dev
🌱 Rodar seed (dados iniciais)
npx prisma db seed
🚀 Rodar backend
npm run start:dev
💻 FRONTEND
📂 Entrar no frontend
cd frontend
📦 Instalar dependências
npm install
🔐 Configurar variáveis de ambiente

Criar .env:

VITE_API_URL=http://localhost:3000
🚀 Rodar frontend
npm run dev

Aplicação disponível em:

http://localhost:5173
🔐 Credenciais de teste (Seed)
Cliente
email: customer@marquei.com
senha: 123456
Profissional
email: pro@marquei.com
senha: 123456
Gestor
email: manager@marquei.com
senha: 123456

🧠 Arquitetura do sistema
Backend

O backend foi estruturado em arquitetura modular utilizando NestJS, separando:

Controllers (entrada HTTP)
Services (regras de negócio)
Prisma Repository (persistência)

As regras de negócio foram centralizadas na camada de service, especialmente no módulo de agendamentos.

Foi implementado controle de:

conflito de horários
duração de serviços
disponibilidade de profissionais
consistência transacional
Frontend

O frontend foi estruturado em:

Pages (telas principais)
Components (UI reutilizável)
Stores (Pinia)
Services (Axios API layer)
Composables (lógica reutilizável)

A comunicação com backend é centralizada via Axios.

❌ O que ficou de fora
Backend
Filas (BullMQ)
Notificações (email/SMS/push)
Observabilidade (logs/tracing)
Redis lock avançado
Dashboard BI completo
Frontend
i18n
testes automatizados
cache avançado
PWA
virtualização de listas

🔮 O que faria com mais tempo
Arquitetura orientada a eventos (Event Driven)
Workers separados (filas com BullMQ)
Redis para lock de agendamentos
WebSockets em tempo real
Design system próprio
Testes completos (unit + e2e)
Observabilidade com logs estruturados
Dashboard analítico avançado

⭐ Status do projeto

✔ Agendamento funcional
✔ Validação de conflitos
✔ Controle de duração de serviços
✔ Seed de dados implementado
✔ Regras de negócio consistentes
✔ Estrutura escalável pronta para produção

👩‍💻 Autor

Michaela Galbiati
