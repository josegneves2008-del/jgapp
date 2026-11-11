// Configuração do Tailwind compilado localmente (substitui o Tailwind via CDN).
// As cores são as mesmas que estavam em `tailwind.config` no index.html.
// Depois de mudar classes em index.html ou js/, correr: npm run build:css
module.exports = {
  content: ['./index.html', './js/**/*.js'],
  theme: {
    extend: {
      colors: {
        primary: '#9482bd',
        secondary: '#82b7d5',
        'primary-container': '#e8e0f5',
        'secondary-container': '#d1e7f0',
        'on-primary': '#ffffff',
        'on-secondary': '#ffffff',
        'interaction-grave': '#d32f2f',
        'interaction-ligeira': '#f9a825',
        'interaction-moderada': '#2e7d32',
      },
    },
  },
  plugins: [],
};
