class ThreadConverter {
    constructor() {
        this.newsletterTemplates = {
            'educational': {
                intro: "🧠 Today's insight: {topic}\n\nHey everyone!\n\nI just had some thoughts about {topic} that I wanted to share...\n\n",
                outro: "\n## What's Next?\n\nI'd love to hear your thoughts on this. Reply and let me know:\n- Have you experienced something similar?\n- What would you add to this?\n\n**If you found this valuable, please share it with someone who might benefit.**\n\n*More insights coming your way next week!*\n\n---\n**📧 Did someone forward this to you?** [Subscribe here]({newsletterUrl}) for weekly insights.\n\n**🐦 Follow the discussion on X:** [Original thread]({threadUrl})"
            },
            'tutorial': {
                intro: "🛠️ Step-by-step: {topic}\n\nHey builders!\n\nToday I'm walking you through {topic}. This is something I've been working on and wanted to break it down for you...\n\n",
                outro: "\n## Your Turn\n\nNow it's time to try this yourself:\n1. Start with step 1\n2. Share your progress in the comments\n3. Tag me if you get stuck - I'm here to help!\n\n**Bookmark this post** for easy reference.\n\n---\n**📧 Want more tutorials like this?** [Subscribe here]({newsletterUrl}) for weekly how-tos.\n\n**🐦 Questions? Ask on X:** [Original thread]({threadUrl})"
            },
            'insight': {
                intro: "💡 Quick insight: {topic}\n\nSomething clicked for me recently about {topic}...\n\n",
                outro: "\n## Takeaway\n\nThe key insight here: **{mainPoint}**\n\nThis completely changed how I think about {topic}. What's your take?\n\n---\n**📧 Get insights like this weekly:** [Subscribe here]({newsletterUrl})\n\n**🐦 Continue the conversation:** [Original thread]({threadUrl})"
            }
        };
    }

    parseThread(text) {
        const patterns = [
            /^\d+[./)\]\s]/gm,  // Numbered tweets (1. 2/ 3)
            /^\d+\s*[–—-]\s*/gm,  // Numbered with dash
            /🧵\s*\d+/gm,  // Thread emoji with number
        ];
        
        const lines = text.trim().split('\n');
        const tweets = [];
        let currentTweet = [];
        
        for (let line of lines) {
            line = line.trim();
            if (!line) continue;
            
            // Check if this line starts a new tweet
            let isNewTweet = false;
            for (let pattern of patterns) {
                if (pattern.test(line)) {
                    isNewTweet = true;
                    break;
                }
            }
            
            if (isNewTweet && currentTweet.length > 0) {
                tweets.push(currentTweet.join('\n'));
                currentTweet = [line];
            } else {
                currentTweet.push(line);
            }
        }
        
        if (currentTweet.length > 0) {
            tweets.push(currentTweet.join('\n'));
        }
        
        // Clean up tweet numbering
        const cleanedTweets = tweets.map(tweet => {
            let cleaned = tweet.replace(/^\d+[./)\]\s]*[-–—]?\s*/gm, '');
            cleaned = cleaned.replace(/^🧵\s*\d+[./)\]\s]*[-–—]?\s*/gm, '');
            return cleaned.trim();
        }).filter(t => t.length > 0);
        
        return cleanedTweets;
    }

    extractTopic(tweets) {
        if (!tweets || tweets.length === 0) return "this topic";
        
        // Look for topic in first few tweets
        const combinedText = tweets.slice(0, 3).join(' ').toLowerCase();
        
        // Common topic patterns
        const patterns = [
            /(?:thread|insights?)\s+about\s+([^\n.!?:]+)/,
            /(?:quick insight about|thoughts on)\s+([^\n.!?:]+)/,
            /(\w+(?:\s+\w+){0,2})\s+(?:psychology|strategy|trading|mistakes)/,
            /(?:crypto|trading)\s+(\w+)/,
            /how to\s+([^\n.!?:]+)/,
            /(\w+\s+creation)/,
            /(\w+\s+optimization)/,
        ];
        
        for (let pattern of patterns) {
            const match = combinedText.match(pattern);
            if (match) {
                let topic = match[1].trim();
                // Clean up common words
                topic = topic.replace(/^(the|a|an)\s+/, '');
                return topic.length > 30 ? topic.substring(0, 30) : topic;
            }
        }
        
        // Fallback: look for key nouns
        let cleaned = combinedText.replace(/\d+[./)\]\s]*[-–—]?\s*/g, '');
        cleaned = cleaned.replace(/🧵.*?:/g, '');
        
        const keyTerms = ['trading', 'crypto', 'psychology', 'content', 'productivity', 
                         'strategy', 'marketing', 'growth', 'business', 'writing'];
        
        for (let term of keyTerms) {
            if (cleaned.includes(term)) {
                return term;
            }
        }
        
        // Final fallback: extract meaningful words
        const words = cleaned.split(' ').slice(0, 20);
        const meaningfulWords = words.filter(w => 
            w.length > 3 && 
            !['most', 'people', 'think', 'about', 'here', 'this', 'that', 'with', 'have', 'been', 'realized', 'something'].includes(w)
        );
        
        if (meaningfulWords.length > 0) {
            return meaningfulWords.slice(0, 2).join(' ');
        }
        
        return "this topic";
    }

    detectThreadType(tweets) {
        const combinedText = tweets.join(' ').toLowerCase();
        
        const tutorialKeywords = ['step', 'how to', 'tutorial', 'guide', 'here\'s how', 'first', 'then', 'next'];
        const insightKeywords = ['insight', 'realize', 'learned', 'discovered', 'key is', 'secret'];
        
        if (tutorialKeywords.some(keyword => combinedText.includes(keyword))) {
            return 'tutorial';
        } else if (insightKeywords.some(keyword => combinedText.includes(keyword))) {
            return 'insight';
        } else {
            return 'educational';
        }
    }

    generateTitleSuggestions(tweets, topic) {
        const combinedText = tweets.join(' ').toLowerCase();
        
        // Base titles
        const titles = [
            `Everything I learned about ${topic}`,
            `The complete ${topic} guide`,
            `Why ${topic} is harder than it looks (and how to fix it)`,
            `What most people get wrong about ${topic}`,
        ];
        
        // Content-specific titles based on actual content
        if (['mistake', 'trap', 'wrong'].some(word => combinedText.includes(word))) {
            titles.push(`5 ${topic} mistakes that are killing your results`);
            titles.push(`How to avoid the biggest ${topic} traps`);
        }
        
        if (['psychology', 'mental'].some(word => combinedText.includes(word))) {
            titles.push(`The psychology of ${topic} (and why mindset matters)`);
        }
        
        if (['step', 'how to'].some(phrase => combinedText.includes(phrase))) {
            titles.push(`Step-by-step ${topic} guide`);
        }
        
        if (['secret', 'insight'].some(word => combinedText.includes(word))) {
            titles.push(`The ${topic} insights that changed everything`);
        }
        
        if (['year', 'experience'].some(word => combinedText.includes(word))) {
            titles.push(`What I learned from years of ${topic}`);
        }
        
        // Remove duplicates and return top 5
        const uniqueTitles = [...new Set(titles)];
        return uniqueTitles.slice(0, 5);
    }

    formatForNewsletter(tweets) {
        if (!tweets || tweets.length === 0) return "";
        
        const contentParagraphs = [];
        
        for (let i = 0; i < tweets.length; i++) {
            let cleaned = tweets[i].trim();
            
            // Skip thread headers and continuation markers
            if ((i === 0 && (cleaned.includes('🧵') || cleaned.toLowerCase().startsWith('thread about'))) ||
                ['👇', '🧵', '/end', 'end of thread'].includes(cleaned) ||
                cleaned.length < 10) {
                continue;
            }
            
            // Clean up numbering patterns
            cleaned = cleaned.replace(/^🧵\s*thread about.*?:/i, '');
            
            // Convert to paragraph format
            if (cleaned.length > 200) {
                // Long tweets become multiple paragraphs
                const sentences = cleaned.split(/(?<=[.!?])\s+/);
                for (let j = 0; j < sentences.length; j += 2) {
                    const para = sentences.slice(j, j + 2).join(' ');
                    if (para.trim()) {
                        contentParagraphs.push(para.trim());
                    }
                }
            } else {
                contentParagraphs.push(cleaned);
            }
        }
        
        return contentParagraphs.join('\n\n');
    }

    convertThread(threadText, threadUrl = "", newsletterUrl = "") {
        const tweets = this.parseThread(threadText);
        
        if (tweets.length === 0) {
            return { error: "No tweets found in input" };
        }
        
        const topic = this.extractTopic(tweets);
        const threadType = this.detectThreadType(tweets);
        const titles = this.generateTitleSuggestions(tweets, topic);
        const content = this.formatForNewsletter(tweets);
        
        // Build newsletter
        const template = this.newsletterTemplates[threadType];
        const intro = template.intro.replace(/{topic}/g, topic);
        const mainPoint = tweets[0] ? tweets[0].substring(0, 100) + "..." : "see above";
        const outro = template.outro
            .replace(/{topic}/g, topic)
            .replace(/{mainPoint}/g, mainPoint)
            .replace(/{threadUrl}/g, threadUrl || "[THREAD_URL]")
            .replace(/{newsletterUrl}/g, newsletterUrl || "[NEWSLETTER_URL]");
        
        const newsletter = intro + content + outro;
        
        // Stats
        const wordCount = newsletter.split(/\s+/).length;
        const readingTime = Math.max(1, Math.round(wordCount / 200)); // ~200 words per minute
        
        return {
            titles: titles,
            newsletter: newsletter,
            topic: topic,
            threadType: threadType,
            stats: {
                wordCount: wordCount,
                readingTimeMinutes: readingTime,
                originalTweets: tweets.length
            },
            metadata: {
                generatedAt: new Date().toISOString(),
                threadUrl: threadUrl,
                newsletterUrl: newsletterUrl
            }
        };
    }
}

// Initialize converter
const converter = new ThreadConverter();

// Sample thread data
const sampleThread = `🧵 Thread about crypto trading psychology:

1/ Most traders lose money not because of bad strategy, but bad psychology.

2/ I've been trading for 3 years and made every mistake in the book.

3/ Here are the 5 mental traps that kill profits (and how to avoid them):

4/ Trap #1: REVENGE TRADING
When you lose a trade, your brain wants to "get even" immediately.
This leads to bigger position sizes and worse decisions.

5/ Solution: Set a "cooling off" period after losses.
Wait 30 minutes before entering any new position.
This breaks the emotional cycle.

6/ Trap #2: FOMO (Fear of Missing Out)
Seeing others make money on trades you didn't take triggers anxiety.
You start chasing pumps and buying tops.

7/ Solution: Remember there's ALWAYS another opportunity.
Keep a trading journal of FOMO trades - you'll see they usually fail.

8/ The key insight: Trading is 20% strategy, 80% psychology.
Master your mind first, then focus on charts.

/end`;

function loadSample() {
    document.getElementById('threadText').value = sampleThread;
    document.getElementById('threadUrl').value = 'https://x.com/eli5defi/status/1234567890';
    document.getElementById('newsletterUrl').value = 'https://yoursubstack.substack.com/subscribe';
}

function convertThread() {
    const threadText = document.getElementById('threadText').value.trim();
    const threadUrl = document.getElementById('threadUrl').value.trim();
    const newsletterUrl = document.getElementById('newsletterUrl').value.trim();
    
    if (!threadText) {
        alert('Please paste your thread content first!');
        return;
    }
    
    // Show loading
    document.getElementById('loading').style.display = 'block';
    document.getElementById('output').style.display = 'none';
    
    // Simulate processing delay for better UX
    setTimeout(() => {
        const result = converter.convertThread(threadText, threadUrl, newsletterUrl);
        
        if (result.error) {
            alert('Error: ' + result.error);
            document.getElementById('loading').style.display = 'none';
            return;
        }
        
        displayResults(result);
        
        // Hide loading and show results
        document.getElementById('loading').style.display = 'none';
        document.getElementById('output').style.display = 'block';
        
        // Smooth scroll to results
        document.getElementById('output').scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start' 
        });
    }, 800); // Small delay for better UX
}

function displayResults(result) {
    // Display titles
    const titlesDiv = document.getElementById('titles');
    titlesDiv.innerHTML = '';
    result.titles.forEach((title, index) => {
        const titleDiv = document.createElement('div');
        titleDiv.className = 'title-option';
        titleDiv.textContent = `${index + 1}. ${title}`;
        titleDiv.onclick = () => selectTitle(titleDiv);
        titlesDiv.appendChild(titleDiv);
    });
    
    // Select first title by default
    if (titlesDiv.children.length > 0) {
        selectTitle(titlesDiv.children[0]);
    }
    
    // Display newsletter content
    document.getElementById('newsletter').textContent = result.newsletter;
    
    // Display stats
    document.getElementById('wordCount').textContent = result.stats.wordCount;
    document.getElementById('readTime').textContent = result.stats.readingTimeMinutes;
    document.getElementById('tweetCount').textContent = result.stats.originalTweets;
    
    // Store result for copying
    window.currentResult = result;
}

function selectTitle(titleElement) {
    // Remove previous selection
    document.querySelectorAll('.title-option').forEach(el => {
        el.classList.remove('selected');
    });
    
    // Add selection to clicked title
    titleElement.classList.add('selected');
}

function copyTitles() {
    if (!window.currentResult) return;
    
    const titlesText = window.currentResult.titles
        .map((title, index) => `${index + 1}. ${title}`)
        .join('\n');
    
    navigator.clipboard.writeText(titlesText).then(() => {
        showCopyFeedback('Titles copied!');
    }).catch(() => {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = titlesText;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showCopyFeedback('Titles copied!');
    });
}

function copyNewsletter() {
    if (!window.currentResult) return;
    
    navigator.clipboard.writeText(window.currentResult.newsletter).then(() => {
        showCopyFeedback('Newsletter copied!');
    }).catch(() => {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = window.currentResult.newsletter;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showCopyFeedback('Newsletter copied!');
    });
}

function showCopyFeedback(message) {
    // Create and show temporary feedback
    const feedback = document.createElement('div');
    feedback.textContent = message;
    feedback.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #27ae60;
        color: white;
        padding: 10px 20px;
        border-radius: 25px;
        font-weight: 600;
        z-index: 1000;
        animation: fadeInOut 2s ease-in-out;
    `;
    
    // Add fade animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeInOut {
            0% { opacity: 0; transform: translateY(-10px); }
            10%, 90% { opacity: 1; transform: translateY(0); }
            100% { opacity: 0; transform: translateY(-10px); }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(feedback);
    
    // Remove after animation
    setTimeout(() => {
        if (feedback.parentNode) {
            feedback.parentNode.removeChild(feedback);
        }
        if (style.parentNode) {
            style.parentNode.removeChild(style);
        }
    }, 2000);
}

// Enter key support for textarea
document.getElementById('threadText').addEventListener('keydown', function(e) {
    if (e.ctrlKey && e.key === 'Enter') {
        convertThread();
    }
});

// Auto-resize textarea
document.getElementById('threadText').addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = Math.max(200, this.scrollHeight) + 'px';
});