import React, { useState } from "react";
import { FileText, Download, Eye, Save } from "lucide-react";

export default function NovoLaudo() {
  const [formData, setFormData] = useState({
    nome: "",
    data: "",
    membro: "",
    lados: {
      Direito: {
        profundas: {},
        superficiais: {},
        segmentos: {},
        perfurantes: { status: "", localizacao: "" },
        observacoes: ""
      },
      Esquerdo: {
        profundas: {},
        superficiais: {},
        segmentos: {},
        perfurantes: { status: "", localizacao: "" },
        observacoes: ""
      }
    }
  });

  const [loading, setLoading] = useState(false);
  const [laudoPreview, setLaudoPreview] = useState(null);

  const veias_profundas = [
    "Veia Femoral Comum",
    "Veia Femoral Superficial", 
    "Veia Femoral Profunda",
    "Veia Poplítea",
    "Veias Tibiais Posteriores",
    "Veias Tibiais Anteriores",
    "Veias Gastrocnêmicas",
    "Veias Soleares"
  ];

  const veias_superficiais = [
    "JSF (Junção Safeno-Femoral)",
    "Safena Magna",
    "JSP (Junção Safeno-Poplítea)", 
    "Safena Parva"
  ];

  const opcoes_veias = [
    "Compressível e pérvia",
    "Não compressível",
    "Semi-compressível",
    "Pérvia e insuficiente",
    "Não compressível e sem fluxo (trombose)"
  ];

  const opcoes_profundas = [
    "pérvia e competente",
    "pérvia e incompetente", 
    "não compressível e sem fluxo (sugestivo de trombose)",
    "semi compressível, sugestivo de recanalização parcial"
  ];

  const opcoes_superficiais = [
    "pérvia e competente",
    "pérvia e insuficiente",
    "não compressível e sem fluxo (trombose)",
    "ausente"
  ];

  const handleInputChange = (path, value) => {
    const keys = path.split('.');
    setFormData(prev => {
      const newData = { ...prev };
      let current = newData;
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      return newData;
    });
  };

  const handleVeiaChange = (lado, tipo, veia, valor) => {
    setFormData(prev => ({
      ...prev,
      lados: {
        ...prev.lados,
        [lado]: {
          ...prev.lados[lado],
          [tipo]: {
            ...prev.lados[lado][tipo],
            [veia]: valor
          }
        }
      }
    }));
  };

  const handleSegmentoChange = (lado, veia, campo, valor) => {
    setFormData(prev => ({
      ...prev,
      lados: {
        ...prev.lados,
        [lado]: {
          ...prev.lados[lado],
          segmentos: {
            ...prev.lados[lado].segmentos,
            [veia]: {
              ...prev.lados[lado].segmentos[veia],
              [campo]: valor
            }
          }
        }
      }
    }));
  };

  const gerar_conclusao_por_side = (side_data) => {
    const conclusoes = [];
    const profundos = side_data.profundas || {};
    const superficiais = side_data.superficiais || {};
    const segmentos = side_data.segmentos || {};
    const perfurante = side_data.perfurantes?.status || "";
    const local_perf = side_data.perfurantes?.localizacao || "";

    // Profundas
    if (Object.values(profundos).some(v => v && v.includes("não compressível"))) {
      conclusoes.push("Trombose venosa profunda");
    }
    if (Object.values(profundos).some(v => v && v.includes("semi compressível"))) {
      conclusoes.push("Sinais de recanalização parcial do sistema venoso profundo");
    }
    if (Object.values(profundos).some(v => v && v.includes("incompetente"))) {
      conclusoes.push("Insuficiência de sistema venoso profundo");
    }

    // Superficiais (Safena Magna/Parva)
    for (const veia of ["Safena Magna", "Safena Parva"]) {
      if (superficiais[veia] === "pérvia e insuficiente") {
        const segmento_data = segmentos[veia] || {};
        const ini = segmento_data.inicio || "";
        const fim = segmento_data.fim || "";
        const ini_val = segmento_data.inicio_valor || "";
        const fim_val = segmento_data.fim_valor || "";
        const ini_fmt = ini_val && ini.includes("cm") ? `${ini_val} ${ini}` : ini;
        const fim_fmt = fim_val && fim.includes("cm") ? `${fim_val} ${fim}` : fim;

        if ((ini_fmt.includes("JSF") && fim_fmt.includes("tornozelo")) || 
            (ini_fmt.includes("JSP") && fim_fmt.includes("tornozelo"))) {
          conclusoes.push(`Insuficiência total da ${veia.toLowerCase()}`);
        } else if (ini_fmt.includes("joelho") && fim_fmt.includes("tornozelo")) {
          conclusoes.push(`Insuficiência parcial da ${veia.toLowerCase()}`);
        } else if (ini_fmt.includes("joelho") && fim_fmt.includes("joelho")) {
          conclusoes.push(`Insuficiência segmentar da ${veia.toLowerCase()}`);
        }
      }
    }

    // Trombo/flebite
    if (superficiais["Safena Magna"] === "não compressível e sem fluxo (trombose)") {
      conclusoes.push("Tromboflebite da safena magna");
    }
    if (superficiais["Safena Parva"] === "não compressível e sem fluxo (trombose)") {
      conclusoes.push("Tromboflebite da safena parva");
    }

    // Junções
    if (superficiais["JSF"] === "pérvia e insuficiente") {
      conclusoes.push("Incompetência da junção safeno-femoral (JSF)");
    }
    if (superficiais["JSP"] === "pérvia e insuficiente") {
      conclusoes.push("Incompetência da junção safeno-poplítea (JSP)");
    }

    // Perfurantes
    if (perfurante === "incompetentes") {
      if (local_perf.trim()) {
        conclusoes.push(`Insuficiência de veias perfurantes (${local_perf})`);
      } else {
        conclusoes.push("Insuficiência de veias perfurantes");
      }
    }

    if (conclusoes.length === 0) {
      return "- Ausência de refluxo venoso nos territórios estudados.";
    }
    return "- " + "\n- ".join(conclusoes);
  };

  const build_laudo_blocks = () => {
    const nome = formData.nome.trim();
    const data = formData.data.trim();
    const membro = formData.membro.trim();

    if (!["Direito", "Esquerdo", "Ambos"].includes(membro)) {
      return [null, "Selecione o membro avaliado."];
    }

    const blocks = [];
    const sides = membro === "Direito" ? ["Direito"] : 
                  membro === "Esquerdo" ? ["Esquerdo"] : 
                  ["Direito", "Esquerdo"];

    for (const side of sides) {
      const side_data = formData.lados[side];
      const lines = [];
      
      lines.push(`PACIENTE: ${nome}`);
      lines.push(`DATA: ${data}`);
      lines.push(`DOPPLER VENOSO DE MEMBRO INFERIOR ${side.toUpperCase()}`);
      lines.push("");
      lines.push("Sistema Venoso Profundo:");
      
      for (const veia of veias_profundas) {
        lines.push(`- ${veia}: ${side_data.profundas[veia] || ""}`);
      }

      lines.push("");
      lines.push("Sistema Venoso Superficial:");
      
      for (const veia of veias_superficiais) {
        lines.push(`- ${veia}: ${side_data.superficiais[veia] || ""}`);
        
        if (veia === "Safena Magna" && side_data.superficiais[veia] === "pérvia e insuficiente") {
          const campos = side_data.segmentos[veia] || {};
          lines.push(`  > Diâmetro - Coxa: ${campos.coxa || ""} mm`);
          lines.push(`  > Diâmetro - Perna: ${campos.perna || ""} mm`);
          lines.push(`  > Diâmetro - Tornozelo: ${campos.tornozelo || ""} mm`);
          lines.push(`  > Segmento insuficiente: de ${campos.inicio_valor || ""} ${campos.inicio || ""} até ${campos.fim_valor || ""} ${campos.fim || ""}`);
        } else if (veia === "Safena Parva" && side_data.superficiais[veia] === "pérvia e insuficiente") {
          const campos = side_data.segmentos[veia] || {};
          lines.push(`  > Diâmetro Proximal: ${campos.proximal || ""} mm`);
          lines.push(`  > Diâmetro Distal: ${campos.distal || ""} mm`);
          lines.push(`  > Segmento insuficiente: de ${campos.inicio_valor || ""} ${campos.inicio || ""} até ${campos.fim_valor || ""} ${campos.fim || ""}`);
        }
      }

      lines.push("");
      lines.push(`Veias Perfurantes: ${side_data.perfurantes.status || ""}`);
      if (side_data.perfurantes.status === "incompetentes" && side_data.perfurantes.localizacao) {
        lines.push(`  > Localização: ${side_data.perfurantes.localizacao}`);
      }

      if (side_data.observacoes.trim()) {
        lines.push("");
        lines.push(`Observações (${side}):`);
        lines.push(side_data.observacoes);
      }

      lines.push("");
      lines.push("CONCLUSÃO:");
      lines.push(gerar_conclusao_por_side(side_data));

      blocks.push(lines.join("\n"));
    }

    return [blocks, null];
  };

  const visualizarLaudo = async () => {
    const [blocks, erro] = build_laudo_blocks();
    if (erro) {
      alert(erro);
      return;
    }

    setLaudoPreview(blocks.join("\n\n"));
  };

  const gerarLaudo = async (tipo) => {
    const [blocks, erro] = build_laudo_blocks();
    if (erro) {
      alert(erro);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/gerar-laudo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          ...formData, 
          tipo,
          blocks: blocks 
        })
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `laudo_${formData.nome}_${formData.data}.${tipo}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Erro ao gerar laudo:', error);
      alert('Erro ao gerar laudo. Verifique se o backend está rodando.');
    }
    setLoading(false);
  };

  const membros = formData.membro === "Ambos" ? ["Direito", "Esquerdo"] : 
                  formData.membro ? [formData.membro] : [];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-blue-900 mb-2">Gerador de Laudo Venoso</h1>
        <p className="text-blue-600">Sistema completo para geração de laudos de Doppler Venoso</p>
      </div>

      {/* Dados Básicos */}
      <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-6 mb-6">
        <h2 className="text-xl font-semibold text-blue-900 mb-4">Dados do Paciente</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nome do Paciente
            </label>
            <input
              type="text"
              value={formData.nome}
              onChange={(e) => handleInputChange('nome', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Nome completo"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Data (dd/mm/aaaa)
            </label>
            <input
              type="date"
              value={formData.data}
              onChange={(e) => handleInputChange('data', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Membro Avaliado
            </label>
            <select
              value={formData.membro}
              onChange={(e) => handleInputChange('membro', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Selecione...</option>
              <option value="Direito">Direito</option>
              <option value="Esquerdo">Esquerdo</option>
              <option value="Ambos">Ambos</option>
            </select>
          </div>
        </div>
      </div>

      {/* Avaliação por Membro */}
      {membros.map(lado => (
        <div key={lado} className="bg-white rounded-xl shadow-sm border border-blue-100 p-6 mb-6">
          <h2 className="text-xl font-semibold text-blue-900 mb-4 border-b border-blue-200 pb-2">
            MEMBRO INFERIOR {lado.toUpperCase()}
          </h2>

          {/* Sistema Venoso Profundo */}
          <div className="mb-8">
            <h3 className="text-lg font-medium text-blue-800 mb-4 border-b border-blue-200 pb-2">
              Sistema Venoso Profundo
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {veias_profundas.map(veia => (
                <div key={veia} className="bg-gray-50 p-4 rounded-lg">
                  <label className="block text-sm font-semibold text-gray-800 mb-2">
                    {veia}
                  </label>
                  <select
                    value={formData.lados[lado].profundas[veia] || ""}
                    onChange={(e) => handleVeiaChange(lado, 'profundas', veia, e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                  >
                    <option value="">Selecione o status...</option>
                    {opcoes_profundas.map(opcao => (
                      <option key={opcao} value={opcao}>{opcao}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          {/* Sistema Venoso Superficial */}
          <div className="mb-8">
            <h3 className="text-lg font-medium text-blue-800 mb-4 border-b border-blue-200 pb-2">
              Sistema Venoso Superficial
            </h3>
            <div className="space-y-6">
              {veias_superficiais.map(veia => (
                <div key={veia} className="bg-gray-50 p-4 rounded-lg">
                  <label className="block text-sm font-semibold text-gray-800 mb-2">
                    {veia}
                  </label>
                  <select
                    value={formData.lados[lado].superficiais[veia] || ""}
                    onChange={(e) => handleVeiaChange(lado, 'superficiais', veia, e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white mb-4"
                  >
                    <option value="">Selecione o status...</option>
                    {opcoes_superficiais.map(opcao => (
                      <option key={opcao} value={opcao}>{opcao}</option>
                    ))}
                  </select>

                  {/* Campos específicos para Safena Magna/Parva */}
                  {veia === "Safena Magna" && formData.lados[lado].superficiais[veia] === "pérvia e insuficiente" && (
                    <div className="mt-4 space-y-3">
                      <h4 className="font-medium text-gray-700">Diâmetros (mm):</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">Coxa</label>
                          <input
                            type="text"
                            value={formData.lados[lado].segmentos[veia]?.coxa || ""}
                            onChange={(e) => handleSegmentoChange(lado, veia, 'coxa', e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                            placeholder="mm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">Perna</label>
                          <input
                            type="text"
                            value={formData.lados[lado].segmentos[veia]?.perna || ""}
                            onChange={(e) => handleSegmentoChange(lado, veia, 'perna', e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                            placeholder="mm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">Tornozelo</label>
                          <input
                            type="text"
                            value={formData.lados[lado].segmentos[veia]?.tornozelo || ""}
                            onChange={(e) => handleSegmentoChange(lado, veia, 'tornozelo', e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                            placeholder="mm"
                          />
                        </div>
                      </div>
                      
                      <h4 className="font-medium text-gray-700 mt-4">Segmento Insuficiente:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">Início</label>
                          <div className="flex gap-2">
                            <select
                              value={formData.lados[lado].segmentos[veia]?.inicio || ""}
                              onChange={(e) => handleSegmentoChange(lado, veia, 'inicio', e.target.value)}
                              className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                            >
                              <option value="">Selecione...</option>
                              <option value="JSF">JSF</option>
                              <option value="joelho">joelho</option>
                              <option value="cm acima do joelho">cm acima do joelho</option>
                              <option value="cm abaixo do joelho">cm abaixo do joelho</option>
                            </select>
                            <input
                              type="text"
                              value={formData.lados[lado].segmentos[veia]?.inicio_valor || ""}
                              onChange={(e) => handleSegmentoChange(lado, veia, 'inicio_valor', e.target.value)}
                              className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                              placeholder="cm"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">Fim</label>
                          <div className="flex gap-2">
                            <select
                              value={formData.lados[lado].segmentos[veia]?.fim || ""}
                              onChange={(e) => handleSegmentoChange(lado, veia, 'fim', e.target.value)}
                              className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                            >
                              <option value="">Selecione...</option>
                              <option value="joelho">joelho</option>
                              <option value="tornozelo">tornozelo</option>
                              <option value="cm acima do joelho">cm acima do joelho</option>
                              <option value="cm abaixo do joelho">cm abaixo do joelho</option>
                            </select>
                            <input
                              type="text"
                              value={formData.lados[lado].segmentos[veia]?.fim_valor || ""}
                              onChange={(e) => handleSegmentoChange(lado, veia, 'fim_valor', e.target.value)}
                              className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                              placeholder="cm"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {veia === "Safena Parva" && formData.lados[lado].superficiais[veia] === "pérvia e insuficiente" && (
                    <div className="mt-4 space-y-3">
                      <h4 className="font-medium text-gray-700">Diâmetros (mm):</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">Proximal</label>
                          <input
                            type="text"
                            value={formData.lados[lado].segmentos[veia]?.proximal || ""}
                            onChange={(e) => handleSegmentoChange(lado, veia, 'proximal', e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                            placeholder="mm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">Distal</label>
                          <input
                            type="text"
                            value={formData.lados[lado].segmentos[veia]?.distal || ""}
                            onChange={(e) => handleSegmentoChange(lado, veia, 'distal', e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                            placeholder="mm"
                          />
                        </div>
                      </div>
                      
                      <h4 className="font-medium text-gray-700 mt-4">Segmento Insuficiente:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">Início</label>
                          <div className="flex gap-2">
                            <select
                              value={formData.lados[lado].segmentos[veia]?.inicio || ""}
                              onChange={(e) => handleSegmentoChange(lado, veia, 'inicio', e.target.value)}
                              className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                            >
                              <option value="">Selecione...</option>
                              <option value="JSP">JSP</option>
                              <option value="joelho">joelho</option>
                              <option value="cm acima do joelho">cm acima do joelho</option>
                              <option value="cm abaixo do joelho">cm abaixo do joelho</option>
                            </select>
                            <input
                              type="text"
                              value={formData.lados[lado].segmentos[veia]?.inicio_valor || ""}
                              onChange={(e) => handleSegmentoChange(lado, veia, 'inicio_valor', e.target.value)}
                              className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                              placeholder="cm"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">Fim</label>
                          <div className="flex gap-2">
                            <select
                              value={formData.lados[lado].segmentos[veia]?.fim || ""}
                              onChange={(e) => handleSegmentoChange(lado, veia, 'fim', e.target.value)}
                              className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                            >
                              <option value="">Selecione...</option>
                              <option value="joelho">joelho</option>
                              <option value="tornozelo">tornozelo</option>
                              <option value="cm acima do joelho">cm acima do joelho</option>
                              <option value="cm abaixo do joelho">cm abaixo do joelho</option>
                            </select>
                            <input
                              type="text"
                              value={formData.lados[lado].segmentos[veia]?.fim_valor || ""}
                              onChange={(e) => handleSegmentoChange(lado, veia, 'fim_valor', e.target.value)}
                              className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                              placeholder="cm"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Veias Perfurantes */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-blue-800 mb-4 border-b border-blue-200 pb-2">
              Veias Perfurantes
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Status das Perfurantes
                </label>
                <select
                  value={formData.lados[lado].perfurantes.status || ""}
                  onChange={(e) => handleInputChange(`lados.${lado}.perfurantes.status`, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                >
                  <option value="">Selecione...</option>
                  <option value="competentes">competentes</option>
                  <option value="incompetentes">incompetentes</option>
                </select>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Localização das Perfurantes
                </label>
                <input
                  type="text"
                  value={formData.lados[lado].perfurantes.localizacao || ""}
                  onChange={(e) => handleInputChange(`lados.${lado}.perfurantes.localizacao`, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                  placeholder="Ex: 15 cm acima do joelho"
                />
              </div>
            </div>
          </div>

          {/* Observações */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              Observações ({lado})
            </label>
            <textarea
              value={formData.lados[lado].observacoes || ""}
              onChange={(e) => handleInputChange(`lados.${lado}.observacoes`, e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              placeholder="Observações adicionais sobre o exame..."
            />
          </div>
        </div>
      ))}

      {/* Botões de Ação */}
      <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-6">
        <div className="flex flex-wrap gap-4">
          <button
            onClick={visualizarLaudo}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            Visualizar Laudo
          </button>
          
          <button
            onClick={() => gerarLaudo('pdf')}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Salvar Laudo (PDF)
          </button>
          
          <button
            onClick={() => gerarLaudo('txt')}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Salvar Laudo (TXT)
          </button>
        </div>
      </div>

      {/* Preview do Laudo */}
      {laudoPreview && (
        <div className="mt-6 bg-white rounded-xl shadow-sm border border-blue-100 p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">Visualização do Laudo</h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono">
              {laudoPreview}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
} 