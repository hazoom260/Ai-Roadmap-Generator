// API Configuration
// IMPORTANT: Replace 'YOUR_API_KEY_HERE' with your actual API key
const API_KEY = 'YOUR_API_KEY_HERE';
const API_URL = 'https://api.openai.com/v1/chat/completions';

// Main function to generate roadmap
async function generateRoadmap() {
    const goal = document.getElementById('goalInput').value.trim();
    
    // Check if input is empty
    if (!goal) {
        alert('Please enter a learning goal!');
        return;
    }
    
    // Check if API key is set
    if (API_KEY === 'YOUR_API_KEY_HERE') {
        alert('Please set up your API key first! Check README.md for instructions.');
        return;
    }
    
    // Show loading, hide previous results
    document.getElementById('loading').classList.remove('hidden');
    document.getElementById('roadmapContainer').classList.add('hidden');
    
    try {
        // Call AI API
        const roadmap = await callAI(goal);
        
        // Display the roadmap
        displayRoadmap(roadmap);
        
    } catch (error) {
        console.error('Error:', error);
        alert('Something went wrong! Please check your API key and try again.');
    } finally {
        // Hide loading
        document.getElementById('loading').classList.add('hidden');
    }
}

// Function to call OpenAI API
async function callAI(goal) {
    const prompt = `Create a detailed learning roadmap for: "${goal}". 
    
    Format the response with clear milestones, each containing:
    - A phase title (e.g., "Phase 1: Foundations")
    - Key topics to learn
    - Estimated time
    - Resources or tips
    
    Make it beginner-friendly and structured.`;
    
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${API_KEY}`
        },
        body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [{
                role: 'user',
                content: prompt
            }],
            temperature: 0.7,
            max_tokens: 1000
        })
    });
    
    if (!response.ok) {
        throw new Error('API request failed');
    }
    
    const data = await response.json();
    return data.choices[0].message.content;
}

// Function to display roadmap
function displayRoadmap(roadmapText) {
    const container = document.getElementById('roadmapContent');
    
    // Split roadmap into sections (basic parsing)
    const sections = roadmapText.split('\n\n');
    
    let html = '';
    sections.forEach(section => {
        if (section.trim()) {
            // Check if it's a phase/milestone title
            if (section.includes('Phase') || section.includes('Step') || section.includes(':')) {
                html += `<div class="milestone">`;
                
                const lines = section.split('\n');
                lines.forEach((line, index) => {
                    if (index === 0) {
                        html += `<h3>${line}</h3>`;
                    } else if (line.trim().startsWith('-') || line.trim().startsWith('•')) {
                        if (index === 1) html += '<ul>';
                        html += `<li>${line.replace(/^[-•]\s*/, '')}</li>`;
                    } else {
                        html += `<p>${line}</p>`;
                    }
                });
                
                if (section.includes('-') || section.includes('•')) {
                    html += '</ul>';
                }
                
                html += `</div>`;
            } else {
                html += `<p>${section}</p>`;
            }
        }
    });
    
    container.innerHTML = html;
    
    // Show the roadmap container
    document.getElementById('roadmapContainer').classList.remove('hidden');
}

// Function to save roadmap
function saveRoadmap() {
    const content = document.getElementById('roadmapContent').innerText;
    const goal = document.getElementById('goalInput').value;
    
    // Create a text file
    const blob = new Blob([`Learning Roadmap: ${goal}\n\n${content}`], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    
    // Create download link
    const a = document.createElement('a');
    a.href = url;
    a.download = `roadmap-${goal.replace(/\s+/g, '-').toLowerCase()}.txt`;
    a.click();
    
    // Clean up
    window.URL.revokeObjectURL(url);
}