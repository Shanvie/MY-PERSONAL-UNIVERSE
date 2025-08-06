// Stellar Moods - Main Application Script
class StellarMoods {
    constructor() {
        this.moods = this.loadMoods();
        this.canvas = null;
        this.ctx = null;
        this.stars = [];
        this.connections = [];
        this.animationId = null;
        this.mouse = { x: 0, y: 0 };
        this.hoveredStar = null;
        
        this.init();
    }

    // Initialize the application
    init() {
        this.bindEvents();
        this.updateStarCount();
    }

    // Bind all event listeners
    bindEvents() {
        // Form submission
        document.getElementById('moodForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addMood();
        });

        // View navigation
        document.getElementById('viewGalaxyBtn').addEventListener('click', () => {
            this.showGalaxyView();
        });

        document.getElementById('backHomeBtn').addEventListener('click', () => {
            this.showHomePage();
        });

        // Galaxy controls
        document.getElementById('clearGalaxyBtn').addEventListener('click', () => {
            this.clearGalaxy();
        });

        // Modal controls
        document.getElementById('closeModal').addEventListener('click', () => {
            this.closeModal();
        });

        document.getElementById('journalModal').addEventListener('click', (e) => {
            if (e.target.id === 'journalModal') {
                this.closeModal();
            }
        });

        // Keyboard events
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });

        // Window resize
        window.addEventListener('resize', () => {
            if (this.canvas) {
                this.resizeCanvas();
                this.generateStars();
            }
        });
    }

    // Add a new mood entry
    async addMood() {
        const moodSelect = document.getElementById('mood');
        const thoughtTextarea = document.getElementById('thought');
        
        const mood = moodSelect.value;
        const thought = thoughtTextarea.value.trim();

        if (!mood || !thought) {
            this.showError('Please fill in both mood and thought fields.');
            return;
        }

        // Show loading animation
        this.showLoading();

        // Simulate processing time for better UX
        await this.delay(1000);

        const moodEntry = {
            id: Date.now() + Math.random(),
            mood: mood,
            thought: thought,
            timestamp: new Date().toISOString(),
            color: this.getMoodColor(mood),
            emoji: this.getMoodEmoji(mood)
        };

        this.moods.push(moodEntry);
        this.saveMoods();

        // Clear form
        moodSelect.value = '';
        thoughtTextarea.value = '';

        // Hide loading and show success
        this.hideLoading();
        this.showSuccess('Your star has been added to the galaxy! ✨');
        this.updateStarCount();

        // Auto-navigate to galaxy view after a delay
        setTimeout(() => {
            this.showGalaxyView();
        }, 1500);
    }

    // Get color associated with mood
    getMoodColor(mood) {
        const colors = {
            joyful: '#ffffff',      // White
            peaceful: '#ffffff',    // White
            excited: '#ffffff',     // White
            contemplative: '#ffffff', // White
            grateful: '#ffffff',    // White
            melancholy: '#ffffff',  // White
            energetic: '#ffffff',   // White
            nostalgic: '#ffffff',   // White
            hopeful: '#ffffff',     // White
            calm: '#ffffff'         // White
        };
        return colors[mood] || '#8b5cf6';
    }

    // Get emoji associated with mood
    getMoodEmoji(mood) {
        const emojis = {
            joyful: '✨',
            peaceful: '🌙',
            excited: '⚡',
            contemplative: '🌊',
            grateful: '🙏',
            melancholy: '🌧️',
            energetic: '🔥',
            nostalgic: '🍂',
            hopeful: '🌅',
            calm: '🕊️'
        };
        return emojis[mood] || '⭐';
    }

    // Show galaxy view
    showGalaxyView() {
        document.getElementById('homepage').classList.remove('active');
        document.getElementById('galaxyView').classList.add('active');
        
        this.initCanvas();
        this.generateStars();
        this.startAnimation();
    }

    // Show homepage
    showHomePage() {
        document.getElementById('galaxyView').classList.remove('active');
        document.getElementById('homepage').classList.add('active');
        
        this.stopAnimation();
    }

    // Initialize canvas
    initCanvas() {
        this.canvas = document.getElementById('galaxyCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.resizeCanvas();
        this.bindCanvasEvents();
    }

    // Resize canvas to window size
    resizeCanvas() {
        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = window.innerWidth * window.devicePixelRatio;
        this.canvas.height = window.innerHeight * window.devicePixelRatio;
        this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
        this.canvas.style.width = window.innerWidth + 'px';
        this.canvas.style.height = window.innerHeight + 'px';
    }

    // Bind canvas events
    bindCanvasEvents() {
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = e.clientX - rect.left;
            this.mouse.y = e.clientY - rect.top;
            this.checkStarHover();
        });

        this.canvas.addEventListener('click', (e) => {
            if (this.hoveredStar) {
                this.showJournalModal(this.hoveredStar.mood);
            }
        });

        // Touch events for mobile
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = touch.clientX - rect.left;
            this.mouse.y = touch.clientY - rect.top;
            
            const star = this.getStarAt(this.mouse.x, this.mouse.y);
            if (star) {
                this.showJournalModal(star.mood);
            }
        });
    }

    // Generate stars based on mood entries
    generateStars() {
        this.stars = [];
        this.connections = [];

        if (this.moods.length === 0) return;

        const width = this.canvas.width / window.devicePixelRatio;
        const height = this.canvas.height / window.devicePixelRatio;
        const padding = 100;

        // Generate stars with improved positioning
        this.moods.forEach((mood, index) => {
            const angle = (index / this.moods.length) * Math.PI * 2;
            const radius = Math.min(width, height) * 0.3;
            const centerX = width / 2;
            const centerY = height / 2;
            
            // Add some randomness to create a more natural constellation
            const randomRadius = radius + (Math.random() - 0.5) * 100;
            const randomAngle = angle + (Math.random() - 0.5) * 0.5;
            
            const star = {
                x: centerX + Math.cos(randomAngle) * randomRadius,
                y: centerY + Math.sin(randomAngle) * randomRadius,
                size: Math.random() * 3 + 8,
                color: mood.color,
                mood: mood,
                glow: 0,
                pulseSpeed: Math.random() * 0.02 + 0.01,
                pulseOffset: Math.random() * Math.PI * 2
            };

            // Ensure stars are within bounds
            star.x = Math.max(padding, Math.min(width - padding, star.x));
            star.y = Math.max(padding + 80, Math.min(height - padding, star.y)); // Account for header

            this.stars.push(star);
        });

        // Generate connections between nearby stars
        this.generateConnections();
    }

    // Generate constellation connections
    generateConnections() {
        const maxDistance = 200;
        const maxConnections = 3;

        this.stars.forEach((star, i) => {
            let connectionCount = 0;
            
            this.stars.forEach((otherStar, j) => {
                if (i !== j && connectionCount < maxConnections) {
                    const distance = this.getDistance(star, otherStar);
                    
                    if (distance < maxDistance) {
                        // Check if connection already exists
                        const existingConnection = this.connections.find(conn => 
                            (conn.star1 === i && conn.star2 === j) || 
                            (conn.star1 === j && conn.star2 === i)
                        );
                        
                        if (!existingConnection) {
                            this.connections.push({
                                star1: i,
                                star2: j,
                                opacity: Math.max(0.1, 1 - distance / maxDistance),
                                distance: distance
                            });
                            connectionCount++;
                        }
                    }
                }
            });
        });
    }

    // Calculate distance between two points
    getDistance(point1, point2) {
        const dx = point1.x - point2.x;
        const dy = point1.y - point2.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    // Check if mouse is hovering over a star
    checkStarHover() {
        this.hoveredStar = null;
        
        this.stars.forEach(star => {
            const distance = this.getDistance(this.mouse, star);
            if (distance < star.size + 10) {
                this.hoveredStar = star;
                this.canvas.style.cursor = 'pointer';
                return;
            }
        });

        if (!this.hoveredStar) {
            this.canvas.style.cursor = 'crosshair';
        }
    }

    // Get star at specific coordinates
    getStarAt(x, y) {
        return this.stars.find(star => {
            const distance = this.getDistance({ x, y }, star);
            return distance < star.size + 10;
        });
    }

    // Start animation loop
    startAnimation() {
        const animate = (timestamp) => {
            this.render(timestamp);
            this.animationId = requestAnimationFrame(animate);
        };
        animate();
    }

    // Stop animation loop
    stopAnimation() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    // Render the galaxy
    render(timestamp) {
        const width = this.canvas.width / window.devicePixelRatio;
        const height = this.canvas.height / window.devicePixelRatio;

        // Clear canvas with galaxy background
        this.ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
        this.ctx.fillRect(0, 0, width, height);

        // Draw constellation connections
        this.drawConnections();

        // Draw stars
        this.drawStars(timestamp);

        // Draw empty state if no stars
        if (this.stars.length === 0) {
            this.drawEmptyState();
        }
    }

    // Draw constellation connections
    drawConnections() {
        this.connections.forEach(connection => {
            const star1 = this.stars[connection.star1];
            const star2 = this.stars[connection.star2];
            
            if (!star1 || !star2) return;

            // Create gradient for connection line
            const gradient = this.ctx.createLinearGradient(
                star1.x, star1.y, star2.x, star2.y
            );
            gradient.addColorStop(0, star1.color + '40');
            gradient.addColorStop(1, star2.color + '40');

            this.ctx.strokeStyle = gradient;
            this.ctx.lineWidth = 1;
            this.ctx.globalAlpha = connection.opacity * 0.6;
            
            this.ctx.beginPath();
            this.ctx.moveTo(star1.x, star1.y);
            this.ctx.lineTo(star2.x, star2.y);
            this.ctx.stroke();
            
            this.ctx.globalAlpha = 1;
        });
    }

    // Draw all stars
    drawStars(timestamp) {
        this.stars.forEach(star => {
            const pulse = Math.sin(timestamp * star.pulseSpeed + star.pulseOffset);
            const glowSize = star.size + pulse * 2;
            const isHovered = this.hoveredStar === star;

            // Draw glow effect
            this.ctx.shadowBlur = isHovered ? 30 : 20;
            this.ctx.shadowColor = star.color;
            
            // Outer glow
            this.ctx.globalAlpha = isHovered ? 0.4 : 0.2;
            this.ctx.fillStyle = star.color;
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, glowSize * 2, 0, Math.PI * 2);
            this.ctx.fill();

            // Inner glow
            this.ctx.globalAlpha = isHovered ? 0.8 : 0.6;
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, glowSize, 0, Math.PI * 2);
            this.ctx.fill();

            // Core star
            this.ctx.shadowBlur = 0;
            this.ctx.globalAlpha = 1;
            this.ctx.fillStyle = '#ffffff';
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.size * 0.6, 0, Math.PI * 2);
            this.ctx.fill();

            // Draw mood emoji on hover
            if (isHovered) {
                this.ctx.font = '20px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.fillStyle = '#ffffff';
                this.ctx.fillText(
                    star.mood.emoji, 
                    star.x, 
                    star.y - glowSize - 15
                );
                
                // Draw mood label
                this.ctx.font = '14px Inter, sans-serif';
                this.ctx.fillText(
                    star.mood.mood.charAt(0).toUpperCase() + star.mood.mood.slice(1),
                    star.x,
                    star.y - glowSize - 35
                );
            }
        });

        this.ctx.globalAlpha = 1;
        this.ctx.shadowBlur = 0;
    }

    // Draw empty state
    drawEmptyState() {
        const width = this.canvas.width / window.devicePixelRatio;
        const height = this.canvas.height / window.devicePixelRatio;

        this.ctx.textAlign = 'center';
        this.ctx.fillStyle = 'rgba(203, 213, 225, 0.6)';
        
        // Empty state icon
        this.ctx.font = '64px Arial';
        this.ctx.fillText('✨', width / 2, height / 2 - 20);
        
        // Empty state text
        this.ctx.font = '24px Inter, sans-serif';
        this.ctx.fillText('Your galaxy awaits...', width / 2, height / 2 + 30);
        
        this.ctx.font = '16px Inter, sans-serif';
        this.ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
        this.ctx.fillText('Add your first mood to see stars appear', width / 2, height / 2 + 60);
    }

    // Show journal modal
    showJournalModal(mood) {
        const modal = document.getElementById('journalModal');
        const modalMood = document.getElementById('modalMood');
        const modalThought = document.getElementById('modalThought');
        const modalDate = document.getElementById('modalDate');

        modalMood.textContent = `${mood.emoji} ${mood.mood.charAt(0).toUpperCase() + mood.mood.slice(1)}`;
        modalThought.textContent = mood.thought;
        
        const date = new Date(mood.timestamp);
        modalDate.textContent = date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        modal.classList.add('active');
    }

    // Close modal
    closeModal() {
        document.getElementById('journalModal').classList.remove('active');
    }

    // Clear all galaxy data
    clearGalaxy() {
        if (this.moods.length === 0) return;

        if (confirm('Are you sure you want to clear your entire galaxy? This cannot be undone.')) {
            this.moods = [];
            this.saveMoods();
            this.updateStarCount();
            this.generateStars();
            this.showSuccess('Your galaxy has been cleared.');
        }
    }

    // Update star count display
    updateStarCount() {
        const count = this.moods.length;
        const starCountEl = document.getElementById('starCount');
        if (starCountEl) {
            starCountEl.textContent = `${count} star${count !== 1 ? 's' : ''}`;
        }
    }

    // Show loading overlay
    showLoading() {
        document.getElementById('loadingOverlay').classList.add('active');
    }

    // Hide loading overlay
    hideLoading() {
        document.getElementById('loadingOverlay').classList.remove('active');
    }

    // Show success message
    showSuccess(message) {
        // Simple success implementation - could be enhanced with toast notifications
        const originalText = document.querySelector('.btn-primary span:last-child');
        if (originalText) {
            const backup = originalText.textContent;
            originalText.textContent = '✓ Added!';
            setTimeout(() => {
                originalText.textContent = backup;
            }, 2000);
        }
    }

    // Show error message
    showError(message) {
        alert(message); // Simple error handling - could be enhanced with better UI
    }

    // Utility: Create delay
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Load moods from localStorage
    loadMoods() {
        try {
            const stored = localStorage.getItem('stellarMoods');
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error loading moods:', error);
            return [];
        }
    }

    // Save moods to localStorage
    saveMoods() {
        try {
            localStorage.setItem('stellarMoods', JSON.stringify(this.moods));
        } catch (error) {
            console.error('Error saving moods:', error);
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new StellarMoods();
});

// Add some additional interactive features
document.addEventListener('DOMContentLoaded', () => {
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Alt + G to view galaxy
        if (e.altKey && e.key === 'g') {
            e.preventDefault();
            document.getElementById('viewGalaxyBtn')?.click();
        }
        
        // Alt + H to go home
        if (e.altKey && e.key === 'h') {
            e.preventDefault();
            document.getElementById('backHomeBtn')?.click();
        }
    });

    // Add focus management for accessibility
    const focusableElements = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            const modal = document.querySelector('.modal.active');
            if (modal) {
                const focusableContent = modal.querySelectorAll(focusableElements);
                const firstFocusable = focusableContent[0];
                const lastFocusable = focusableContent[focusableContent.length - 1];

                if (e.shiftKey) {
                    if (document.activeElement === firstFocusable) {
                        lastFocusable.focus();
                        e.preventDefault();
                    }
                } else {
                    if (document.activeElement === lastFocusable) {
                        firstFocusable.focus();
                        e.preventDefault();
                    }
                }
            }
        }
    });

    // Add smooth scrolling for any anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // Add performance monitoring for the canvas
    let lastTime = 0;
    let frameCount = 0;
    let fps = 0;

    function measureFPS(timestamp) {
        frameCount++;
        if (timestamp - lastTime >= 1000) {
            fps = frameCount;
            frameCount = 0;
            lastTime = timestamp;
            
            // Log performance issues
            if (fps < 30 && fps > 0) {
                console.warn(`Low FPS detected: ${fps}fps`);
            }
        }
        requestAnimationFrame(measureFPS);
    }
    
    // Start FPS monitoring in development
    if (window.location.hostname === 'localhost') {
        requestAnimationFrame(measureFPS);
    }
});
