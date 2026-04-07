import { useState, useEffect } from 'react';
import api from '../services/api';
import { X, Plus, Trash2 } from 'lucide-react';

const CategoriesModal = ({ onClose }) => {
    const [categories, setCategories] = useState([]);
    const [name, setName] = useState('');
    const [type, setType] = useState('DESPESA');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const res = await api.get('/categories');
            setCategories(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/categories', { name, type });
            setName('');
            fetchCategories();
        } catch (err) {
            alert('Erro ao criar categoria');
        }
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/categories/${id}`);
            fetchCategories();
        } catch (err) {
            alert('Não é possível excluir categorias com transações vinculadas.');
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-slate-900">Gerenciar Categorias</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="mb-8 space-y-4">
                    <div className="flex space-x-2">
                        <input
                            required
                            type="text"
                            placeholder="Nome da categoria"
                            className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                        <select
                            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                        >
                            <option value="DESPESA">Despesa</option>
                            <option value="RECEITA">Receita</option>
                        </select>
                        <button type="submit" className="bg-primary-600 text-white p-2 rounded-xl hover:bg-primary-700 transition-all">
                            <Plus size={20} />
                        </button>
                    </div>
                </form>

                <div className="flex-1 overflow-y-auto space-y-2 pr-2">
                    {loading ? (
                        <p className="text-center text-slate-500 italic">Carregando...</p>
                    ) : (
                        categories.map((c) => (
                            <div key={c.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-xl border border-slate-100 group">
                                <div>
                                    <p className="font-semibold text-slate-900">{c.name}</p>
                                    <p className={`text-[10px] font-extrabold uppercase tracking-widest ${c.type === 'RECEITA' ? 'text-green-600' : 'text-red-500'}`}>
                                        {c.type}
                                    </p>
                                </div>
                                <button
                                    onClick={() => handleDelete(c.id)}
                                    className="text-slate-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        ))
                    )}
                    {!loading && categories.length === 0 && (
                        <p className="text-center text-slate-400 text-sm italic">Nenhuma categoria criada.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CategoriesModal;
