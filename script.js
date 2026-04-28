// --- Configuration ---
// Update these values with your actual information
const CONFIG = {
    githubUsername: 'aboda23', 
    email: 'abdelrhmanosama936@gmail.com',
    linkedInUrl: 'https://www.linkedin.com/in/abdelrhman-osama-389834310',
    maxProjectsToShow: 6,
    manualProjects: {
        'mapcom.realstate': {
            description: 'A modern real estate application with property listings and interactive features.',
            homepage: 'https://aboda23.github.io/mapcom.realstate/',
            image: 'images/mapcom-realstate.png'
        },
        'doctor': {
            description: 'A professional healthcare platform and doctor appointment booking interface.',
            homepage: 'https://aboda23.github.io/doctor/',
            image: 'images/doctor.png'
        },
        'coffee-shop': {
            description: 'A beautiful, responsive landing page designed for a modern coffee shop.',
            homepage: 'https://aboda23.github.io/coffee-shop/',
            image: 'images/coffee-shop.png'
        },
        'skin_cancer_AI': {
            description: 'An AI-powered web application interface designed for early skin cancer detection.',
            homepage: 'https://aboda23.github.io/skin_cancer_AI/',
            image: 'images/skin_cancer_AI.png'
        }
    }
};

// --- DOM Elements ---
const themeToggleBtn = document.getElementById('theme-toggle');
const body = document.body;
const projectsContainer = document.getElementById('projects-container');
const loadingState = document.getElementById('loading-state');
const errorState = document.getElementById('error-state');
const retryBtn = document.getElementById('retry-btn');
const yearSpan = document.getElementById('year');
const emailLink = document.getElementById('email-link');
const githubLink = document.getElementById('github-link');
const linkedinLink = document.getElementById('linkedin-link');
const sayHelloBtn = document.getElementById('say-hello-btn');

// --- Initialization ---
function init() {
    // Set Current Year
    yearSpan.textContent = new Date().getFullYear();

    // Update Contact Links dynamically based on config
    emailLink.href = `mailto:${CONFIG.email}`;
    emailLink.querySelector('span').textContent = CONFIG.email;
    
    githubLink.href = `https://github.com/${CONFIG.githubUsername}`;
    githubLink.querySelector('span').textContent = `github.com/${CONFIG.githubUsername}`;
    
    linkedinLink.href = CONFIG.linkedInUrl;
    linkedinLink.querySelector('span').textContent = 'LinkedIn Profile';
    
    sayHelloBtn.href = `mailto:${CONFIG.email}`;

    // Setup Theme
    setupTheme();

    // Setup Scroll Animations
    setupScrollReveal();

    // Fetch Projects
    fetchProjects();
}

// --- Theme Management ---
function setupTheme() {
    // Check local storage for theme preference
    const savedTheme = localStorage.getItem('theme');
    
    // Default is dark theme in HTML. If user previously selected light theme, change it.
    if (savedTheme === 'light') {
        body.classList.remove('dark-theme');
        updateThemeIcon('light');
    } else {
        updateThemeIcon('dark');
    }

    themeToggleBtn.addEventListener('click', () => {
        body.classList.toggle('dark-theme');
        const isDark = body.classList.contains('dark-theme');
        
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        updateThemeIcon(isDark ? 'dark' : 'light');
    });
}

function updateThemeIcon(theme) {
    const icon = themeToggleBtn.querySelector('i');
    if (theme === 'dark') {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    }
}

// --- Scroll Animations ---
function setupScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, {
        root: null,
        threshold: 0.1, // Trigger when 10% visible
        rootMargin: "0px 0px -50px 0px"
    });

    reveals.forEach(reveal => {
        revealObserver.observe(reveal);
    });
}

// --- GitHub Projects Fetching ---
async function fetchProjects() {
    // Reset states
    projectsContainer.innerHTML = '';
    projectsContainer.classList.add('hidden');
    errorState.classList.add('hidden');
    loadingState.classList.remove('hidden');

    try {
        // Fetch repositories from GitHub API
        const response = await fetch(`https://api.github.com/users/${CONFIG.githubUsername}/repos?sort=updated&per_page=100`);
        
        if (!response.ok) {
            throw new Error(`GitHub API Error: ${response.status}`);
        }

        const data = await response.json();
        
        // Filter out forks, apply overrides, sort by stars, and limit
        const repos = data
            .filter(repo => !repo.fork)
            .map(repo => {
                const override = CONFIG.manualProjects[repo.name];
                if (override) {
                    return {
                        ...repo,
                        description: override.description || repo.description,
                        homepage: override.homepage || repo.homepage,
                        image: override.image,
                        stargazers_count: repo.stargazers_count + 1000 // Boost priority so they appear first
                    };
                }
                return repo;
            })
            .filter(repo => repo.description) // Ensure only repos with descriptions show up
            .sort((a, b) => b.stargazers_count - a.stargazers_count)
            .slice(0, CONFIG.maxProjectsToShow);

        displayProjects(repos);
        
    } catch (error) {
        console.error('Error fetching projects:', error);
        loadingState.classList.add('hidden');
        errorState.classList.remove('hidden');
    }
}

function displayProjects(repos) {
    loadingState.classList.add('hidden');
    
    if (repos.length === 0) {
        projectsContainer.innerHTML = `
            <div class="glass-card" style="grid-column: 1 / -1; text-align: center;">
                <p>No public repositories found with descriptions.</p>
            </div>
        `;
    } else {
        const projectsHTML = repos.map(repo => {
            // Check if there's a homepage (Live Demo) available
            const liveDemoBtn = repo.homepage 
                ? `<a href="${repo.homepage}" target="_blank" rel="noopener noreferrer" class="btn btn-primary"><i class="fas fa-external-link-alt"></i> Live Demo</a>`
                : '';

            // Handle topics (if any exist)
            const topicsHTML = repo.topics && repo.topics.length > 0
                ? `<div class="project-topics">
                    ${repo.topics.slice(0, 3).map(topic => `<span class="topic-tag">${topic}</span>`).join('')}
                   </div>`
                : '';

            // Handle image (if any exists)
            const imageHTML = repo.image 
                ? `<div class="project-image"><img src="${repo.image}" alt="${repo.name} preview"></div>`
                : '';

            return `
                <div class="project-card glass-card">
                    ${imageHTML}
                    <h3>${repo.name.replace(/-/g, ' ')}</h3>
                    ${topicsHTML}
                    <p>${repo.description || 'No description available.'}</p>
                    <div class="project-actions">
                        ${liveDemoBtn}
                        <a href="${repo.html_url}" target="_blank" rel="noopener noreferrer" class="btn btn-outline"><i class="fab fa-github"></i> Code</a>
                    </div>
                </div>
            `;
        }).join('');

        projectsContainer.innerHTML = projectsHTML;
    }
    
    projectsContainer.classList.remove('hidden');
}

// Retry fetching projects if failed
retryBtn.addEventListener('click', fetchProjects);

// Run initialization when DOM is loaded
document.addEventListener('DOMContentLoaded', init);
