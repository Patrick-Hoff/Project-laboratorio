import api from '../../services/api'
import { useEffect, useState, useContext, useRef } from 'react';
import { UserContext } from '../../routes/UserContext'

import GenericModal from "../../components/Modal/Modal";
import { Button } from "react-bootstrap";

import { useParams, useNavigate, Link } from 'react-router-dom';

import { FaSearch } from 'react-icons/fa';
import { ToastContainer, toast } from 'react-toastify';
import { FaDeleteLeft, FaFileInvoiceDollar } from "react-icons/fa6";

import 'bootstrap/dist/css/bootstrap.min.css';
import './styles.css';

import { useCriarAtendimento } from '../../hooks/atendimentos/useCriarAtendimento';
import { useEditarAtendimento } from '../../hooks/atendimentos/useEditarAtendimento';
import { usePacientes } from '../../hooks/pacientes/usePacientes';

import { useDebounce } from 'use-debounce';

import { formatarParaBRL, createCurrencyChangeHandler, formatarDataBR, formatarData } from '../../utils/formatters';

import pendente from '../../assets/Amostra/pendente.png'
import recoleta from '../../assets/Amostra/recoleta.png'
import recebida from '../../assets/Amostra/recebida.png'
import { useDeletarAtendimento } from '../../hooks/atendimentos/useDeletarAtendimento';
import { useDeletarExameAtt } from '../../hooks/atendimentos/useDeletarExameAtt';


function Atendimento() {

    // =========================
    // ESTADOS DE ERRO
    // =========================
    const [errorPayment, setErrorPayment] = useState('');

    // =========================
    // CONTROLE DE UI
    // =========================
    const [modalShow, setModalShow] = useState(false);

    // =========================
    // VALORES / PAGAMENTO
    // =========================
    const [displayValor, setDisplayValor] = useState('R$ 0,00');
    const [valorTotal, setValorTotal] = useState(0);
    const [quantoPagar, setQuantoPagar] = useState(0);
    const [totalPago, setTotalPago] = useState(0);
    const [formaPagamento, setFormaPagamento] = useState('');

    const quantoFaltaPagar = valorTotal - totalPago;

    // =========================
    // PACIENTE
    // =========================
    const [pacienteOriginal, setPacienteOriginal] = useState(null);
    const [paciente, setPaciente] = useState({
        id: '',
        nome: '',
        idade: '',
        nascimento: ''
    });
    const [searchPaciente, setSearchPaciente] = useState({
        id: '',
        nome: ''
    });

    // =========================
    // MÉDICO
    // =========================
    const [medicoBusca, setMedicoBusca] = useState({
        id: '',
        crm: '',
        medico: ''
    });
    const [medicoOriginal, setMedicoOriginal] = useState(null);

    const [sugestoesMedicos, setSugestoesMedicos] = useState([]);
    const [mostrarSugestoesMedicos, setMostrarSugestoesMedicos] = useState(false);
    const [digitandoMedico, setDigitandoMedico] = useState(false);

    // =========================
    // CONVÊNIO
    // =========================
    const [convenioBusca, setConvenioBusca] = useState({
        id: '',
        cod: '',
        convenio: ''
    });
    const [convenioOriginal, setConvenioOriginal] = useState(null);

    const [sugestoesConvenios, setSugestoesConvenios] = useState([]);
    const [mostrarSugestoesConvenios, setMostrarSugestoesConvenios] = useState(false);
    const [digitandoConvenio, setDigitandoConvenio] = useState(false);

    // =========================
    // EXAMES
    // =========================
    const [exameBusca, setExameBusca] = useState({
        cod: '',
        nome: ''
    });
    const [exameAdicionado, setExameAdicionado] = useState([]);

    const [sugestoesExames, setSugestoesExames] = useState([]);
    const [mostrarSugestoesExames, setMostrarSugestoesExames] = useState(false);

    // =========================
    // DEBOUNCE (BUSCAS)
    // =========================
    const [debouncedBusca] = useDebounce(exameBusca, 600);
    const [debouncedBuscaPaciente] = useDebounce(searchPaciente, 600);

    // =========================
    // CONTEXTO / ROTAS
    // =========================
    const { userData } = useContext(UserContext);
    const { id } = useParams();
    const navigate = useNavigate();

    // =========================
    // REFS (DOM)
    // =========================
    const convenioRef = useRef(null);
    const medicoRef = useRef(null);

    // =========================
    // STATUS DOS EXAMES
    // =========================
    const [modalStatus, setModalStatus] = useState(false)
    const [selectedExames, setSelectedExames] = useState([])
    const [novoStatus, setNovoStatus] = useState('')

    // =========================
    // OUTROS
    // =========================
    const [atendimentoId, setAtendimentoId] = useState('');

    // =========================
    // CRIAR ATENDIMENTO
    // =========================
    const { mutate: criarAtendimento } = useCriarAtendimento();

    // =========================
    // DELETAR ATENDIMENTO
    // =========================
    const { mutate: deletarAtendimento } = useDeletarAtendimento();

    // =========================
    // EDITAR ATENDIMENTO
    // =========================
    const { mutate: editarAtendimento } = useEditarAtendimento();

    // =========================
    // DELETAR EXAME DO ATENDIMENTO
    // =========================
    const { mutate: deletarExameAtt } = useDeletarExameAtt();


    // Listar pacientes
    const {
        data: pacienteData,
        isLoading,
        error: errorBuscarPacientes
    } = usePacientes({
        page: 1,
        limit: 10,
        searchId: debouncedBuscaPaciente.id,
        searchNome: debouncedBuscaPaciente.nome,
    });

    const pacientes = pacienteData?.data ?? [];
    const total = pacienteData?.total ?? [];

    const carregarExamesPaciente = async () => {
        try {
            if (!id) return;

            const res = await api.get(`/exames_atendimento?atendimento_id=${id}`);

            const pacienteData = res.data.paciente;
            const medico = res.data.medico
            const examesData = res.data.exames || [];
            const atendimentoData = res.data.atendimento;
            const convenioData = res.data.convenio

            if (pacienteData) {
                setPacienteOriginal({
                    id: pacienteData.id,
                    nome: pacienteData.nome,
                    idade: calcularIdade(pacienteData.idade),
                    nascimento: pacienteData.idade
                });

                setPaciente({
                    id: pacienteData.id,
                    nome: pacienteData.nome,
                    idade: calcularIdade(pacienteData.idade),
                    nascimento: pacienteData.idade
                });

                setAtendimentoId(atendimentoData.id);
            } else {
                setPaciente({ id: '', nome: '', idade: '', nascimento: '' });
                setAtendimentoId(undefined);
            }

            setMedicoBusca({ id: medico.id, crm: medico.crm, medico: medico.medico })
            setMedicoOriginal({ id: medico.id, crm: medico.crm, medico: medico.medico })
            setExameAdicionado(examesData);
            setValorTotal(atendimentoData?.valor_total ?? 0);
            setConvenioBusca(convenioData)
            setConvenioOriginal(convenioData)

        } catch (err) {
            console.error(err);

            if (err.response?.status === 404) {
                navigate('/nao-encontrado', { replace: true });
            }
        }
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
        try {

            const novoAtendimento = {
                paciente_id: paciente.id,
                user: userData,
                medico_id: medicoBusca.id,
                convenio_id: convenioBusca.id
            }

            if (!id) {

                criarAtendimento(novoAtendimento, {
                    onSuccess: (res) => {
                        console.log('Retorno da API: ', res);
                        toast.success('Atendimento salvo com sucesso!');
                        setAtendimentoId(res.insertId);
                        const novoId = res.insertId;
                        navigate(`/atendimento/${novoId}`, { replace: true });
                    }
                })
            } else {

                const atendimentoEditado = {
                    paciente_id: paciente.id,
                    user: userData,
                    medico_id: medicoBusca.id,
                    convenio_id: convenioBusca.id
                }

                editarAtendimento({
                    id,
                    atendimento: atendimentoEditado
                }, {
                    onSuccess: (res) => {
                        toast.success('Atendimento Atualizado com sucesso!')
                    },

                    onError: (err) => {
                        console.log(err);
                    }
                })

            }

        } catch (err) {
            toast.error('Erro ao salvar atendimento!');
            console.log(err)
        }
    };

    const handleSelecionarPaciente = (p) => {
        console.log(p)
        setPaciente({
            id: p.id,
            nome: p.nome,
            idade: calcularIdade(p.idade),
            nascimento: p.idade,
        });
        setModalShow(false);
    };

    const calcularIdade = (data) => {
        const hoje = new Date();

        const dataStr = formatarDataBR(data)

        // Converter "dd/mm/yyyy" para Date
        const [dia, mes, ano] = dataStr.split('/');
        const nascimento = new Date(ano, mes - 1, dia);

        let anos = hoje.getFullYear() - nascimento.getFullYear();
        let meses = hoje.getMonth() - nascimento.getMonth();
        let dias = hoje.getDate() - nascimento.getDate();

        // Ajustar dias negativos
        if (dias < 0) {
            meses--;
            const ultimoMes = new Date(hoje.getFullYear(), hoje.getMonth(), 0);
            dias += ultimoMes.getDate();
        }

        // Ajustar meses negativos
        if (meses < 0) {
            anos--;
            meses += 12;
        }

        return {
            anos,
            meses,
            dias
        };
    };


    const getExame = async () => {
        try {
            const cod = debouncedBusca.cod.trim();
            const nome = debouncedBusca.nome.trim();

            if (!cod && !nome) {
                setMostrarSugestoesExames(false);
                return;
            }

            const res = await api.get('/exames', {
                params: {
                    searchCod: cod,
                    searchNome: nome,
                    limit: 5
                }
            });

            if (res.data.total < 1) {
                console.log('Nenhum exame encontrado!');
                setMostrarSugestoesExames(false);
                return;
            }

            setMostrarSugestoesExames(true);
            setSugestoesExames(res.data.data);

        } catch (err) {
            console.log(err);
        }
    };


    useEffect(() => {
        carregarExamesPaciente();
    }, [id]);

    useEffect(() => {
        getExame();
    }, [debouncedBusca]);

    const addExames = async (item) => {
        try {

            const data = {
                atendimento_id: id,
                exames_id: item.id,
                resultado: "Pendente"
            }

            await api.post('/exames_atendimento/add', data)

            toast.success("Exame adicionado com sucesso!")
            await carregarExamesPaciente()

        } catch (err) {
            toast.info(err.response.data.message)
        }
    }

    useEffect(() => {

        const fetchSugestoesMedicos = async () => {

            if (!digitandoMedico) return;

            if (!medicoBusca.crm && !medicoBusca.medico) {
                setSugestoesMedicos([])
                setMostrarSugestoesMedicos(false)
                return;
            }

            const params = new URLSearchParams({
                nome: medicoBusca.medico,
                crm: medicoBusca.crm,
                page: 1,
                limit: 5
            })

            try {
                const res = await api.get(`/medicos?${params}`)

                if (
                    res.data.data.length === 1 &&
                    res.data.data[0].crm === medicoBusca.crm &&
                    res.data.data[0].nome === medicoBusca.medico
                ) {
                    setMostrarSugestoesMedicos(false)
                    return
                }

                setSugestoesMedicos(res.data.data)
                setMostrarSugestoesMedicos(true)

            } catch (err) {
                console.log(err)
            }
        }

        const timeout = setTimeout(fetchSugestoesMedicos, 600)
        return () => clearTimeout(timeout)

    }, [medicoBusca.crm, medicoBusca.medico, digitandoMedico])


    const getConvenio = async () => {

        if (!digitandoConvenio) return;

        if (!convenioBusca.cod && !convenioBusca.convenio) {
            setSugestoesConvenios([])
            setMostrarSugestoesConvenios(false)
            return;
        }
        try {

            const res = await api.get(`/convenio`, {
                params: {
                    cod: convenioBusca.cod,
                    nome: convenioBusca.convenio,
                    limit: 5
                }
            })


            if (
                res.data.data.length === 1 &&
                res.data.data[0].cod === convenioBusca.cod &&
                res.data.data[0].convenio === convenioBusca.convenio
            ) {
                setMostrarSugestoesConvenios(false)
                return
            }

            setSugestoesConvenios(res.data.data)
            setMostrarSugestoesConvenios(true)


        } catch (err) {
            console.log(err)
        }
    }

    useEffect(() => {
        const timeout = setTimeout(getConvenio, 600)
        return () => clearTimeout(timeout)
    }, [convenioBusca.cod, convenioBusca.convenio])


    useEffect(() => {

        const handleClickOutside = (event) => {

            if (
                medicoRef.current &&
                !medicoRef.current.contains(event.target)
            ) {
                setMostrarSugestoesMedicos(false);
            }

            if (
                convenioRef.current &&
                !convenioRef.current.contains(event.target)
            ) {
                setMostrarSugestoesConvenios(false);
            }

        };

        document.addEventListener("click", handleClickOutside);

        return () => {
            document.removeEventListener("click", handleClickOutside);
        };

    }, []);


    function handleDelete(id_primary) {
        deletarExameAtt({ id_primary, id }, {
            onSuccess: () => {
                toast.success('Exame deletado com sucesso!')
                carregarExamesPaciente()
            }, onError: (error) => {
                toast.error('Não foi possivel excluir o exame!')
                console.log(error)
            }
        })
    }

    function handleDeleteAtendimento(id_att) {
        deletarAtendimento(id_att, {
            onSuccess: () => {
                navigate('/atendimentos')
            },
            onError: (error) => {
                const mensagem = error.response?.data?.message
                    || 'Não foi possível apagar o atendimento.'

                if (error.response?.status === 409) {
                    toast.info(mensagem)
                } else {
                    toast.error(mensagem)
                }
            }
        })
    }

    // Pagamento
    const handlePayment = async () => {
        try {
            const values = {
                metodo: formaPagamento,
                valor: quantoPagar
            };

            setErrorPayment('')
            const res = await api.post(
                `/pagamentos/realizar_pagamento/atendimentoid/${id}`,
                values
            );
            getPayment();
            setFormaPagamento("");
            setQuantoPagar("");
            setDisplayValor("R$ 0,00")
            toast.success('Pagamento realizado com sucesso!')

        } catch (err) {
            setErrorPayment(err.response.data.erro)
        }
    };

    const getPayment = async () => {
        await api.get(`/pagamentos/info_pagamentos/${id}`)
            .then((res) => {
                setTotalPago(res.data.valorPago[0].valor_pago || '0.00');
            }).catch((err) => {
                console.log(err)
            })
    }


    useEffect(() => {
        getPayment()
    }, [])



    const resetStatus = () => {
        setNovoStatus('')
        setSelectedExames([]);
        setModalStatus(false);
    }

    const toggleExame = (id, status) => {
        if (status === novoStatus) return;
        setSelectedExames((prev) => {
            if (prev.includes(id)) {
                // já está selecionado → remove
                return prev.filter((item) => item !== id);
            } else {
                // não está → adiciona
                return [...prev, id];
            }
        });
    };

    const toggleAll = (checked) => {
        if (checked) {
            const idsValidos = exameAdicionado
                .filter(exame => exame.status_exame !== novoStatus)
                .map(exame => exame.id_primary);
            setSelectedExames(idsValidos);
        } else {
            setSelectedExames([]);
        }
    };

    useEffect(() => {
        setSelectedExames((prev) =>
            prev.filter((id) => {
                const exame = exameAdicionado.find(
                    (e) => e.id_primary === id
                )

                return exame && exame.status_exame !== novoStatus;
            }))
    }, [novoStatus])

    const handleUpdateStatus = async () => {
        try {
            await api.put('/exames_atendimento/status_lote', {
                status: novoStatus,
                examesIds: selectedExames,
            });
            toast.success('Status atualizado com sucesso!');
            resetStatus();
            carregarExamesPaciente();
        } catch (err) {
            console.error(err);
        }
    }

    // Função exportada para realizar o pagamento do atendimento
    const handleChange = createCurrencyChangeHandler(setQuantoPagar, setDisplayValor);


    return (
        <div className="container container-atendimento">

            <div className='lado-esquerdo'>

                <div className='title-btn'>
                    <h1 className="titulo">

                        {atendimentoId ? 'Atendimento' : 'Cadastro de Atendimento'}

                    </h1>

                    <button disabled={!id} className='remove' onClick={() => handleDeleteAtendimento(id)}>Apagar atendimento</button>
                </div>

                <form className="form-atendimento" onSubmit={handleSubmit}>
                    <div className="linha-nome-id">
                        <input
                            type="text"
                            name="id"
                            placeholder="ID do Atendimento"
                            className="input-id"
                            readOnly
                            value={atendimentoId || ''}
                        />
                        <input
                            type="text"
                            name="nomePaciente"
                            placeholder="Nome do Paciente"
                            className="input-nome"
                            value={paciente.nome}
                            readOnly
                        />
                        <FaSearch className="search" onClick={() => setModalShow(true)} />
                    </div>
                    <div className="linha-idade-data">
                        <div className='container-data'>
                            <label>Data Nasc</label>
                            <input
                                type="text"
                                className="input-padrao input-data"
                                value={formatarDataBR(paciente.nascimento)}
                                readOnly
                            />
                        </div>

                        <div className='container-idade'>
                            <div>
                                <label>Anos</label>
                                <input
                                    type="number"
                                    className="input-padrao input-idade"
                                    value={paciente.idade.anos}
                                    readOnly
                                />
                            </div>

                            <div>
                                <label>Meses</label>
                                <input
                                    type="number"
                                    className="input-padrao input-idade"
                                    value={paciente.idade.meses}
                                    readOnly
                                />
                            </div>

                            <div>
                                <label>Dias</label>
                                <input
                                    type="number"
                                    className="input-padrao input-idade"
                                    value={paciente.idade.dias}
                                    readOnly
                                />
                            </div>
                        </div>
                    </div>

                    <div ref={medicoRef} className='linha-medico-button'>
                        <div className='container-input container-autocomplete'>
                            <label
                                htmlFor="medico"
                                className='label-medico'
                            >Médico</label>
                            <input
                                type="text"
                                className='input-medico input-crm'
                                placeholder='CRM'
                                value={medicoBusca.crm}
                                onFocus={() => setDigitandoMedico(true)}
                                onChange={(e) => setMedicoBusca({ ...medicoBusca, crm: e.target.value })}
                                style={{ width: '130px' }}
                            />
                            <input
                                type="text"
                                className='input-medico'
                                placeholder='Nome'
                                value={medicoBusca.medico}
                                onChange={(e) => setMedicoBusca({ ...medicoBusca, medico: e.target.value })}
                                style={{ width: '190px' }}
                            />

                            {mostrarSugestoesMedicos && sugestoesMedicos.length > 0 && (
                                <div className="dropdown-sugestoes">
                                    {sugestoesMedicos.map((med) => (
                                        <div
                                            key={med.id}
                                            className="item-sugestao"
                                            onClick={() => {
                                                setSugestoesMedicos([]);
                                                setMedicoBusca({ id: med.id, crm: med.crm, medico: med.nome })
                                                setMostrarSugestoesMedicos(false)
                                                setDigitandoMedico(false)
                                            }}
                                        >
                                            {med.crm} - {med.nome}
                                        </div>
                                    ))}
                                </div>
                            )}

                        </div>
                        <div ref={convenioRef} className='container-input container-autocomplete'>
                            <label htmlFor="convenio">Convênio</label>
                            <input
                                type="text"
                                placeholder='Cód'
                                value={convenioBusca.cod}
                                style={{ width: '130px' }}
                                onChange={(e) => setConvenioBusca({ ...convenioBusca, cod: e.target.value })}
                            />
                            <input
                                type="text"
                                placeholder='Convênio'
                                value={convenioBusca.convenio}
                                style={{ width: '190px' }}
                                onFocus={() => setDigitandoConvenio(true)}
                                onChange={(e) => setConvenioBusca({ ...convenioBusca, convenio: e.target.value })}
                            />

                            {mostrarSugestoesConvenios && sugestoesConvenios.length > 0 && (
                                <div className="dropdown-sugestoes">
                                    {sugestoesConvenios.map((conv) => (
                                        <div
                                            key={conv.id}
                                            className="item-sugestao"
                                            onClick={() => {
                                                setSugestoesConvenios([])
                                                setConvenioBusca({ id: conv.id, cod: conv.cod, convenio: conv.nome })
                                                setMostrarSugestoesConvenios(false)
                                                setDigitandoConvenio(false)
                                            }}
                                        >
                                            {conv.cod} - {conv.nome}
                                        </div>
                                    ))}
                                </div>
                            )
                            }

                        </div>
                        <div>
                            <button
                                type="submit"
                                className="btn-submit"
                                disabled={
                                    (!atendimentoId && !paciente.id) ||
                                    (atendimentoId &&
                                        JSON.stringify(paciente) === JSON.stringify(pacienteOriginal) &&
                                        JSON.stringify(medicoBusca) === JSON.stringify(medicoOriginal) &&
                                        JSON.stringify(convenioBusca) === JSON.stringify(convenioOriginal)
                                    )
                                }
                            >
                                {atendimentoId ? 'Atualizar atendimento' : 'Criar atendimento'}
                            </button>
                        </div>
                    </div>
                </form>


                <div className="container-headbar">
                    <h2 className="subtitulo">Adicionar Exame</h2>
                    <ul className="listbar">
                        <li onClick={() => setModalStatus(true)}>
                            <img src={pendente} alt="" className='iconPendente' />
                        </li>
                        <li>
                            <Link to={`/financeiro/${id}`}>
                                <FaFileInvoiceDollar id="icon-dolar" />
                            </Link>
                        </li>
                    </ul>
                </div>
                <form className="filtro-exames">
                    <div className='container-input container-autocomplete' style={{ width: '100%' }}>

                        <input
                            type="text"
                            disabled={!id}
                            placeholder="Código do exame"
                            value={exameBusca.cod}
                            onChange={(e) => setExameBusca(prev => ({
                                ...prev,
                                cod: e.target.value
                            }))}
                            className="input-filtro-codigo"
                        />
                        <input
                            type="text"
                            disabled={!id}
                            placeholder="Nome do exame"
                            value={exameBusca.nome}
                            onChange={(e) => setExameBusca(prev => ({
                                ...prev,
                                nome: e.target.value
                            }))}
                            className="input-filtro-nome"
                        />
                        {mostrarSugestoesExames && sugestoesExames.length > 0 && (
                            <div className="dropdown-sugestoes">
                                {sugestoesExames.map((sugestao) => (
                                    <div
                                        key={sugestao.id}
                                        className="item-sugestao"
                                        onClick={() => {
                                            setExameBusca({ cod: sugestao.cod, nome: sugestao.nome });
                                            addExames(sugestao);
                                            setMostrarSugestoesExames(false);
                                            setExameBusca({ cod: '', nome: '' })
                                            setSugestoesExames([])
                                        }}
                                    >
                                        {sugestao.cod} - {sugestao.nome}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                </form>

                <div>
                    <table className="tabela-exames">
                        <thead>
                            <tr>
                                <th>Status</th>
                                <th>Código</th>
                                <th>Nome do Exame</th>
                                <th>Valor</th>
                                <th>Edit</th>
                            </tr>
                        </thead>
                        <tbody>
                            {exameAdicionado.map((exame) => (
                                <tr key={exame.id_primary}>
                                    <td>
                                        <img
                                            src={
                                                exame.status_exame === 'PENDENTE'
                                                    ? pendente
                                                    : exame.status_exame === 'RECEBIDO'
                                                        ? recebida
                                                        : recoleta
                                            }
                                            alt={exame.status_exame}
                                            style={{ width: '35px', height: '35px' }}
                                        />
                                    </td>
                                    <td>{exame.cod_exame}</td>
                                    <td>{exame.nome_exame}</td>
                                    <td>{formatarParaBRL(exame.valor)}</td>
                                    <td className='icon iconRemove'>
                                        <span>
                                            <FaDeleteLeft onClick={() => handleDelete(exame.id_primary)} />
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="pagamento-container">
                <h2>Pagamento</h2>

                <div className="form-group">
                    <label htmlFor="valorTotal">Valor Total</label>
                    <input
                        type="text"
                        id="valorTotal"
                        value={formatarParaBRL(valorTotal)}
                        readOnly
                    />
                </div>
                <div className='form-group'>
                    <label htmlFor='A pagar'>Valor pago</label>
                    <input
                        type="text"
                        id="A pagar"
                        value={formatarParaBRL(totalPago)}
                        readOnly
                    />
                </div>

                {/* Valor a Pagar Até o Momento */}
                <div className="form-group">
                    <label htmlFor="valorPago">Valor a Pagar Até o Momento</label>
                    <input
                        type="text"
                        id="valorPago"
                        value={formatarParaBRL(quantoFaltaPagar)}
                        readOnly
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="quantoPagar">Quanto Irá Pagar</label>
                    <input
                        type="text"
                        id="quantoPagar"
                        placeholder="Digite o valor a pagar"
                        value={displayValor}
                        onChange={handleChange}
                    />
                    <span id="error">{errorPayment}</span>
                </div>

                {/* Forma de Pagamento */}
                <div className="form-group">
                    <label htmlFor="formaPagamento">Forma de Pagamento</label>
                    <select
                        id="formaPagamento"
                        onChange={(e) => setFormaPagamento(e.target.value)}
                        value={formaPagamento}
                    >
                        <option value="" disabled>Selecione</option>
                        <option value="dinheiro">Dinheiro</option>
                        <option value="cartao">Cartão</option>
                        <option value="pix">Pix</option>
                        <option value="boleto">Boleto</option>
                    </select>
                </div>
                <div className="botao-baixa">
                    <button
                        className="btn-baixa"
                        disabled={!formaPagamento || exameAdicionado.length === 0 || quantoPagar <= 0}
                        onClick={() => handlePayment()}
                    >
                        Dar Baixa no Pagamento
                    </button>
                </div>
            </div>


            <GenericModal
                show={modalShow}
                onClose={() => setModalShow(false)}
                title="Selecionar Paciente"
                size="xl"
            >
                <div className="mb-3 d-flex gap-3">
                    <input
                        type="text"
                        placeholder="ID"
                        className="form-control"
                        onChange={(e) => setSearchPaciente(prev => ({
                            ...prev,
                            id: e.target.value
                        }))}
                    />
                    <input
                        type="text"
                        placeholder="Filtrar por Nome"
                        className="form-control"
                        onChange={(e) => setSearchPaciente(prev => ({
                            ...prev,
                            nome: e.target.value
                        }))}
                    />
                </div>

                <table className="table table-striped">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nome</th>
                            <th>Data Nasc.</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr>
                                <td colSpan="4" className="text-center">
                                    Carregando pacientes...
                                </td>
                            </tr>
                        ) : errorBuscarPacientes ? (
                            <tr>
                                <td colSpan="4" className="text-center">
                                    Erro ao carregar pacientes: {error.message}
                                </td>
                            </tr>
                        ) : pacientes.length > 0 ? (
                            pacientes.map((p) => (
                                <tr key={p.id}>
                                    <td>{p.id}</td>
                                    <td>{p.nome}</td>
                                    <td>{formatarDataBR(p.idade)}</td>
                                    <td>
                                        <Button
                                            variant="success"
                                            onClick={() => handleSelecionarPaciente(p)}
                                        >
                                            Selecionar
                                        </Button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" className="text-center">
                                    Nenhum paciente encontrado.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </GenericModal>

            {/* Modal de Status dos Exames */}
            <GenericModal
                show={modalStatus}
                onClose={resetStatus}
                title="Coleta Pendente"
            >
                <table className="table-coleta">
                    <thead>
                        <tr>
                            <th className="col-check">
                                <input type="checkbox" onChange={(e) => toggleAll(e.target.checked)} />
                            </th>
                            <th>Cód</th>
                            <th>Exame</th>
                            <th>Data</th>
                        </tr>
                    </thead>

                    <tbody>
                        {exameAdicionado.map((exame) => (
                            <tr key={exame.id}>
                                <td className="col-check">
                                    {exame.status_exame === novoStatus ? (
                                        <img src={novoStatus === 'PENDENTE' ? pendente : novoStatus === 'RECOLETA' ? recoleta : recebida} alt={novoStatus}
                                            style={{ width: "30px", height: "30px" }}
                                        />
                                    ) : (
                                        <input
                                            type="checkbox"
                                            checked={selectedExames.includes(exame.id_primary)}
                                            onChange={() => toggleExame(exame.id_primary, exame.status_exame)}
                                        />
                                    )}
                                </td>
                                <td>{exame.cod_exame}</td>
                                <td>{exame.nome_exame}</td>
                                <td>{formatarData(exame.dataColeta)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <div className="status-box">
                    <p>Alterar status dos selecionados:</p>

                    <div className="status-options">
                        <label>
                            <input type="radio" name="status" value="PENDENTE" onChange={(e) => setNovoStatus(e.target.value)} />
                            <img src={pendente} alt="Amostra Pendente" style={{ width: "25px", height: "25px" }} />
                            Amostra Pendente
                        </label>

                        <label>
                            <input type="radio" name="status" value="RECOLETA" onChange={(e) => setNovoStatus(e.target.value)} />
                            <img src={recoleta} alt="Recoleta" style={{ width: "25px", height: "25px" }} />
                            Aguardando Recoleta
                        </label>

                        <label>
                            <input type="radio" name="status" value="RECEBIDO" onChange={(e) => setNovoStatus(e.target.value)} />
                            <img src={recebida} alt="Recebido" style={{ width: "25px", height: "25px" }} />
                            Amostra Recebida
                        </label>
                    </div>
                </div>

                <div className='container-modal-btn'>
                    <button onClick={resetStatus}>Fechar</button>
                    <button type="submit" onClick={handleUpdateStatus}>Aplicar Alteração</button>
                </div>

            </GenericModal>

            <ToastContainer
                autoClose={3000}
                hideProgressBar={true}
                closeOnClick={true}
                pauseOnHover={true}
                draggable={true}
                limit={3}
            />
        </div>
    );
}

export default Atendimento;