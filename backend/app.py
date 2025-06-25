from flask import Flask, request, jsonify, send_file, send_from_directory, render_template_string
from flask_cors import CORS
from fpdf import FPDF
import os
import tempfile
import json

app = Flask(__name__, static_folder='static')
CORS(app)

# ===== Estrutura de dados idêntica ao Tkinter =====
veias_profundas_list = [
    "Veia Femoral Comum", "Veia Femoral Superficial", "Veia Femoral Profunda",
    "Veia Poplítea", "Veias Tibiais posteriores", "Veias Tibiais anteriores",
    "Veias Gastrocnêmicas", "Veias Soleares"
]

veias_superficiais_list = ["JSF", "Safena Magna", "JSP", "Safena Parva"]

def gerar_conclusao_por_side(side_data):
    """
    Função idêntica à do Tkinter para gerar conclusão por lado
    """
    conclusoes = []
    profundos = side_data.get('profundas', {})
    superficiais = side_data.get('superficiais', {})
    segmentos = side_data.get('segmentos', {})
    perfurante = side_data.get('perfurantes', {}).get('status', '').strip()
    local_perf = side_data.get('perfurantes', {}).get('localizacao', '').strip()

    # Profundas
    if any("não compressível" in profundos.get(v, '') for v in profundos):
        conclusoes.append("Trombose venosa profunda")
    if any("semi compressível" in profundos.get(v, '') for v in profundos):
        conclusoes.append("Sinais de recanalização parcial do sistema venoso profundo")
    if any("incompetente" in profundos.get(v, '') for v in profundos):
        conclusoes.append("Insuficiência de sistema venoso profundo")

    # Superficiais (Safena Magna/Parva)
    for veia in ["Safena Magna", "Safena Parva"]:
        if superficiais.get(veia, '') == "pérvia e insuficiente":
            segmento_data = segmentos.get(veia, {})
            ini = segmento_data.get('inicio', '').strip()
            fim = segmento_data.get('fim', '').strip()
            ini_val = segmento_data.get('inicio_valor', '').strip()
            fim_val = segmento_data.get('fim_valor', '').strip()
            ini_fmt = f"{ini_val} {ini}" if "cm" in ini and ini_val else ini
            fim_fmt = f"{fim_val} {fim}" if "cm" in fim and fim_val else fim

            if ("JSF" in ini_fmt and "tornozelo" in fim_fmt) or ("JSP" in ini_fmt and "tornozelo" in fim_fmt):
                conclusoes.append(f"Insuficiência total da {veia.lower()}")
            elif "joelho" in ini_fmt and "tornozelo" in fim_fmt:
                conclusoes.append(f"Insuficiência parcial da {veia.lower()}")
            elif "joelho" in ini_fmt and "joelho" in fim_fmt:
                conclusoes.append(f"Insuficiência segmentar da {veia.lower()}")

    # Trombo/flebite
    if superficiais.get("Safena Magna", '') == "não compressível e sem fluxo (trombose)":
        conclusoes.append("Tromboflebite da safena magna")
    if superficiais.get("Safena Parva", '') == "não compressível e sem fluxo (trombose)":
        conclusoes.append("Tromboflebite da safena parva")

    # Junções
    if superficiais.get("JSF", '') == "pérvia e insuficiente":
        conclusoes.append("Incompetência da junção safeno-femoral (JSF)")
    if superficiais.get("JSP", '') == "pérvia e insuficiente":
        conclusoes.append("Incompetência da junção safeno-poplítea (JSP)")

    # Perfurantes
    if perfurante == "incompetentes":
        if local_perf.strip():
            conclusoes.append(f"Insuficiência de veias perfurantes ({local_perf})")
        else:
            conclusoes.append("Insuficiência de veias perfurantes")

    if not conclusoes:
        return "- Ausência de refluxo venoso nos territórios estudados."
    return "- " + "\n- ".join(conclusoes)

def build_laudo_blocks(data):
    """
    Função idêntica à do Tkinter para montar blocos do laudo
    """
    nome = data.get('nome', '').strip()
    data_exame = data.get('data', '').strip()
    membro = data.get('membro', '').strip()

    if membro not in ["Direito", "Esquerdo", "Ambos"]:
        return None, "Selecione o membro avaliado."

    blocks = []
    sides = (
        ["Direito"] if membro == "Direito" else
        ["Esquerdo"] if membro == "Esquerdo" else
        ["Direito", "Esquerdo"]
    )

    for side in sides:
        side_data = data.get('lados', {}).get(side, {})
        
        # Monta o bloco para este lado
        lines = []
        lines.append(f"PACIENTE: {nome}")
        lines.append(f"DATA: {data_exame}")
        lines.append(f"DOPPLER VENOSO DE MEMBRO INFERIOR {side.upper()}")
        lines.append("")  # espaço antes de "Sistema Venoso Profundo"
        lines.append("Sistema Venoso Profundo:")
        
        profundas = side_data.get('profundas', {})
        for veia in veias_profundas_list:
            lines.append(f"- {veia}: {profundas.get(veia, '')}")

        lines.append("")  # espaço antes de "Sistema Venoso Superficial"
        lines.append("Sistema Venoso Superficial:")
        
        superficiais = side_data.get('superficiais', {})
        segmentos = side_data.get('segmentos', {})
        for veia in veias_superficiais_list:
            lines.append(f"- {veia}: {superficiais.get(veia, '')}")
            if veia in ["Safena Magna", "Safena Parva"] and superficiais.get(veia, '') == "pérvia e insuficiente":
                campos = segmentos.get(veia, {})
                if veia == "Safena Magna":
                    lines.append(f"  > Diâmetro - Coxa: {campos.get('coxa', '')} mm")
                    lines.append(f"  > Diâmetro - Perna: {campos.get('perna', '')} mm")
                    lines.append(f"  > Diâmetro - Tornozelo: {campos.get('tornozelo', '')} mm")
                elif veia == "Safena Parva":
                    lines.append(f"  > Diâmetro Proximal: {campos.get('proximal', '')} mm")
                    lines.append(f"  > Diâmetro Distal: {campos.get('distal', '')} mm")
                lines.append(f"  > Segmento insuficiente: de {campos.get('inicio_valor', '')} {campos.get('inicio', '')} até {campos.get('fim_valor', '')} {campos.get('fim', '')}")

        lines.append("")  # espaço antes de "Veias Perfurantes"
        perfurantes = side_data.get('perfurantes', {})
        lines.append(f"Veias Perfurantes: {perfurantes.get('status', '')}")
        if perfurantes.get('status', '') == "incompetentes":
            loc = f"{perfurantes.get('valor', '')} {perfurantes.get('tipo', '')}"
            if loc.strip():
                lines.append(f"  > Localização: {loc}")

        obs = side_data.get('observacoes', '').strip()
        if obs:
            lines.append("")
            lines.append(f"Observações ({side}):")
            lines.append(obs)

        # Conclusão
        lines.append("")
        lines.append("CONCLUSÃO:")
        lines.append(gerar_conclusao_por_side(side_data))

        # Junta linhas com "\n"
        block_text = "\n".join(lines)
        blocks.append(block_text)

    return blocks, None

def gerar_txt(blocks):
    """Gera arquivo TXT temporário"""
    temp_txt = tempfile.NamedTemporaryFile(delete=False, suffix='.txt', mode='w', encoding='utf-8')
    for i, bloco in enumerate(blocks):
        temp_txt.write(bloco)
        if i < len(blocks) - 1:
            temp_txt.write('\n\n')
    temp_txt.close()
    return temp_txt.name

def gerar_pdf(blocks):
    """Gera arquivo PDF temporário"""
    temp_pdf = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
    pdf = FPDF()
    pdf.set_auto_page_break(auto=True, margin=15)
    
    for bloco in blocks:
        pdf.add_page()
        for line in bloco.splitlines():
            # Formata negrito/normal conforme prefixo (idêntico ao Tkinter)
            if line.startswith("PACIENTE:"):
                pdf.set_font("Arial", style="B", size=11)
                pdf.multi_cell(0, 8, line)
            elif line.startswith("DATA:"):
                pdf.set_font("Arial", style="", size=11)
                pdf.multi_cell(0, 8, line)
            elif line.startswith("DOPPLER VENOSO"):
                pdf.set_font("Arial", style="B", size=11)
                pdf.multi_cell(0, 8, line)
            elif line.startswith("Sistema Venoso Profundo"):
                pdf.set_font("Arial", style="B", size=11)
                pdf.multi_cell(0, 8, line)
            elif line.startswith("Sistema Venoso Superficial"):
                pdf.set_font("Arial", style="B", size=11)
                pdf.multi_cell(0, 8, line)
            elif line.startswith("CONCLUSÃO:"):
                pdf.set_font("Arial", style="B", size=11)
                pdf.multi_cell(0, 8, line)
            else:
                pdf.set_font("Arial", style="", size=11)
                pdf.multi_cell(0, 8, line)
    
    pdf.output(temp_pdf.name)
    return temp_pdf.name

@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')

@app.route('/<path:path>')
def static_proxy(path):
    return send_from_directory(app.static_folder, path)

@app.route('/api/visualizar-laudo', methods=['POST'])
def visualizar_laudo():
    """Endpoint para visualizar laudo antes de salvar"""
    data = request.json
    blocks, erro = build_laudo_blocks(data)
    
    if erro:
        return jsonify({'status': 'erro', 'mensagem': erro}), 400
    
    # Junta todos os blocos separando por duas quebras de linha
    full_text = "\n\n".join(blocks)
    
    return jsonify({
        'status': 'sucesso',
        'laudo': full_text
    })

@app.route('/api/gerar-laudo', methods=['POST'])
def gerar_laudo():
    """Endpoint para gerar e baixar laudo"""
    data = request.json
    blocks, erro = build_laudo_blocks(data)
    
    if erro:
        return jsonify({'status': 'erro', 'mensagem': erro}), 400
    
    filetype = data.get('filetype', 'pdf')
    
    if filetype == 'txt':
        txt_path = gerar_txt(blocks)
        return send_file(txt_path, as_attachment=True, download_name='laudo_venoso.txt')
    else:
        pdf_path = gerar_pdf(blocks)
        return send_file(pdf_path, as_attachment=True, download_name='laudo_venoso.pdf')

@app.route('/api/opcoes', methods=['GET'])
def get_opcoes():
    """Retorna as opções disponíveis para os comboboxes"""
    return jsonify({
        'veias_profundas': veias_profundas_list,
        'veias_superficiais': veias_superficiais_list,
        'opcoes_profundas': [
            "pérvia e competente",
            "pérvia e incompetente", 
            "não compressível e sem fluxo (sugestivo de trombose)",
            "semi compressível, sugestivo de recanalização parcial"
        ],
        'opcoes_superficiais': [
            "pérvia e competente",
            "pérvia e insuficiente",
            "não compressível e sem fluxo (trombose)",
            "ausente"
        ],
        'opcoes_perfurantes': ["competentes", "incompetentes"],
        'opcoes_inicio_safena_magna': ["JSF", "joelho", "cm acima do joelho", "cm abaixo do joelho"],
        'opcoes_inicio_safena_parva': ["JSP", "joelho", "cm acima do joelho", "cm abaixo do joelho"],
        'opcoes_fim': ["joelho", "tornozelo", "cm acima do joelho", "cm abaixo do joelho"],
        'opcoes_local_perfurante': ["cm acima do joelho", "cm abaixo do joelho", "cm acima da linha plantar"]
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True) 