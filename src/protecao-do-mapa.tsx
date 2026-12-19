import { Component, type ReactNode } from 'react';

export class ProtecaoDoMapa extends Component<{ children: ReactNode }, { falhou: boolean; tentativa: number }> {
  state = { falhou: false, tentativa: 0 };

  static getDerivedStateFromError() {
    return { falhou: true };
  }

  render() {
    if (this.state.falhou) return <div className="falha-mapa" role="alert">
      <p>Não foi possível abrir a área visual do mapa. A busca, os controles e seu progresso continuam disponíveis.</p>
      <button className="botao botao-secundario" type="button"
        onClick={() => this.setState(({ tentativa }) => ({ falhou: false, tentativa: tentativa + 1 }))}>
        Tentar abrir o mapa novamente
      </button>
    </div>;
    return <div className="regiao-protegida" key={this.state.tentativa}>{this.props.children}</div>;
  }
}
