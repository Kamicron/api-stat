import { defineNuxtRouteMiddleware, navigateTo } from '#app';
import { useAuthToken } from '#imports';

export default defineNuxtRouteMiddleware((to) => {
  const { token } = useAuthToken();

  if (to.path.startsWith('/admin') && to.path !== '/admin/login') {
    if (!token.value) {
      return navigateTo('/admin/login');
    }
  }
});
