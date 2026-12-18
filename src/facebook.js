const APP_ID = import.meta.env.VITE_FB_APP_ID;
const API_VERSION = 'v21.0';

let sdkPromise = null;

export function loadFacebookSDK() {
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise((resolve, reject) => {
    if (!APP_ID) {
      sdkPromise = null;
      return reject(new Error('VITE_FB_APP_ID não está definido no ficheiro .env. Reinicie o "npm run dev" depois de o editar.'));
    }
    if (window.FB) return resolve(window.FB);

    window.fbAsyncInit = () => {
      window.FB.init({ appId: APP_ID, cookie: true, xfbml: false, version: API_VERSION });
      resolve(window.FB);
    };

    const script = document.createElement('script');
    script.id = 'facebook-jssdk';
    script.src = 'https://connect.facebook.net/pt_PT/sdk.js';
    script.async = true;
    script.defer = true;
    script.crossOrigin = 'anonymous';
    script.onerror = () => {
      sdkPromise = null;
      reject(new Error('Não foi possível carregar o SDK do Facebook. Verifique a ligação ou o bloqueador de anúncios.'));
    };
    document.body.appendChild(script);
  });

  return sdkPromise;
}

export async function getLoginStatus() {
  const FB = await loadFacebookSDK();
  return new Promise((resolve) => {
    FB.getLoginStatus((response) => resolve(response), true);
  });
}

export async function login(scope = 'public_profile,email') {
  const FB = await loadFacebookSDK();
  return new Promise((resolve, reject) => {
    FB.login(
      (response) => {
        if (response.status === 'connected') resolve(response.authResponse);
        else reject(new Error('Login cancelado ou não autorizado.'));
      },
      { scope, return_scopes: true }
    );
  });
}

export async function getProfile() {
  const FB = await loadFacebookSDK();
  return new Promise((resolve, reject) => {
    FB.api('/me', { fields: 'id,name,email,picture.width(200).height(200)' }, (response) => {
      if (!response || response.error) {
        reject(new Error(response?.error?.message || 'Não foi possível obter o perfil.'));
      } else {
        resolve({
          id: response.id,
          name: response.name,
          email: response.email || null,
          picture: response.picture?.data?.url || null,
        });
      }
    });
  });
}

export async function logout() {
  const FB = await loadFacebookSDK();
  return new Promise((resolve) => {
    FB.getLoginStatus((response) => {
      if (response.status === 'connected') FB.logout(() => resolve());
      else resolve();
    });
  });
}
