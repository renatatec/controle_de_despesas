"use client"

import { useState, useEffect } from 'react'
import api from '../services/api'
import { Plus, Trash2, Edit2, Settings } from 'lucide-react'
import CategoriesModal from '../components/CategoriesModal'

const TransactionsPage = () => {
    const [transactions, setTransactions] = useState([])
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [showCategoriesModal, setShowCategoriesModal] = useState(false)
    const [editingId, setEditingId] = useState(null)

    // Form state
    const [formData, setFormData] = useState({
        description: '',
        amount: '',
        type: 'DESPESA',
        date: new Date().toISOString().split('T')[0],
        category_id: ''
    })

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            const [transRes, catRes] = await Promise.all([
                api.get('/transactions'),
                api.get('/categories')
            ])
            setTransactions(transRes.data)
            setCategories(catRes.data)
        } catch (err) {
            console.error('Erro ao carregar dados', err)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            if (editingId) {
                await api.put(`/transactions/${editingId}`, formData)
            } else {
                await api.post('/transactions', formData)
            }
            setShowModal(false)
            setEditingId(null)
            setFormData({
                description: '',
                amount: '',
                type: 'DESPESA',
                date: new Date().toISOString().split('T')[0],
                category_id: ''
            })
            fetchData()
        } catch (err) {
            alert('Erro ao salvar transação: ' + err.message)
        }
    }

    const handleDelete = async (id) => {
        if (!confirm('Tem certeza?')) return
        try {
            await api.delete(`/transactions/${id}`)
            fetchData()
        } catch (err) {
            alert('Erro ao excluir')
        }
    }

    const handleEdit = (t) => {
        setEditingId(t.id)
        setFormData({
            description: t.description,
            amount: t.amount,
            type: t.type,
            date: t.date.split('T')[0],
            category_id: t.category_id
        })
        setShowModal(true)
    }

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    };

    if (loading) return <div>Carregando transações...</div>

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Transações</h1>
                    <p className="text-slate-500">Gerencie suas entradas e saídas</p>
                </div>
                <div className="flex space-x-3">
                    <button
                        onClick={() => setShowCategoriesModal(true)}
                        className="bg-white text-slate-600 px-6 py-3 rounded-xl border border-slate-200 font-semibold flex items-center space-x-2 hover:bg-slate-50 transition-all"
                    >
                        <Settings size={20} />
                        <span>Categorias</span>
                    </button>
                    <button
                        onClick={() => setShowModal(true)}
                        className="bg-primary-600 text-white px-6 py-3 rounded-xl font-semibold flex items-center space-x-2 hover:bg-primary-700 transition-all shadow-lg"
                    >
                        <Plus size={20} />
                        <span>Nova Transação</span>
                    </button>
                </div>
            </div>

            {/* Transactions Table/List */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                        <tr>
                            <th className="px-6 py-4">Descrição</th>
                            <th className="px-6 py-4">Categoria</th>
                            <th className="px-6 py-4">Data</th>
                            <th className="px-6 py-4">Valor</th>
                            <th className="px-6 py-4 text-right">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {transactions.map((t) => (
                            <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-6 py-4">
                                    <p className="font-semibold text-slate-900">{t.description}</p>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-medium">
                                        {t.category?.name}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-500">
                                    {new Date(t.date).toLocaleDateString('pt-BR')}
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`font-bold ${t.type === 'RECEITA' ? 'text-green-600' : 'text-red-600'}`}>
                                        {t.type === 'RECEITA' ? '+' : '-'} {formatCurrency(t.amount)}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right space-x-2">
                                    <button onClick={() => handleEdit(t)} className="text-slate-400 hover:text-primary-600 p-1">
                                        <Edit2 size={18} />
                                    </button>
                                    <button onClick={() => handleDelete(t.id)} className="text-slate-400 hover:text-red-600 p-1">
                                        <Trash2 size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {transactions.length === 0 && (
                            <tr>
                                <td colSpan="5" className="px-6 py-10 text-center text-slate-500 italic">
                                    Nenhuma transação encontrada.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl animate-in fade-in zoom-in duration-200">
                        <h2 className="text-2xl font-bold text-slate-900 mb-6">
                            {editingId ? 'Editar Transação' : 'Nova Transação'}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Descrição</label>
                                <input
                                    autoFocus
                                    required
                                    type="text"
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Valor (R$)</label>
                                    <input
                                        required
                                        type="number"
                                        step="0.01"
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                                        value={formData.amount}
                                        onChange={e => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Tipo</label>
                                    <select
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                                        value={formData.type}
                                        onChange={e => setFormData({ ...formData, type: e.target.value })}
                                    >
                                        <option value="DESPESA">Despesa</option>
                                        <option value="RECEITA">Receita</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Data</label>
                                <input
                                    required
                                    type="date"
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                                    value={formData.date}
                                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Categoria</label>
                                <select
                                    required
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                                    value={formData.category_id}
                                    onChange={e => setFormData({ ...formData, category_id: e.target.value })}
                                >
                                    <option value="">Selecione uma categoria</option>
                                    {categories.map(c => (
                                        <option key={c.id} value={c.id}>{c.name} ({c.type})</option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex space-x-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-3 px-4 bg-slate-100 text-slate-600 font-medium rounded-xl hover:bg-slate-200"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-3 px-4 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 shadow-lg shadow-primary-500/30"
                                >
                                    Salvar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default TransactionsPage
