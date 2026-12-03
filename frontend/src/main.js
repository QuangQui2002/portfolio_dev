import { createApp } from 'vue';
import App from './App.vue';
import router from './router/index.js';
import { vReveal, vTilt } from './composables/directives.js';

import './styles/style.css';
import './styles/cv-sheet.css';
import './styles/app.css';

createApp(App).use(router).directive('reveal', vReveal).directive('tilt', vTilt).mount('#app');
