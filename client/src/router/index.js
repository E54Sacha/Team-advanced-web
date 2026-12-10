import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import HomeView from '@/views/HomeView.vue';

const routes = [
  { path: '/', name: 'home', component: HomeView, meta: { title: 'Home' } },
  // Other pages are lazy-loaded: each becomes its own small JS file.
  // The same catalog component shows dragons or contraband goods.
  { path: '/dragons', name: 'catalog', component: () => import('@/views/CatalogView.vue'), props: { kind: 'dragon' }, meta: { title: 'Dragons' } },
  { path: '/dragons/:id', name: 'dragon', component: () => import('@/views/DragonDetailView.vue'), props: true, meta: { title: 'Dragon' } },
  { path: '/goods', name: 'goods', component: () => import('@/views/CatalogView.vue'), props: { kind: 'item' }, meta: { title: 'Contraband goods' } },
  { path: '/goods/:id', name: 'item', component: () => import('@/views/ItemDetailView.vue'), props: true, meta: { title: 'Contraband' } },
  { path: '/cart', name: 'cart', component: () => import('@/views/CartView.vue'), meta: { title: 'Cart' } },
  { path: '/checkout', name: 'checkout', component: () => import('@/views/CheckoutView.vue'), meta: { title: 'Checkout' } },
  { path: '/orders', name: 'orders', component: () => import('@/views/OrdersView.vue'), meta: { title: 'My orders' } },
  { path: '/login', name: 'login', component: () => import('@/views/LoginView.vue'), meta: { title: 'Log in', guestOnly: true } },
  { path: '/register', name: 'register', component: () => import('@/views/RegisterView.vue'), meta: { title: 'Sign up', guestOnly: true } },
  {
    path: '/dealer',
    name: 'dealer',
    component: () => import('@/views/DealerView.vue'),
    meta: { title: 'Smuggler den', requiresSmuggler: true },
  },
  { path: '/dealer/login', redirect: { name: 'login', query: { redirect: '/dealer' } } },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue'), meta: { title: 'Lost at sea' } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, _from, saved) {
    return saved || { top: 0 };
  },
});

// Navigation guard: restore the session once, protect the smuggler den,
// and keep logged-in users away from the login / sign-up pages.
router.beforeEach(async (to) => {
  const auth = useAuthStore();
  if (!auth.checked) await auth.verify();

  if (to.meta.requiresSmuggler) {
    if (!auth.isLoggedIn) return { name: 'login', query: { redirect: to.fullPath } };
    if (!auth.isSmuggler) return { name: 'home' };
  }
  if (to.meta.guestOnly && auth.isLoggedIn) return { name: auth.isSmuggler ? 'dealer' : 'orders' };
  return true;
});

router.afterEach((to) => {
  document.title = `${to.meta.title || 'Dragons'} · Dragon Black Market`;
});

export default router;
