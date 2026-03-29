import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './App.css';
import { Button } from './components/ui/button';
import { Badge } from './components/ui/badge';
import { 
  RefreshCw, Clock, Sparkles, Twitter, TrendingUp, Settings, 
  Play, Pause, ArrowUpRight, Zap, Moon, Sun, Filter, 
  Bookmark, Share2, MoreHorizontal, ChevronDown, Grid3x3, List,
  ChevronLeft, ChevronRight, Eye, MessageCircle, ArrowRight, Flame, Award, Hash
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
const API = `${BACKEND_URL}/api`;

// Enhanced Featured Carousel Component
const FeaturedCarousel = ({ articles, onTwitterPost, darkMode }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef(null);

  // Filter only articles with images
  const featuredArticles = articles.filter(article => article.image_url);

  useEffect(() => {
    if (!isPaused && featuredArticles.length > 1) {
      intervalRef.current = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % featuredArticles.length);
      }, 5000);
    }
    return () => clearInterval(intervalRef.current);
  }, [currentIndex, isPaused, featuredArticles.length]);

  const goToSlide = (index) => {
    setCurrentIndex(index);
  };

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + featuredArticles.length) % featuredArticles.length);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % featuredArticles.length);
  };

  if (!featuredArticles || featuredArticles.length === 0) return null;

  const currentArticle = featuredArticles[currentIndex];

  return (
    <div 
      className="featured-carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="carousel-container">
        <button 
          onClick={goToPrevious}
          className="carousel-arrow carousel-arrow-left"
          aria-label="Previous slide"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        
        <button 
          onClick={goToNext}
          className="carousel-arrow carousel-arrow-right"
          aria-label="Next slide"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        <div className="carousel-slide">
          <div className="carousel-image-container">
            <img 
              src={currentArticle.image_url} 
              alt={currentArticle.title}
              className="carousel-image"
            />
            <div className="carousel-gradient-overlay" />
          </div>
          
          <div className="carousel-content">
            <div className="carousel-meta">
              <Badge className="featured-badge">
                <Sparkles className="w-3 h-3 mr-1" />
                Featured Story
              </Badge>
              <Badge className="category-badge">
                {currentArticle.category}
              </Badge>
              <span className="carousel-source">{currentArticle.source}</span>
            </div>

            <h1 className="carousel-headline">
              <a 
                href={currentArticle.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {currentArticle.title}
              </a>
            </h1>

            {currentArticle.ai_summary && (
              <p className="carousel-summary">
                {currentArticle.ai_summary}
              </p>
            )}

            <div className="carousel-actions">
              <a 
                href={currentArticle.url}
                target="_blank"
                rel="noopener noreferrer"
                className="carousel-read-more"
              >
                Read Full Story
                <ArrowUpRight className="w-4 h-4 ml-2" />
              </a>

              <div className="carousel-stats">
                <div className="stat-item">
                  <Clock className="w-4 h-4" />
                  <span>{new Date(currentArticle.published_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="carousel-dots">
          {featuredArticles.slice(0, 5).map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`carousel-dot ${index === currentIndex ? 'active' : ''}`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

// Enhanced Trending Stories Component
const TrendingStoriesEnhanced = ({ articles, darkMode }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  
  // Filter articles with images and limit to 5
  const trendingArticles = articles.filter(article => article.image_url).slice(0, 5);

  const getTrendIcon = (index) => {
    if (index === 0) return <Flame className="w-4 h-4" />;
    if (index === 1) return <Award className="w-4 h-4" />;
    return <TrendingUp className="w-4 h-4" />;
  };

  const getTrendColor = (index) => {
    if (index === 0) return 'trend-hot';
    if (index === 1) return 'trend-rising';
    return 'trend-normal';
  };

  return (
    <div className="trending-stories-enhanced">
      <div className="trending-header">
        <h3 className="section-title">
          <TrendingUp className="w-5 h-5 mr-2" />
          Trending Now
        </h3>
        <span className="trending-subtitle">Top stories this hour</span>
      </div>
      
      <div className="trending-list">
        {trendingArticles.map((article, index) => (
          <article 
            key={article.id}
            className={`trending-item ${hoveredIndex === index ? 'hovered' : ''}`}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <div className={`trending-rank ${getTrendColor(index)}`}>
              <span className="rank-number">{index + 1}</span>
              {getTrendIcon(index)}
            </div>
            
            <div className="trending-thumbnail">
              <img src={article.image_url} alt={article.title} />
              <div className="thumbnail-overlay" />
            </div>
            
            <div className="trending-details">
              <div className="trending-meta-top">
                <Badge className="trending-category-badge">{article.category}</Badge>
                <span className="trending-time">
                  <Clock className="w-3 h-3" />
                  {new Date(article.published_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              
              <h4 className="trending-item-title">
                <a href={article.url} target="_blank" rel="noopener noreferrer">
                  {article.title}
                </a>
              </h4>
              
              <div className="trending-meta-bottom">
                <span className="trending-source">{article.source}</span>
                <div className="trending-engagement">
                  <Eye className="w-3 h-3" />
                  <span>{Math.floor(Math.random() * 5000 + 1000)} views</span>
                </div>
              </div>
              
              {hoveredIndex === index && (
                <div className="trending-hover-actions">
                  <button className="hover-action-btn">
                    <Bookmark className="w-3 h-3" />
                  </button>
                  <button className="hover-action-btn">
                    <Share2 className="w-3 h-3" />
                  </button>
                  <a href={article.url} className="hover-action-link">
                    Read More <ArrowRight className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

// Enhanced Quick Reads Carousel (3 cards at a time)
const QuickReadsCarousel = ({ articles, darkMode }) => {
  const [currentBatch, setCurrentBatch] = useState(0);
  const cardsPerBatch = 3;
  
  // Filter articles with images
  const quickReads = articles.filter(article => article.image_url);
  const totalBatches = Math.ceil(quickReads.length / cardsPerBatch);
  
  const getCurrentBatchArticles = () => {
    const start = currentBatch * cardsPerBatch;
    const end = start + cardsPerBatch;
    return quickReads.slice(start, end);
  };

  const goToPreviousBatch = () => {
    setCurrentBatch((prev) => (prev - 1 + totalBatches) % totalBatches);
  };

  const goToNextBatch = () => {
    setCurrentBatch((prev) => (prev + 1) % totalBatches);
  };

  const currentArticles = getCurrentBatchArticles();

  return (
    <div className="quick-reads-carousel">
      <div className="quick-reads-header">
        <h3 className="section-title">
          <Zap className="w-5 h-5 mr-2" />
          Quick Reads
        </h3>
        <div className="carousel-navigation">
          <span className="batch-indicator">
            {currentBatch + 1} / {totalBatches}
          </span>
          <button 
            onClick={goToPreviousBatch}
            className="nav-arrow-btn"
            disabled={totalBatches <= 1}
            aria-label="Previous batch"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button 
            onClick={goToNextBatch}
            className="nav-arrow-btn"
            disabled={totalBatches <= 1}
            aria-label="Next batch"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="quick-reads-grid">
        {currentArticles.map((article, index) => (
          <article 
            key={`${article.id}-${currentBatch}`} 
            className="quick-read-card"
            style={{
              animationDelay: `${index * 0.1}s`
            }}
          >
            <div className="card-image-wrapper">
              <img 
                src={article.image_url} 
                alt={article.title}
                className="card-image"
              />
              <div className="image-gradient-overlay" />
              <Badge className="floating-badge">{article.category}</Badge>
            </div>
            
            <div className="card-content">
              <div className="card-header">
                <span className="card-source">{article.source}</span>
                <span className="card-date">
                  {new Date(article.published_at).toLocaleDateString()}
                </span>
              </div>
              
              <h4 className="card-title" title={article.title}>
                <a href={article.url} target="_blank" rel="noopener noreferrer">
                  {article.title}
                </a>
              </h4>
              
              <p className="card-excerpt">
                {article.ai_summary?.substring(0, 100)}...
              </p>
              
              <div className="card-footer">
                <a href={article.url} className="read-more-btn">
                  Read More
                  <ArrowUpRight className="w-3 h-3" />
                </a>
                <button className="card-action-btn">
                  <Bookmark className="w-4 h-4" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="carousel-dots-container">
        {Array.from({ length: totalBatches }).map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentBatch(index)}
            className={`carousel-batch-dot ${index === currentBatch ? 'active' : ''}`}
            aria-label={`Go to batch ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

// Enhanced Dynamic Grid with Fixed Card Sizes
const EnhancedDynamicGrid = ({ articles, onTwitterPost, darkMode, activeFilter }) => {
  const [expandedTitles, setExpandedTitles] = useState({});
  
  // Filter articles with images
  const gridArticles = articles.filter(article => article.image_url);

  const toggleTitleExpansion = (articleId) => {
    setExpandedTitles(prev => ({
      ...prev,
      [articleId]: !prev[articleId]
    }));
  };

  const getCardClass = (index) => {
    if (index % 7 === 0) return 'grid-featured';
    if (index % 5 === 0) return 'grid-wide';
    return 'grid-standard';
  };

  return (
    <div className="enhanced-grid-container">
      <div className="grid-header">
        <h3 className="section-title">
          <Grid3x3 className="w-5 h-5 mr-2" />
          More Stories
        </h3>
      </div>

      <div className="enhanced-grid">
        {gridArticles.map((article, index) => {
          const cardClass = getCardClass(index);
          const isExpanded = expandedTitles[article.id];
          
          return (
            <article 
              key={`${article.id}-grid`} 
              className={`enhanced-grid-card ${cardClass}`}
            >
              <div className="grid-image-container">
                <img 
                  src={article.image_url} 
                  alt={article.title}
                  className="grid-image"
                />
                <div className="grid-image-overlay" />
                
                <div className="grid-badges">
                  <Badge className="grid-category-badge">{article.category}</Badge>
                </div>
                
                <div className="grid-hover-actions">
                  <button className="action-btn" aria-label="Bookmark">
                    <Bookmark className="w-4 h-4" />
                  </button>
                  <button className="action-btn" aria-label="Share">
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="grid-content">
                <div className="grid-meta">
                  <span className="grid-source">{article.source}</span>
                  <span className="grid-date">
                    <Clock className="w-3 h-3" />
                    {new Date(article.published_at).toLocaleDateString()}
                  </span>
                </div>
                
                <h4 className={`grid-title ${isExpanded ? 'expanded' : ''}`}>
                  <a 
                    href={article.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    title={article.title}
                  >
                    {article.title}
                  </a>
                  {article.title.length > 80 && (
                    <button 
                      className="expand-btn"
                      onClick={() => toggleTitleExpansion(article.id)}
                      aria-label={isExpanded ? "Collapse title" : "Expand title"}
                    >
                      {isExpanded ? '−' : '+'}
                    </button>
                  )}
                </h4>
                
                {(cardClass === 'grid-featured' || cardClass === 'grid-wide') && (
                  <p className="grid-excerpt">
                    {article.ai_summary?.substring(0, 120)}...
                  </p>
                )}
                
                <div className="grid-actions">
                  <a href={article.url} className="grid-read-link">
                    Continue Reading
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                  <button 
                    onClick={() => onTwitterPost(article.id)}
                    className="grid-tweet-btn"
                    aria-label="Share on Twitter"
                  >
                    <Twitter className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

function App() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pipelineStatus, setPipelineStatus] = useState(null);
  const [twitterStatus, setTwitterStatus] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setDarkMode(isDark);
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [darkMode]);

  const fetchArticles = async () => {
    try {
      setError(null);
      const response = await axios.get(`${API}/articles?limit=30`);
      setArticles(response.data);
    } catch (err) {
      console.error('Error fetching articles:', err);
      setError('Failed to fetch articles. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchPipelineStatus = async () => {
    try {
      const response = await axios.get(`${API}/pipeline/status`);
      setPipelineStatus(response.data);
    } catch (err) {
      console.error('Error fetching pipeline status:', err);
    }
  };

  const fetchTwitterStatus = async () => {
    try {
      const response = await axios.get(`${API}/twitter/status`);
      setTwitterStatus(response.data);
    } catch (err) {
      console.error('Error fetching Twitter status:', err);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchArticles();
    await fetchPipelineStatus();
    await fetchTwitterStatus();
    setRefreshing(false);
  };

  const startPipeline = async () => {
    try {
      await axios.post(`${API}/pipeline/start`);
      await fetchPipelineStatus();
    } catch (err) {
      console.error('Error starting pipeline:', err);
    }
  };

  const stopPipeline = async () => {
    try {
      await axios.post(`${API}/pipeline/stop`);
      await fetchPipelineStatus();
    } catch (err) {
      console.error('Error stopping pipeline:', err);
    }
  };

  const processManual = async () => {
    try {
      setRefreshing(true);
      await axios.post(`${API}/process-manual`);
      await fetchArticles();
      await fetchPipelineStatus();
    } catch (err) {
      console.error('Error processing articles:', err);
    } finally {
      setRefreshing(false);
    }
  };

  const handleTwitterPost = async (articleId) => {
    try {
      await axios.post(`${API}/twitter/post`, { article_id: articleId });
      await fetchArticles();
      await fetchPipelineStatus();
    } catch (err) {
      console.error('Error posting to Twitter:', err);
    }
  };

  useEffect(() => {
    fetchArticles();
    fetchPipelineStatus();
    fetchTwitterStatus();
  }, []);

  // Filter articles based on active filter
  const getFilteredArticles = () => {
    if (activeFilter === 'all') return articles;
    return articles.filter(article => 
      article.category?.toLowerCase() === activeFilter.toLowerCase()
    );
  };

  const filteredArticles = getFilteredArticles();
  
  // Separate articles for different sections (no duplicates)
  const featuredArticles = filteredArticles.slice(0, 5);
  const trendingArticles = filteredArticles.slice(5, 10);
  const quickReadArticles = filteredArticles.slice(10, 19);
  const gridArticles = filteredArticles.slice(19);

  const totalArticles = articles.length;
  const twitterPosts = articles.filter(article => article.twitter_posted).length;

  return (
    <div className={`app-container ${darkMode ? 'dark-theme' : 'light-theme'}`}>
      {/* Premium Navigation Bar */}
      <header className="navbar-premium sticky top-0 z-50">
        <div className="navbar-inner">
          <div className="navbar-left">
            <div className="logo-section">
              <div className="logo-gradient">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div className="logo-text">
                <h1 className="logo-title">AI News Hub</h1>
                <p className="logo-subtitle">Intelligent Curation</p>
              </div>
            </div>

            <nav className="navbar-nav">
              <button 
                className={`nav-link ${activeFilter === 'all' ? 'active' : ''}`}
                onClick={() => setActiveFilter('all')}
              >
                All Stories
              </button>
              <button 
                className={`nav-link ${activeFilter === 'technology' ? 'active' : ''}`}
                onClick={() => setActiveFilter('technology')}
              >
                Technology
              </button>
              <button 
                className={`nav-link ${activeFilter === 'business' ? 'active' : ''}`}
                onClick={() => setActiveFilter('business')}
              >
                Business
              </button>
              <button 
                className={`nav-link ${activeFilter === 'science' ? 'active' : ''}`}
                onClick={() => setActiveFilter('science')}
              >
                Science
              </button>
            </nav>
          </div>

          <div className="navbar-right">
            {!loading && (
              <div className="navbar-stats">
                <div className="stat-item">
                  <TrendingUp className="w-4 h-4" />
                  <span>{filteredArticles.length}</span>
                </div>
                <div className="stat-item">
                  <Twitter className="w-4 h-4 text-blue-500" />
                  <span>{twitterPosts}</span>
                </div>
              </div>
            )}

            <div className="navbar-actions">
              <button onClick={() => setDarkMode(!darkMode)} className="icon-btn">
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button onClick={() => setShowControls(!showControls)} className="icon-btn">
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {showControls && (
          <div className="control-panel">
            <Button onClick={handleRefresh} disabled={refreshing} className="control-btn">
              <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button onClick={processManual} disabled={refreshing} className="control-btn-primary">
              <Sparkles className="w-4 h-4 mr-2" />
              Process News
            </Button>
            <Button 
              onClick={pipelineStatus?.running ? stopPipeline : startPipeline}
              className="control-btn"
            >
              {pipelineStatus?.running ? (
                <>
                  <Pause className="w-4 h-4 mr-2" />
                  Stop
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  Start
                </>
              )}
            </Button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="main-content">
        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner">
              <Sparkles className="w-8 h-8 animate-spin" />
            </div>
            <p>Loading articles...</p>
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Sparkles className="w-12 h-12" />
            </div>
            <h2>No articles found</h2>
            <p>
              {activeFilter !== 'all' 
                ? `No articles in ${activeFilter} category. Try selecting "All Stories".`
                : 'Start processing news to see AI-curated articles'}
            </p>
            {articles.length === 0 && (
              <Button onClick={processManual} className="empty-btn">
                <Sparkles className="w-4 h-4 mr-2" />
                Process Articles
              </Button>
            )}
          </div>
        ) : (
          <>
            {/* Featured Carousel */}
            <FeaturedCarousel 
              articles={featuredArticles} 
              onTwitterPost={handleTwitterPost}
              darkMode={darkMode}
            />

            {/* Mixed Layout Section */}
            <div className="mixed-layout-enhanced">
              <div className="mixed-left">
                <TrendingStoriesEnhanced 
                  articles={trendingArticles}
                  darkMode={darkMode}
                />
              </div>
              
              <div className="mixed-right">
                <QuickReadsCarousel 
                  articles={quickReadArticles}
                  darkMode={darkMode}
                />
              </div>
            </div>

            {/* Dynamic Grid */}
            <EnhancedDynamicGrid 
              articles={gridArticles}
              onTwitterPost={handleTwitterPost}
              darkMode={darkMode}
              activeFilter={activeFilter}
            />
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="logo-gradient">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span>AI News Hub</span>
          </div>
          <p className="footer-text">
            Powered by advanced AI for intelligent news curation
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;