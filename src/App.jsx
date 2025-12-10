import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Trophy,
  User,
  LogOut,
  Sparkles,
  CheckCircle2,
  Crown,
  Eye,
  EyeOff,
  Search,
} from "lucide-react";
import AdminView from "./AdminView";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function App() {
  const [view, setView] = useState("home"); // home, login, dashboard, scoring, admin
  const [judge, setJudge] = useState(null);
  const [pin, setPin] = useState("");
  const [data, setData] = useState({
    categories: [],
    contestants: [],
    scores: [],
  });
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedContestant, setSelectedContestant] = useState(null);
  const [scores, setScores] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [hideScored, setHideScored] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setJudge(data);
      setView("dashboard");
      fetchData(data.id);
    } catch (err) {
      setError(err.message);
      if (pin === "0000") {
        setJudge({ _id: "demo", name: "Demo Judge" });
        setView("dashboard");
        setData({
          categories: [
            {
              _id: "1",
              name: "College Uniform - Male",
              gender: "Male",
              criteria: [
                { name: "Runway", maxScore: 40 },
                { name: "Attire Presentation", maxScore: 40 },
                { name: "Introduction", maxScore: 10 },
                { name: "Overall Impression", maxScore: 10 },
              ],
            },
            {
              _id: "2",
              name: "Sports Category - Male",
              gender: "Male",
              criteria: [
                { name: "Runway & Athletic Movement", maxScore: 40 },
                { name: "Sportswear Presentation", maxScore: 40 },
                { name: "Concept Execution", maxScore: 10 },
                { name: "Expression & Energy", maxScore: 10 },
              ],
            },
          ],
          contestants: [
            {
              _id: "c1",
              number: 1,
              name: "Gayapa, Eco",
              gender: "Male",
              partnerNumber: 1,
            },
            {
              _id: "c2",
              number: 2,
              name: "Obanil, Mark Justine",
              gender: "Male",
              partnerNumber: 2,
            },
          ],
          scores: [],
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchData = async (judgeId) => {
    try {
      const res = await fetch(`${API_URL}/init/${judgeId}`);
      if (res.ok) {
        const resData = await res.json();
        setData(resData);
      }
    } catch (err) {
      console.error("Failed to fetch data", err);
    }
  };

  const handleScoreSubmit = async () => {
    if (!selectedCategory || !selectedContestant) return;

    // Calculate weighted scores
    const currentScores = scores;
    const criteriaScores = {};
    let total = 0;

    selectedCategory.criteria.forEach((criterion) => {
      const rawScore = parseInt(currentScores[criterion.name] || 0);
      const weight = criterion.maxScore / 100; // e.g., 40/100 = 0.4
      const weightedScore = rawScore * weight; // e.g., 90 * 0.4 = 36
      criteriaScores[criterion.name] = weightedScore;
      total += weightedScore;
    });

    const newScore = {
      judgeId: judge.id,
      contestantId: selectedContestant.id,
      categoryId: selectedCategory.id,
      criteriaScores: criteriaScores,
      totalScore: total,
    };

    // Update local state immediately for better UX
    setData((prev) => ({
      ...prev,
      scores: [
        ...prev.scores.filter(
          (s) =>
            !(
              s.contestantId === selectedContestant.id &&
              s.categoryId === selectedCategory.id
            ),
        ),
        newScore,
      ],
    }));

    setView("dashboard");

    try {
      const response = await fetch(`${API_URL}/score`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newScore),
      });
      
      if (!response.ok) {
        const error = await response.json();
        console.error("Failed to submit score:", error);
        alert("Failed to submit score. Please try again.");
      }
    } catch (err) {
      console.error("Failed to save score", err);
      alert("Network error. Please check your connection.");
    }
  };

  const isScored = (contestantId, categoryId) => {
    return data.scores.some(
      (s) => s.contestantId === contestantId && s.categoryId === categoryId
    );
  };

  // Admin View
  if (view === "admin") {
    return <AdminView />;
  }

  // Home Page
  if (view === "home") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-700"></div>
        </div>

        <Card className="w-full max-w-md glass glow-sm relative z-10 border-primary/20">
          <CardHeader className="text-center space-y-4 pb-8">
            <div className="mx-auto w-20 h-20 bg-gradient-to-br from-primary to-purple-600 rounded-2xl flex items-center justify-center glow rotate-3 hover:rotate-6 transition-transform duration-300">
              <Crown className="h-10 w-10 text-white" />
            </div>
            <div>
              <CardTitle className="text-4xl font-bold bg-gradient-to-r from-primary via-purple-400 to-primary bg-clip-text text-transparent animate-gradient">
                Pageant Voting
              </CardTitle>
              <p className="text-muted-foreground mt-2">Choose your role</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              onClick={() => setView("login")}
              className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 glow-sm transition-all duration-300"
            >
              <User className="mr-2 h-5 w-5" />
              Judge Login
            </Button>
            <Button
              onClick={() => setView("admin")}
              variant="outline"
              className="w-full h-14 text-lg font-semibold border-primary/20 hover:bg-primary/10 hover:border-primary/30"
            >
              <Eye className="mr-2 h-5 w-5" />
              View Results (No Password)
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (view === "login") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-700"></div>
        </div>

        <Card className="w-full max-w-md glass glow-sm relative z-10 border-primary/20">
          <CardHeader className="text-center space-y-4 pb-8">
            <Button
              variant="ghost"
              className="absolute top-4 left-4 hover:bg-transparent hover:text-primary"
              onClick={() => setView("home")}
            >
              ← Back
            </Button>
            <div className="mx-auto w-20 h-20 bg-gradient-to-br from-primary to-purple-600 rounded-2xl flex items-center justify-center glow rotate-3 hover:rotate-6 transition-transform duration-300">
              <Crown className="h-10 w-10 text-white" />
            </div>
            <div>
              <CardTitle className="text-4xl font-bold bg-gradient-to-r from-primary via-purple-400 to-primary bg-clip-text text-transparent animate-gradient">
                Judge Login
              </CardTitle>
              <p className="text-muted-foreground mt-2">
                Enter your PIN to vote
              </p>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="pin" className="text-sm font-medium">
                  Enter Your PIN
                </Label>
                <Input
                  id="pin"
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="••••"
                  className="text-center text-3xl tracking-widest h-16 bg-secondary/50 border-primary/20 focus:border-primary focus:ring-primary/20"
                  maxLength={4}
                />
              </div>
              {error && (
                <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm text-center">
                  {error}
                </div>
              )}
              <Button
                type="submit"
                className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 glow-sm transition-all duration-300"
                disabled={loading || pin.length !== 4}
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Authenticating...
                  </div>
                ) : (
                  "Enter System"
                )}
              </Button>
              <div className="text-xs text-center text-muted-foreground pt-2">
                Demo Mode: Use PIN{" "}
                <span className="text-primary font-mono">0000</span>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (view === "dashboard") {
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
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-purple-600 rounded-xl flex items-center justify-center glow-sm">
                  <Sparkles className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
                    Welcome, {judge?.name}
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    Select a category to begin judging
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setView("home")}
                className="hover:bg-primary/10 hover:text-primary transition-colors"
              >
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </header>

          {/* Categories */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <Trophy className="h-6 w-6 text-primary" />
              <h2 className="text-xl font-bold">Categories</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data.categories.map((cat) => (
                <Card
                  key={cat.id}
                  className={`cursor-pointer transition-all duration-300 hover:scale-[1.02] glass border ${
                    selectedCategory?.id === cat.id
                      ? "border-primary ring-2 ring-primary/20 glow"
                      : "border-primary/10 hover:border-primary/30"
                  }`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg font-semibold">
                        {cat.name}
                      </CardTitle>
                      <div className="px-3 py-1 bg-primary/20 rounded-full text-xs font-medium text-primary border border-primary/30">
                        {cat.gender}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="text-xs text-muted-foreground space-y-1">
                      {cat.criteria?.slice(0, 2).map((c, i) => (
                        <div key={i} className="flex justify-between">
                          <span>{c.name}</span>
                          <span className="text-primary">{c.maxScore}pts</span>
                        </div>
                      ))}
                      {cat.criteria?.length > 2 && (
                        <div className="text-muted-foreground/60">
                          +{cat.criteria.length - 2} more...
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Contestants */}
          {selectedCategory && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <User className="h-6 w-6 text-primary" />
                  <div>
                    <h2 className="text-xl font-bold">Contestants</h2>
                    <p className="text-sm text-muted-foreground">
                      {selectedCategory.name}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="relative w-full md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search name or number..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 bg-secondary/50 border-primary/10 transition-all focus:ring-primary/20"
                    />
                  </div>
                  <Button
                    variant={hideScored ? "default" : "outline"}
                    size="sm"
                    onClick={() => setHideScored(!hideScored)}
                    className="gap-2 whitespace-nowrap"
                  >
                    {hideScored ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}
                    {hideScored ? "Hiding Scored" : "Show All"}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {data.contestants
                  .filter((c) => {
                    // 1. Filter by Category Gender
                    const genderMatch = selectedCategory.gender === "Both" || selectedCategory.gender === c.gender;
                    if (!genderMatch) return false;

                    // 2. Filter by Search Term
                    const searchMatch = 
                      c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                      c.number.toString().includes(searchTerm);
                    if (!searchMatch) return false;

                    // 3. Filter by Scored Status
                    const scored = isScored(c.id, selectedCategory.id);
                    if (hideScored && scored) return false;

                    return true;
                  })
                  .map((contestant) => {
                    const scored = isScored(
                      contestant.id,
                      selectedCategory.id,
                    );
                    return (
                      <Card
                        key={contestant.id}
                        className={`transition-all duration-300 glass border cursor-pointer ${
                          scored
                            ? "border-green-500/30 bg-green-500/5 hover:border-green-500/50 hover:scale-[1.01]"
                            : "border-primary/10 hover:border-primary/30 hover:glow-sm hover:scale-[1.02]"
                        }`}
                        onClick={() => {
                          setSelectedContestant(contestant);
                          const existing = data.scores.find(
                            (s) =>
                              s.contestantId === contestant.id &&
                              s.categoryId === selectedCategory.id,
                          );
                          if (existing) {
                            // Load existing scores for viewing
                            setScores(existing.criteriaScores);
                          } else {
                            // Clear scores for new entry
                            setScores({});
                          }
                          setView("scoring");
                        }}
                      >
                        <CardContent className="p-5">
                          <div className="flex items-center gap-4">
                            <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center font-bold text-white text-xl glow-sm">
                              #{contestant.number}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold truncate">
                                {contestant.name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {contestant.gender}
                                {scored && <span className="ml-2 text-green-500">• Click to view score</span>}
                              </p>
                            </div>
                            {scored && (
                              <CheckCircle2 className="flex-shrink-0 text-green-500 h-6 w-6" />
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (view === "scoring") {
    // Check if this contestant is already scored
    const isAlreadyScored = isScored(selectedContestant.id, selectedCategory.id);
    
    // Calculate weighted total
    let totalScore = 0;
    selectedCategory.criteria.forEach((criterion) => {
      const rawScore = parseInt(scores[criterion.name] || 0);
      const weight = criterion.maxScore / 100;
      totalScore += rawScore * weight;
    });
    const maxScore = 100; // Always 100 total

    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/3 right-1/3 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 min-h-screen flex flex-col">
          {/* Header */}
          <header className="glass border-b border-primary/10 p-4 md:p-6">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center justify-between mb-4">
                <Button
                  variant="ghost"
                  className="pl-0 hover:bg-transparent hover:text-primary"
                  onClick={() => setView("dashboard")}
                >
                  ← Back to Dashboard
                </Button>
                {isAlreadyScored && (
                  <div className="flex items-center gap-2 px-4 py-2 bg-green-500/20 border border-green-500/30 rounded-lg">
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                    <span className="text-sm font-semibold text-green-500">Viewing Your Score</span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center font-bold text-white text-2xl glow">
                  #{selectedContestant.number}
                </div>
                <div className="flex-1">
                  <span className="text-sm text-primary font-medium">
                    {selectedCategory.name}
                  </span>
                  <h1 className="text-2xl md:text-3xl font-bold">
                    {selectedContestant.name}
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    {selectedContestant.gender}
                  </p>
                </div>
              </div>
            </div>
          </header>

          {/* Scoring Form */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-32">
            <div className="max-w-4xl mx-auto space-y-6">
              {selectedCategory.criteria.map((c, idx) => {
                const rawScore = parseInt(scores[c.name] || 0);
                const weight = c.maxScore / 100;
                const weightedScore = (rawScore * weight).toFixed(2);

                return (
                  <Card key={idx} className="glass border-primary/10 glow-sm">
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <div>
                            <Label className="text-lg font-semibold">
                              {c.name}
                            </Label>
                            <p className="text-xs text-muted-foreground mt-1">
                              Weight: {c.maxScore}% of total score
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">
                              Weighted Score
                            </p>
                            <p className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
                              {weightedScore}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {rawScore} × {weight} = {weightedScore}
                            </p>
                          </div>
                        </div>
                        <div className="relative">
                          <Label
                            htmlFor={`score-${idx}`}
                            className="text-sm text-muted-foreground mb-2 block"
                          >
                            Enter score (1-100)
                          </Label>
                          <Input
                            id={`score-${idx}`}
                            type="number"
                            min="0"
                            max="100"
                            value={scores[c.name] || ""}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 0;
                              if (val >= 0 && val <= 100) {
                                setScores({ ...scores, [c.name]: val });
                              }
                            }}
                            placeholder="0-100"
                            className="text-center text-4xl h-20 font-bold bg-secondary/50 border-primary/20 focus:border-primary focus:ring-primary/20"
                          />
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground bg-secondary/30 p-3 rounded-lg">
                          <span>Min: 0</span>
                          <span className="text-primary font-semibold">
                            Range: 0-100
                          </span>
                          <span>Max: 100</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Footer with Submit - Sticky */}
          <div className="glass border-t border-primary/10 p-4 md:p-6 sticky bottom-0 z-20 backdrop-blur-2xl shadow-2xl">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Total Weighted Score
                  </p>
                  <p className="text-3xl font-bold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
                    {totalScore.toFixed(2)}{" "}
                    <span className="text-lg text-muted-foreground">
                      / {maxScore}
                    </span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Percentage</p>
                  <p className="text-2xl font-bold text-primary">
                    {totalScore.toFixed(1)}%
                  </p>
                </div>
              </div>
              <Button
                size="lg"
                className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 glow transition-all duration-300 shadow-lg"
                onClick={handleScoreSubmit}
              >
                <CheckCircle2 className="mr-2 h-5 w-5" />
                Submit Score
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <div>Loading...</div>;
}

export default App;
