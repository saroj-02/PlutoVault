import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Film, Tv, PlaySquare, TrendingUp, CheckCircle2, Clock } from 'lucide-react';
import api from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('dashboard/stats/');
        setStats(response.data);
      } catch (error) {
        console.error('Failed to fetch stats', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const statCards = [
    { title: 'Total Movies', value: stats?.total_movies || 0, icon: Film, color: 'from-blue-500 to-cyan-400' },
    { title: 'Total Series', value: stats?.total_series || 0, icon: Tv, color: 'from-purple-500 to-indigo-400' },
    { title: 'Total Anime', value: stats?.total_anime || 0, icon: PlaySquare, color: 'from-pink-500 to-rose-400' },
  ];

  const progressStats = [
    { label: 'Completed', value: stats?.completed || 0, icon: CheckCircle2, color: 'text-green-400' },
    { label: 'In Progress', value: stats?.in_progress || 0, icon: TrendingUp, color: 'text-blue-400' },
    { label: 'New', value: stats?.new || 0, icon: Clock, color: 'text-purple-400' },
  ];

  return (
    <motion.div 
      className="space-y-8 max-md:space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      <div>
        <h1 className="text-3xl max-md:text-2xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-gray-400 max-md:text-sm">Welcome back! Here's an overview of your library.</p>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-md:gap-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div 
              key={index} 
              variants={itemVariants}
              className="glass-card p-6 max-md:p-4 rounded-2xl relative overflow-hidden group"
            >
              <div className={`absolute -right-6 -top-6 w-24 h-24 bg-gradient-to-br ${stat.color} rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity`} />
              
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} shadow-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              
              <div>
                <h3 className="text-gray-400 text-sm font-medium">{stat.title}</h3>
                <p className="text-3xl font-bold text-white mt-1">{stat.value}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Progress Section */}
      <motion.div variants={itemVariants} className="glass-card p-6 max-md:p-4 rounded-2xl">
        <h2 className="text-xl font-bold text-white mb-6">Library Status</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-md:gap-4">
          {progressStats.map((stat, index) => {
            const Icon = stat.icon;
            const percentage = stats?.total_items ? Math.round((stat.value / stats.total_items) * 100) : 0;
            return (
              <div key={index} className="bg-surface/50 rounded-xl p-4 border border-white/5">
                <div className="flex items-center gap-3 mb-3">
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                  <span className="text-gray-300 font-medium">{stat.label}</span>
                </div>
                <div className="flex items-end justify-between mb-2">
                  <span className="text-2xl font-bold text-white">{stat.value}</span>
                  <span className="text-sm text-gray-400">{percentage}%</span>
                </div>
                <div className="w-full bg-surface rounded-full h-2">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={`h-2 rounded-full ${
                      index === 0 ? 'bg-green-500' : index === 1 ? 'bg-blue-500' : 'bg-purple-500'
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Dashboard;
