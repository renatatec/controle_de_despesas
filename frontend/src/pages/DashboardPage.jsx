import { useEffect, useState } from 'react';
import api from '../services/api';
import { ArrowUpCircle, ArrowDownCircle, Wallet, Target, Plus } from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

const DashboardPage = () => {
    const [data, setData] = useState(null);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showBudgetForm, setShowBudgetForm] = useState(false);
    const [budgetData, setBudgetData] = useState({ category_id: '', amount: '' });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [dashRes, catRes] = await Promise.all([
                api.get('/dashboard'),
                api.get('/categories')
            ]);
            setData(dashRes.data);
            setCategories(catRes.data.filter(c => c.type === 'DESPESA'));
        } catch (err) {
            console.error('Erro ao buscar dados', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSetBudget = async (e) => {
        e.preventDefault();
        try {
            const now = new Date();
            await api.post('/budgets', {
                ...budgetData,
                amount: parseFloat(budgetData.amount),
                month: now.getMonth() + 1,
                year: now.getFullYear()
            });
            setShowBudgetForm(false);
            setBudgetData({ category_id: '', amount: '' });
            fetchData();
        } catch (err) {
            alert('Erro ao definir meta');
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
        </div>
    );

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    };

    const chartData = {
        labels: data?.gastosPorCategoria.map(c => c.name) || [],
        datasets: [{
            data: data?.gastosPorCategoria.map(c => c.total) || [],
            backgroundColor: ['#0ea5e9', '#8b5cf6', '#ec4899', '#f97316', '#10b981', '#facc15'],
            borderWidth: 0,
        }],
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
                    <p className="text-slate-500">Resumo da sua saúde financeira</p>
                </div>
                <button
                    onClick={() => setShowBudgetForm(true)}
                    className="bg-white text-slate-600 px-5 py-2.5 rounded-xl border border-slate-200 font-bold flex items-center space-x-2 hover:bg-slate-50 transition-all shadow-sm"
                >
                    <Target size={18} className="text-primary-600" />
                    <span>Definir Meta de Gasto</span>
                </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4 transition-transform hover:scale-[1.02]">
                    <div className="bg-green-100 p-4 rounded-2xl text-green-600">
                        <ArrowUpCircle size={32} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Receitas</p>
                        <p className="text-2xl font-black text-slate-900">{formatCurrency(data?.totalReceitas || 0)}</p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4 transition-transform hover:scale-[1.02]">
                    <div className="bg-red-100 p-4 rounded-2xl text-red-600">
                        <ArrowDownCircle size={32} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Despesas</p>
                        <p className="text-2xl font-black text-slate-900">{formatCurrency(data?.totalDespesas || 0)}</p>
                    </div>
                </div>

                <div className="bg-primary-600 p-6 rounded-2xl shadow-lg flex items-center space-x-4 transition-transform hover:scale-[1.02]">
                    <div className="bg-white/20 p-4 rounded-2xl text-white">
                        <Wallet size={32} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-white/70 uppercase tracking-wider">Saldo Total</p>
                        <p className="text-2xl font-black text-white">{formatCurrency(data?.saldo || 0)}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Metas (Budgets) Section */}
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                            <Target size={22} className="text-primary-600" />
                            Minhas Metas
                        </h2>
                    </div>
                    {data?.metas.length > 0 ? (
                        <div className="space-y-6">
                            {data.metas.map((meta, idx) => (
                                <div key={idx} className="space-y-3">
                                    <div className="flex justify-between text-sm">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-slate-700">{meta.category}</span>
                                            <span className="text-xs text-slate-400">Gasto: {formatCurrency(meta.spent)} / Limite: {formatCurrency(meta.limit)}</span>
                                        </div>
                                        <span className={`font-black ${meta.percent > 100 ? 'text-red-600' : 'text-slate-900'}`}>
                                            {Math.round(meta.percent)}%
                                        </span>
                                    </div>
                                    <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all duration-1000 ease-out ${meta.percent > 100 ? 'bg-red-500' : meta.percent > 80 ? 'bg-amber-500' : 'bg-primary-500'}`}
                                            style={{ width: `${Math.min(meta.percent, 100)}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-10 text-center">
                            <p className="text-slate-400 italic mb-4">Você ainda não definiu metas para este mês.</p>
                            <button
                                onClick={() => setShowBudgetForm(true)}
                                className="text-primary-600 font-bold hover:underline"
                            >
                                Começar agora
                            </button>
                        </div>
                    )}
                </div>

                {/* Charts Section */}
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
                    <h2 className="text-xl font-bold text-slate-900 mb-6">Gastos por Categoria</h2>
                    {data?.gastosPorCategoria.length > 0 ? (
                        <div className="flex-1 flex items-center justify-center">
                            <div className="max-w-[280px] w-full">
                                <Doughnut
                                    data={chartData}
                                    options={{
                                        plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, padding: 20 } } },
                                        cutout: '75%'
                                    }}
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex items-center justify-center py-10">
                            <p className="text-slate-400 italic">Nenhuma despesa para exibir no gráfico.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Budget Form Modal */}
            {showBudgetForm && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-[70] p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-8 shadow-2xl animate-in zoom-in duration-200">
                        <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                            <Target size={24} className="text-primary-600" />
                            Definir Meta
                        </h2>
                        <form onSubmit={handleSetBudget} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Categoria</label>
                                <select
                                    required
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-500"
                                    value={budgetData.category_id}
                                    onChange={e => setBudgetData({ ...budgetData, category_id: e.target.value })}
                                >
                                    <option value="">Selecione...</option>
                                    {categories.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Limite Mensal (R$)</label>
                                <input
                                    required
                                    type="number"
                                    placeholder="Ex: 500"
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-500"
                                    value={budgetData.amount}
                                    onChange={e => setBudgetData({ ...budgetData, amount: e.target.value })}
                                />
                            </div>
                            <div className="flex space-x-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowBudgetForm(false)}
                                    className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-3 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 shadow-lg shadow-primary-500/30"
                                >
                                    Salvar Meta
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardPage;
