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
  { path: '/dealer/login', name: 'login', component: () => import('@/views/LoginView.vue'), meta: { title: 'Dealer login' } },
  {
    path: '/dealer',
    name: 'dealer',
    component: () => import('@/views/DealerView.vue'),
    meta: { title: 'Dealer den', requiresDealer: true },
  },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue'), meta: { title: 'Lost at sea' } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, _from, saved) {
    return saved || { top: 0 };
  },
});

// Navigation guard: the dealer den needs a valid login.
router.beforeEach(async (to) => {
  if (!to.meta.requiresDealer) return true;
  const auth = useAuthStore();
  if (await auth.verify()) return true;
  return { name: 'login', query: { redirect: to.fullPath } };
});

router.afterEach((to) => {
  document.title = `${to.meta.title || 'Dragons'} · Dragon Black Market`;
});

export default router;
