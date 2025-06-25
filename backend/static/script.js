// Dados das veias (idênticos ao Tkinter)
const veiasProfundas = [
    "Veia Femoral Comum", "Veia Femoral Superficial", "Veia Femoral Profunda",
    "Veia Poplítea", "Veias Tibiais posteriores", "Veias Tibiais anteriores",
    "Veias Gastrocnêmicas", "Veias Soleares"
];

const veiasSuperficiais = ["JSF", "Safena Magna", "JSP", "Safena Parva"];

// Opções para os comboboxes
const opcoesProfundas = [
    "pérvia e competente",
    "pérvia e incompetente",
    "não compressível e sem fluxo (sugestivo de trombose)",
    "semi compressível, sugestivo de recanalização parcial"
];

const opcoesSuperficiais = [
    "pérvia e competente",
    "pérvia e insuficiente",
    "não compressível e sem fluxo (trombose)",
    "ausente"
];

const opcoesInicioSafenaMagna = ["JSF", "joelho", "cm acima do joelho", "cm abaixo do joelho"];
const opcoesInicioSafenaParva = ["JSP", "joelho", "cm acima do joelho", "cm abaixo do joelho"];
const opcoesFim = ["joelho", "tornozelo", "cm acima do joelho", "cm abaixo do joelho"];

// Inicialização quando a página carrega
document.addEventListener('DOMContentLoaded', function() {
    inicializarFormulario();
    configurarEventos();
});

function inicializarFormulario() {
    // Criar campos para veias profundas
    criarCamposVeiasProfundas('Direito');
    criarCamposVeiasProfundas('Esquerdo');
    
    // Criar campos para veias superficiais
    criarCamposVeiasSuperficiais('Direito');
    criarCamposVeiasSuperficiais('Esquerdo');
    
    // Configurar eventos dos perfurantes
    configurarPerfurantes('Direito');
    configurarPerfurantes('Esquerdo');
}

function criarCamposVeiasProfundas(lado) {
    const container = document.getElementById(`profundas${lado}`);
    container.innerHTML = '';
    
    veiasProfundas.forEach(veia => {
        const div = document.createElement('div');
        div.className = 'vein-group';
        div.innerHTML = `
            <label class="vein-label">${veia}:</label>
            <select class="form-select" id="profunda_${lado}_${veia.replace(/\s+/g, '_')}" name="profunda_${lado}_${veia.replace(/\s+/g, '_')}">
                ${opcoesProfundas.map(opcao => `<option value="${opcao}">${opcao}</option>`).join('')}
            </select>
        `;
        container.appendChild(div);
    });
}

function criarCamposVeiasSuperficiais(lado) {
    const container = document.getElementById(`superficiais${lado}`);
    container.innerHTML = '';
    
    veiasSuperficiais.forEach(veia => {
        const div = document.createElement('div');
        div.className = 'vein-group';
        div.innerHTML = `
            <label class="vein-label">${veia}:</label>
            <select class="form-select" id="superficial_${lado}_${veia.replace(/\s+/g, '_')}" name="superficial_${lado}_${veia.replace(/\s+/g, '_')}" onchange="onVeiaSuperficialChange('${lado}', '${veia}')">
                ${opcoesSuperficiais.map(opcao => `<option value="${opcao}">${opcao}</option>`).join('')}
            </select>
        `;
        
        // Adicionar campos de diâmetro para Safena Magna e Parva
        if (veia === "Safena Magna" || veia === "Safena Parva") {
            const camposDiv = document.createElement('div');
            camposDiv.id = `campos_${lado}_${veia.replace(/\s+/g, '_')}`;
            camposDiv.className = 'diameter-fields';
            
            if (veia === "Safena Magna") {
                camposDiv.innerHTML = `
                    <div class="diameter-field">
                        <label>Diâmetro - Coxa (mm):</label>
                        <input type="text" class="form-control" id="coxa_${lado}" name="coxa_${lado}">
                    </div>
                    <div class="diameter-field">
                        <label>Diâmetro - Perna (mm):</label>
                        <input type="text" class="form-control" id="perna_${lado}" name="perna_${lado}">
                    </div>
                    <div class="diameter-field">
                        <label>Diâmetro - Tornozelo (mm):</label>
                        <input type="text" class="form-control" id="tornozelo_${lado}" name="tornozelo_${lado}">
                    </div>
                `;
            } else { // Safena Parva
                camposDiv.innerHTML = `
                    <div class="diameter-field">
                        <label>Diâmetro Proximal (mm):</label>
                        <input type="text" class="form-control" id="proximal_${lado}" name="proximal_${lado}">
                    </div>
                    <div class="diameter-field">
                        <label>Diâmetro Distal (mm):</label>
                        <input type="text" class="form-control" id="distal_${lado}" name="distal_${lado}">
                    </div>
                `;
            }
            
            // Campos de segmento
            const segmentoDiv = document.createElement('div');
            segmentoDiv.className = 'segment-fields';
            segmentoDiv.innerHTML = `
                <div class="segment-field">
                    <label>Início da insuficiência:</label>
                    <select class="form-select" id="inicio_${lado}" name="inicio_${lado}">
                        ${(veia === "Safena Magna" ? opcoesInicioSafenaMagna : opcoesInicioSafenaParva).map(opcao => `<option value="${opcao}">${opcao}</option>`).join('')}
                    </select>
                    <input type="text" class="form-control" id="inicio_valor_${lado}" name="inicio_valor_${lado}" placeholder="Valor" style="width: 80px; display: inline-block; margin-left: 10px;">
                </div>
                <div class="segment-field">
                    <label>Término da insuficiência:</label>
                    <select class="form-select" id="fim_${lado}" name="fim_${lado}">
                        ${opcoesFim.map(opcao => `<option value="${opcao}">${opcao}</option>`).join('')}
                    </select>
                    <input type="text" class="form-control" id="fim_valor_${lado}" name="fim_valor_${lado}" placeholder="Valor" style="width: 80px; display: inline-block; margin-left: 10px;">
                </div>
            `;
            
            camposDiv.appendChild(segmentoDiv);
            div.appendChild(camposDiv);
        }
        
        container.appendChild(div);
    });
}

function configurarPerfurantes(lado) {
    const select = document.getElementById(`perfurantes${lado}`);
    const valorInput = document.getElementById(`localPerfValor${lado}`);
    const tipoSelect = document.getElementById(`localPerfTipo${lado}`);
    
    select.addEventListener('change', function() {
        if (this.value === 'incompetentes') {
            valorInput.style.display = 'block';
            tipoSelect.style.display = 'block';
        } else {
            valorInput.style.display = 'none';
            tipoSelect.style.display = 'none';
        }
    });
}

function configurarEventos() {
    // Evento de mudança do membro
    document.getElementById('membro').addEventListener('change', function() {
        const membro = this.value;
        const direito = document.getElementById('membroDireito');
        const esquerdo = document.getElementById('membroEsquerdo');
        
        direito.style.display = 'none';
        esquerdo.style.display = 'none';
        
        if (membro === 'Direito') {
            direito.style.display = 'block';
        } else if (membro === 'Esquerdo') {
            esquerdo.style.display = 'block';
        } else if (membro === 'Ambos') {
            direito.style.display = 'block';
            esquerdo.style.display = 'block';
        }
    });
}

function onVeiaSuperficialChange(lado, veia) {
    const select = document.getElementById(`superficial_${lado}_${veia.replace(/\s+/g, '_')}`);
    const camposDiv = document.getElementById(`campos_${lado}_${veia.replace(/\s+/g, '_')}`);
    
    if (select.value === 'pérvia e insuficiente') {
        camposDiv.style.display = 'block';
    } else {
        camposDiv.style.display = 'none';
    }
}

function coletarDados() {
    const dados = {
        nome: document.getElementById('nome').value,
        data: document.getElementById('data').value,
        membro: document.getElementById('membro').value,
        lados: {}
    };
    
    const membros = [];
    if (dados.membro === 'Direito') membros.push('Direito');
    else if (dados.membro === 'Esquerdo') membros.push('Esquerdo');
    else if (dados.membro === 'Ambos') {
        membros.push('Direito');
        membros.push('Esquerdo');
    }
    
    membros.forEach(lado => {
        dados.lados[lado] = {
            profundas: {},
            superficiais: {},
            segmentos: {},
            perfurantes: {},
            observacoes: document.getElementById(`observacoes${lado}`).value
        };
        
        // Coletar veias profundas
        veiasProfundas.forEach(veia => {
            const id = `profunda_${lado}_${veia.replace(/\s+/g, '_')}`;
            dados.lados[lado].profundas[veia] = document.getElementById(id).value;
        });
        
        // Coletar veias superficiais
        veiasSuperficiais.forEach(veia => {
            const id = `superficial_${lado}_${veia.replace(/\s+/g, '_')}`;
            dados.lados[lado].superficiais[veia] = document.getElementById(id).value;
            
            // Coletar dados dos segmentos se for safena
            if (veia === "Safena Magna" || veia === "Safena Parva") {
                dados.lados[lado].segmentos[veia] = {
                    coxa: document.getElementById(`coxa_${lado}`)?.value || '',
                    perna: document.getElementById(`perna_${lado}`)?.value || '',
                    tornozelo: document.getElementById(`tornozelo_${lado}`)?.value || '',
                    proximal: document.getElementById(`proximal_${lado}`)?.value || '',
                    distal: document.getElementById(`distal_${lado}`)?.value || '',
                    inicio: document.getElementById(`inicio_${lado}`).value,
                    inicio_valor: document.getElementById(`inicio_valor_${lado}`).value,
                    fim: document.getElementById(`fim_${lado}`).value,
                    fim_valor: document.getElementById(`fim_valor_${lado}`).value
                };
            }
        });
        
        // Coletar perfurantes
        dados.lados[lado].perfurantes = {
            status: document.getElementById(`perfurantes${lado}`).value,
            valor: document.getElementById(`localPerfValor${lado}`).value,
            tipo: document.getElementById(`localPerfTipo${lado}`).value
        };
    });
    
    return dados;
}

function mostrarAlerta(mensagem, tipo = 'danger') {
    const alertsDiv = document.getElementById('alerts');
    const alert = document.createElement('div');
    alert.className = `alert alert-${tipo} alert-dismissible fade show`;
    alert.innerHTML = `
        ${mensagem}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    alertsDiv.appendChild(alert);
    
    // Remover alerta após 5 segundos
    setTimeout(() => {
        alert.remove();
    }, 5000);
}

function mostrarLoading(mostrar = true) {
    document.getElementById('loading').style.display = mostrar ? 'block' : 'none';
}

async function visualizarLaudo() {
    const dados = coletarDados();
    
    if (!dados.nome || !dados.data || !dados.membro) {
        mostrarAlerta('Por favor, preencha todos os campos obrigatórios.');
        return;
    }
    
    mostrarLoading(true);
    
    try {
        const response = await fetch('/api/visualizar-laudo', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(dados)
        });
        
        const result = await response.json();
        
        if (result.status === 'sucesso') {
            document.getElementById('previewContent').textContent = result.laudo;
            const modal = new bootstrap.Modal(document.getElementById('previewModal'));
            modal.show();
        } else {
            mostrarAlerta(result.mensagem || 'Erro ao gerar preview do laudo.');
        }
    } catch (error) {
        mostrarAlerta('Erro de conexão. Verifique se o servidor está rodando.');
        console.error('Erro:', error);
    } finally {
        mostrarLoading(false);
    }
}

async function gerarLaudo(filetype) {
    const dados = coletarDados();
    
    if (!dados.nome || !dados.data || !dados.membro) {
        mostrarAlerta('Por favor, preencha todos os campos obrigatórios.');
        return;
    }
    
    mostrarLoading(true);
    
    try {
        const response = await fetch('/api/gerar-laudo', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({...dados, filetype})
        });
        
        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `laudo_venoso.${filetype}`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            
            mostrarAlerta(`Laudo ${filetype.toUpperCase()} gerado com sucesso!`, 'success');
        } else {
            const result = await response.json();
            mostrarAlerta(result.mensagem || 'Erro ao gerar laudo.');
        }
    } catch (error) {
        mostrarAlerta('Erro de conexão. Verifique se o servidor está rodando.');
        console.error('Erro:', error);
    } finally {
        mostrarLoading(false);
    }
} 