// Neuro Noise adaptado do exemplo do 21st.dev e do Paper Shaders.
// Copyright Lost Coast Labs, Inc. Licença Apache-2.0 em public/licencas/paper-shaders.txt.
// Paleta, granulação e custo do desenho ajustados ao resumo da Casa da Platina.
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 resolucao;
uniform vec3 cursor;
uniform float tempo;

vec3 corDosFilamentos(float brilho) {
  const vec3 grafite = vec3(0.024, 0.055, 0.094);
  const vec3 azul = vec3(0.063, 0.22, 0.62);
  const vec3 ciano = vec3(0.04, 0.62, 0.82);
  const vec3 prata = vec3(0.72, 0.93, 1.0);
  vec3 cor = mix(grafite, azul, smoothstep(0.0, 0.32, brilho));
  cor = mix(cor, ciano, smoothstep(0.32, 0.70, brilho));
  return mix(cor, prata, smoothstep(0.70, 1.0, brilho));
}

void main() {
  float lado = min(resolucao.x, resolucao.y);
  vec2 proporcao = resolucao / lado;
  vec2 ponto = (gl_FragCoord.xy / resolucao - 0.5) * proporcao;
  vec2 ateOCursor = ponto - cursor.xy * proporcao;
  float distancia = length(ateOCursor);
  float onda = sin(distancia * 36.0 - tempo * 5.0);
  float alcance = 1.0 - smoothstep(0.0, 0.46, distancia);
  ponto -= ateOCursor / max(distancia, 0.0001) * onda * alcance * cursor.z * 0.032;

  vec2 linha = ponto * 3.08 + 0.204 * vec2(sin(tempo * 0.31), cos(tempo * 0.23));
  float luz = 0.0;
  float peso = 0.55;
  for (int camada = 0; camada < 6; camada++) {
    float ordem = float(camada);
    linha += 0.27 * vec2(
      sin(linha.y * (1.7 + ordem * 0.09) + tempo * (0.35 + ordem * 0.04) + 1.0),
      cos(linha.x * (1.5 + ordem * 0.11) - tempo * (0.28 + ordem * 0.03))
    );
    float filamento = abs(sin(linha.x + linha.y + ordem * 0.72));
    luz += peso / (0.08 + filamento);
    peso *= 0.62;
    linha = linha.yx * vec2(-1.08, 1.04);
  }

  vec3 cor = corDosFilamentos(1.0 - exp(-luz * 0.036));
  vec3 ruido = fract(gl_FragCoord.xyx * 0.1031);
  ruido += dot(ruido, ruido.yzx + 33.33);
  float grao = fract((ruido.x + ruido.y) * ruido.z) - 0.5;
  gl_FragColor = vec4(clamp(cor + grao * 0.035, 0.0, 1.0), 1.0);
}
