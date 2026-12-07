import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        react({
            babel: {
                plugins: [['babel-plugin-react-compiler']],
            },
        }),
        tailwindcss(),
    ],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, 'src'),  // ← вот это и есть @
        },
    },
    server: {
        host: '0.0.0.0',
        port: 5173,
        watch: {
            usePolling: true,
        },
        allowedHosts: [
            'kuda.ru',
            'www.kuda.ru',
            'api.kuda.ru',
            'localhost',
        ],
        proxy: {
            '/api': {
                target: 'http://django:8000',
                changeOrigin: true,
                secure: false,
            },
        },
    },
})
