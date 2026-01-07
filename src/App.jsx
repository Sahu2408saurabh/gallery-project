import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { 
  FiChevronLeft, 
  FiChevronRight, 
  FiHeart, 
  FiDownload, 
  FiExternalLink,
  FiSearch,
  FiGrid,
  FiList,
  FiZoomIn,
  FiRefreshCw
} from 'react-icons/fi';
import { MdFavorite, MdFavoriteBorder } from 'react-icons/md';

// Main App Component
const App = () => {
  const [userData, setUserData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [index, setIndex] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [favorites, setFavorites] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [authorFilter, setAuthorFilter] = useState('all');

  const getData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`https://picsum.photos/v2/list?page=${index}&limit=20`);
      setUserData(response.data);
      setFilteredData(response.data);
    } catch (err) {
      setError('Failed to fetch images. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [index]);

  useEffect(() => {
    getData();
  }, [getData]);

  // Filter images based on search query and author filter
  useEffect(() => {
    let results = userData;
    
    if (searchQuery) {
      results = results.filter(item => 
        item.author.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (authorFilter !== 'all') {
      results = results.filter(item => item.author === authorFilter);
    }
    
    setFilteredData(results);
  }, [searchQuery, authorFilter, userData]);

  // Get unique authors for filter dropdown
  const uniqueAuthors = [...new Set(userData.map(item => item.author))];

  const handlePrevPage = () => {
    if (index > 1) {
      setIndex(index - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNextPage = () => {
    setIndex(index + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleFavorite = (id) => {
    if (favorites.includes(id)) {
      setFavorites(favorites.filter(favId => favId !== id));
    } else {
      setFavorites([...favorites, id]);
    }
  };

  const handleImageClick = (image) => {
    setSelectedImage(image);
    setIsModalOpen(true);
    document.body.style.overflow = 'hidden'; // Prevent scrolling when modal is open
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedImage(null);
    document.body.style.overflow = 'auto';
  };

  const downloadImage = (url, author) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `photo-by-${author.replace(/\s+/g, '-')}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-gray-100 p-4 md:p-6">
      {/* Header */}
      <header className="mb-8">
        <div className="flex flex-col md:flex-row justify-between items-center mb-6">
          <div className="mb-4 md:mb-0">
            <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-400 to-orange-500">
              Pixum Photos
            </h1>
            <p className="text-gray-400 mt-2">High-quality stock photos from Lorem Picsum</p>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg transition-all"
              title={`Switch to ${viewMode === 'grid' ? 'list' : 'grid'} view`}
            >
              {viewMode === 'grid' ? <FiList /> : <FiGrid />}
              <span className="hidden md:inline">
                {viewMode === 'grid' ? 'List View' : 'Grid View'}
              </span>
            </button>
            
            <button
              onClick={() => setFavorites([])}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${favorites.length > 0 ? 'bg-rose-900 hover:bg-rose-800' : 'bg-gray-800 hover:bg-gray-700'}`}
              disabled={favorites.length === 0}
              title="Clear all favorites"
            >
              <MdFavorite />
              <span className="hidden md:inline">Favorites ({favorites.length})</span>
            </button>
          </div>
        </div>
        
        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-grow">
            <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by author name..."
              className="w-full pl-12 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex gap-4">
            <select
              className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
              value={authorFilter}
              onChange={(e) => setAuthorFilter(e.target.value)}
            >
              <option value="all">All Authors</option>
              {uniqueAuthors.map(author => (
                <option key={author} value={author}>{author}</option>
              ))}
            </select>
            
            <button
              onClick={getData}
              className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 px-4 py-3 rounded-xl transition-all"
              title="Refresh images"
            >
              <FiRefreshCw />
              <span className="hidden md:inline">Refresh</span>
            </button>
          </div>
        </div>
        
        {/* Stats */}
        <div className="flex flex-wrap gap-4 text-sm">
          <div className="bg-gray-800 px-4 py-2 rounded-lg">
            <span className="text-gray-400">Page:</span> <span className="font-semibold">{index}</span>
          </div>
          <div className="bg-gray-800 px-4 py-2 rounded-lg">
            <span className="text-gray-400">Total Images:</span> <span className="font-semibold">{filteredData.length}</span>
          </div>
          <div className="bg-gray-800 px-4 py-2 rounded-lg">
            <span className="text-gray-400">Favorites:</span> <span className="font-semibold text-rose-400">{favorites.length}</span>
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <main>
        {loading ? (
          <div className="flex justify-center items-center h-96">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500 mb-4"></div>
              <h3 className="text-gray-300 text-lg font-semibold">Loading images...</h3>
            </div>
          </div>
        ) : error ? (
          <div className="flex justify-center items-center h-96">
            <div className="text-center bg-gray-800 p-8 rounded-2xl max-w-md">
              <div className="text-rose-500 text-4xl mb-4">⚠️</div>
              <h3 className="text-xl font-semibold mb-2">Something went wrong</h3>
              <p className="text-gray-400 mb-4">{error}</p>
              <button
                onClick={getData}
                className="bg-amber-500 hover:bg-amber-600 text-black font-semibold px-6 py-3 rounded-lg transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        ) : filteredData.length === 0 ? (
          <div className="flex justify-center items-center h-96">
            <div className="text-center bg-gray-800 p-8 rounded-2xl max-w-md">
              <FiSearch className="text-4xl text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No images found</h3>
              <p className="text-gray-400">Try a different search or filter</p>
            </div>
          </div>
        ) : (
          <>
            {/* Image Grid/List */}
            <div className={`${viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5' : 'flex flex-col'} gap-6 mb-8`}>
              {filteredData.map((elem) => (
                <Card 
                  key={elem.id} 
                  elem={elem} 
                  viewMode={viewMode}
                  isFavorite={favorites.includes(elem.id)}
                  toggleFavorite={() => toggleFavorite(elem.id)}
                  onImageClick={() => handleImageClick(elem)}
                  onDownload={() => downloadImage(elem.download_url, elem.author)}
                />
              ))}
            </div>
            
            {/* Pagination */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 py-6 border-t border-gray-800">
              <button
                style={{ opacity: index === 1 ? 0.5 : 1 }}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${index === 1 ? 'bg-gray-800 cursor-not-allowed' : 'bg-gray-800 hover:bg-gray-700 cursor-pointer active:scale-95'}`}
                onClick={handlePrevPage}
                disabled={index === 1}
              >
                <FiChevronLeft />
                Previous
              </button>
              
              <div className="flex items-center gap-2">
                <div className="px-4 py-2 bg-gray-800 rounded-lg">
                  Page <span className="font-bold text-amber-400">{index}</span>
                </div>
                <div className="text-gray-400">
                  of 10 (example)
                </div>
              </div>
              
              <button
                className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold px-6 py-3 rounded-xl transition-all active:scale-95"
                onClick={handleNextPage}
              >
                Next
                <FiChevronRight />
              </button>
            </div>
          </>
        )}
      </main>
      
      {/* Footer */}
      <footer className="mt-8 pt-6 border-t border-gray-800 text-center text-gray-500 text-sm">
        <p>Powered by <a href="https://picsum.photos/" target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:underline">Lorem Picsum</a></p>
        <p className="mt-1">All images are from the Lorem Picsum API</p>
      </footer>
      
      {/* Image Modal */}
      {isModalOpen && selectedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
          <div className="relative max-w-4xl w-full max-h-[90vh] bg-gray-900 rounded-2xl overflow-hidden">
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 z-10 bg-black/70 hover:bg-black text-white p-2 rounded-full"
            >
              ✕
            </button>
            
            <div className="flex flex-col md:flex-row h-full">
              <div className="md:w-2/3 h-64 md:h-auto">
                <img 
                  src={selectedImage.download_url} 
                  alt={selectedImage.author}
                  className="w-full h-full object-cover"
                />
              </div>
              
              <div className="md:w-1/3 p-6 overflow-y-auto">
                <h3 className="text-2xl font-bold mb-2">{selectedImage.author}</h3>
                <p className="text-gray-400 mb-4">Image ID: {selectedImage.id}</p>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="text-gray-400 text-sm mb-1">Dimensions</h4>
                    <p>{selectedImage.width} × {selectedImage.height} px</p>
                  </div>
                  
                  <div>
                    <h4 className="text-gray-400 text-sm mb-1">URL</h4>
                    <a 
                      href={selectedImage.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-amber-400 hover:underline flex items-center gap-1"
                    >
                      View original <FiExternalLink className="inline" />
                    </a>
                  </div>
                  
                  <div className="pt-4 flex gap-2">
                    <button
                      onClick={() => toggleFavorite(selectedImage.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg ${favorites.includes(selectedImage.id) ? 'bg-rose-900 text-rose-400' : 'bg-gray-800 hover:bg-gray-700'}`}
                    >
                      {favorites.includes(selectedImage.id) ? <MdFavorite /> : <MdFavoriteBorder />}
                      {favorites.includes(selectedImage.id) ? 'Favorited' : 'Add to Favorites'}
                    </button>
                    
                    <button
                      onClick={() => {
                        downloadImage(selectedImage.download_url, selectedImage.author);
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg"
                    >
                      <FiDownload />
                      Download
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Enhanced Card Component
const Card = ({ elem, viewMode, isFavorite, toggleFavorite, onImageClick, onDownload }) => {
  const imageUrl = `https://picsum.photos/id/${elem.id}/${viewMode === 'grid' ? '300/200' : '400/200'}`;
  
  return (
    <div className={`bg-gray-800 rounded-2xl overflow-hidden border border-gray-700 transition-all hover:border-amber-500/50 hover:shadow-lg hover:shadow-amber-500/10 ${viewMode === 'list' ? 'flex flex-col md:flex-row' : ''}`}>
      {/* Image Container */}
      <div 
        className={`relative overflow-hidden cursor-pointer group ${viewMode === 'list' ? 'md:w-1/3' : 'h-48'}`}
        onClick={onImageClick}
      >
        <img 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
          src={imageUrl} 
          alt={`Photo by ${elem.author}`}
          loading="lazy"
        />
        
        {/* Image Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4">
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite();
            }}
            className="bg-black/70 hover:bg-black/90 p-2 rounded-full"
            title={isFavorite ? "Remove from favorites" : "Add to favorites"}
          >
            {isFavorite ? (
              <MdFavorite className="text-rose-500 text-xl" />
            ) : (
              <FiHeart className="text-white text-xl" />
            )}
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              onImageClick();
            }}
            className="bg-black/70 hover:bg-black/90 p-2 rounded-full"
            title="Zoom in"
          >
            <FiZoomIn className="text-white text-xl" />
          </button>
        </div>
        
        {/* Dimensions badge */}
        <div className="absolute top-3 left-3 bg-black/70 text-xs px-2 py-1 rounded">
          {elem.width} × {elem.height}
        </div>
      </div>
      
      {/* Content Container */}
      <div className={`p-4 ${viewMode === 'list' ? 'md:w-2/3' : ''}`}>
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="font-bold text-lg truncate">{elem.author}</h3>
            <p className="text-gray-400 text-sm">ID: {elem.id}</p>
          </div>
          
          <button
            onClick={toggleFavorite}
            className={`p-2 rounded-full ${isFavorite ? 'text-rose-500' : 'text-gray-400 hover:text-rose-400'}`}
            title={isFavorite ? "Remove from favorites" : "Add to favorites"}
          >
            {isFavorite ? <MdFavorite size={20} /> : <MdFavoriteBorder size={20} />}
          </button>
        </div>
        
        <p className="text-gray-300 text-sm mb-4 line-clamp-2">
          A beautiful photograph captured by {elem.author}. This image is part of the Lorem Picsum collection.
        </p>
        
        <div className="flex justify-between items-center">
          <a 
            href={elem.url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-amber-400 hover:text-amber-300 text-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <FiExternalLink />
            Original
          </a>
          
          <div className="flex gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDownload();
              }}
              className="flex items-center gap-1 bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded-lg text-sm transition-colors"
            >
              <FiDownload size={14} />
              Download
            </button>
            
            <button
              onClick={(e) => {
                e.stopPropagation();
                onImageClick();
              }}
              className="flex items-center gap-1 bg-amber-500 hover:bg-amber-600 text-black px-3 py-1.5 rounded-lg text-sm transition-colors"
            >
              <FiZoomIn size={14} />
              View
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;