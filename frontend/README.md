# Veno.ai Frontend - React

Interface moderna para o sistema de laudos Veno.ai desenvolvida em React.

## 🚀 Como Rodar

### Pré-requisitos
- Node.js (versão 16 ou superior)
- npm ou yarn

### Instalação

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Certifique-se que o backend Flask está rodando:**
   ```bash
   # Na pasta backend
   python app.py
   ```

3. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm start
   ```

4. **Acesse no navegador:**
   ```
   http://localhost:3000
   ```

## 📁 Estrutura do Projeto

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Layout.jsx          # Layout principal com sidebar
│   │   └── ui/
│   │       └── sidebar.jsx     # Componentes da sidebar
│   │   
│   │   ├── pages/
│   │   │   ├── NovoLaudo.jsx       # Página de criação de laudos
│   │   │   └── LaudosSalvos.jsx    # Página de laudos salvos
│   │   │   
│   │   ├── lib/
│   │   │   └── utils.js           # Utilitários e funções auxiliares
│   │   │   
│   │   ├── App.jsx                # Componente principal
│   │   └── index.js               # Ponto de entrada
│   └── index.css              # Estilos globais
├── package.json
├── tailwind.config.js
└── postcss.config.js
```

## 🎨 Tecnologias Utilizadas

- **React 18** - Biblioteca principal
- **React Router** - Roteamento
- **Tailwind CSS** - Estilização
- **Lucide React** - Ícones
- **Clsx + Tailwind Merge** - Utilitários CSS

## 🔧 Funcionalidades

- ✅ Interface moderna e responsiva
- ✅ Sidebar com navegação
- ✅ Formulário completo para laudos
- ✅ Preview de laudos em tempo real
- ✅ Geração de PDF e TXT
- ✅ Gerenciamento de laudos salvos
- ✅ Design system consistente

## 🌐 Integração com Backend

O frontend se comunica com o backend Flask através das seguintes APIs:

- `POST /api/visualizar-laudo` - Visualizar laudo
- `POST /api/gerar-laudo` - Gerar arquivo PDF/TXT
- `GET /api/opcoes` - Obter opções de veias

## 📱 Responsividade

A interface é totalmente responsiva e funciona em:
- Desktop (sidebar fixa)
- Tablet (sidebar colapsável)
- Mobile (sidebar em overlay)

## 🚀 Deploy

Para fazer deploy em produção:

```bash
npm run build
```

Os arquivos otimizados serão gerados na pasta `build/`. 