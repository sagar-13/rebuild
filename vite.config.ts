import {defineConfig} from 'vite'
import {resolve} from 'node:path'
export default defineConfig({base:'./',build:{rollupOptions:{input:{app:resolve(__dirname,'index.html'),welcome:resolve(__dirname,'welcome.html')}}}})
