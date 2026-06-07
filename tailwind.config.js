module.exports = {
  content: ['./index.html', './*.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          900: '#0f1f3d',
          700: '#17356c',
          500: '#1f5bbf',
          300: '#ff8c00'
        }
      }
    }
  },
  plugins: []
};
