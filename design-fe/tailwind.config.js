/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Lớp nền sáng chính (60%)
        canvas: {
          50: '#FBFAFE',
          100: '#F4F2FB',
          200: '#ECE8F8',
        },
        // Thẻ kính nổi (30%)
        surface: '#FFFFFF',
        ink: {
          DEFAULT: '#231A3A',
          soft: '#5A4E7C',
          mute: '#8B82A6',
        },
        // Tím thương hiệu gradient (10%)
        soul: {
          50: '#F3EFFF',
          100: '#E7E0FF',
          200: '#D0C2FF',
          300: '#B49AFF',
          400: '#9A78FF',
          500: '#7C5CFF',
          600: '#6A4AFF',
          700: '#5533E6',
        },
        orchid: {
          400: '#E183FF',
          500: '#D16EFF',
        },
        // Tông trạng thái cảm xúc
        calm: '#38BDF8',
        heal: '#34D399',
        warm: '#F59E0B',
        blush: '#FB7185',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'sans-serif'],
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      boxShadow: {
        glow: '0 0 32px -6px rgba(124,92,255,0.55)',
        'glow-soft': '0 8px 30px -8px rgba(124,92,255,0.4)',
      },
    },
  },
  plugins: [],
};
