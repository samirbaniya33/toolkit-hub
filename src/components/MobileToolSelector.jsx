import { useState, useEffect, useRef, useMemo } from 'react';
import './MobileToolSelector.css';

const MobileToolSelector = ({
  isOpen,
  onClose,
  categories,
  onSelectTool,
  title = 'Select Tool',
  placeholder = 'Search tools...'
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategory, setExpandedCategory] = useState(null);
  const searchInputRef = useRef(null);

  // Focus search input when modal opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current.focus();
      }, 300);
    }
    // Reset state when closing
    if (!isOpen) {
      setSearchQuery('');
      setExpandedCategory(null);
    }
  }, [isOpen]);

  // Filter tools based on search query
  const filteredResults = useMemo(() => {
    if (!searchQuery.trim()) return [];

    const query = searchQuery.toLowerCase();
    const results = [];

    categories.forEach(([category, tools]) => {
      tools.forEach(tool => {
        if (tool.label.toLowerCase().includes(query)) {
          results.push({ ...tool, category });
        }
      });
    });

    return results;
  }, [searchQuery, categories]);

  const handleToolSelect = (tool) => {
    onSelectTool(tool.key);
    onClose();
  };

  const toggleCategory = (category) => {
    setExpandedCategory(expandedCategory === category ? null : category);
  };

  if (!isOpen) return null;

  return (
    <div
      className="mobile-selector-overlay"
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.5)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center'
      }}
    >
      <div
        className="mobile-selector-container"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'white',
          width: '100%',
          maxHeight: '85vh',
          borderRadius: '20px 20px 0 0',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Drag Handle */}
        <div className="mobile-selector-handle">
          <div className="handle-bar"></div>
        </div>

        {/* Search Input - Main Focus */}
        <div className="mobile-selector-search">
          <span className="search-icon"></span>
          <input
            ref={searchInputRef}
            type="text"
            placeholder={placeholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          {searchQuery ? (
            <button
              className="search-clear"
              onClick={() => setSearchQuery('')}
            >
              
            </button>
          ) : (
            <button className="mobile-selector-close" onClick={onClose}>
              
            </button>
          )}
        </div>

        {/* Content Area */}
        <div className="mobile-selector-content">
          {/* Search Results */}
          {searchQuery.trim() ? (
            <div className="search-results">
              {filteredResults.length > 0 ? (
                <div className="tools-list">
                  {filteredResults.map((tool) => (
                    <button
                      key={tool.key}
                      className="tool-item-mobile"
                      onClick={() => handleToolSelect(tool)}
                    >
                      <span className="tool-name">{tool.label}</span>
                      <span className="tool-category-badge">{tool.category}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="no-results">
                  <span className="no-results-icon"></span>
                  <p>No tools found for "{searchQuery}"</p>
                  <span className="no-results-hint">Try a different search term</span>
                </div>
              )}
            </div>
          ) : (
            /* All Categories - Default View */
            <div className="categories-section">
              {categories.map(([category, tools]) => (
                <div key={category} className="category-accordion">
                  <button
                    className={`category-header ${expandedCategory === category ? 'expanded' : ''}`}
                    onClick={() => toggleCategory(category)}
                  >
                    <span className="category-name">{category}</span>
                    <span className="category-count">{tools.length}</span>
                    <span className="category-arrow">
                      {expandedCategory === category ? '' : ''}
                    </span>
                  </button>

                  {expandedCategory === category && (
                    <div className="category-tools-list">
                      {tools.map((tool) => (
                        <button
                          key={tool.key}
                          className="tool-item-mobile nested"
                          onClick={() => handleToolSelect(tool)}
                        >
                          {tool.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MobileToolSelector;
