# Gerador de Laudo Venoso - Aplicação Web

Sistema completo para geração de laudos de Doppler Venoso, transformado do programa Tkinter original para uma aplicação web moderna.

## 🚀 Funcionalidades

- ✅ Interface web responsiva (funciona em notebook e celular)
- ✅ Todos os campos do programa Tkinter original
- ✅ Geração automática de conclusões
- ✅ Preview do laudo antes de baixar
- ✅ Download em PDF e TXT
- ✅ Campos dinâmicos para safenas (diâmetros e segmentos)
- ✅ Validações completas
- ✅ Interface moderna e intuitiva

## 📋 Pré-requisitos

- Python 3.8 ou superior
- pip (gerenciador de pacotes Python)

## 🛠️ Instalação

1. **Clone ou baixe o projeto**
2. **Instale as dependências:**
   ```bash
   cd veno.ai/backend
   pip install -r requirements.txt
   ```

## 🚀 Como Executar

1. **Inicie o servidor:**
   ```bash
   cd veno.ai/backend
   python app.py
   ```

2. **Acesse no navegador:**
   ```
   http://localhost:5000
   ```

## 📱 Como Usar

1. **Preencha os dados do paciente:**
   - Nome
   - Data do exame
   - Membro avaliado (Direito/Esquerdo/Ambos)

2. **Configure as veias:**
   - **Sistema Venoso Profundo:** Selecione o status de cada veia
   - **Sistema Venoso Superficial:** Configure JSF, Safena Magna, JSP, Safena Parva
   - **Campos de diâmetro:** Aparecem automaticamente quando seleciona "pérvia e insuficiente"
   - **Segmentos:** Configure início e fim da insuficiência

3. **Veias Perfurantes:**
   - Selecione se são competentes ou incompetentes
   - Se incompetentes, informe a localização

4. **Observações:** Adicione observações adicionais se necessário

5. **Geração do Laudo:**
   - **Visualizar:** Veja o laudo antes de baixar
   - **Baixar PDF:** Gera arquivo PDF formatado
   - **Baixar TXT:** Gera arquivo de texto simples

## 🏗️ Estrutura do Projeto

```
veno.ai/
├── backend/
│   ├── app.py              # Servidor Flask
│   ├── requirements.txt    # Dependências Python
│   └── static/
│       ├── index.html      # Interface principal
│       └── script.js       # Lógica do frontend
└── README.md              # Este arquivo
```

## 🔧 Tecnologias Utilizadas

- **Backend:** Flask (Python)
- **Frontend:** HTML5, CSS3, JavaScript, Bootstrap 5
- **PDF:** FPDF
- **CORS:** Flask-CORS

## 📄 Formato dos Laudos

### TXT
- Texto simples com formatação
- Cada lado em bloco separado
- Conclusões automáticas baseadas nos dados

### PDF
- Formatação profissional
- Títulos em negrito
- Cada lado em página separada
- Fonte Arial, tamanho 11

## 🎯 Lógica de Conclusões

O sistema gera conclusões automaticamente baseado em:

- **Trombose venosa profunda:** Se alguma veia profunda está "não compressível"
- **Recanalização:** Se alguma veia profunda está "semi compressível"
- **Insuficiência profunda:** Se alguma veia profunda está "incompetente"
- **Safenas:** Insuficiência total/parcial/segmentar baseada nos segmentos
- **Tromboflebite:** Se safena está "não compressível e sem fluxo"
- **Junções:** Incompetência de JSF/JSP
- **Perfurantes:** Insuficiência com localização
- **Ausência de refluxo:** Se nenhuma alteração foi encontrada

## 🔮 Próximos Passos

- [ ] Deploy na nuvem
- [ ] PWA para instalação no celular
- [ ] App nativo com Electron/Capacitor
- [ ] Sistema de usuários
- [ ] Banco de dados para histórico

## 🐛 Solução de Problemas

### Erro de conexão
- Verifique se o servidor está rodando
- Confirme se a porta 5000 não está sendo usada
- Tente acessar `http://127.0.0.1:5000`

### Erro de dependências
- Execute: `pip install -r requirements.txt`
- Verifique se o Python está na versão 3.8+

### Erro de PDF
- Verifique se o FPDF está instalado corretamente
- Tente gerar TXT primeiro para testar

## 📞 Suporte

Para dúvidas ou problemas, verifique:
1. Se todas as dependências estão instaladas
2. Se o servidor está rodando corretamente
3. Se o navegador está atualizado

---

**Desenvolvido com ❤️ para facilitar a geração de laudos venosos** 