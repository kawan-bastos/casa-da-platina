// Pulsing Border adaptado do exemplo do 21st.dev e do Paper Shaders.
// Copyright Lost Coast Labs, Inc. Licença Apache-2.0 em public/licencas/paper-shaders.txt.
// O contorno acompanha as medidas do painel e deixa o interior transparente.
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec4 medidas;
uniform float tempo;

void main() {
  vec2 ponto = (gl_FragCoord.xy - medidas.xy * 0.5) / medidas.z;
  float recuo = 0.65;
  vec2 limites = medidas.xy / (2.0 * medidas.z) - recuo;
  float raio = medidas.w - recuo;
  vec2 canto = abs(ponto) - limites + raio;
  float distancia = abs(length(max(canto, 0.0)) + min(max(canto.x, canto.y), 0.0) - raio);
  if (distancia > 1.5) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec2 direcao = ponto / limites;
  float angulo = atan(direcao.y, direcao.x);
  float pulso = pow(0.5 + 0.5 * sin(angulo * 2.0 - tempo * 1.8), 3.0);
  vec3 cor = mix(vec3(0.07, 0.38, 0.63), vec3(0.21, 0.77, 0.91), pulso);
  cor = mix(cor, vec3(0.95, 0.98, 1.0), smoothstep(0.78, 1.0, pulso));

  float linha = 1.0 - smoothstep(0.12, 0.7, distancia);
  float halo = (1.0 - smoothstep(0.3, 1.5, distancia)) * pulso;
  float opacidade = linha * mix(0.32, 0.9, pulso) + halo * 0.06;
  gl_FragColor = vec4(cor, opacidade);
}
