Marquei App

Sistema de agendamento online para salões de beleza e clínicas de estética.

🚀 Visão Geral

O Marquei é uma plataforma completa de agendamentos, permitindo que clientes marquem horários com profissionais de forma simples e rápida.

O sistema é dividido em:

Frontend: interface do usuário (clientes e profissionais)
Backend: API e regras de negócio
Banco de Dados: Prisma + MySQL
🧱 Estrutura do Projeto

marquei-app/
├── backend/ API (NestJS)
├── frontend/ Aplicação web
└── README.md

🛠️ Tecnologias Utilizadas

Backend:

NestJS
Prisma ORM
PostgreSQL
JWT Authentication
TypeScript

Frontend:

Vue.js / React
Vite
Tailwind CSS
TypeScript
⚙️ Como rodar o projeto

Backend:
cd backend
npm install
npm run start:dev

Configurar .env:

DATABASE_URL="postgresql://user:password@localhost:3306/marquei"
JWT_SECRET="your_secret_key"

Frontend:
cd frontend
npm install
npm run dev

🐳 Docker (opcional)

docker-compose up -d

📌 Funcionalidades

Cliente:

Cadastro e login
Visualização de serviços
Agendamento de horários
Histórico de agendamentos

Profissional:

Gestão de agenda
Controle de serviços
Visualização de agendamentos

Admin:

Gerenciamento de usuários
Gerenciamento de serviços
Controle geral

🔐 Segurança
Autenticação JWT
Proteção de rotas
Validação no backend
📈 Status do Projeto

Em desenvolvimento

👩‍💻 Autor

Michaela Galbiati

📄 Licença

Projeto de uso pessoal/profissional
