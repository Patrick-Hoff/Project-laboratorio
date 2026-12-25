import { Link } from 'react-router-dom';
import './styles.css';

function Erro() {
    return (
        <div className="pagina-erro">
            <span className="pagina-erro-codigo">404</span>
            <h1>Página não encontrada</h1>
            <p>O endereço que você tentou acessar não existe ou foi removido.</p>
            <Link to="/" className="pagina-erro-botao">Voltar ao início</Link>
        </div>
    );
}

export default Erro;