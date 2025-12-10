import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, Medal, Crown, RefreshCw, ChevronDown, ChevronUp, TrendingUp, Award, BarChart3, Users } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function AdminView() {
  const [results, setResults] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [expandedContestant, setExpandedContestant] = useState(null);

  const fetchResults = async () => {
    setLoading(true);
    try {
      const [resultsRes, categoriesRes] = await Promise.all([
        fetch(`${API_URL}/results`),
        fetch(`${API_URL}/init/admin`)
      ]);
      
      if (resultsRes.ok) {
        const data = await resultsRes.json();
        setResults(data);
      }
      
      if (categoriesRes.ok) {
        const data = await categoriesRes.json();
        setCategories(data.categories || []);
      }
    } catch (error) {
      console.error('Failed to fetch results:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
    const interval = setInterval(fetchResults, 10000);
    return () => clearInterval(interval);
  }, []);

  const getRankIcon = (rank) => {
    if (rank === 1) return <Crown className="h-7 w-7 text-yellow-500" />;
    if (rank === 2) return <Medal className="h-7 w-7 text-gray-400" />;
    if (rank === 3) return <Medal className="h-7 w-7 text-amber-700" />;
    return <Award className="h-6 w-6 text-primary" />;
  };

  const getRankColor = (rank) => {
    if (rank === 1) return 'from-yellow-500/20 to-yellow-600/20 border-yellow-500/40';
    if (rank === 2) return 'from-gray-400/20 to-gray-500/20 border-gray-400/40';
    if (rank === 3) return 'from-amber-700/20 to-amber-800/20 border-amber-700/40';
    return 'from-primary/10 to-purple-500/10 border-primary/20';
  };

  const getRankBadge = (rank) => {
    if (rank === 1) return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/40 font-bold';
    if (rank === 2) return 'bg-gray-400/20 text-gray-400 border-gray-400/40 font-bold';
    if (rank === 3) return 'bg-amber-700/20 text-amber-700 border-amber-700/40 font-bold';
    return 'bg-primary/20 text-primary border-primary/30';
  };

  // Filter results by category
  const filteredResults = selectedCategory === 'all' 
    ? results 
    : results.filter(r => {
        const categoryId = r.category?.id;
        // Ensure both are same type for comparison
        return categoryId === selectedCategory || String(categoryId) === String(selectedCategory);
      });

  // Get leading contestant
  const leadingContestant = filteredResults.length > 0 ? filteredResults[0] : null;

  // Calculate statistics
  const totalVotes = filteredResults.reduce((sum, r) => sum + (r.breakdown?.length || 0), 0);
  const avgScore = filteredResults.length > 0 
    ? (filteredResults.reduce((sum, r) => sum + r.totalAccumulated, 0) / filteredResults.length).toFixed(2)
    : '0.00';

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
        {/* Header */}
        <header className="glass rounded-2xl p-6 mb-6 border border-primary/10 glow-sm">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-primary to-purple-600 rounded-xl flex items-center justify-center glow-sm">
                <Trophy className="h-7 w-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
                  Vote Tabulation System
                </h1>
                <p className="text-sm text-muted-foreground mt-1">Real-time results and comprehensive analytics</p>
              </div>
            </div>
            <Button 
              onClick={fetchResults}
              variant="outline"
              size="sm"
              className="gap-2 border-primary/20 hover:bg-primary/10"
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </header>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card className="glass border-primary/10">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Contestants</p>
                  <p className="text-2xl font-bold">{filteredResults.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="glass border-primary/10">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                  <BarChart3 className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Votes Cast</p>
                  <p className="text-2xl font-bold">{totalVotes}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="glass border-primary/10">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                  <Award className="h-6 w-6 text-purple-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Average Score</p>
                  <p className="text-2xl font-bold">{avgScore}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Leading Contestant Banner */}
        {leadingContestant && (
          <div className="glass rounded-2xl p-6 mb-6 border-2 border-yellow-500/40 bg-gradient-to-r from-yellow-500/10 to-amber-500/10 glow">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <div className="w-20 h-20 bg-gradient-to-br from-yellow-500 to-amber-600 rounded-2xl flex items-center justify-center glow shadow-lg">
                <Crown className="h-10 w-10 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-5 w-5 text-yellow-500" />
                  <span className="text-sm font-bold text-yellow-500 uppercase tracking-wide">Currently Leading</span>
                </div>
                <h2 className="text-3xl font-bold mb-1">{leadingContestant.contestant?.name}</h2>
                <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <span className="font-semibold text-primary">#{leadingContestant.contestant?.number}</span>
                  </span>
                  <span>•</span>
                  <span>{leadingContestant.contestant?.gender}</span>
                  {selectedCategory !== 'all' && (
                    <>
                      <span>•</span>
                      <span className="text-primary">{leadingContestant.category?.name}</span>
                    </>
                  )}
                </div>
              </div>
              <div className="text-center md:text-right">
                <p className="text-sm text-muted-foreground mb-1">Total Score</p>
                <p className="text-5xl font-bold bg-gradient-to-r from-yellow-500 to-amber-500 bg-clip-text text-transparent">
                  {leadingContestant.totalAccumulated.toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  {leadingContestant.breakdown?.length} judge{leadingContestant.breakdown?.length !== 1 ? 's' : ''} voted
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Category Filter */}
        <div className="glass rounded-xl p-4 mb-6 border border-primary/10">
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 className="h-5 w-5 text-primary" />
            <h3 className="font-semibold">Filter by Category</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => setSelectedCategory('all')}
              variant={selectedCategory === 'all' ? 'default' : 'outline'}
              size="sm"
              className={selectedCategory === 'all' ? 'bg-gradient-to-r from-primary to-purple-600' : 'border-primary/20'}
            >
              All Categories
            </Button>
            {categories.map(cat => (
              <Button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                variant={selectedCategory === cat.id ? 'default' : 'outline'}
                size="sm"
                className={selectedCategory === cat.id ? 'bg-gradient-to-r from-primary to-purple-600' : 'border-primary/20'}
              >
                {cat.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Results */}
        {loading && results.length === 0 ? (
          <div className="text-center py-16 glass rounded-xl border border-primary/10">
            <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground text-lg">Loading results...</p>
          </div>
        ) : filteredResults.length === 0 ? (
          <div className="text-center py-16 glass rounded-xl border border-primary/10">
            <Trophy className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground text-lg">No votes submitted yet for this category</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredResults.map((result, index) => {
              const contestantId = result.contestant?.id;
              const categoryId = result.category?.id;
              const resultKey = `contestant-${contestantId}-category-${categoryId}`;
              const isExpanded = expandedContestant === resultKey;
              const rank = index + 1;
              
              return (
                <Card 
                  key={resultKey}
                  className={`glass border-2 bg-gradient-to-r ${getRankColor(rank)} transition-all duration-300 hover:scale-[1.01] hover:shadow-xl`}
                >
                  <CardContent className="p-6">
                    {/* Main Row */}
                    <div className="flex items-center gap-4 md:gap-6">
                      {/* Rank */}
                      <div className="flex-shrink-0 w-20 h-20 rounded-xl bg-gradient-to-br from-background to-background/50 flex flex-col items-center justify-center border-2 border-primary/20 shadow-lg">
                        {getRankIcon(rank)}
                        <span className="text-xs font-semibold text-muted-foreground mt-1">#{rank}</span>
                      </div>

                      {/* Contestant Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center font-bold text-white text-lg glow-sm shadow-lg">
                            #{result.contestant?.number}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-xl md:text-2xl font-bold truncate">{result.contestant?.name}</h3>
                            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground mt-1">
                              <span className="px-2 py-0.5 bg-secondary rounded-full">{result.contestant?.gender}</span>
                              {result.category && (
                                <span className="px-2 py-0.5 bg-primary/20 text-primary rounded-full font-medium">
                                  {result.category.name}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        {/* Quick Stats */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                          <div className="bg-secondary/50 p-3 rounded-lg border border-primary/10">
                            <p className="text-xs text-muted-foreground mb-1">Judges</p>
                            <p className="text-lg font-bold text-primary">{result.breakdown?.length || 0}</p>
                          </div>
                          <div className="bg-secondary/50 p-3 rounded-lg border border-primary/10">
                            <p className="text-xs text-muted-foreground mb-1">Average</p>
                            <p className="text-lg font-bold text-primary">
                              {result.breakdown?.length > 0 
                                ? (result.totalAccumulated / result.breakdown.length).toFixed(2)
                                : '0.00'}
                            </p>
                          </div>
                          <div className="bg-secondary/50 p-3 rounded-lg border border-primary/10">
                            <p className="text-xs text-muted-foreground mb-1">Rank</p>
                            <span className={`inline-block px-3 py-1 rounded-lg border text-sm font-bold ${getRankBadge(rank)}`}>
                              #{rank}
                            </span>
                          </div>
                          <div className="bg-secondary/50 p-3 rounded-lg border border-primary/10">
                            <p className="text-xs text-muted-foreground mb-1">Status</p>
                            <p className="text-sm font-semibold text-green-500">✓ Scored</p>
                          </div>
                        </div>
                      </div>

                      {/* Total Score */}
                      <div className="flex-shrink-0 text-center">
                        <p className="text-sm text-muted-foreground mb-2">Total Score</p>
                        <div className="w-24 h-24 rounded-xl bg-gradient-to-br from-primary/20 to-purple-500/20 border-2 border-primary/30 flex flex-col items-center justify-center shadow-lg">
                          <p className="text-3xl font-bold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
                            {result.totalAccumulated.toFixed(1)}
                          </p>
                          <p className="text-xs text-muted-foreground">/ 100</p>
                        </div>
                      </div>

                      {/* Expand Button */}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          setExpandedContestant(prev => prev === resultKey ? null : resultKey);
                        }}
                        className="flex-shrink-0 hover:bg-primary/10"
                      >
                        {isExpanded ? <ChevronUp className="h-6 w-6" /> : <ChevronDown className="h-6 w-6" />}
                      </Button>
                    </div>

                    {/* Expanded Details */}
                    {(() => {
                      const shouldExpand = isExpanded && result.breakdown && result.breakdown.length > 0;
                      console.log(`Contestant ${contestantId}-${categoryId}:`, {
                        resultKey,
                        expandedContestant,
                        isExpanded,
                        shouldExpand,
                        hasBreakdown: !!result.breakdown
                      });
                      return shouldExpand;
                    })() && (
                      <div className="mt-6 pt-6 border-t-2 border-primary/20">
                        <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                          <Trophy className="h-5 w-5 text-primary" />
                          Detailed Score Breakdown
                        </h4>
                        <div className="grid gap-4">
                          {result.breakdown.map((score, idx) => (
                            <div key={idx} className="glass p-5 rounded-xl border-2 border-primary/10 hover:border-primary/20 transition-all">
                              <div className="flex justify-between items-center mb-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gradient-to-br from-primary to-purple-600 rounded-lg flex items-center justify-center text-white font-bold glow-sm">
                                      J{score.judgeId}
                                    </div>
                                    <div>
                                      <p className="font-bold text-lg">{score.judgeName || `Judge ${score.judgeId}`}</p>
                                      <p className="text-xs text-muted-foreground">Individual Assessment</p>
                                    </div>
                                  </div>
                                <div className="text-right">
                                  <p className="text-3xl font-bold text-primary">{score.score.toFixed(2)}</p>
                                  <p className="text-xs text-muted-foreground">out of 100</p>
                                </div>
                              </div>
                              
                              {/* Criteria Breakdown */}
                              {score.criteriaScores && (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                                  {Object.entries(score.criteriaScores).map(([criterion, points], i) => (
                                    <div key={i} className="bg-secondary/50 p-3 rounded-lg border border-primary/10">
                                      <p className="text-xs text-muted-foreground mb-1 truncate" title={criterion}>
                                        {criterion}
                                      </p>
                                      <p className="text-xl font-bold text-primary">{points.toFixed(2)}</p>
                                      <p className="text-xs text-muted-foreground">points</p>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                        
                        {/* Summary Stats */}
                        <div className="mt-6 grid grid-cols-3 gap-4">
                          <div className="bg-gradient-to-br from-green-500/20 to-green-600/20 p-4 rounded-xl text-center border-2 border-green-500/30">
                            <p className="text-sm text-muted-foreground mb-1">Highest Score</p>
                            <p className="text-2xl font-bold text-green-500">
                              {Math.max(...result.breakdown.map(b => b.score)).toFixed(2)}
                            </p>
                          </div>
                          <div className="bg-gradient-to-br from-red-500/20 to-red-600/20 p-4 rounded-xl text-center border-2 border-red-500/30">
                            <p className="text-sm text-muted-foreground mb-1">Lowest Score</p>
                            <p className="text-2xl font-bold text-red-500">
                              {Math.min(...result.breakdown.map(b => b.score)).toFixed(2)}
                            </p>
                          </div>
                          <div className="bg-gradient-to-br from-primary/20 to-purple-500/20 p-4 rounded-xl text-center border-2 border-primary/30">
                            <p className="text-sm text-muted-foreground mb-1">Average Score</p>
                            <p className="text-2xl font-bold text-primary">
                              {(result.totalAccumulated / result.breakdown.length).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminView;
