import { useState, useEffect } from 'react';
import api from '../services/api';
import { X, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

const CategoriesModal = ({ onClose }) => {
    const [categories, setCategories] = useState([]);
    const [name, setName] = useState('');
    const [type, setType] = useState('DESPESA');
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState(null);
    const [newSubName, setNewSubName] = useState('');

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

    const handleAddSubcategory = async (categoryId) => {
        if (!newSubName.trim()) return;
        try {
            await api.post(`/categories/${categoryId}/subcategories`, { name: newSubName });
            setNewSubName('');
            fetchCategories();
        } catch (err) {
            alert('Erro ao criar subcategoria');
        }
    };

    const handleDeleteSubcategory = async (subId) => {
        try {
            await api.delete(`/categories/subcategories/${subId}`);
            fetchCategories();
        } catch (err) {
            alert('Erro ao excluir subcategoria');
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-slate-900">Categorias</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="mb-6 space-y-4">
                    <div className="flex space-x-2">
                        <input
                            required
                            type="text"
                            placeholder="Nova Categoria"
                            className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-sm"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                        <select
                            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-sm font-medium"
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                        >
                            <option value="DESPESA">Gasto</option>
                            <option value="RECEITA">Ganho</option>
                        </select>
                        <button type="submit" className="bg-primary-600 text-white p-2 rounded-xl hover:bg-primary-700 transition-all">
                            <Plus size={20} />
                        </button>
                    </div>
                </form>

                <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                    {loading ? (
                        <p className="text-center text-slate-500 italic">Carregando...</p>
                    ) : (
                        categories.map((c) => (
                            <div key={c.id} className="bg-slate-50 rounded-xl border border-slate-100 overflow-hidden">
                                <div className="flex justify-between items-center p-4">
                                    <div className="flex items-center space-x-3">
                                        <button
                                            onClick={() => setExpandedId(expandedId === c.id ? null : c.id)}
                                            className="text-slate-400 hover:text-slate-600 transition-colors"
                                        >
                                            {expandedId === c.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                        </button>
                                        <div>
                                            <p className="font-semibold text-slate-900 leading-tight">{c.name}</p>
                                            <p className={`text-[10px] font-extrabold uppercase tracking-widest ${c.type === 'RECEITA' ? 'text-green-600' : 'text-red-500'}`}>
                                                {c.type === 'RECEITA' ? 'Receita' : 'Despesa'}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(c.id)}
                                        className="text-slate-300 hover:text-red-500 p-2 rounded-lg transition-all"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>

                                {expandedId === c.id && (
                                    <div className="bg-white border-t border-slate-100 p-4 space-y-3 animate-in slide-in-from-top-2 duration-200">
                                        <div className="space-y-2">
                                            {c.subcategories?.map(sub => (
                                                <div key={sub.id} className="flex justify-between items-center px-3 py-2 bg-slate-50 rounded-lg group/sub">
                                                    <span className="text-sm text-slate-700">{sub.name}</span>
                                                    <button
                                                        onClick={() => handleDeleteSubcategory(sub.id)}
                                                        className="text-slate-300 hover:text-red-500 opacity-0 group-hover/sub:opacity-100 transition-all"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="flex space-x-2 pt-2">
                                            <input
                                                type="text"
                                                placeholder="Nova subcategoria..."
                                                className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg focus:ring-1 focus:ring-primary-500 outline-none text-xs"
                                                value={newSubName}
                                                onChange={(e) => setNewSubName(e.target.value)}
                                                onKeyDown={(e) => e.key === 'Enter' && handleAddSubcategory(c.id)}
                                            />
                                            <button
                                                onClick={() => handleAddSubcategory(c.id)}
                                                className="bg-slate-200 text-slate-600 px-3 rounded-lg hover:bg-primary-100 hover:text-primary-700 transition-all text-xs font-bold"
                                            >
                                                Add
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default CategoriesModal;
