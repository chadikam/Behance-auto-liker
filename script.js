// Behance Auto-Liker Script - Enhanced Version with Better Like Detection
// Instructions: Open a Behance project page, open browser console (F12), paste and run this script

class BehanceAutoLiker {
    constructor() {
        this.isRunning = false;
        this.likedCount = 0;
        this.skippedCount = 0; // Track skipped projects
        this.maxLikes = 50; // Safety limit
    }

    // Helper function to safely get className from any element (handles SVG elements)
    getClassName(element) {
        if (!element || !element.className) return '';
        
        try {
            if (typeof element.className === 'string') {
                return element.className.toLowerCase();
            } else if (element.className.baseVal !== undefined) {
                // SVG element with SVGAnimatedString
                return element.className.baseVal.toLowerCase();
            } else if (element.className.animVal !== undefined) {
                // Alternative SVG property
                return element.className.animVal.toLowerCase();
            }
        } catch (e) {
            console.log('Warning: Could not get className for element', e);
        }
        
        return '';
    }

    // Enhanced function to detect if project is already liked
    isProjectAlreadyLiked(likeButton) {
        if (!likeButton) return false;

        // Attribute checks (most reliable)
        const ariaLabel = (likeButton.getAttribute('aria-label') || '').toLowerCase();
        const analytics = (likeButton.getAttribute('data-adobe-analytics') || '').toLowerCase();

        if (ariaLabel.includes('unappreciate') || analytics.includes('unappreciateclick')) {
            return true; // definitely liked
        }

        if (ariaLabel.includes('appreciate') || analytics.includes('appreciateclick')) {
            return false; // definitely NOT liked
        }

        // Class check
        const classNames = this.getClassName(likeButton);
        if (classNames.includes('appreciated')) {
            return true;
        }

        // SVG fill check (only if not default black/none)
        const heartIcon = likeButton.querySelector('svg path[d]:not([fill="none"])');
        if (heartIcon) {
            const fill = (heartIcon.getAttribute('fill') || '').toLowerCase();
            const computedFill = (window.getComputedStyle(heartIcon).fill || '').toLowerCase();
            const defaultFills = ['none', 'transparent', '#000000', 'rgb(0, 0, 0)'];

            if (fill && !defaultFills.includes(fill)) return true;
            if (computedFill && !defaultFills.includes(computedFill)) return true;
        }

        return false;
    }



    // Helper function to get current appreciation count
    getAppreciationCount() {
        const countSelectors = [
            '[class*="appreciate"] [class*="count"]',
            '[class*="Appreciate"] [class*="count"]',
            '[class*="appreciation"] [class*="count"]',
            '[class*="Appreciation"] [class*="count"]',
            '.js-appreciation-count',
            '[data-testid*="appreciation-count"]'
        ];

        for (const selector of countSelectors) {
            const countElement = document.querySelector(selector);
            if (countElement) {
                const count = parseInt(countElement.textContent) || 0;
                return count;
            }
        }

        return null;
    }

    // Find the like button (various selectors for different Behance layouts)
    findLikeButton() {
        const selectors = [
            // Specific selectors based on your Behance layout
            '[role="button"][class*="Appreciate-wrapper"]',
            '[role="button"][aria-label="Appreciate"]',
            '.Appreciate-wrapper-REw',
            '[class*="Project-appreciateTopSidebarIcon"]',
            
            // Modern Behance selectors
            '[data-testid="appreciation-button"]',
            '[data-testid="project-appreciation-button"]',
            'button[data-testid*="appreciation"]',
            
            // Class-based selectors
            '.js-appreciation-button',
            'button[class*="appreciation"]',
            'button[class*="Appreciation"]',
            '[class*="Appreciate-wrapper"]',
            '.appreciation-button',
            '[class*="AppreciationButton"]',
            
            // Aria labels
            'button[aria-label*="appreciate"]',
            'button[aria-label*="Appreciate"]',
            '[role="button"][aria-label*="appreciate"]',
            '[role="button"][aria-label*="Appreciate"]',
            'button[aria-label*="like"]',
            'button[aria-label*="Like"]',
            
            // SVG/Icon based (common in modern Behance)
            'button svg[class*="appreciation"]',
            'button svg[class*="like"]',
            'button svg[class*="heart"]',
            '[role="button"] svg[class*="Appreciations-icon"]',
            '[role="button"] svg[class*="Appreciate-icon"]',
            
            // General button searches
            'button[class*="project-action"]',
            'button[class*="action-button"]',
            '[role="button"][class*="appreciation"]'
        ];

        for (const selector of selectors) {
            const button = document.querySelector(selector);
            if (button && this.isLikeButton(button)) return button;
        }
        
        // Fallback: search for buttons with heart icons or appreciation text
        const allButtons = document.querySelectorAll('button, [role="button"], a[class*="button"]');
        for (const button of allButtons) {
            if (this.isLikeButton(button)) return button;
        }
        
        return null;
    }
    
    // Helper function to identify if an element is likely a like button
    isLikeButton(element) {
        const text = element.textContent?.toLowerCase() || '';
        const ariaLabel = element.getAttribute('aria-label')?.toLowerCase() || '';
        const title = element.getAttribute('title')?.toLowerCase() || '';
        const className = this.getClassName(element);
        
        // Check for heart icon (common indicator)
        const hasHeartIcon = element.querySelector('svg path[d*="12,21.35l-1.45-1.32C5.4,15.36,2,12.28,2,8.5 C2,5.42,4.42,3,7.5,3c1.74,0,3.41,0.81,4.5,2.09C13.09,3.81,14.76,3,16.5,3 C19.58,3,22,5.42,22,8.5c0,3.78-3.4,6.86-8.55,11.54L12,21.35z"]') ||
                      element.querySelector('svg[viewBox*="24"][class*="heart"]') ||
                      element.querySelector('.icon-heart, .fa-heart, [class*="Heart"]');
        
        const keywords = ['appreciate', 'appreciation', 'like', 'heart', '♡', '♥', '❤'];
        const hasKeyword = keywords.some(keyword => 
            text.includes(keyword) || 
            ariaLabel.includes(keyword) || 
            className.includes(keyword) ||
            title.includes(keyword)
        );
        
        return hasHeartIcon || hasKeyword;
    }

    // Find the next button (IMPROVED LOGIC to avoid clicking previous button)
    findNextButton() {
        const selectors = [
            // Specific selectors based on your Behance layout
            'button[class*="UniversalPopup-paginationButton"]',
            '.UniversalPopup-paginationButton-bfH',
            'button .UniversalPopup-next-JZb',
            'button:has(.UniversalPopup-next-JZb)',
            'button[class*="Btn-button"][class*="UniversalPopup-paginationButton"]',
            
            // More general popup/pagination selectors
            '[class*="UniversalPopup"] button[class*="pagination"]',
            '[class*="popup"] button[class*="next"]',
            'button[class*="pagination"][class*="Btn-button"]',
            
            // Specific project navigation selectors
            '[data-testid="next-project-button"]',
            '[data-testid="project-next-button"]',
            'a[class*="next-project"]',
            'button[class*="next-project"]',
            '[class*="ProjectNavigation"] a[class*="next"]',
            '[class*="project-navigation"] a[class*="next"]',
            
            // Navigation wrapper selectors
            '.js-project-next',
            '.project-next',
            '[class*="ProjectNav-next"]',
            '[class*="project-nav-next"]',
            
            // Aria labels for project navigation
            'a[aria-label*="Next project"]',
            'button[aria-label*="Next project"]',
            '[role="button"][aria-label*="Next project"]',
            'a[aria-label*="next project"]',
            'button[aria-label*="next project"]'
        ];

        // First, try specific selectors
        for (const selector of selectors) {
            try {
                const button = document.querySelector(selector);
                if (button && this.isNextProjectButton(button) && !this.isPreviousButton(button)) {
                    return button;
                }
            } catch (e) {
                // Skip invalid selectors like :has() if not supported
                continue;
            }
        }
        
        // If no specific selectors work, find all navigation buttons and filter
        const allNavButtons = this.findAllNavigationButtons();
        
        // Filter out previous buttons and find the actual next button
        const nextButtons = allNavButtons.filter(button => 
            this.isNextProjectButton(button) && !this.isPreviousButton(button)
        );
        
        // If we have multiple candidates, prefer the rightmost one (common UI pattern)
        if (nextButtons.length > 1) {
            return this.selectRightmostButton(nextButtons);
        }
        
        return nextButtons[0] || null;
    }
    
    // Find all potential navigation buttons
    findAllNavigationButtons() {
        const navigationButtons = [];
        
        // Look for buttons in common navigation containers
        const navContainers = document.querySelectorAll(
            '[class*="navigation"], [class*="pagination"], [class*="UniversalPopup"], ' +
            '[class*="popup"], [class*="project-nav"], [class*="ProjectNav"]'
        );
        
        navContainers.forEach(container => {
            const buttons = container.querySelectorAll('button, [role="button"], a');
            navigationButtons.push(...buttons);
        });
        
        // Also check all buttons with navigation-related classes or text
        const allButtons = document.querySelectorAll('button, [role="button"], a');
        allButtons.forEach(button => {
            if (this.hasNavigationIndicators(button)) {
                navigationButtons.push(button);
            }
        });
        
        // Remove duplicates
        return [...new Set(navigationButtons)];
    }
    
    // Check if button has navigation indicators
    hasNavigationIndicators(element) {
        const text = element.textContent?.toLowerCase() || '';
        const ariaLabel = element.getAttribute('aria-label')?.toLowerCase() || '';
        const className = element.className?.toLowerCase() || '';
        const title = element.getAttribute('title')?.toLowerCase() || '';
        
        const navKeywords = [
            'next', 'prev', 'previous', 'forward', 'back', 
            '→', '←', '▶', '◀', '⟩', '⟨', '›', '‹'
        ];
        
        return navKeywords.some(keyword => 
            text.includes(keyword) || 
            ariaLabel.includes(keyword) || 
            className.includes(keyword) ||
            title.includes(keyword)
        );
    }
    
    // CRUCIAL: Check if button is a PREVIOUS button (to avoid clicking it)
    isPreviousButton(element) {
        const text = element.textContent?.toLowerCase() || '';
        const ariaLabel = element.getAttribute('aria-label')?.toLowerCase() || '';
        const className = element.className?.toLowerCase() || '';
        const title = element.getAttribute('title')?.toLowerCase() || '';
        const href = element.getAttribute('href') || '';
        
        // Strong indicators of previous button
        const prevKeywords = [
            'prev', 'previous', 'back', 'backward',
            '←', '◀', '⟨', '‹', 
            'prev project', 'previous project',
            'back to', 'go back'
        ];
        
        const hasPrevKeyword = prevKeywords.some(keyword => 
            text.includes(keyword) || 
            ariaLabel.includes(keyword) || 
            className.includes(keyword) ||
            title.includes(keyword) ||
            href.includes(keyword)
        );
        
        if (hasPrevKeyword) {
            console.log(`🚫 Detected PREVIOUS button, skipping: "${text}" | aria: "${ariaLabel}" | class: "${className}"`);
            return true;
        }
        
        // Check for left-pointing icons (common in previous buttons)
        const hasLeftIcon = element.querySelector(
            'svg[class*="left"], svg[class*="prev"], svg[class*="back"], ' +
            '[class*="UniversalPopup-prev"], [class*="icon-left"], [class*="arrow-left"]'
        );
        
        if (hasLeftIcon) {
            console.log(`🚫 Detected LEFT ARROW icon, likely previous button: "${text}"`);
            return true;
        }
        
        return false;
    }
    
    // Helper function to identify if an element is the next PROJECT button
    isNextProjectButton(element) {
        const text = element.textContent?.toLowerCase() || '';
        const ariaLabel = element.getAttribute('aria-label')?.toLowerCase() || '';
        const className = element.className?.toLowerCase() || '';
        const title = element.getAttribute('title')?.toLowerCase() || '';
        const href = element.getAttribute('href') || '';
        
        // First check if it's a previous button (exclude immediately)
        if (this.isPreviousButton(element)) {
            return false;
        }
        
        // Check for specific UniversalPopup pagination button
        if (className.includes('universalpopup-paginationbutton') || 
            (className.includes('universalpopup') && className.includes('pagination'))) {
            // Make sure it's not the previous button
            return !this.isPreviousButton(element);
        }
        
        // Check if it contains the specific next icon structure
        const hasNextIcon = element.querySelector('.UniversalPopup-next-JZb') ||
                           element.querySelector('[class*="UniversalPopup-next"]') ||
                           element.querySelector('svg[class*="UniversalPopup-icon"]') ||
                           element.querySelector('svg[class*="next"], svg[class*="right"], [class*="arrow-right"]');
        
        if (hasNextIcon && !this.isPreviousButton(element)) {
            return true;
        }
        
        // Exclude gallery/image navigation
        const isGalleryNav = className.includes('gallery') || 
                           className.includes('slide') || 
                           className.includes('image') || 
                           className.includes('carousel') ||
                           ariaLabel.includes('image') ||
                           ariaLabel.includes('slide') ||
                           ariaLabel.includes('gallery') ||
                           text.includes('image') ||
                           element.closest('[class*="gallery"]') ||
                           element.closest('[class*="slide"]') ||
                           element.closest('[class*="carousel"]') ||
                           element.closest('[class*="image-nav"]');
        
        if (isGalleryNav) {
            return false;
        }
        
        // Look for project navigation indicators
        const projectNavKeywords = [
            'next project', 
            'project next',
            'next work',
            'work next'
        ];
        
        const hasProjectKeyword = projectNavKeywords.some(keyword => 
            text.includes(keyword) || 
            ariaLabel.includes(keyword) || 
            title.includes(keyword)
        );
        
        if (hasProjectKeyword) {
            return true;
        }
        
        // Check if it's a link that leads to another project
        if (element.tagName === 'A' && href) {
            const isProjectLink = href.includes('/gallery/') || 
                                 href.match(/\/\d+\//) || 
                                 href.includes('project');
            
            if (isProjectLink) {
                const nextKeywords = ['next', '→', '▶', '⟩', '›', 'forward'];
                const hasNextKeyword = nextKeywords.some(keyword => 
                    text.includes(keyword) || 
                    ariaLabel.includes(keyword) || 
                    className.includes(keyword)
                );
                
                return hasNextKeyword && !this.isPreviousButton(element);
            }
        }
        
        // For buttons with pagination classes
        if ((element.tagName === 'BUTTON' || element.getAttribute('role') === 'button') && 
            (className.includes('btn-button') || className.includes('pagination'))) {
            const nextKeywords = ['next', '→', '▶', '⟩', '›'];
            const hasNextKeyword = nextKeywords.some(keyword => 
                text.includes(keyword) || 
                ariaLabel.includes(keyword) || 
                className.includes(keyword)
            );
            
            return hasNextKeyword && !isGalleryNav && !this.isPreviousButton(element);
        }
        
        return false;
    }
    
    // Select the rightmost button (common UI pattern for "next")
    selectRightmostButton(buttons) {
        if (buttons.length <= 1) return buttons[0];
        
        let rightmostButton = buttons[0];
        let rightmostPosition = rightmostButton.getBoundingClientRect().right;
        
        buttons.forEach(button => {
            const rect = button.getBoundingClientRect();
            if (rect.right > rightmostPosition) {
                rightmostPosition = rect.right;
                rightmostButton = button;
            }
        });
        
        console.log(`🎯 Selected rightmost button from ${buttons.length} candidates`);
        return rightmostButton;
    }

    // Simulate human-like clicking with small random delays
    async humanClick(element) {
        return new Promise((resolve) => {
            // Add a small random delay to simulate human behavior
            const randomDelay = Math.random() * 500 + 200; // 200-700ms
            
            setTimeout(() => {
                // Scroll element into view
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                
                setTimeout(() => {
                    element.click();
                    resolve();
                }, 300); // Wait for scroll to complete
            }, randomDelay);
        });
    }

    // Main automation function (ENHANCED with better like detection)
    async performAction() {
        try {
            console.log(`🎯 Action ${this.likedCount + this.skippedCount + 1} - Looking for like button...`);
            
            // Find like button
            const likeButton = this.findLikeButton();
            if (likeButton) {
                // Enhanced check if already liked
                const isAlreadyLiked = this.isProjectAlreadyLiked(likeButton);
                
                if (!isAlreadyLiked) {
                    await this.humanClick(likeButton);
                    console.log('❤️ Liked project!');
                    
                    // Wait a moment to let the UI update
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    
                    // Verify the like was successful
                    const nowLiked = this.isProjectAlreadyLiked(likeButton);
                    if (nowLiked) {
                        console.log('✅ Like confirmed successful!');
                    } else {
                        console.log('⚠️ Like might not have registered properly');
                    }
                } else {
                    console.log('⭐ Project already liked, skipping...');
                    this.skippedCount++;
                }
            } else {
                console.log('❌ Like button not found');
                this.skippedCount++;
            }

            // Wait 2 seconds before looking for next button
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Find and click next button (with improved logic)
            console.log('🔍 Looking for NEXT button (avoiding PREVIOUS)...');
            const nextButton = this.findNextButton();
            if (nextButton) {
                // Double-check it's not a previous button before clicking
                if (this.isPreviousButton(nextButton)) {
                    console.log('🚫 Detected button is actually PREVIOUS, aborting action');
                    this.stop();
                    return;
                }
                
                await this.humanClick(nextButton);
                console.log('➡️ Moving to next project...');
                
                // Only increment liked count if we actually tried to like (not skipped)
                if (!this.isProjectAlreadyLiked(this.findLikeButton())) {
                    this.likedCount++;
                }
                
                // Wait 10 seconds for the new page to load completely
                console.log('⏳ Waiting 10 seconds for page to load...');
                await new Promise(resolve => setTimeout(resolve, 10000));
            } else {
                console.log('❌ Next button not found - stopping automation');
                this.stop();
                return;
            }

            // Check if we've reached the limit (counting actual likes, not skipped ones)
            if (this.likedCount >= this.maxLikes) {
                console.log(`🛑 Reached maximum limit of ${this.maxLikes} likes`);
                this.stop();
            }

        } catch (error) {
            console.error('❌ Error during automation:', error);
            this.stop();
        }
    }

    // Start the automation
    async start() {
        if (this.isRunning) {
            console.log('⚠️ Automation is already running!');
            return;
        }

        this.isRunning = true;
        this.likedCount = 0;
        this.skippedCount = 0;
        
        console.log('🚀 Starting Behance Auto-Liker (Enhanced Like Detection)...');
        console.log(`⚙️ Settings: 10s page load delay, max ${this.maxLikes} likes`);
        console.log('🔧 Enhanced with PREVIOUS button detection to avoid loops');
        console.log('⭐ Enhanced with comprehensive LIKE detection to skip already liked projects');
        
        // Run the automation loop
        while (this.isRunning && this.likedCount < this.maxLikes) {
            await this.performAction();
            
            if (!this.isRunning || this.likedCount >= this.maxLikes) {
                break;
            }
        }
        
        if (this.isRunning) {
            this.stop();
        }
    }

    // Stop the automation
    stop() {
        this.isRunning = false;
        console.log(`🛑 Automation stopped.`);
        console.log(`📊 Summary: ${this.likedCount} projects liked, ${this.skippedCount} projects skipped (already liked)`);
        console.log(`📈 Total projects processed: ${this.likedCount + this.skippedCount}`);
    }

    // Set maximum likes limit
    setMaxLikes(limit) {
        this.maxLikes = Math.max(1, limit);
        console.log(`⚙️ Max likes set to ${this.maxLikes}`);
    }

    // Get status
    getStatus() {
        console.log(`📊 Status: ${this.isRunning ? 'Running' : 'Stopped'}`);
        console.log(`❤️ Projects liked: ${this.likedCount}`);
        console.log(`⭐ Projects skipped (already liked): ${this.skippedCount}`);
        console.log(`📈 Total projects processed: ${this.likedCount + this.skippedCount}`);
        console.log(`🎯 Max likes limit: ${this.maxLikes}`);
        console.log(`⏳ Timing: 10 second page load delay`);
    }
}

// Create global instance
window.behanceAutoLiker = new BehanceAutoLiker();

// Convenience functions
window.startAutoLiker = () => window.behanceAutoLiker.start();
window.stopAutoLiker = () => window.behanceAutoLiker.stop();
window.setMaxLikes = (limit) => window.behanceAutoLiker.setMaxLikes(limit);
window.getStatus = () => window.behanceAutoLiker.getStatus();

// Enhanced debug functions
window.findLikeButton = () => {
    const button = window.behanceAutoLiker.findLikeButton();
    if (button) {
        console.log('✅ Like button found:', button);
        const isLiked = window.behanceAutoLiker.isProjectAlreadyLiked(button);
        console.log(`⭐ Already liked: ${isLiked ? 'YES' : 'NO'}`);
        button.style.border = '3px solid red';
        button.style.backgroundColor = isLiked ? 'lightcoral' : 'yellow';
        return button;
    } else {
        console.log('❌ Like button not found');
        return null;
    }
};


window.findNextButton = () => {
    const button = window.behanceAutoLiker.findNextButton();
    if (button) {
        console.log('✅ Next button found:', button);
        console.log('Button text:', button.textContent?.trim());
        console.log('Button class:', button.className);
        console.log('Button aria-label:', button.getAttribute('aria-label'));
        button.style.border = '3px solid blue';
        button.style.backgroundColor = 'lightblue';
        return button;
    } else {
        console.log('❌ Next button not found');
        return null;
    }
};


// Display enhanced usage instructions
console.log(`
🎨 BEHANCE AUTO-LIKER LOADED! (ENHANCED LIKE DETECTION) 🎨

⭐ NEW FEATURES IN THIS VERSION:
  ✅ Automatic skipping of already liked projects
  ✅ Separate counting of liked vs skipped projects
  ✅ Like confirmation after clicking
  ✅ Multiple fallback detection methods

Usage:
  startAutoLiker()     - Start the automation
  stopAutoLiker()      - Stop the automation
  setMaxLikes(50)      - Set maximum number of projects to like
  getStatus()          - Check current status (shows liked vs skipped)

🔧 DEBUG FUNCTIONS:
  findLikeButton()     - Test like button detection (shows like status)
  findNextButton()     - Test next button detection

🚨 TROUBLESHOOTING:
  3. Check console for "⭐ Project already liked" messages

⚠️ Please use responsibly and respect Behance's terms of service!
`);
