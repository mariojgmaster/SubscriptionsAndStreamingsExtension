import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'


export default defineConfig({
	plugins: [react()],
	build: {
		rollupOptions: {
			input: {
				background: 'src/background/index.ts',
				popup: 'src/popup/index.html',
				options: 'src/options/index.html'
			},
			output: {
				entryFileNames: (chunk) => {
					// mantém paths previsíveis para o manifest
					if (chunk.name === 'background') return 'src/background/index.js'
					return 'assets/[name]-[hash].js'
				},
				chunkFileNames: 'assets/[name]-[hash].js',
				assetFileNames: 'assets/[name]-[hash][extname]'
			}
		}
	}
})
