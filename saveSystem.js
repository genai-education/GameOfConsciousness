class SaveSystem {
    static saveState(game) {
        const gameState = {
            generation: game.generation,
            grid: game.grid.grid.map(cell => {
                if (!cell) return null;
                return {
                    type: cell.type,
                    x: cell.x,
                    y: cell.y,
                    energy: cell.energy,
                    health: cell.health,
                    consciousness: cell.consciousness,
                    age: cell.age
                };
            }),
            gridWidth: game.grid.width,
            gridHeight: game.grid.height,
            timestamp: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(gameState, null, 2)], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `consciousness_game_save_${gameState.generation}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    static loadState(game, fileContent) {
        try {
            const gameState = JSON.parse(fileContent);
            
            // Validate the save file structure
            if (!gameState.grid || !gameState.gridWidth || !gameState.gridHeight) {
                throw new Error('Invalid save file format');
            }

            // Reset the current game state
            game.grid = new GameGrid(gameState.gridWidth, gameState.gridHeight);
            game.generation = gameState.generation || 0;

            // Reconstruct the life forms
            gameState.grid.forEach((cellData, index) => {
                if (cellData) {
                    const x = index % gameState.gridWidth;
                    const y = Math.floor(index / gameState.gridWidth);
                    const lifeForm = new LifeForm(cellData.type, x, y);
                    
                    // Restore life form properties
                    lifeForm.energy = cellData.energy;
                    lifeForm.health = cellData.health;
                    lifeForm.consciousness = cellData.consciousness;
                    lifeForm.age = cellData.age;
                    
                    game.grid.setCell(x, y, lifeForm);
                }
            });

            // Update UI
            document.getElementById('generation').textContent = game.generation;
            game.updateStats();
            game.grid.draw();
            
            return true;
        } catch (error) {
            console.error('Error loading save file:', error);
            return false;
        }
    }

    static setupAutoSave(game, intervalMinutes = 5) {
        // Create auto-save every X minutes
        const intervalMs = intervalMinutes * 60 * 1000;
        
        setInterval(() => {
            if (game.isRunning) {
                const gameState = {
                    generation: game.generation,
                    grid: game.grid.grid.map(cell => {
                        if (!cell) return null;
                        return {
                            type: cell.type,
                            x: cell.x,
                            y: cell.y,
                            energy: cell.energy,
                            health: cell.health,
                            consciousness: cell.consciousness,
                            age: cell.age
                        };
                    }),
                    gridWidth: game.grid.width,
                    gridHeight: game.grid.height,
                    timestamp: new Date().toISOString()
                };

                localStorage.setItem('gameAutoSave', JSON.stringify(gameState));
                console.log('Auto-saved game state at generation:', game.generation);
            }
        }, intervalMs);
    }

    static loadAutoSave(game) {
        const savedState = localStorage.getItem('gameAutoSave');
        if (savedState) {
            return SaveSystem.loadState(game, savedState);
        }
        return false;
    }
} 