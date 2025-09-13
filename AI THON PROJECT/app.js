// Mood data storage
let moodData = JSON.parse(localStorage.getItem('moodData')) || [];

// Sentiment analysis function (simple implementation)
function analyzeSentiment(text) {
    const positiveWords = ['happy', 'good', 'great', 'excellent', 'wonderful', 'amazing', 'love', 'joy', 'excited', 'positive'];
    const negativeWords = ['sad', 'bad', 'terrible', 'awful', 'hate', 'angry', 'anxious', 'worried', 'stressed', 'depressed'];

    const words = text.toLowerCase().split(/\s+/);
    let positiveCount = 0;
    let negativeCount = 0;

    words.forEach(word => {
        if (positiveWords.includes(word)) positiveCount++;
        if (negativeWords.includes(word)) negativeCount++;
    });

    if (positiveCount > negativeCount) return 'positive';
    if (negativeCount > positiveCount) return 'negative';
    return 'neutral';
}

// Generate personalized recommendations
function generateRecommendations(mood, sentiment) {
    const recommendations = {
        happy: [
            "Keep up the great work! Try sharing your positivity with a friend.",
            "Consider journaling about what made you happy today.",
            "Take a moment to appreciate the good things in your life."
        ],
        sad: [
            "Remember that it's okay to feel sad. Try listening to uplifting music.",
            "Reach out to a friend or family member for support.",
            "Practice self-care: take a warm bath or go for a gentle walk."
        ],
        anxious: [
            "Try deep breathing exercises: inhale for 4 counts, hold for 4, exhale for 4.",
            "Ground yourself by naming 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, and 1 you can taste.",
            "Consider talking to a counselor or trusted adult about your feelings."
        ],
        angry: [
            "Take a timeout to cool down before reacting.",
            "Try physical activity like punching a pillow or going for a run.",
            "Write down your thoughts to process your emotions."
        ],
        neutral: [
            "Try something new today to add excitement to your routine.",
            "Reflect on your goals and what steps you can take towards them.",
            "Practice mindfulness by focusing on the present moment."
        ],
        excited: [
            "Channel your energy into a productive activity!",
            "Share your excitement with others to spread positivity.",
            "Make a plan to turn your excitement into action."
        ],
        tired: [
            "Prioritize rest and sleep tonight.",
            "Try a short power nap if possible.",
            "Consider light exercise like yoga to boost your energy."
        ]
    };

    let recs = recommendations[mood] || recommendations.neutral;

    if (sentiment === 'negative' && mood !== 'sad' && mood !== 'anxious' && mood !== 'angry') {
        recs = recs.concat([
            "It seems like your notes express some negative feelings. Consider talking to someone you trust.",
            "Try positive affirmations to counter negative thoughts."
        ]);
    }

    return recs;
}

// Update dashboard with chart
let moodChartInstance = null;
function updateDashboard() {
    const ctx = document.getElementById('moodChart').getContext('2d');

    const moodCounts = {};
    const dates = [];

    moodData.forEach(entry => {
        const date = new Date(entry.date).toLocaleDateString();
        if (!dates.includes(date)) dates.push(date);
        moodCounts[date] = moodCounts[date] || {};
        moodCounts[date][entry.mood] = (moodCounts[date][entry.mood] || 0) + 1;
    });

    const moodLabels = ['happy', 'sad', 'anxious', 'angry', 'neutral', 'excited', 'tired'];
    const datasets = moodLabels.map(mood => ({
        label: mood.charAt(0).toUpperCase() + mood.slice(1),
        data: dates.map(date => moodCounts[date]?.[mood] || 0),
        backgroundColor: getMoodColor(mood),
        borderColor: getMoodColor(mood),
        borderWidth: 1
    }));

    if (moodChartInstance) {
        moodChartInstance.destroy();
    }

    moodChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: datasets
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            },
            plugins: {
                legend: {
                    position: 'top',
                },
                title: {
                    display: true,
                    text: 'Mood Trends Over Time'
                }
            }
        }
    });
}

// Get color for mood
function getMoodColor(mood) {
    const colors = {
        happy: '#FFD700',
        sad: '#4169E1',
        anxious: '#FF6347',
        angry: '#DC143C',
        neutral: '#808080',
        excited: '#32CD32',
        tired: '#8B4513'
    };
    return colors[mood] || '#808080';
}


// Motivational quotes
const quotes = [
    "You are stronger than you think.",
    "Every day is a new beginning.",
    "Your mental health is a priority.",
    "It's okay to not be okay sometimes.",
    "You are not alone in this journey.",
    "Small steps lead to big changes.",
    "Be kind to yourself.",
    "Your feelings are valid.",
    "Tomorrow is a new day.",
    "You have the power to change your story."
];

// Display random quote
function displayRandomQuote() {
    const quoteElement = document.getElementById('quote');
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    quoteElement.textContent = randomQuote;
}

// Test function to simulate mood submission for testing
function testMoodSubmission() {
    const testMood = 'happy';
    const testNotes = 'I am feeling great and excited about today!';
    const sentiment = analyzeSentiment(testNotes);

    const entry = {
        date: new Date().toISOString(),
        mood: testMood,
        notes: testNotes,
        sentiment: sentiment
    };

    moodData.push(entry);
    localStorage.setItem('moodData', JSON.stringify(moodData));

    // Update recommendations
    const recommendations = generateRecommendations(testMood, sentiment);
    const recElement = document.getElementById('recommendations');
    recElement.innerHTML = '<h3>Your Personalized Recommendations:</h3><ul>' +
        recommendations.map(rec => `<li>${rec}</li>`).join('') + '</ul>';

    // Update dashboard
    updateDashboard();
}

// Event listeners
document.addEventListener('DOMContentLoaded', function () {
    const moodForm = document.getElementById('mood-form');
    const newQuoteBtn = document.getElementById('new-quote-btn');

    // Initial setup
    updateDashboard();
    displayRandomQuote();

    // Run test submission after 1 second delay
    setTimeout(testMoodSubmission, 1000);

    // Form submission
    moodForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const mood = document.getElementById('mood').value;
        const notes = document.getElementById('notes').value;
        const sentiment = analyzeSentiment(notes);

        const entry = {
            date: new Date().toISOString(),
            mood: mood,
            notes: notes,
            sentiment: sentiment
        };

        moodData.push(entry);
        localStorage.setItem('moodData', JSON.stringify(moodData));

        // Update recommendations
        const recommendations = generateRecommendations(mood, sentiment);
        const recElement = document.getElementById('recommendations');
        recElement.innerHTML = '<h3>Your Personalized Recommendations:</h3><ul>' +
            recommendations.map(rec => `<li>${rec}</li>`).join('') + '</ul>';

        // Show feedback
        const feedbackElement = document.getElementById('checkin-feedback');
        feedbackElement.textContent = 'Thank you for checking in! Your mood has been recorded.';
        feedbackElement.className = 'feedback success';

        // Clear form
        moodForm.reset();

        // Update dashboard
        updateDashboard();

        // Hide feedback after 5 seconds
        setTimeout(() => {
            feedbackElement.textContent = '';
            feedbackElement.className = 'feedback';
        }, 5000);
    });

    // New quote button
    newQuoteBtn.addEventListener('click', displayRandomQuote);
});
