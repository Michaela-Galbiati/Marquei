Marquei - Plataforma de Agendamento (Frontend)

Sistema de agendamento online para salões de beleza e clínicas de estética, desenvolvido como interface administrativa para gestão completa de usuários, serviços, agendas e dashboards.

🚀 Stack utilizada
Frontend
Vue 3 (Composition API)
Vite
TailwindCSS
Pinia (state management)
Axios (consumo de API)

📌 Justificativa da stack
O Vue 3 foi escolhido por sua simplicidade, reatividade eficiente e suporte nativo ao Composition API, permitindo melhor organização da lógica da aplicação.
O Vite foi utilizado por sua performance superior no desenvolvimento e build da aplicação.
O TailwindCSS acelera a construção de interfaces modernas e consistentes sem necessidade de escrita extensa de CSS.
O Pinia foi adotado como gerenciador de estado por ser leve, moderno e mais simples que Vuex, mantendo escalabilidade.

⚙️ Como rodar o projeto localmente

1. Clonar o repositório
git clone <repo-url>
cd frontend

2. Instalar dependências
npm install

3. Configurar variáveis de ambiente
Crie um arquivo .env na raiz do frontend:
VITE_API_URL=http://localhost:3000

4. Rodar o projeto
npm run dev

A aplicação ficará disponível em:

http://localhost:5173

🔐 Acesso ao sistema (testes)

As credenciais são criadas via seed no backend:

Cliente
email: customer@marquei.com
senha: 123456
Profissional
email: pro@marquei.com
senha: 123456
Gestor
email: manager@marquei.com
senha: 123456

🧠 Arquitetura do frontend

O frontend foi estruturado em componentes reutilizáveis, com separação clara entre:

Pages (telas principais)
Components (UI reutilizável)
Stores (Pinia)
Services (API layer)
Composables (lógica reutilizável)

A comunicação com o backend é feita via Axios centralizado em um service layer, garantindo padronização de chamadas HTTP.

❌ O que ficou de fora
Internacionalização (i18n)
Virtualização de listas grandes
Sistema de cache avançado no frontend
PWA (modo offline)

🔮 O que faria com mais tempo
Melhoraria performance com lazy loading de rotas
Adicionaria PWA para uso mobile offline
Criaria design system próprio (component library)
Melhoraria gerenciamento de estado com cache inteligente (TanStack Query)
Implementaria WebSockets para atualizações em tempo real (dashboards e agendas)

## Telas de consulta por perfil

Além das jornadas originais, a navegação autenticada oferece histórico do cliente (`/customer/history`), calendário semanal do profissional (`/professional/calendar`) e visão operacional do gestor (`/manager/operations`). Todas consultam exclusivamente a API de agendamentos já existente e autorizada por perfil; o calendário e os indicadores usam UTC. Os filtros são locais e não alteram registros.

## Testes

`node --test tests/agenda.test.mjs` valida a lógica de calendário, pesquisa e agregação. `tests/browser_smoke.py` exercita os três perfis em Chromium usando respostas locais fictícias interceptadas; consulte o README principal para executar.
