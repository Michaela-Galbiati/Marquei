import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

// =========================
// PAGES
// =========================
const Login = () => import('../pages/Login.vue')
const Register = () => import('../pages/Register.vue')

// MANAGER
const ManagerDashboard = () => import('../pages/ManagerDashboard.vue')

// CUSTOMER
const CustomerAppointments = () =>
  import('../pages/CustomerAppointmentsPage.vue')

// PROFESSIONAL (se ainda não tiver, mantém Dashboard como fallback)
const ProfessionalDashboard = () =>
  import('../pages/ProfessionalDashboard.vue')

const AgendaOverview = () => import('../pages/AgendaOverview.vue')

// =========================
// ROUTES
// =========================
const routes = [
  // AUTH
  {
    path: '/',
    component: () => import('../layouts/AuthLayout.vue'),
    children: [
      { path: '', component: Login },
      { path: 'register', component: Register },
    ],
  },

  // APP
  {
    path: '/',
    component: () => import('../layouts/DefaultLayout.vue'),
    children: [
      {
        path: 'manager/dashboard',
        component: ManagerDashboard,
        meta: { roles: ['MANAGER'], title: 'Painel de gestão' },
      },
      {
        path: 'customer/appointments',
        component: CustomerAppointments,
        meta: { roles: ['CUSTOMER'], title: 'Agendamentos' },
      },
      {
        path: 'professional/dashboard',
        component: ProfessionalDashboard,
        meta: { roles: ['PROFESSIONAL'], title: 'Minha agenda' },
      },
      {
        path: 'customer/history',
        component: AgendaOverview,
        props: { mode: 'customer' },
        meta: { roles: ['CUSTOMER'], title: 'Meus horários' },
      },
      {
        path: 'professional/calendar',
        component: AgendaOverview,
        props: { mode: 'professional' },
        meta: { roles: ['PROFESSIONAL'], title: 'Calendário semanal' },
      },
      {
        path: 'manager/operations',
        component: AgendaOverview,
        props: { mode: 'manager' },
        meta: { roles: ['MANAGER'], title: 'Visão operacional' },
      },
    ],
  },

  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// =========================
// GUARD
// =========================
router.beforeEach((to) => {
  const auth = useAuthStore()

  const isLogged = !!auth.token
  const role = auth.user?.role

  if (to.path === '/register' && import.meta.env.VITE_PUBLIC_DEMO_MODE === 'true') return '/'

  // public
  if (to.path === '/' || to.path === '/register') {
    return true
  }

  // not logged
  if (!isLogged) {
    return '/'
  }

  // role check
  if (to.meta?.roles) {
    const allowed = to.meta.roles as string[]

    if (!role || !allowed.includes(role)) {
      // redirect correto por role
      if (role === 'MANAGER') return '/manager/dashboard'
      if (role === 'CUSTOMER') return '/customer/appointments'
      if (role === 'PROFESSIONAL') return '/professional/dashboard'

      return '/'
    }
  }

  return true
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} | Marquei` : 'Marquei | Agenda digital'
})

export default router