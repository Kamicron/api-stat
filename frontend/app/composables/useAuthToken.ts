export function useAuthToken() {
  const token = useState<string | null>('auth-token', () => null);

  function setToken(value: string | null) {
    token.value = value;
    if (typeof window !== 'undefined') {
      if (value) {
        localStorage.setItem('auth-token', value);
      } else {
        localStorage.removeItem('auth-token');
      }
    }
  }

  if (typeof window !== 'undefined' && token.value === null) {
    const stored = localStorage.getItem('auth-token');
    if (stored) {
      token.value = stored;
    }
  }

  return { token, setToken };
}
