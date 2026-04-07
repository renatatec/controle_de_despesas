import { useState, useEffect } from 'react'
import api from '../services/api'
import { Plus, Trash2, Edit2, Settings, Filter, Download, Repeat } from 'lucide-react'
import CategoriesModal from '../components/CategoriesModal'
import RecurrencesModal from '../components/RecurrencesModal'

const TransactionsPage = () => {
    const [transactions, setTransactions] = useState([])
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [showCategoriesModal, setShowCategoriesModal] = useState(false)
    const [showRecurrencesModal, setShowRecurrencesModal] = useState(false)
    const [editingId, setEditingId] = useState(null)

    // Filter state
    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
        categoryId: ''
    })

    // Form state
    const [formData, setFormData] = useState({
        description: '',
        amount: '',
        type: 'DESPESA',
        date: new Date().toISOString().split('T')[0],
        category_id: '',
        subcategory_id: '',
        is_recurring: false
    })

    useEffect(() => {
        fetchCategories()
        fetchTransactions()
        // Process recurrences on mount
        api.post('/recurrences/process').catch(console.error)
    }, [filters])

    const fetchCategories = async () => {
        try {
            const res = await api.get('/categories')
            setCategories(res.data)
        } catch (err) {
            console.error(err)
        }
    }

    const fetchTransactions = async () => {
        try {
            const params = new URLSearchParams();
            if (filters.startDate) params.append('startDate', filters.startDate);
            if (filters.endDate) params.append('endDate', filters.endDate);
            if (filters.categoryId) params.append('categoryId', filters.categoryId);

            const res = await api.get(`/transactions?${params.toString()}`)
            setTransactions(res.data)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            const payload = { ...formData };
            if (!payload.subcategory_id) delete payload.subcategory_id;

            if (editingId) {
                await api.put(`/transactions/${editingId}`, payload)
            } else {
                if (payload.is_recurring) {
                    await api.post('/recurrences', payload);
                    await api.post('/recurrences/process');
                } else {
                    await api.post('/transactions', payload)
                }
            }
            setShowModal(false)
            setEditingId(null)
            setFormData({
                description: '',
                amount: '',
                type: 'DESPESA',
                date: new Date().toISOString().split('T')[0],
                category_id: '',
                subcategory_id: '',
                is_recurring: false
            })
            fetchTransactions()
        } catch (err) {
            alert('Erro ao salvar: ' + err.message)
        }
    }

    const handleDelete = async (id) => {
        if (!confirm('Tem certeza?')) return
        try {
            await api.delete(`/transactions/${id}`)
            fetchTransactions()
        } catch (err) {
            alert('Erro ao excluir')
        }
    }

    const handleExportCSV = () => {
        if (transactions.length === 0) return;

        const headers = ['Data', 'Descricao', 'Tipo', 'Categoria', 'Subcategoria', 'Valor'];
        const rows = transactions.map(t => [
            new Date(t.date).toLocaleDateString('pt-BR'),
            t.description,
            t.type,
            t.category?.name || '',
            t.subcategory?.name || '',
            t.amount
        ]);

        const csvContent = [headers, ...rows].map(e => e.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `transacoes_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const selectedCategory = categories.find(c => c.id === formData.category_id);

    return (
        <div className="space-y-6 animate-in fade-in duration-500 pb-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 font-display">Transações</h1>
                    <p className="text-slate-500 text-sm">Histórico e planejamento financeiro</p>
                </div>
                <div className="flex space-x-3 w-full md:w-auto">
                    <button
                        onClick={() => setShowRecurrencesModal(true)}
                        className="flex-1 md:flex-none bg-white text-slate-600 px-5 py-3 rounded-xl border border-slate-200 font-black uppercase text-[10px] tracking-widest flex items-center justify-center space-x-2 hover:bg-slate-50 transition-all shadow-sm"
                    >
                        <Repeat size={16} className="text-primary-500" />
                        <span>Recorrências</span>
                    </button>
                    <button
                        onClick={() => setShowCategoriesModal(true)}
                        className="flex-1 md:flex-none bg-white text-slate-600 px-5 py-3 rounded-xl border border-slate-200 font-black uppercase text-[10px] tracking-widest flex items-center justify-center space-x-2 hover:bg-slate-50 transition-all shadow-sm"
                    >
                        <Settings size={16} className="text-slate-400" />
                        <span>Categorias</span>
                    </button>
                    <button
                        onClick={() => {
                            setEditingId(null);
                            setFormData({
                                description: '',
                                amount: '',
                                type: 'DESPESA',
                                date: new Date().toISOString().split('T')[0],
                                category_id: '',
                                subcategory_id: '',
                                is_recurring: false
                            });
                            setShowModal(true);
                        }}
                        className="flex-1 md:flex-none bg-primary-600 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center space-x-2 hover:bg-primary-700 transition-all shadow-lg shadow-primary-500/20"
                    >
                        <Plus size={20} />
                        <span>Nova Transação</span>
                    </button>
                </div>
            </div>

            {/* Filters Bar remained same */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row items-end gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1 w-full">
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Início</label>
                        <input
                            type="date"
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary-500"
                            value={filters.startDate}
                            onChange={e => setFilters({ ...filters, startDate: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Fim</label>
                        <input
                            type="date"
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary-500"
                            value={filters.endDate}
                            onChange={e => setFilters({ ...filters, endDate: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Categoria</label>
                        <select
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary-500 font-medium"
                            value={filters.categoryId}
                            onChange={e => setFilters({ ...filters, categoryId: e.target.value })}
                        >
                            <option value="">Todas</option>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                    <button
                        onClick={() => setFilters({ startDate: '', endDate: '', categoryId: '' })}
                        className="flex-1 md:flex-none px-4 py-2 text-slate-400 hover:text-slate-600 font-bold text-sm"
                    >
                        Limpar
                    </button>
                    <button
                        onClick={handleExportCSV}
                        className="flex-1 md:flex-none px-5 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-200 transition-all"
                    >
                        <Download size={16} />
                        CSV
                    </button>
                </div>
            </div>

            {/* Table remained same with small tweak for recurrence badge */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50/50 text-slate-400 text-[10px] uppercase font-black tracking-widest">
                        <tr>
                            <th className="px-6 py-4">Descrição / Categoria</th>
                            <th className="px-6 py-4">Data</th>
                            <th className="px-6 py-4">Valor</th>
                            <th className="px-6 py-4 text-right">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {transactions.map((t) => (
                            <tr key={t.id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-slate-900">{t.description}</span>
                                            {t.recurrence_id && <Repeat size={12} className="text-primary-500" title="Recorrente" />}
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-slate-500 text-[11px] font-bold">
                                                {t.category?.name}
                                            </span>
                                            {t.subcategory && (
                                                <>
                                                    <span className="text-slate-300">/</span>
                                                    <span className="text-slate-400 text-[11px] font-medium">
                                                        {t.subcategory.name}
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-sm font-medium text-slate-500">
                                    {new Date(t.date).toLocaleDateString('pt-BR')}
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`font-black tracking-tight ${t.type === 'RECEITA' ? 'text-green-600' : 'text-red-500'}`}>
                                        {t.type === 'RECEITA' ? '+' : '-'} {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(t.amount)}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right space-x-1 opacity-0 group-hover:opacity-100 transition-all">
                                    {!t.recurrence_id && (
                                        <button onClick={() => {
                                            setEditingId(t.id)
                                            setFormData({
                                                description: t.description,
                                                amount: t.amount,
                                                type: t.type,
                                                date: t.date.split('T')[0],
                                                category_id: t.category_id,
                                                subcategory_id: t.subcategory_id || '',
                                                is_recurring: false
                                            })
                                            setShowModal(true)
                                        }} className="text-slate-400 hover:text-primary-600 p-2 rounded-lg hover:bg-primary-50">
                                            <Edit2 size={18} />
                                        </button>
                                    )}
                                    <button onClick={() => handleDelete(t.id)} className="text-slate-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50">
                                        <Trash2 size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal updated with Recurrence Checkbox */}
            {showModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 font-display">
                    <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-black text-slate-900">
                                {editingId ? 'Editar' : 'Nova Transação'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 transition-transform hover:rotate-90">
                                <Plus size={28} className="rotate-45" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Descrição</label>
                                <input
                                    autoFocus
                                    required
                                    type="text"
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary-500 font-medium"
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Valor (R$)</label>
                                    <input
                                        required
                                        type="number"
                                        step="0.01"
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary-500 font-bold text-primary-600"
                                        value={formData.amount}
                                        onChange={e => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Tipo</label>
                                    <select
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary-500 font-bold"
                                        value={formData.type}
                                        onChange={e => setFormData({ ...formData, type: e.target.value, category_id: '', subcategory_id: '' })}
                                    >
                                        <option value="DESPESA">Gasto 🔻</option>
                                        <option value="RECEITA">Ganho ⬆️</option>
                                    </select>
                                </div>
                            </div>

                            {/* Recurrence Checkbox */}
                            {!editingId && (
                                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-primary-100 text-primary-600 rounded-lg">
                                            <Repeat size={16} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-900">Repetir mensalmente</p>
                                            <p className="text-[10px] text-slate-400">Gera um lançamento todo mês</p>
                                        </div>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={formData.is_recurring}
                                            onChange={e => setFormData({ ...formData, is_recurring: e.target.checked })}
                                        />
                                        <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600"></div>
                                    </label>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Data</label>
                                    <input
                                        required
                                        type="date"
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                                        value={formData.date}
                                        onChange={e => setFormData({ ...formData, date: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Categoria</label>
                                    <select
                                        required
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary-500 font-bold text-sm"
                                        value={formData.category_id}
                                        onChange={e => setFormData({ ...formData, category_id: e.target.value, subcategory_id: '' })}
                                    >
                                        <option value="">Selecione...</option>
                                        {categories.filter(c => c.type === formData.type).map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {selectedCategory?.subcategories?.length > 0 && (
                                <div className="animate-in slide-in-from-top-2 duration-200">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Subcategoria</label>
                                    <select
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary-500 font-medium text-sm"
                                        value={formData.subcategory_id}
                                        onChange={e => setFormData({ ...formData, subcategory_id: e.target.value })}
                                    >
                                        <option value="">Nenhuma</option>
                                        {selectedCategory.subcategories.map(sub => (
                                            <option key={sub.id} value={sub.id}>{sub.name}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="flex space-x-3 pt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-3 px-4 bg-slate-100 text-slate-600 font-black uppercase text-xs tracking-widest rounded-xl hover:bg-slate-200 transition-all"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-3 px-4 bg-primary-600 text-white font-black uppercase text-xs tracking-widest rounded-xl hover:bg-primary-700 shadow-xl shadow-primary-500/30 transition-all active:scale-95"
                                >
                                    {editingId ? 'Salvar' : 'Adicionar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showCategoriesModal && <CategoriesModal onClose={() => { setShowCategoriesModal(false); fetchCategories(); fetchTransactions(); }} />}
            {showRecurrencesModal && <RecurrencesModal onClose={() => { setShowRecurrencesModal(false); fetchTransactions(); }} />}
        </div>
    )
}

export default TransactionsPage
