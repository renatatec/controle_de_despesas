import { useState, useEffect } from 'react';
import api from '../services/api';
import { X, Trash2, StopCircle, RefreshCw } from 'lucide-react';

const RecurrencesModal = ({ onClose }) => {
    const [recurrences, setRecurrences] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRecurrences();
    }, []);

    const fetchRecurrences = async () => {
        try {
            const res = await api.get('/recurrences');
            setRecurrences(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleStop = async (id) => {
        if (!confirm('Deseja parar esta recorrência? Nenhuma transação futura será gerada.')) return;
        try {
            await api.put(`/recurrences/${id}/stop`);
            fetchRecurrences();
        } catch (err) {
            alert('Erro ao parar recorrência');
        }
    };

    const handleProcess = async () => {
        try {
            await api.post('/recurrences/process');
            alert('Recorrências processadas com sucesso!');
            fetchRecurrences();
        } catch (err) {
            alert('Erro ao processar');
        }
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    };

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-[60] p-4 font-display">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-8 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in duration-200">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-2xl font-black text-slate-900">Minhas Recorrências</h2>
                        <p className="text-slate-500 text-sm">Transações que se repetem mensalmente</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleProcess}
                            title="Processar agora"
                            className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                        >
                            <RefreshCw size={20} />
                        </button>
                        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-transform hover:rotate-90">
                            <X size={24} />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                    {loading ? (
                        <p className="text-center text-slate-500 italic py-10">Carregando...</p>
                    ) : (
                        recurrences.map((r) => (
                            <div key={r.id} className={`p-4 rounded-xl border transition-all ${r.is_active ? 'bg-slate-50 border-slate-100' : 'bg-white border-dashed border-slate-200 opacity-60'}`}>
                                <div className="flex justify-between items-center">
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-slate-900">{r.description}</span>
                                            {!r.is_active && <span className="bg-slate-200 text-slate-500 text-[10px] px-2 py-0.5 rounded-full font-black uppercase tracking-widest">Parada</span>}
                                        </div>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{r.category?.name}</span>
                                            <span className="text-slate-300">•</span>
                                            <span className="text-[10px] font-bold text-slate-400">Mensal</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className="text-right">
                                            <p className={`font-black tracking-tight ${r.type === 'RECEITA' ? 'text-green-600' : 'text-red-500'}`}>
                                                {formatCurrency(r.amount)}
                                            </p>
                                        </div>
                                        {r.is_active && (
                                            <button
                                                onClick={() => handleStop(r.id)}
                                                className="text-slate-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-all group"
                                                title="Parar Recorrência"
                                            >
                                                <StopCircle size={20} className="group-hover:scale-110 transition-transform" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                    {!loading && recurrences.length === 0 && (
                        <div className="text-center py-16">
                            <p className="text-slate-400 text-sm italic">Você ainda não tem transações recorrentes.</p>
                            <p className="text-slate-400 text-xs mt-1">Marque 'Repetir mensalmente' ao criar uma nova transação.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RecurrencesModal;
