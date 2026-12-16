import { useState } from 'react'
import { BiSolidCommentEdit } from "react-icons/bi";
import { FaArrowRight, FaArrowLeft } from "react-icons/fa";
import { useNavigate } from 'react-router-dom';
import { formatarData } from '../../utils/formatters';
import { useAtendimentos } from "../../hooks/atendimentos/useAtendimentos";
import '../../styles/shared.css'

function Home() {
    const [searchId, setSearchId] = useState('')
    const [searchNome, setSearchNome] = useState('')
    const [page, setPage] = useState(1)

    const navigate = useNavigate();

    const {
        data: resposta,
        isLoading,
        error: errorBuscarAtendimento
    } = useAtendimentos({ page, limit: 5, searchId, searchNome });

    const atendimentos = resposta?.data ?? []
    const total = resposta?.total ?? 0              // total vem da API
    const totalPaginas = Math.ceil(total / 5) || 1  // AJUSTE: faltava o 1

    function nextPage() {
        setPage(prev => prev + 1)
    }

    function prevPage() {
        if (page > 1) setPage(prev => prev - 1)
    }

    return (
        <section className="container">
            <h1>Atendimentos</h1>
            <span>
                Total {total}
            </span>
            <div className="grid">
                <table className="tabela-container">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nome</th>
                            <th>Data do Atendimento</th>
                            <th>Edit</th>
                        </tr>
                        <tr>
                            <th>
                                <input
                                    type="text"
                                    className='input-tabela input-id'
                                    placeholder='ID'
                                    onChange={(e) => { setSearchId(e.target.value); setPage(1) }}
                                />
                            </th>
                            <th>
                                <input
                                    type="text"
                                    className='input-tabela input-nome'
                                    placeholder='Paciente'
                                    onChange={(e) => { setSearchNome(e.target.value); setPage(1) }}
                                />
                            </th>
                            <th></th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr>
                                <td colSpan="4" style={{ textAlign: 'center' }}>
                                    Carregando atendimentos...
                                </td>
                            </tr>
                        ) : errorBuscarAtendimento ? (
                            <tr>
                                <td colSpan="4" style={{ textAlign: 'center' }}>
                                    Erro ao carregar atendimentos: {errorBuscarAtendimento.message}
                                </td>
                            </tr>
                        ) : total > 0 ? (   // AJUSTE: usa o total da API
                            atendimentos.map((item) => (
                                <tr
                                    key={item.atendimento_id}
                                    onDoubleClick={() => navigate(`/atendimento/${item.atendimento_id}`)}
                                >
                                    <td>{item.atendimento_id}</td>
                                    <td>{item.nome}</td>
                                    <td>{formatarData(item.data_atendimento)}</td>
                                    <td className="btnEdit">
                                        <span onClick={() => navigate(`/atendimento/${item.atendimento_id}`)}>
                                            <BiSolidCommentEdit />
                                        </span>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" style={{ textAlign: 'center' }}>
                                    Nenhum atendimento registrado...
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                <div className="pagination">
                    <FaArrowLeft
                        className={`arrow ${page <= 1 ? 'disabled' : ''}`}
                        onClick={page <= 1 ? null : prevPage}
                    />
                    <span>Página {page} de {totalPaginas}</span>
                    <FaArrowRight
                        className={`arrow ${page >= totalPaginas ? 'disabled' : ''}`}
                        onClick={page >= totalPaginas ? null : nextPage}
                    />
                </div>
            </div>
        </section>
    )
}

export default Home