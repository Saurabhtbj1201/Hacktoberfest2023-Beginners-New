const API_KEY = '3ec30492f123463285dc768e056d08cd'; // Get free key from https://newsapi.org
const API_URL = 'https://newsapi.org/v2/top-headlines';

let currentPage = 1;
let currentQuery = '';
let isLoading = false;

const newsContainer = document.getElementById('newsContainer');
const loader = document.getElementById('loader');
const sentinel = document.getElementById('sentinel');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const loadMoreBtn = document.getElementById('loadMoreBtn');

// Fetch news using Guardian API (free, no key needed)
async function fetchGuardianNews(page = 1, query = '') {
    try {
        const params = new URLSearchParams({
            'api-key': 'test',
            'show-fields': 'thumbnail,trailText',
            'page-size': 12,
            'page': page
        });

        if (query) {
            params.set('q', query);
        }

        const response = await fetch(`https://content.guardianapis.com/search?${params}`);
        const data = await response.json();

        if (data.response.status === 'ok') {
            return data.response.results.map(article => ({
                title: article.webTitle,
                description: article.fields?.trailText || 'Read the full article for more details',
                url: article.webUrl,
                urlToImage: article.fields?.thumbnail || '',
                source: { name: 'The Guardian' },
                publishedAt: article.webPublicationDate
            }));
        }
        throw new Error('Failed to fetch news');
    } catch (error) {
        console.error('Error fetching Guardian news:', error);
        return [];
    }
}

// Fetch news using NewsAPI
async function fetchNewsAPI(page = 1, query = '') {
    try {
        const params = new URLSearchParams({
            apiKey: NEWS_API_KEY,
            page: page,
            pageSize: 12,
            country: 'us'
        });

        if (query) {
            params.set('q', query);
            params.delete('country');
        }

        const endpoint = query ? 'https://newsapi.org/v2/everything' : 'https://newsapi.org/v2/top-headlines';
        const response = await fetch(`${endpoint}?${params}`);
        const data = await response.json();

        if (data.status === 'ok') {
            return data.articles;
        } else {
            throw new Error(data.message || 'Failed to fetch news');
        }
    } catch (error) {
        console.error('Error fetching NewsAPI:', error);
        throw error;
    }
}

// Main fetch function
async function fetchNews(page = 1, query = '') {
    try {
        if (USE_GUARDIAN_API) {
            return await fetchGuardianNews(page, query);
        } else {
            return await fetchNewsAPI(page, query);
        }
    } catch (error) {
        console.error('Error fetching news:', error);
        showError('Failed to load news. Using free Guardian API instead.');
        // Fallback to Guardian API
        return await fetchGuardianNews(page, query);
    }
}

// Show error message
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    newsContainer.insertAdjacentElement('beforebegin', errorDiv);
    setTimeout(() => errorDiv.remove(), 5000);
}

// Create news card HTML
function createNewsCard(article) {
    const { title, description, url, urlToImage, source, publishedAt } = article;
    const date = new Date(publishedAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });

    return `
        <div class="news-card">
            <img src="${urlToImage || 'https://via.placeholder.com/400x200?text=No+Image'}" 
                 alt="${title}" 
                 class="news-image"
                 onerror="this.src='https://via.placeholder.com/400x200?text=No+Image'">
            <div class="news-content">
                <h2 class="news-title">${title || 'No title available'}</h2>
                <p class="news-description">${description || 'No description available'}</p>
                <div class="news-meta">
                    <span class="news-source">${source.name}</span>
                    <span class="news-date">${date}</span>
                </div>
                <a href="${url}" target="_blank" rel="noopener noreferrer" class="news-link">
                    Read More →
                </a>
            </div>
        </div>
    `;
}

// Display news articles
function displayNews(articles) {
    articles.forEach(article => {
        newsContainer.innerHTML += createNewsCard(article);
    });
}

// Load news with button click
async function loadNews() {
    if (isLoading) return;

    isLoading = true;
    loader.classList.add('show');
    loadMoreBtn.classList.add('hidden');

    const articles = await fetchNews(currentPage, currentQuery);

    if (articles.length > 0) {
        displayNews(articles);
        currentPage++;
        loadMoreBtn.classList.remove('hidden');
    } else {
        loadMoreBtn.textContent = 'No more news available';
        loadMoreBtn.disabled = true;
        loadMoreBtn.style.background = '#95a5a6';
        loadMoreBtn.style.cursor = 'not-allowed';
    }

    loader.classList.remove('show');
    isLoading = false;
}

// Search functionality
function handleSearch() {
    const query = searchInput.value.trim();
    if (query === currentQuery) return;

    currentQuery = query;
    currentPage = 1;
    newsContainer.innerHTML = '';
    loadMoreBtn.textContent = 'Load More News';
    loadMoreBtn.innerHTML = '<i class="fas fa-plus-circle"></i> Load More News';
    loadMoreBtn.disabled = false;
    loadMoreBtn.style.background = '#3498db';
    loadMoreBtn.style.cursor = 'pointer';
    loadMoreBtn.classList.remove('hidden');
    loadNews();
}

// Event listeners
searchBtn.addEventListener('click', handleSearch);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
});

loadMoreBtn.addEventListener('click', loadNews);

// Initialize app
function init() {
    loadNews();
}

init();
