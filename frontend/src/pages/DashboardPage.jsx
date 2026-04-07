import { useEffect, useState } from 'react';
import api from '../services/api';
import { ArrowUpCircle, ArrowDownCircle, Wallet } from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

const DashboardPage = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const res = await api.get('/dashboard');
                setData(res.data);
            } catch (err) {
                console.error('Erro ao buscar dados do dashboard', err);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboard();
    }, []);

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
        datasets: [
            {
                label: 'Total por Categoria',
                data: data?.gastosPorCategoria.map(c => c.total) || [],
                backgroundColor: [
                    '#0ea5e9',
                    '#8b5cf6',
                    '#ec4899',
                    '#f97316',
                    '#10b981',
                    '#facc15',
                ],
                borderWidth: 0,
            },
        ],
    };

    const chartOptions = {
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    usePointStyle: true,
                    padding: 20,
                },
            },
        },
        cutout: '70%',
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
                <p className="text-slate-500">Resumo da sua saúde financeira</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
                    <div className="bg-green-100 p-3 rounded-xl text-green-600">
                        <ArrowUpCircle size={32} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-500">Total de Receitas</p>
                        <p className="text-2xl font-bold text-slate-900">{formatCurrency(data?.totalReceitas || 0)}</p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
                    <div className="bg-red-100 p-3 rounded-xl text-red-600">
                        <ArrowDownCircle size={32} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-500">Total de Despesas</p>
                        <p className="text-2xl font-bold text-slate-900">{formatCurrency(data?.totalDespesas || 0)}</p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
                    <div className="bg-primary-100 p-3 rounded-xl text-primary-600">
                        <Wallet size={32} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-500">Saldo Atual</p>
                        <p className="text-2xl font-bold text-slate-900">{formatCurrency(data?.saldo || 0)}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Chart Section */}
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
                    <h2 className="text-xl font-bold text-slate-900 mb-6">Gastos por Categoria</h2>
                    {data?.gastosPorCategoria.length > 0 ? (
                        <div className="flex-1 flex items-center justify-center">
                            <div className="max-w-[300px] w-full">
                                <Doughnut data={chartData} options={chartOptions} />
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex items-center justify-center">
                            <p className="text-slate-500 italic">Nenhuma despesa registrada ainda.</p>
                        </div>
                    )}
                </div>

                {/* List Section */}
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                    <h2 className="text-xl font-bold text-slate-900 mb-6">Detalhamento</h2>
                    {data?.gastosPorCategoria.length > 0 ? (
                        <div className="space-y-4">
                            {data.gastosPorCategoria.map((cat, idx) => (
                                <div key={idx} className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="font-medium text-slate-700">{cat.name}</span>
                                        <span className="font-bold text-slate-900 font-mono">{formatCurrency(cat.total)}</span>
                                    </div>
                                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                                        <div
                                            className="bg-primary-600 h-2 rounded-full transition-all duration-1000 ease-out"
                                            style={{ width: `${Math.min((cat.total / data.totalDespesas) * 100, 100)}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-slate-500 italic">Adicione transações para ver o detalhamento.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
