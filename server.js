const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const app = express();

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const dir = path.join(__dirname, 'userpatterns', 'images');
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: function (req, file, cb) {
        cb(null, file.originalname);
    }
});
const upload = multer({ storage: storage });

// Serve static files
app.use(express.static('public'));
app.use('/userpatterns', express.static('userpatterns'));

// Create directories if they don't exist
const patternsDir = path.join(__dirname, 'userpatterns');
const imagesDir = path.join(patternsDir, 'images');
if (!fs.existsSync(patternsDir)) {
    fs.mkdirSync(patternsDir, { recursive: true });
}
if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
}

// Get all patterns
app.get('/api/patterns', (req, res) => {
    try {
        const patterns = [];
        const stats = {
            totalLoads: 0,
            uniqueArtists: new Set(),
            lastUpdate: Date.now()
        };

        // Read all pattern files
        const files = fs.readdirSync(patternsDir);
        files.forEach(file => {
            if (file.endsWith('.json') && file !== 'gallery_stats.json') {
                const filePath = path.join(patternsDir, file);
                const patternData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
                
                // Load preview image
                const baseFileName = file.replace('.json', '');
                const imagePath = path.join(imagesDir, `${baseFileName}.png`);
                
                if (fs.existsSync(imagePath)) {
                    patternData.previewImage = `data:image/png;base64,${
                        fs.readFileSync(imagePath).toString('base64')
                    }`;
                }
                
                patterns.push(patternData);
                stats.uniqueArtists.add(patternData.author);
                stats.totalLoads += patternData.downloads || 0;
            }
        });

        res.json({
            patterns,
            stats: {
                totalLoads: stats.totalLoads,
                uniqueArtists: Array.from(stats.uniqueArtists),
                lastUpdate: stats.lastUpdate
            }
        });
    } catch (error) {
        console.error('Error loading patterns:', error);
        res.status(500).json({ error: 'Failed to load patterns' });
    }
});

// Save new pattern
app.post('/api/patterns', upload.single('image'), (req, res) => {
    try {
        const pattern = JSON.parse(req.body.pattern);
        const safeFileName = pattern.id;

        // Save pattern data
        const patternPath = path.join(patternsDir, `${safeFileName}.json`);
        fs.writeFileSync(patternPath, JSON.stringify(pattern, null, 2));

        // Update gallery stats
        const statsPath = path.join(patternsDir, 'gallery_stats.json');
        const stats = {
            totalLoads: 0,
            uniqueArtists: [],
            lastUpdate: Date.now()
        };

        if (fs.existsSync(statsPath)) {
            const existingStats = JSON.parse(fs.readFileSync(statsPath));
            stats.totalLoads = existingStats.totalLoads;
            stats.uniqueArtists = existingStats.uniqueArtists;
        }

        stats.uniqueArtists.push(pattern.author);
        stats.uniqueArtists = [...new Set(stats.uniqueArtists)];
        fs.writeFileSync(statsPath, JSON.stringify(stats, null, 2));

        res.json(pattern);
    } catch (error) {
        console.error('Error saving pattern:', error);
        res.status(500).json({ error: 'Failed to save pattern' });
    }
});

// Update pattern downloads
app.post('/api/patterns/:id/download', (req, res) => {
    try {
        const patternId = req.params.id;
        const patternPath = path.join(patternsDir, `${patternId}.json`);
        
        if (fs.existsSync(patternPath)) {
            const pattern = JSON.parse(fs.readFileSync(patternPath));
            pattern.downloads = (pattern.downloads || 0) + 1;
            fs.writeFileSync(patternPath, JSON.stringify(pattern, null, 2));
            
            // Update gallery stats
            const statsPath = path.join(patternsDir, 'gallery_stats.json');
            const stats = JSON.parse(fs.readFileSync(statsPath));
            stats.totalLoads++;
            fs.writeFileSync(statsPath, JSON.stringify(stats, null, 2));
            
            res.json({ success: true });
        } else {
            res.status(404).json({ error: 'Pattern not found' });
        }
    } catch (error) {
        console.error('Error updating pattern downloads:', error);
        res.status(500).json({ error: 'Failed to update pattern downloads' });
    }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
}); 