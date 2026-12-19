import firebaseConfig from '../config/firebase.js';
import createFirebaseGateways from '../core/firebase/createFirebaseGateways.js';
import startApp from './startApp.js';

startApp({ root: document.querySelector('#app'), gateways: createFirebaseGateways(firebaseConfig) });
