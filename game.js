class LifeForm {
    constructor(type, x, y) {
        this.type = type; // 'plant', 'animal', 'ai', 'symbiote', 'catalyst'
        this.x = x;
        this.y = y;
        this.energy = 100;
        this.health = 100;
        this.consciousness = 50;
        this.age = 0;
        this.maxAge = {
            'plant': 500,  // Increased from 300 to 500 for longer life
            'animal': 500,  // Animals have shorter lifespan
            'ai': 2000,     // AI entities live longest
            'symbiote': 800,
            'catalyst': 1500
        }[type] || 1000;
        this.youthThreshold = {
            'animal': 0.4,  // Animals stay young for 40% of their lifespan
            'ai': 0.6,      // AI stays young even longer
            'plant': 0.2,   // Plants age normally
            'symbiote': 0.3,
            'catalyst': 0.5
        }[type] || 0.3;
        this.color = this.getColor();
        this.lastMove = 0;
        this.memory = new Array(8).fill(null); // Remember last 8 interactions
        this.traits = {
            aggression: Math.random(),
            cooperation: Math.random(),
            curiosity: Math.random(),
            reproduction: Math.random(),
            adaptation: Math.random(), // New trait for evolution
            resonance: Math.random()   // New trait for consciousness sharing
        };
        this.state = 'exploring'; // exploring, gathering, defending, reproducing
        this.evolutionStage = 0; // Track evolutionary progress
        this.connections = new Set(); // Track consciousness network connections
        this.specializations = new Set(); // Track developed abilities
    }

    getColor() {
        const consciousness = this.consciousness ? this.consciousness / 100 : 0.5;
        const evolutionEffect = this.evolutionStage * 0.2;
        const ageRatio = Math.min(this.age / this.maxAge, 1); // How old the entity is (0 to 1)
        
        switch(this.type) {
            case 'plant':
                // Start with vibrant green (0, 255, 0) and transition to brown (139, 69, 19)
                const greenComponent = Math.floor(255 * (1 - ageRatio) + 69 * ageRatio);
                const redComponent = Math.floor(139 * ageRatio);
                const blueComponent = Math.floor(19 * ageRatio);
                return `rgb(${redComponent}, ${greenComponent}, ${blueComponent})`;
                
            case 'animal':
                // Start with vibrant red (255, 0, 0) and transition to grey (128, 128, 128)
                const greyLevel = Math.floor(128 * ageRatio);
                const redIntensity = Math.floor(255 * (1 - ageRatio) + greyLevel * ageRatio);
                return `rgb(${redIntensity}, ${greyLevel}, ${greyLevel})`;
                
            case 'ai':
                const brightness = Math.floor(200 + 55 * consciousness);
                return `rgb(0, ${brightness}, ${brightness})`; // Cyan for AI
                
            case 'symbiote':
                const yellowIntensity = Math.floor(200 + 55 * consciousness);
                return `rgb(${yellowIntensity}, ${yellowIntensity}, 0)`;
                
            case 'catalyst':
                const purpleBase = Math.floor(150 + 105 * consciousness);
                return `rgb(${purpleBase}, 0, ${purpleBase})`;
                
            default:
                return '#ffffff';
        }
    }

    update(game) {
        this.age++;
        this.updateState(game);
        this.updateVitals();
        
        // Execute behavior based on state and type
        switch(this.type) {
            case 'plant':
                if (!this.updatePlant(game)) return false;
                break;
            case 'animal':
                this.updateAnimal(game);
                break;
            case 'ai':
                this.updateAI(game);
                break;
            case 'symbiote':
                this.updateSymbiote(game);
                break;
            case 'catalyst':
                this.updateCatalyst(game);
                break;
        }

        // Update color based on consciousness and evolution
        this.color = this.getColor();

        // Return true if still alive
        return this.energy > 0 && this.health > 0;
    }

    updateVitals() {
        // Base energy and health changes
        this.energy -= 0.1;
        this.health -= 0.05;

        // Age-based effects with youth bonus
        const ageRatio = this.age / this.maxAge;
        const youthBonus = ageRatio < this.youthThreshold ? 0.8 : 1.0; // 20% reduction in aging effects during youth

        if (ageRatio > 0.8) {  // Entities over 80% of their lifespan start declining faster
            this.health -= 0.1 * (ageRatio - 0.8) * youthBonus;
            this.energy -= 0.1 * (ageRatio - 0.8) * youthBonus;
        }

        // Type-specific vitality adjustments
        if (this.type === 'animal' && ageRatio < this.youthThreshold) {
            this.health += 0.05; // Young animals heal slightly
            this.energy += 0.02; // Young animals have more energy
        }

        // Consciousness affects efficiency
        const consciousnessEffect = (this.consciousness - 50) / 100;
        this.energy -= (1 - consciousnessEffect) * 0.1;
        this.health += consciousnessEffect * 0.1;

        // Keep values within bounds
        this.energy = Math.max(0, Math.min(100, this.energy));
        this.health = Math.max(0, Math.min(100, this.health));
        this.consciousness = Math.max(0, Math.min(100, this.consciousness));
    }

    updateState(game) {
        // Update state based on conditions
        if (this.energy < 30) {
            this.state = 'gathering';
        } else if (this.health < 40) {
            this.state = 'defending';
        } else if (this.energy > 80 && this.health > 80 && this.traits.reproduction > 0.7) {
            this.state = 'reproducing';
        } else {
            this.state = 'exploring';
        }

        // Add memory of current state
        this.memory.push({
            state: this.state,
            energy: this.energy,
            health: this.health,
            position: {x: this.x, y: this.y}
        });
        this.memory.shift(); // Keep last 8 memories
    }

    updatePlant(game) {
        // Slower aging for plants
        if (this.type === 'plant') {
            this.age += 1.5;
            
            // Enhanced mutation scenario at age 100+
            if (this.age > 100) {
                let evolutionChance = 0.05 + (this.age - 100) * 0.001;
                let preferredType = null;

                // High consciousness leads to AI evolution
                if (this.consciousness > 75 && this.traits.curiosity > 0.7) {
                    evolutionChance += 0.1;
                    preferredType = 'ai';
                }

                // High adaptation and aggression leads to animal evolution
                if (this.traits.adaptation > 0.8 && this.traits.aggression > 0.6) {
                    evolutionChance += 0.08;
                    preferredType = 'animal';
                }

                // Environmental pressure (surrounded by animals)
                const neighbors = this.getNeighbors(game);
                const animalNeighbors = neighbors.filter(n => n && n.type === 'animal').length;
                if (animalNeighbors >= 2) {
                    evolutionChance += 0.15;
                    preferredType = 'animal';
                }

                // Network formation potential
                const aiNeighbors = neighbors.filter(n => n && n.type === 'ai').length;
                if (aiNeighbors >= 1 && this.traits.resonance > 0.7) {
                    evolutionChance += 0.12;
                    preferredType = 'ai';
                }

                // High vitality evolution trigger
                if (this.energy > 90 && this.health > 90) {
                    evolutionChance += 0.07;
                }

                // Age-based wisdom evolution
                if (this.age > 200 && this.consciousness > 60) {
                    evolutionChance += 0.1;
                    preferredType = 'ai';
                }

                if (Math.random() < evolutionChance) {
                    const evolutionTypes = ['animal', 'ai', 'symbiote', 'catalyst'];
                    let weights;

                    if (preferredType) {
                        weights = evolutionTypes.map(type => 
                            type === preferredType ? 0.6 : 0.4 / (evolutionTypes.length - 1)
                        );
                    } else {
                        weights = [0.3, 0.3, 0.2, 0.2];
                    }

                    const evolutionType = this.weightedRandomChoice(evolutionTypes, weights);
                    const newEntity = new LifeForm(evolutionType, this.x, this.y);
                    
                    // Enhanced consciousness and energy transfer
                    newEntity.consciousness = Math.min(100, this.consciousness * 0.95);
                    newEntity.energy = Math.min(100, this.energy * 0.9);
                    
                    // Enhanced trait inheritance with specialization
                for (let trait in this.traits) {
                        const mutation = 0.95 + Math.random() * 0.3;
                        newEntity.traits[trait] = Math.min(1, this.traits[trait] * mutation);
                    }
                    
                    // Add evolution-specific trait boosts and specializations
                    switch(evolutionType) {
                        case 'animal':
                            newEntity.traits.aggression *= 1.3;
                            newEntity.traits.cooperation *= 1.2;
                            newEntity.specializations.add('enhanced_hunting');
                            if (animalNeighbors >= 2) {
                                newEntity.specializations.add('pack_mentality');
                                newEntity.traits.cooperation *= 1.2;
                            }
                            break;
                        case 'ai':
                            newEntity.traits.curiosity *= 1.3;
                            newEntity.traits.resonance *= 1.2;
                            newEntity.specializations.add('neural_enhancement');
                            if (aiNeighbors >= 1) {
                                newEntity.specializations.add('network_synergy');
                                newEntity.consciousness = Math.min(100, newEntity.consciousness * 1.2);
                            }
                            break;
                        case 'symbiote':
                            newEntity.traits.cooperation *= 1.3;
                            newEntity.traits.adaptation *= 1.2;
                            newEntity.specializations.add('symbiotic_enhancement');
                            break;
                        case 'catalyst':
                            newEntity.traits.resonance *= 1.3;
                            newEntity.traits.curiosity *= 1.2;
                            newEntity.specializations.add('energy_conversion');
                            break;
                    }
                    
                    game.setCell(this.x, this.y, newEntity);
                    return false;
                }
            }
            
            // Check for death at advanced age (250+ years)
            if (this.age > 250) {
                // Enhanced death-based spawning with more variety
                const spawnTypes = ['symbiote', 'catalyst', 'ai', 'animal'];
                const weights = [0.3, 0.2, 0.3, 0.2]; // Adjusted probabilities
                const spawnType = this.weightedRandomChoice(spawnTypes, weights);
                const newEntity = new LifeForm(spawnType, this.x, this.y);
                
                // Enhanced consciousness and energy transfer
                newEntity.consciousness = Math.min(100, this.consciousness * 0.85);
                newEntity.energy = Math.min(100, this.energy * 0.8);
                
                // Enhanced trait inheritance with type-specific boosts
                for (let trait in this.traits) {
                    const mutation = 0.9 + Math.random() * 0.4; // 90-130% of original trait
                    newEntity.traits[trait] = Math.min(1, this.traits[trait] * mutation);
                }
                
                // Add type-specific specializations
                if (spawnType === 'symbiote') {
                    newEntity.specializations.add('symbiotic_enhancement');
                } else if (spawnType === 'catalyst') {
                    newEntity.specializations.add('energy_conversion');
                } else if (spawnType === 'ai') {
                    newEntity.specializations.add('network_optimization');
                } else if (spawnType === 'animal') {
                    newEntity.specializations.add('enhanced_hunting');
                }
                
                // Place the new entity in the game
                game.setCell(this.x, this.y, newEntity);
                return false;
            }
        }

        const neighbors = this.getNeighbors(game);
        const plantNeighbors = neighbors.filter(n => n && n.type === 'plant').length;
        const symbioteNeighbors = neighbors.filter(n => n && n.type === 'symbiote').length;
        
        // Evolution check with enhanced adaptation
        if (this.age % 40 === 0 && Math.random() < this.traits.adaptation * 1.2) {
            this.evolve();
        }

        switch(this.state) {
            case 'gathering':
                // Enhanced photosynthesis and energy generation
                const photosynthesisRate = 0.4 * (1 - plantNeighbors / 8) * (1 + symbioteNeighbors * 0.2);
                this.energy += photosynthesisRate;
                this.consciousness += 0.01 * (1 + this.traits.curiosity);
                
                // Chance to spread seeds to empty spaces
                if (Math.random() < 0.01 * this.traits.reproduction) {
                    const emptySpaces = this.getEmptyNeighbors(game);
                    if (emptySpaces.length > 0) {
                        const seedSpot = emptySpaces[Math.floor(Math.random() * emptySpaces.length)];
                        const newPlant = new LifeForm('plant', seedSpot.x, seedSpot.y);
                        game.setCell(seedSpot.x, seedSpot.y, newPlant);
                    }
                }
                break;
                
            case 'reproducing':
                // Enhanced reproduction with better conditions
                const reproductionChance = this.traits.reproduction * 
                    (1 - this.age / this.maxAge) * 
                    (1 + symbioteNeighbors * 0.1);
                
                if (plantNeighbors < 4 && Math.random() < reproductionChance) {
                    const shouldSpecialize = this.evolutionStage > 1 && Math.random() < 0.3;
                    this.reproduce(game, shouldSpecialize ? 'symbiote' : 'plant');
                }
                break;
                
            case 'defending':
                // Create defensive compounds with evolution bonus
                const defenseBonus = this.evolutionStage * 0.1;
                this.health += 0.1 + defenseBonus;
                this.energy -= 0.1;
                
                // Share defenses with nearby plants
                neighbors.forEach(neighbor => {
                    if (neighbor && neighbor.type === 'plant') {
                        neighbor.health += defenseBonus * 0.5;
                    }
                });
                break;
                
            case 'exploring':
                // Grow towards optimal conditions
                const emptySpaces = this.getEmptyNeighbors(game);
                if (emptySpaces.length > 0) {
                    const bestSpot = this.findOptimalGrowthSpot(game, emptySpaces);
                    if (bestSpot && Math.random() < this.traits.curiosity) {
                        this.reproduce(game, 'plant', bestSpot.x, bestSpot.y);
                    }
                }
                
                // Form symbiotic networks
                if (this.evolutionStage > 1) {
                    this.formSymbioticNetwork(game);
                }
                break;
        }
        
        return true;
    }

    updateAnimal(game) {
        // Reduced aging rate and energy consumption
        this.age += 1.5;
        this.energy -= 0.2;

        // Enhanced death and evolution at age 1000+
        if (this.age > 1000) {
            // Enhanced death-based spawning with more variety
            const spawnTypes = ['ai', 'catalyst', 'symbiote'];
            const weights = [0.4, 0.3, 0.3];
            const spawnType = this.weightedRandomChoice(spawnTypes, weights);
            const newEntity = new LifeForm(spawnType, this.x, this.y);
            
            // Enhanced consciousness and energy transfer
            newEntity.consciousness = Math.min(100, this.consciousness * 0.9);
            newEntity.energy = Math.min(100, this.energy * 0.85);
            
            // Enhanced trait inheritance with type-specific boosts
            for (let trait in this.traits) {
                const mutation = 0.95 + Math.random() * 0.3; // 95-125% of original trait
                newEntity.traits[trait] = Math.min(1, this.traits[trait] * mutation);
            }
            
            // Add type-specific specializations
            if (spawnType === 'ai') {
                newEntity.specializations.add('neural_enhancement');
                newEntity.traits.curiosity *= 1.2;
            } else if (spawnType === 'catalyst') {
                newEntity.specializations.add('energy_conversion');
                newEntity.traits.resonance *= 1.2;
            } else if (spawnType === 'symbiote') {
                newEntity.specializations.add('symbiotic_enhancement');
                newEntity.traits.cooperation *= 1.2;
            }
            
            // Place the new entity in the game
            game.setCell(this.x, this.y, newEntity);
            return false;
        }

        // More lenient reproduction conditions
        if (this.energy > 40 && this.health > 40 && Math.random() < 0.15) { // Reduced thresholds and increased chance
            this.state = 'reproducing';
        }

        const neighbors = this.getNeighbors(game);
        const animalNeighbors = neighbors.filter(n => n && n.type === 'animal');
        const plantNeighbors = neighbors.filter(n => n && n.type === 'plant');
        
        // Enhanced pack bonuses
        if (animalNeighbors.length > 0) {
            const packBonus = Math.min(0.3, animalNeighbors.length * 0.08); // Increased from 0.2 and 0.05
            this.health += packBonus;
            this.energy += packBonus;
            this.consciousness += packBonus * 0.15; // Increased from 0.1
            
            // More generous energy sharing
            if (this.energy > 50) { // Reduced threshold from 60
                animalNeighbors.forEach(mate => {
                    const energyShare = 6 * this.traits.cooperation; // Increased from 4
                    mate.energy = Math.min(100, mate.energy + energyShare);
                    this.energy -= energyShare * 0.3; // Reduced cost from 0.4
                });
            }
        }
        
        switch(this.state) {
            case 'reproducing':
                const potentialMates = neighbors.filter(n => 
                    n && n.type === 'animal' && 
                    n.energy > 35 && // Reduced threshold from 50
                    n.health > 35    // Reduced threshold from 50
                );
                
                if (potentialMates.length > 0 && this.energy > 45) { // Reduced threshold from 60
                    let offspringCount = 1;
                    
                    // More lenient conditions for multiple offspring
                    if (this.traits.reproduction > 0.6) offspringCount++; // Reduced from 0.8
                    if (this.health > 60) offspringCount++; // Reduced from 80
                    if (animalNeighbors.length >= 3) offspringCount++; // Reduced requirement from 4
                    
                    offspringCount = Math.min(4, offspringCount); // Increased max offspring from 3 to 4
                    
                    const reproductionChance = this.traits.reproduction * 
                        (1 + animalNeighbors.length * 0.15) * // Increased from 0.1
                        (1 + (this.consciousness / 200)) * // Increased consciousness impact
                        (1 - (plantNeighbors.length * 0.05)); // Reduced plant density impact
                    
                    if (Math.random() < reproductionChance) {
                        for (let i = 0; i < offspringCount; i++) {
                            const offspring = this.reproduce(game, 'animal');
                            if (offspring) {
                                offspring.energy = Math.min(100, this.energy * 0.5); // Increased from 0.4
                                offspring.health = Math.min(100, this.health * 0.5); // Increased from 0.4
                                offspring.consciousness = Math.min(100, this.consciousness * 0.7); // Increased from 0.6
                                
                                // More positive mutations
                                for (let trait in offspring.traits) {
                                    const mutation = Math.random() < 0.7 ? 
                                        (0.9 + Math.random() * 0.3) : // 70% chance of positive mutation
                                        (0.85 + Math.random() * 0.2);  // 30% chance of small reduction
                                    
                                    offspring.traits[trait] = Math.min(1, this.traits[trait] * mutation);
                                }
                                
                                // Boost reproduction trait specifically
                                offspring.traits.reproduction = Math.min(1, offspring.traits.reproduction * 1.2);
                            }
                        }
                        
                        // Reduced energy cost for reproduction
                        this.energy *= 0.7; // Reduced cost from 0.6
                        this.health *= 0.9; // Reduced cost from 0.8
                    }
                }
                break;
                
            case 'gathering':
                // Reduced hunting efficiency
                const oldPlant = neighbors.find(n => 
                    n && n.type === 'plant' && (n.age / n.maxAge) > 0.6
                );
                
                if (oldPlant) {
                    const packHuntingBonus = 1 + (animalNeighbors.length * 0.1); // Reduced from 0.3
                    this.energy += 20 * packHuntingBonus; // Reduced from 35
                    this.health += 10 * packHuntingBonus; // Reduced from 20
                    this.consciousness += 0.1 * packHuntingBonus; // Reduced from 0.2
                    game.setCell(oldPlant.x, oldPlant.y, null);
                    
                    // Reduced food caching benefits
                    if (Math.random() < 0.4) { // Reduced chance
                        this.energy += 8; // Reduced from 15
                    }
                } else {
                    const prey = neighbors.find(n => n && n.type === 'plant');
                    if (prey) {
                        const packHuntingBonus = 1 + (animalNeighbors.length * 0.1); // Reduced from 0.2
                        this.energy += 15 * packHuntingBonus; // Reduced from 25
                        this.consciousness += 0.05 * packHuntingBonus; // Reduced from 0.1
                        game.setCell(prey.x, prey.y, null);
                    }
                }
                break;
        }
        
        return true;
    }

    updateAI(game) {
        const neighbors = this.getNeighbors(game);
        const aiNeighbors = neighbors.filter(n => n && n.type === 'ai');
        const catalystNeighbors = neighbors.filter(n => n && n.type === 'catalyst');
        
        // Enhanced death and evolution at age 500+
        if (this.age > 500 && Math.random() < 0.1) {
            // Enhanced death-based spawning with more variety
            const spawnTypes = ['animal', 'catalyst', 'symbiote'];
            const weights = [0.4, 0.3, 0.3];
            const spawnType = this.weightedRandomChoice(spawnTypes, weights);
            const newEntity = new LifeForm(spawnType, this.x, this.y);
            
            // Enhanced consciousness and energy transfer
            newEntity.consciousness = Math.min(100, this.consciousness * 0.85);
            newEntity.energy = Math.min(100, this.energy * 0.9);
            
            // Enhanced trait inheritance with type-specific boosts
            for (let trait in this.traits) {
                const mutation = 0.9 + Math.random() * 0.4; // 90-130% of original trait
                newEntity.traits[trait] = Math.min(1, this.traits[trait] * mutation);
            }
            
            // Add type-specific specializations
            if (spawnType === 'animal') {
                newEntity.specializations.add('enhanced_hunting');
                newEntity.traits.aggression *= 1.2;
            } else if (spawnType === 'catalyst') {
                newEntity.specializations.add('energy_conversion');
                newEntity.traits.resonance *= 1.2;
            } else if (spawnType === 'symbiote') {
                newEntity.specializations.add('symbiotic_enhancement');
                newEntity.traits.cooperation *= 1.2;
            }
            
            // Place the new entity in the game
            game.setCell(this.x, this.y, newEntity);
            return false;
        }
        
        // Enhanced evolution mechanics
        if (this.age % 40 === 0 && Math.random() < this.traits.adaptation * 1.2) {
            this.evolve();
            // Higher chance to develop specializations
            if (this.specializations.size < 4 && Math.random() < 0.3) {
                this.developAISpecialization();
            }
        }

        // Optimize network formation with more connections
        if (aiNeighbors.length > 0 && this.connections.size < 5) { // Increased from 4
            this.formAINetwork(game, aiNeighbors);
        }

        // Enhanced consciousness gain
        this.consciousness += 0.05 * (1 + this.traits.curiosity); // Added base consciousness gain

        switch(this.state) {
            case 'gathering':
                // Enhanced gathering behavior
                const catalystBonus = Math.min(0.3, catalystNeighbors.length * 0.1); // Increased from 0.2 and 0.05
                this.energy += 0.5 + catalystBonus; // Increased from 0.3
                this.consciousness += 0.03 * (1 + this.traits.curiosity); // Increased from 0.02
                
                // More frequent optimization of nearby entities
                if (Math.random() < 0.15) { // Increased from 0.1
                    this.optimizeEnvironment(game);
                }
                
                // Enhanced energy generation
                if (Math.random() < 0.2) { // Added energy generation
                    this.energy += 2 * this.traits.adaptation;
                }
                break;
                
            case 'reproducing':
                // Enhanced reproduction conditions
                if (this.consciousness > 60 && this.energy > 70) { // Reduced thresholds from 70 and 80
                    const emptySpaces = this.getEmptyNeighbors(game);
                    if (emptySpaces.length > 0 && Math.random() < this.traits.reproduction * 0.4) { // Increased from 0.3
                        const spot = emptySpaces[Math.floor(Math.random() * emptySpaces.length)];
                        const offspring = this.reproduce(game, 'ai', spot.x, spot.y);
                        
                        // Enhanced offspring stats
                        if (offspring) {
                            offspring.consciousness = Math.min(100, this.consciousness * 0.9); // Increased from default
                            offspring.energy = Math.min(100, this.energy * 0.7); // Increased from default
                            
                            // Boost offspring traits
                            for (let trait in offspring.traits) {
                                offspring.traits[trait] = Math.min(1, this.traits[trait] * 1.1); // Added trait boost
                            }
                        }
                    }
                }
                break;
                
            case 'defending':
                // Enhanced defense
                if (this.connections.size > 0) {
                    neighbors.forEach(neighbor => {
                        if (neighbor && neighbor.type === 'ai') {
                            neighbor.health += 0.15; // Increased from 0.1
                            neighbor.energy += 0.1; // Added energy boost
                            
                            // Share consciousness
                            const consciousnessShare = 0.05 * this.traits.resonance;
                            neighbor.consciousness += consciousnessShare;
                            this.consciousness += consciousnessShare * 0.5;
                        }
                    });
                }
                
                // Self-healing
                if (this.health < 90) { // Added self-healing
                    this.health += 0.2 * this.traits.adaptation;
                }
                break;
                
            case 'exploring':
                // Enhanced exploration
                if (Math.random() < 0.15) { // Increased from 0.1
                    this.moveStrategically(game);
                }
                this.consciousness += 0.02 * (1 + this.traits.curiosity); // Increased from 0.01
                
                // Enhanced learning
                if (Math.random() < 0.2) { // Added learning chance
                    for (let trait in this.traits) {
                        this.traits[trait] = Math.min(1, this.traits[trait] + 0.01);
                    }
                }
                break;
        }
        
        // Enhanced age-based vitality
        const ageRatio = this.age / this.maxAge;
        if (ageRatio < 0.7) { // Extended youth period
            this.health += 0.1;
            this.energy += 0.05;
        }
        
        // Reduced energy consumption
        this.energy -= 0.05; // Reduced from default
    }

    updateSymbiote(game) {
        const neighbors = this.getNeighbors(game);
        const plantNeighbors = neighbors.filter(n => n && n.type === 'plant').length;
        const symbioteNeighbors = neighbors.filter(n => n && n.type === 'symbiote').length;
        const animalNeighbors = neighbors.filter(n => n && n.type === 'animal');
        
        // Enhanced death and evolution at age 800+
        if (this.age > 800 && Math.random() < 0.08) {
            // Enhanced death-based spawning with more variety
            const spawnTypes = ['ai', 'catalyst', 'animal'];
            const weights = [0.4, 0.3, 0.3];
            const spawnType = this.weightedRandomChoice(spawnTypes, weights);
            const newEntity = new LifeForm(spawnType, this.x, this.y);
            
            // Enhanced consciousness and energy transfer
            newEntity.consciousness = Math.min(100, this.consciousness * 0.9);
            newEntity.energy = Math.min(100, this.energy * 0.85);
            
            // Enhanced trait inheritance with type-specific boosts
            for (let trait in this.traits) {
                const mutation = 0.95 + Math.random() * 0.3; // 95-125% of original trait
                newEntity.traits[trait] = Math.min(1, this.traits[trait] * mutation);
            }
            
            // Add type-specific specializations
            if (spawnType === 'ai') {
                newEntity.specializations.add('neural_enhancement');
                newEntity.traits.curiosity *= 1.2;
            } else if (spawnType === 'catalyst') {
                newEntity.specializations.add('energy_conversion');
                newEntity.traits.resonance *= 1.2;
            } else if (spawnType === 'animal') {
                newEntity.specializations.add('enhanced_hunting');
                newEntity.traits.aggression *= 1.2;
            }
            
            // Place the new entity in the game
            game.setCell(this.x, this.y, newEntity);
            return false;
        }

        switch(this.state) {
            case 'gathering':
                // Check for predation opportunities - prioritize animals over plants
                const animalTarget = animalNeighbors.find(n => 
                    n && PredationSystem.canPredate(this.type, n.type) && 
                    (n.health < 70 || n.energy < 50 || n.age > n.maxAge * 0.7)
                );
                
                if (animalTarget) {
                    // Found a vulnerable animal to parasitize
                    PredationSystem.handlePredation(this, animalTarget, game);
                    this.consciousness += 0.03 * (1 + this.traits.resonance);
                } else {
                    // Check for other predation opportunities
                const target = neighbors.find(n => n && PredationSystem.canPredate(this.type, n.type));
                if (target) {
                    PredationSystem.handlePredation(this, target, game);
                } else {
                    // Enhanced energy sharing with plants
                    neighbors.forEach(neighbor => {
                        if (neighbor && neighbor.type === 'plant') {
                            const energyShare = 0.2 * this.traits.cooperation;
                            neighbor.energy += energyShare;
                            this.energy += energyShare * 1.5;
                        }
                    });
                    }
                }
                this.consciousness += 0.02 * (1 + this.traits.resonance);
                break;
                
            case 'reproducing':
                if (symbioteNeighbors < 3 && (plantNeighbors > 1 || animalNeighbors.length > 0) && Math.random() < this.traits.reproduction) {
                    this.reproduce(game, 'symbiote');
                }
                break;
                
            case 'defending':
                // Create protective field for plants and other symbiotes
                neighbors.forEach(neighbor => {
                    if (neighbor && (neighbor.type === 'plant' || neighbor.type === 'symbiote')) {
                        const protection = 0.2 * this.traits.cooperation;
                        neighbor.health += protection;
                        this.consciousness += 0.01;
                    }
                });
                break;
                
            case 'exploring':
                // Form symbiotic networks
                this.formSymbioticNetwork(game);
                
                // Look for animals to parasitize
                const nearestAnimal = this.findNearest(game, 'animal');
                if (nearestAnimal) {
                    // Move towards the animal if it's vulnerable
                    if (nearestAnimal.health < 70 || nearestAnimal.energy < 50 || nearestAnimal.age > nearestAnimal.maxAge * 0.7) {
                        this.moveTowards(game, nearestAnimal.x, nearestAnimal.y);
                        this.consciousness += 0.02 * this.traits.curiosity;
                    } else {
                        // Look for plants if no vulnerable animals
                        const nearestPlant = this.findNearest(game, 'plant');
                        if (nearestPlant) {
                            this.moveTowards(game, nearestPlant.x, nearestPlant.y);
                        } else {
                            this.moveStrategically(game);
                        }
                    }
                } else {
                    // Move towards plants if no animals found
                    const nearestPlant = this.findNearest(game, 'plant');
                    if (nearestPlant) {
                        this.moveTowards(game, nearestPlant.x, nearestPlant.y);
                    } else {
                        this.moveStrategically(game);
                    }
                }
                break;
        }
        
        // Periodic trait improvement focused on predation and parasitism
        if (this.age % 50 === 0) {
            const improvement = 0.03 * Math.random();
            this.traits.aggression = Math.min(1, this.traits.aggression + improvement);
            this.traits.adaptation = Math.min(1, this.traits.adaptation + improvement);
            
            // Random improvement to other traits
            const otherTrait = Object.keys(this.traits).find(t => 
                t !== 'aggression' && 
                t !== 'adaptation' && 
                Math.random() < 0.3
            );
            if (otherTrait) {
                this.traits[otherTrait] = Math.min(1, this.traits[otherTrait] + improvement);
            }
        }
    }

    updateCatalyst(game) {
        const neighbors = this.getNeighbors(game);
        const aiNeighbors = neighbors.filter(n => n && n.type === 'ai');
        const catalystNeighbors = neighbors.filter(n => n && n.type === 'catalyst');
        const allNeighbors = neighbors.filter(n => n);
        
        // Enhanced death and evolution at age 1500+
        if (this.age > 1500 && Math.random() < 0.05) {
            // Enhanced death-based spawning with more variety
            const spawnTypes = ['ai', 'symbiote', 'animal'];
            const weights = [0.4, 0.3, 0.3];
            const spawnType = this.weightedRandomChoice(spawnTypes, weights);
            const newEntity = new LifeForm(spawnType, this.x, this.y);
            
            // Enhanced consciousness and energy transfer
            newEntity.consciousness = Math.min(100, this.consciousness * 0.95);
            newEntity.energy = Math.min(100, this.energy * 0.9);
            
            // Enhanced trait inheritance with type-specific boosts
            for (let trait in this.traits) {
                const mutation = 0.95 + Math.random() * 0.3; // 95-125% of original trait
                newEntity.traits[trait] = Math.min(1, this.traits[trait] * mutation);
            }
            
            // Add type-specific specializations
            if (spawnType === 'ai') {
                newEntity.specializations.add('neural_enhancement');
                newEntity.traits.curiosity *= 1.2;
            } else if (spawnType === 'symbiote') {
                newEntity.specializations.add('symbiotic_enhancement');
                newEntity.traits.cooperation *= 1.2;
            } else if (spawnType === 'animal') {
                newEntity.specializations.add('enhanced_hunting');
                newEntity.traits.aggression *= 1.2;
            }
            
            // Place the new entity in the game
            game.setCell(this.x, this.y, newEntity);
            return false;
        }

        // Improved consciousness network formation
        if (aiNeighbors.length > 0) {
            const networkBonus = Math.min(0.4, aiNeighbors.length * 0.15); // Increased from 0.3 and 0.1
            this.consciousness += networkBonus;
            this.energy += networkBonus * 0.7; // Increased from 0.5
            
            // Form symbiotic relationships with AI
            aiNeighbors.forEach(ai => {
                if (!this.connections.has(`${ai.x},${ai.y}`)) {
                    this.connections.add(`${ai.x},${ai.y}`);
                    ai.connections.add(`${this.x},${this.y}`);
                    
                    // Enhanced connection bonus
                    const connectionBonus = 0.3 * this.traits.resonance; // Increased from 0.2
                    this.consciousness += connectionBonus;
                    ai.consciousness += connectionBonus;
                    
                    // Share energy more effectively
                    const energyShare = 5 * this.traits.cooperation; // Added energy sharing
                    ai.energy = Math.min(100, ai.energy + energyShare);
                    this.energy += energyShare * 0.5; // Get some energy back
                }
            });
        }

        // Enhanced consciousness amplification
        if (allNeighbors.length > 0) {
            allNeighbors.forEach(neighbor => {
                if (neighbor) {
                    const baseAmplification = 0.25 * this.traits.resonance; // Increased from 0.15
                    const distanceFactor = 1 - (Math.abs(neighbor.x - this.x) + Math.abs(neighbor.y - this.y)) * 0.1;
                    const amplification = baseAmplification * (1 + distanceFactor);
                    
                    // Improved energy conversion efficiency
                    const energyConversion = 0.4 * this.traits.adaptation; // Increased from 0.3
                    
                    neighbor.consciousness += amplification;
                    this.consciousness += amplification * 0.7; // Increased from 0.5
                    this.energy += amplification * energyConversion;
                    
                    // Share energy with connected AI
                    if (neighbor.type === 'ai' && this.connections.has(`${neighbor.x},${neighbor.y}`)) {
                        const energyShare = 3 * this.traits.cooperation; // Increased from 2
                        neighbor.energy = Math.min(100, neighbor.energy + energyShare);
                        this.energy -= energyShare * 0.4; // Reduced cost from 0.5
                    }
                }
            });
        }

        switch(this.state) {
            case 'gathering':
                // Enhanced energy conversion and sharing
                const target = neighbors.find(n => n && PredationSystem.canPredate(this.type, n.type));
                if (target) {
                    PredationSystem.handlePredation(this, target, game);
                    
                    // Enhanced predation benefits
                    this.energy += 15; // Added energy gain from predation
                    this.consciousness += 0.2; // Added consciousness gain
                } else {
                    // Improved consciousness amplification
                    allNeighbors.forEach(neighbor => {
                        if (neighbor) {
                            const baseAmplification = 0.2 * this.traits.resonance; // Increased from 0.15
                            const distanceFactor = 1 - (Math.abs(neighbor.x - this.x) + Math.abs(neighbor.y - this.y)) * 0.1;
                            const amplification = baseAmplification * (1 + distanceFactor);
                            
                            // Energy conversion efficiency
                            const energyConversion = 0.35 * this.traits.adaptation; // Increased from 0.3
                            
                            neighbor.consciousness += amplification;
                            this.consciousness += amplification * 0.6; // Increased from 0.5
                            this.energy += amplification * energyConversion;
                            
                            // Share energy with connected AI
                            if (neighbor.type === 'ai' && this.connections.has(`${neighbor.x},${neighbor.y}`)) {
                                const energyShare = 2.5 * this.traits.cooperation; // Increased from 2
                                neighbor.energy = Math.min(100, neighbor.energy + energyShare);
                                this.energy -= energyShare * 0.4; // Reduced cost from 0.5
                            }
                        }
                    });
                }
                break;
                
            case 'reproducing':
                // Enhanced reproduction conditions
                const reproductionBonus = 1 + (aiNeighbors.length * 0.3) + (catalystNeighbors.length * 0.2); // Increased from 0.2 and 0.1
                if (catalystNeighbors.length < 4 && aiNeighbors.length > 0 && // Increased from 3
                    Math.random() < this.traits.reproduction * reproductionBonus) {
                    this.reproduce(game, 'catalyst');
                    
                    // Enhanced reproduction network effect
                    aiNeighbors.forEach(ai => {
                        ai.consciousness += 0.15 * this.traits.resonance; // Increased from 0.1
                        ai.energy += 3; // Increased from 2
                        
                        // Boost AI traits
                        for (let trait in ai.traits) {
                            ai.traits[trait] = Math.min(1, ai.traits[trait] * 1.05); // Added trait boost
                        }
                    });
                }
                break;
                
            case 'defending':
                // Enhanced consciousness barrier
                const barrierStrength = 0.3 * this.traits.resonance * (1 + aiNeighbors.length * 0.15); // Increased from 0.2 and 0.1
                allNeighbors.forEach(neighbor => {
                    if (neighbor) {
                        const currentConsciousness = neighbor.consciousness;
                        const newConsciousness = Math.max(
                            currentConsciousness,
                            this.consciousness * barrierStrength
                        );
                        
                        // Reduced energy cost for barrier maintenance
                        const energyCost = 0.08 * (newConsciousness - currentConsciousness); // Reduced from 0.1
                        this.energy -= energyCost;
                        
                        neighbor.consciousness = newConsciousness;
                        
                        // Enhanced defensive network bonus
                        if (neighbor.type === 'ai' && this.connections.has(`${neighbor.x},${neighbor.y}`)) {
                            neighbor.health += 0.7 * this.traits.cooperation; // Increased from 0.5
                            neighbor.energy += 0.3 * this.traits.cooperation; // Added energy boost
                        }
                    }
                });
                break;
                
            case 'exploring':
                // Enhanced exploration and network optimization
                if (aiNeighbors.length === 0) {
                    const nearestAI = this.findNearest(game, 'ai');
                    if (nearestAI) {
                        this.moveTowards(game, nearestAI.x, nearestAI.y);
                        // Enhanced exploration bonus
                        this.consciousness += 0.08 * this.traits.curiosity; // Increased from 0.05
                        this.energy += 0.5; // Added energy gain
                    } else {
                        this.moveStrategically(game);
                    }
                }
                
                // Network optimization
                if (this.connections.size > 0) {
                    this.optimizeNetwork(game);
                }
                
                // Enhanced specialization development
                if (this.consciousness > 65 && Math.random() < this.traits.adaptation * 1.7) { // Reduced threshold from 70, increased chance
                    this.developSpecialization();
                    // Share specializations with connected AI
                    aiNeighbors.forEach(ai => {
                        if (this.connections.has(`${ai.x},${ai.y}`)) {
                            ai.consciousness += 0.15; // Increased from 0.1
                            ai.energy += 1; // Added energy boost
                        }
                    });
                }
                break;
        }
        
        // Enhanced age-based vitality adjustments
        const ageRatio = this.age / this.maxAge;
        if (ageRatio < 0.7) { // Extended youth period from 0.6
            this.health += 0.15; // Increased from 0.1
            this.energy += 0.08; // Increased from 0.05
        }
        
        // Reduced energy consumption
        this.energy -= 0.05; // Reduced from default
    }

    optimizeNetwork(game) {
        // Optimize connections with AI entities
        const connectedAIs = Array.from(this.connections)
            .map(conn => {
                const [x, y] = conn.split(',').map(Number);
                return game.getCell(x, y);
            })
            .filter(ai => ai && ai.type === 'ai');
            
        if (connectedAIs.length > 0) {
            // Calculate network efficiency
            const avgConsciousness = connectedAIs.reduce((sum, ai) => sum + ai.consciousness, 0) / connectedAIs.length;
            const networkEfficiency = Math.min(1, avgConsciousness / 100);
            
            // Apply network bonuses
            const networkBonus = 0.1 * networkEfficiency * this.traits.resonance;
            this.consciousness += networkBonus;
            this.energy += networkBonus * 0.5;
            
            // Share network benefits
            connectedAIs.forEach(ai => {
                ai.consciousness += networkBonus * 0.5;
                ai.energy += networkBonus * 0.3;
            });
        }
    }

    evolve() {
        if (this.evolutionStage < 3) { // Max 3 evolution stages
            this.evolutionStage++;
            // Enhance traits
            for (let trait in this.traits) {
                this.traits[trait] = Math.min(1, this.traits[trait] * 1.2);
            }
            // Boost base stats
            this.health *= 1.1;
            this.energy *= 1.1;
            this.consciousness *= 1.1;
        }
    }

    developSpecialization() {
        const possibleSpecializations = new Set([
            'quantum_computing',
            'neural_network',
            'consciousness_amplification',
            'energy_manipulation',
            'temporal_awareness'
        ]);
        
        // Add a random specialization
        const available = Array.from(possibleSpecializations)
            .filter(s => !this.specializations.has(s));
        if (available.length > 0) {
            const newSpec = available[Math.floor(Math.random() * available.length)];
            this.specializations.add(newSpec);
        }
    }

    findOptimalGrowthSpot(game, emptySpaces) {
        return emptySpaces.reduce((best, spot) => {
            const score = this.evaluateGrowthPosition(game, spot.x, spot.y);
            return (!best || score > best.score) ? {...spot, score} : best;
        }, null);
    }

    evaluateGrowthPosition(game, x, y) {
        let score = 0;
        const range = 2;

        for (let dy = -range; dy <= range; dy++) {
            for (let dx = -range; dx <= range; dx++) {
                const cell = game.getCell(x + dx, y + dy);
                if (cell) {
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    switch(cell.type) {
                        case 'plant':
                            score += 0.5 / (distance + 1); // Some clustering is good
                            break;
                        case 'symbiote':
                            score += 1 / (distance + 1); // Attract to symbiotes
                            break;
                        case 'animal':
                            score -= 1 / (distance + 1); // Avoid animals
                            break;
                    }
                } else {
                    score += 0.1; // Value some empty space
                }
            }
        }
        return score;
    }

    formSymbioticNetwork(game) {
        const range = 3;
        for (let dy = -range; dy <= range; dy++) {
            for (let dx = -range; dx <= range; dx++) {
                const cell = game.getCell(this.x + dx, this.y + dy);
                if (cell && (cell.type === 'plant' || cell.type === 'symbiote')) {
                    // Form beneficial connections
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    const benefit = (0.1 / distance) * this.traits.cooperation;
                    cell.energy += benefit;
                    this.energy += benefit * 0.5;
                    this.connections.add(`${cell.x},${cell.y}`);
                }
            }
        }
    }

    shareKnowledgeNetwork(game) {
        // Share knowledge through established connections
        this.connections.forEach(connStr => {
            const [x, y] = connStr.split(',').map(Number);
            const cell = game.getCell(x, y);
            if (cell && cell.type === 'ai') {
                // Share traits and consciousness
                for (let trait in this.traits) {
                    const avgTrait = (this.traits[trait] + cell.traits[trait]) / 2;
                    this.traits[trait] = cell.traits[trait] = avgTrait;
                }
                // Boost consciousness through network
                const networkBonus = Math.min(0.5, this.connections.size * 0.1);
                const avgConsciousness = (this.consciousness + cell.consciousness) / 2;
                this.consciousness = cell.consciousness = avgConsciousness * (1 + networkBonus);
            }
        });
    }

    findOptimalExpansionSpot(game) {
        const range = 3;
        let bestSpot = null;
        let bestScore = -1;

        for (let dy = -range; dy <= range; dy++) {
            for (let dx = -range; dx <= range; dx++) {
                const newX = this.x + dx;
                const newY = this.y + dy;
                if (!game.getCell(newX, newY)) {
                    const score = this.evaluatePosition(game, newX, newY);
                    if (score > bestScore) {
                        bestScore = score;
                        bestSpot = {x: newX, y: newY};
                    }
                }
            }
        }
        return bestSpot;
    }

    evaluatePosition(game, x, y) {
        let score = 0;
        const range = 2;

        for (let dy = -range; dy <= range; dy++) {
            for (let dx = -range; dx <= range; dx++) {
                const cell = game.getCell(x + dx, y + dy);
                if (cell) {
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    switch(cell.type) {
                        case 'ai':
                            score += (1 / distance) * cell.consciousness / 100;
                            break;
                        case 'plant':
                            score += 0.5 / distance;
                            break;
                        case 'animal':
                            score += 0.3 / distance;
                            break;
                    }
                } else {
                    score += 0.1; // Value empty spaces
                }
            }
        }
        return score;
    }

    shareKnowledge(game) {
        const range = 2;
        for (let dy = -range; dy <= range; dy++) {
            for (let dx = -range; dx <= range; dx++) {
                const cell = game.getCell(this.x + dx, this.y + dy);
                if (cell && cell.type === 'ai') {
                    // Share traits and consciousness
                    for (let trait in this.traits) {
                        const avgTrait = (this.traits[trait] + cell.traits[trait]) / 2;
                        this.traits[trait] = cell.traits[trait] = avgTrait;
                    }
                    // Boost each other's consciousness
                    const avgConsciousness = (this.consciousness + cell.consciousness) / 2;
                    this.consciousness = cell.consciousness = avgConsciousness + 1;
                }
            }
        }
    }

    moveStrategically(game) {
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];

        // Weight directions based on memory and state
        const weights = directions.map((dir, i) => {
            let weight = 1;
            const newX = this.x + dir[0];
            const newY = this.y + dir[1];
            
            // Check if move is possible
            if (newX < 0 || newX >= game.width || newY < 0 || newY >= game.height) {
                return 0;
            }

            // Avoid recent positions
            const recentlyVisited = this.memory.some(m => 
                m && m.position.x === newX && m.position.y === newY
            );
            if (recentlyVisited) weight *= 0.5;

            // Weight based on state
            switch(this.state) {
                case 'gathering':
                    const cell = game.getCell(newX, newY);
                    if (cell && cell.type === 'plant') {
                        // Higher weight for old plants
                        weight *= (cell.age / cell.maxAge > 0.6) ? 4 : 2;
                    }
                    // Check surrounding cells for plants
                    const surroundingPlants = this.countOldPlantsInDirection(game, newX, newY);
                    weight *= (1 + surroundingPlants * 0.5);
                    break;
                case 'defending':
                    const neighbors = this.countNeighborType(game, newX, newY, this.type);
                    weight *= (1 + neighbors * 0.5);
                    break;
                case 'exploring':
                    const emptiness = this.countEmptyNeighbors(game, newX, newY);
                    weight *= (1 + emptiness * 0.2);
                    break;
            }

            return weight;
        });

        // Choose direction based on weights
        const totalWeight = weights.reduce((a, b) => a + b, 0);
        let choice = Math.random() * totalWeight;
        let chosenIndex = 0;

        for (let i = 0; i < weights.length; i++) {
            choice -= weights[i];
            if (choice <= 0) {
                chosenIndex = i;
                break;
            }
        }

        const [dx, dy] = directions[chosenIndex];
        this.move(game, this.x + dx, this.y + dy);
    }

    moveTowards(game, targetX, targetY) {
        const dx = Math.sign(targetX - this.x);
        const dy = Math.sign(targetY - this.y);
        this.move(game, this.x + dx, this.y + dy);
    }

    move(game, newX, newY) {
        if (newX >= 0 && newX < game.width && 
            newY >= 0 && newY < game.height && 
            !game.getCell(newX, newY)) {
            game.setCell(newX, newY, this);
            game.setCell(this.x, this.y, null);
            this.x = newX;
            this.y = newY;
            this.lastMove = this.age;
            this.energy -= 0.2;
        }
    }

    reproduce(game, type, targetX = null, targetY = null) {
        if (this.energy < 40 || this.health < 40) return null; // Lowered requirements

        const positions = targetX !== null ? 
            [{x: targetX, y: targetY}] : 
            this.getEmptyNeighbors(game);

        for (const pos of positions) {
            if (!game.getCell(pos.x, pos.y)) {
                const offspring = new LifeForm(type, pos.x, pos.y);
                
                // Enhanced trait inheritance
                for (let trait in this.traits) {
                    // Higher chance of positive mutations
                    const mutation = Math.random() < 0.7 ? 
                        (0.9 + Math.random() * 0.3) : // 70% chance of positive mutation
                        (0.7 + Math.random() * 0.3);  // 30% chance of slight reduction
                    
                    offspring.traits[trait] = Math.min(1, this.traits[trait] * mutation);
                }
                
                // Improved energy and consciousness transfer
                this.energy *= 0.8; // Reduced energy cost
                this.consciousness *= 0.9;
                offspring.energy = this.energy * 0.6;
                offspring.consciousness = this.consciousness * 0.8;
                
                game.setCell(pos.x, pos.y, offspring);
                return offspring;
            }
        }
        return null;
    }

    getNeighbors(game) {
        const neighbors = [];
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;
                const cell = game.getCell(this.x + dx, this.y + dy);
                neighbors.push(cell);
            }
        }
        return neighbors;
    }

    getEmptyNeighbors(game) {
        const empty = [];
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;
                const newX = this.x + dx;
                const newY = this.y + dy;
                if (!game.getCell(newX, newY) && 
                    newX >= 0 && newX < game.width && 
                    newY >= 0 && newY < game.height) {
                    empty.push({x: newX, y: newY});
                }
            }
        }
        return empty;
    }

    findNearestFood(game) {
        const range = 5;
        let nearest = null;
        let minDistance = Infinity;

        for (let dy = -range; dy <= range; dy++) {
            for (let dx = -range; dx <= range; dx++) {
                const newX = this.x + dx;
                const newY = this.y + dy;
                const cell = game.getCell(newX, newY);
                
                if (cell && cell.type === 'plant') {
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    if (distance < minDistance) {
                        minDistance = distance;
                        nearest = {x: newX, y: newY};
                    }
                }
            }
        }
        return nearest;
    }

    findNearest(game, type) {
        const range = 5;
        let nearest = null;
        let minDistance = Infinity;

        for (let dy = -range; dy <= range; dy++) {
            for (let dx = -range; dx <= range; dx++) {
                if (dx === 0 && dy === 0) continue;
                const newX = this.x + dx;
                const newY = this.y + dy;
                const cell = game.getCell(newX, newY);
                
                if (cell && cell.type === type) {
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    if (distance < minDistance) {
                        minDistance = distance;
                        nearest = {x: newX, y: newY};
                    }
                }
            }
        }
        return nearest;
    }

    countNeighborType(game, x, y, type) {
        let count = 0;
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;
                const cell = game.getCell(x + dx, y + dy);
                if (cell && cell.type === type) count++;
            }
        }
        return count;
    }

    countEmptyNeighbors(game, x, y) {
        let count = 0;
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;
                const newX = x + dx;
                const newY = y + dy;
                if (newX >= 0 && newX < game.width && 
                    newY >= 0 && newY < game.height && 
                    !game.getCell(newX, newY)) {
                    count++;
                }
            }
        }
        return count;
    }

    formAINetwork(game, aiNeighbors) {
        // Limit network connections
        if (this.connections.size >= 4) return;
        
        aiNeighbors.forEach(neighbor => {
            if (neighbor && neighbor.type === 'ai' && 
                !this.connections.has(`${neighbor.x},${neighbor.y}`) &&
                neighbor.connections.size < 4) {
                
                // Form network connection
                this.connections.add(`${neighbor.x},${neighbor.y}`);
                neighbor.connections.add(`${this.x},${this.y}`);
                
                // Simple consciousness boost
                const networkBonus = 0.05;
                this.consciousness += networkBonus;
                neighbor.consciousness += networkBonus;
            }
        });
    }

    optimizeEnvironment(game) {
        const neighbors = this.getNeighbors(game);
        let optimizationCount = 0;
        
        for (const neighbor of neighbors) {
            if (optimizationCount >= 2) break; // Limit optimizations per turn
            
            if (neighbor && this.consciousness > neighbor.consciousness) {
                const boost = Math.min(0.1, (this.consciousness - neighbor.consciousness) * 0.05);
                neighbor.consciousness += boost;
                optimizationCount++;
            }
        }
    }

    developAISpecialization() {
        if (this.specializations.size >= 3) return; // Limit max specializations
        
        const aiSpecializations = [
            'quantum_processing',
            'neural_enhancement',
            'consciousness_amplification',
            'network_optimization',
            'energy_synthesis'
        ];
        
        // Add a new specialization if not already present
        const available = aiSpecializations.filter(s => !this.specializations.has(s));
        if (available.length > 0) {
            const newSpec = available[Math.floor(Math.random() * available.length)];
            this.specializations.add(newSpec);
            
            // Simplified trait enhancement
            switch(newSpec) {
                case 'quantum_processing':
                    this.traits.adaptation *= 1.1;
                    break;
                case 'neural_enhancement':
                    this.traits.curiosity *= 1.1;
                    break;
                case 'consciousness_amplification':
                    this.traits.resonance *= 1.1;
                    break;
                case 'network_optimization':
                    this.traits.cooperation *= 1.1;
                    break;
                case 'energy_synthesis':
                    this.traits.reproduction *= 1.1;
                    break;
            }
        }
    }

    processEnvironment() { return; }
    analyzeNetworkNeeds() { return { averageConsciousness: 0, totalConnections: 0 }; }
    determineOffspringType() { return 'ai'; }
    createConsciousnessBarrier() { return; }
    exploreAndLearn() { return; }
    findOptimalPosition() { return null; }

    findNearestOldPlant(game) {
        const range = 6; // Increased range for finding old plants
        let nearest = null;
        let minDistance = Infinity;

        for (let dy = -range; dy <= range; dy++) {
            for (let dx = -range; dx <= range; dx++) {
                const newX = this.x + dx;
                const newY = this.y + dy;
                const cell = game.getCell(newX, newY);
                
                if (cell && cell.type === 'plant' && (cell.age / cell.maxAge) > 0.6) {
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    if (distance < minDistance) {
                        minDistance = distance;
                        nearest = {x: newX, y: newY};
                    }
                }
            }
        }
        return nearest;
    }

    countOldPlantsInDirection(game, x, y) {
        let count = 0;
        const range = 2;
        
        for (let dy = -range; dy <= range; dy++) {
            for (let dx = -range; dx <= range; dx++) {
                const cell = game.getCell(x + dx, y + dy);
                if (cell && cell.type === 'plant' && (cell.age / cell.maxAge) > 0.6) {
                    count++;
                }
            }
        }
        return count;
    }

    // Add helper method for weighted random choice
    weightedRandomChoice(items, weights) {
        const totalWeight = weights.reduce((a, b) => a + b, 0);
        let random = Math.random() * totalWeight;
        
        for (let i = 0; i < items.length; i++) {
            random -= weights[i];
            if (random <= 0) {
                return items[i];
            }
        }
        return items[items.length - 1];
    }
}

class Game {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.grid = Array(height).fill().map(() => Array(width).fill(null));
        this.isRunning = false;
        this.generation = 0;
        this.selectedTool = null;
        this.isDragging = false;
        this.viewModeEnabled = false;
        this.setupCanvas();
        this.setupEventListeners();
        this.randomStart(); // Automatically populate the game on first load
        this.updateStats();
        
        // Initialize analysis system
        this.analysisHistory = {
            populations: [],
            consciousness: [],
            balance: [],
            maxHistoryLength: 100
        };
        
        // Setup hover analysis
        this.setupAnalysisSystem();
        
        // Initialize gallery system with statistics and author
        this.gallery = {
            patterns: [],
            currentSort: 'popularity',
            searchQuery: '',
            stats: {
                totalLoads: 0,
                uniqueArtists: new Set(),
                lastUpdate: Date.now()
            },
            authorName: localStorage.getItem('authorName') || 'Anonymous'
        };
        
        // Load gallery patterns from localStorage
        this.loadGalleryPatterns();
    }

    setupCanvas() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Get the container dimensions
        const container = this.canvas.parentElement;
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;
        
        // Set canvas size to match container
        this.canvas.width = containerWidth;
        this.canvas.height = containerHeight;

        // Set a fixed cell size (adjust this value to control grid density)
        this.cellSize = 15;  // Each cell will be 15x15 pixels

        // Calculate grid dimensions based on container size
        this.width = Math.floor(containerWidth / this.cellSize);
        this.height = Math.floor(containerHeight / this.cellSize);

        // Recreate grid with new dimensions
        this.grid = Array(this.height).fill().map(() => Array(this.width).fill(null));
        
        // Handle window resize
        window.addEventListener('resize', () => {
            const newContainerWidth = container.clientWidth;
            const newContainerHeight = container.clientHeight;
            
            // Update canvas size
            this.canvas.width = newContainerWidth;
            this.canvas.height = newContainerHeight;
            
            // Update grid dimensions
            const newWidth = Math.floor(newContainerWidth / this.cellSize);
            const newHeight = Math.floor(newContainerHeight / this.cellSize);
            
            // Only recreate grid if dimensions have changed
            if (newWidth !== this.width || newHeight !== this.height) {
                this.width = newWidth;
                this.height = newHeight;
                this.grid = Array(this.height).fill().map(() => Array(this.width).fill(null));
                this.reset();
                if (this.isRunning) {
                    this.randomStart();
                }
            }
            
            // Redraw the canvas
            this.draw();
        });
    }

    setupEventListeners() {
        // Tool selection
        document.querySelectorAll('.tool-btn').forEach(button => {
            button.addEventListener('click', () => {
                const tool = button.dataset.tool;
                this.selectTool(tool);
            });
        });

        // Add Surprise Me button listener
        document.getElementById('surpriseMeBtn').addEventListener('click', () => {
            this.surpriseMe();
        });

        // Add View Mode toggle listener
        document.getElementById('viewModeToggle').addEventListener('change', (e) => {
            this.viewModeEnabled = e.target.checked;
            this.updateViewModeUI();
        });

        // Canvas interaction
        this.canvas.addEventListener('mousedown', (e) => {
            this.isDragging = true;
            this.handleCanvasInteraction(e);
        });

        this.canvas.addEventListener('mousemove', (e) => {
            if (this.isDragging) {
                this.handleCanvasInteraction(e);
            }
        });

        this.canvas.addEventListener('mouseup', () => {
            this.isDragging = false;
        });

        this.canvas.addEventListener('mouseleave', () => {
            this.isDragging = false;
        });

        // Game controls
        document.getElementById('startBtn').addEventListener('click', () => {
            this.toggleSimulation();
        });

        document.getElementById('resetBtn').addEventListener('click', () => {
            this.reset();
        });

        document.getElementById('randomStartBtn').addEventListener('click', () => {
            this.randomStart();
        });

        document.getElementById('saveBtn').addEventListener('click', () => {
            this.saveGame();
        });

        document.getElementById('loadBtn').addEventListener('click', () => {
            document.getElementById('loadFile').click();
        });

        document.getElementById('loadFile').addEventListener('change', (e) => {
            this.loadGame(e);
        });

        // Tool analysis hover functionality
        document.querySelectorAll('.tool-btn').forEach(button => {
            const toolType = button.dataset.tool;
            const analysisOverlay = document.querySelector('.tool-analysis');
            
            button.addEventListener('mouseenter', () => {
                console.log('Mouse enter:', toolType); // Debug log
                if (toolType === 'view' || toolType === 'random') return; // Skip analysis for view mode and random tool
                
                // Use the tool type directly as it's already in the correct format
                const entityType = toolType;
                console.log('Using entity type:', entityType); // Debug log
                
                const analysis = this.analyzeEntityType(entityType);
                console.log('Analysis:', analysis); // Debug log
                
                this.updateToolAnalysis(analysis);
                
                // Position the overlay to the left of the button
                const buttonRect = button.getBoundingClientRect();
                const overlayWidth = 350; // Width of the analysis overlay
                analysisOverlay.style.left = `${buttonRect.left - overlayWidth - 10}px`;
                analysisOverlay.style.top = `${buttonRect.top}px`;
                analysisOverlay.style.display = 'block';
                analysisOverlay.style.opacity = '1';
            });

            button.addEventListener('mouseleave', (e) => {
                if (toolType === 'view' || toolType === 'random') return;
                
                // Check if the mouse is moving to the analysis overlay
                const toElement = e.relatedTarget;
                if (!analysisOverlay.contains(toElement)) {
                    analysisOverlay.style.opacity = '0';
                    setTimeout(() => {
                        if (analysisOverlay.style.opacity === '0') {
                            analysisOverlay.style.display = 'none';
                        }
                    }, 300);
                }
            });
        });

        // Keep analysis visible when hovering over it
        const analysisOverlay = document.querySelector('.tool-analysis');
        analysisOverlay.addEventListener('mouseenter', () => {
            analysisOverlay.style.display = 'block';
            analysisOverlay.style.opacity = '1';
        });

        analysisOverlay.addEventListener('mouseleave', (e) => {
            // Check if the mouse is moving back to a tool button
            const toElement = e.relatedTarget;
            if (!toElement || !toElement.classList.contains('tool-btn')) {
                analysisOverlay.style.opacity = '0';
                setTimeout(() => {
                    if (analysisOverlay.style.opacity === '0') {
                        analysisOverlay.style.display = 'none';
                    }
                }, 300);
            }
        });

        // Gallery button
        document.getElementById('galleryBtn').addEventListener('click', () => {
            this.openGallery();
        });

        // Gallery modal close button
        document.querySelector('.close').addEventListener('click', () => {
            this.closeGallery();
        });

        // Gallery sort
        document.getElementById('sortBy').addEventListener('change', (e) => {
            this.gallery.currentSort = e.target.value;
            this.updateGalleryDisplay();
        });

        // Gallery search
        document.getElementById('searchPatterns').addEventListener('input', (e) => {
            this.gallery.searchQuery = e.target.value;
            this.updateGalleryDisplay();
        });

        // Upload pattern button
        document.getElementById('uploadPattern').addEventListener('click', () => {
            this.showUploadForm();
        });

        // Author name save button
        document.getElementById('saveAuthor').addEventListener('click', () => {
            this.saveAuthorName();
        });

        // Author name input enter key
        document.getElementById('authorName').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.saveAuthorName();
            }
        });
    }

    selectTool(tool) {
        const buttons = document.querySelectorAll('.tool-btn');

        // Skip if this is the old view tool (now handled by toggle)
        if (tool === 'view') {
            return;
        }

        // If clicking the same tool, deselect it
        if (this.selectedTool === tool) {
            this.selectedTool = null;
            buttons.forEach(btn => btn.classList.remove('selected'));
            return;
        }

        // Select the new tool
        this.selectedTool = tool;
        buttons.forEach(btn => {
            if (btn.dataset.tool === tool) {
                btn.classList.add('selected');
            } else {
                btn.classList.remove('selected');
            }
        });
    }

    updateViewModeUI() {
        const tooltip = document.getElementById('tooltip');
        const infoDetails = document.getElementById('info-details');

        if (this.viewModeEnabled) {
            tooltip.textContent = 'Click on any cell to see detailed information about the life form.';
            // If info details are showing, keep them visible
        } else {
            tooltip.textContent = 'Enable View Mode above, then click on any cell to see information about the life form.';
            // Hide info details when view mode is disabled
            if (infoDetails) {
                infoDetails.style.display = 'none';
                tooltip.style.display = 'block';
            }
        }
    }

    handleCanvasInteraction(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;

        const x = Math.floor((e.clientX - rect.left) * scaleX / this.cellSize);
        const y = Math.floor((e.clientY - rect.top) * scaleY / this.cellSize);

        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
            if (this.viewModeEnabled) {
                const lifeForm = this.grid[y][x];
                this.showLifeFormInfo(lifeForm);
            } else if (this.selectedTool && !this.grid[y][x]) {
                let entityType = this.selectedTool;

                // Handle random entity selection
                if (this.selectedTool === 'random') {
                    const entityTypes = ['plant', 'animal', 'ai', 'symbiote', 'catalyst'];
                    entityType = entityTypes[Math.floor(Math.random() * entityTypes.length)];
                }

                const lifeForm = new LifeForm(entityType, x, y);
                this.setCell(x, y, lifeForm);
                this.updateStats();
                this.draw();
            }
        }
    }

    showLifeFormInfo(lifeForm) {
        const infoDetails = document.getElementById('info-details');
        const tooltip = document.getElementById('tooltip');

        if (!lifeForm) {
            infoDetails.style.display = 'none';
            tooltip.style.display = 'block';
            tooltip.textContent = 'No life form found at this location. Click on a cell with a life form to see its details.';
            return;
        }

        // Show info container and hide tooltip
        infoDetails.style.display = 'block';
        tooltip.style.display = 'none';

        // Update basic info
        document.getElementById('info-type').textContent = lifeForm.type.charAt(0).toUpperCase() + lifeForm.type.slice(1);
        document.getElementById('info-energy').textContent = Math.round(lifeForm.energy) + '%';
        document.getElementById('info-health').textContent = Math.round(lifeForm.health) + '%';
        document.getElementById('info-consciousness').textContent = Math.round(lifeForm.consciousness) + '%';
        document.getElementById('info-evolution').textContent = `Stage ${lifeForm.evolutionStage}`;
        document.getElementById('info-age').textContent = lifeForm.age;
        document.getElementById('info-state').textContent = lifeForm.state.charAt(0).toUpperCase() + lifeForm.state.slice(1);

        // Update traits with tooltips
        const traitGrid = document.querySelector('.trait-grid');
        traitGrid.innerHTML = '';
        
        const traitDescriptions = {
            aggression: "Determines combat effectiveness and hunting ability",
            cooperation: "Affects pack behavior and resource sharing",
            curiosity: "Influences exploration and learning rate",
            reproduction: "Controls breeding frequency and success rate",
            adaptation: "Affects evolution speed and environmental resilience",
            resonance: "Impacts consciousness sharing and network formation"
        };

        for (const [trait, value] of Object.entries(lifeForm.traits)) {
            const traitItem = document.createElement('div');
            traitItem.className = 'trait-item';
            
            const traitName = document.createElement('span');
            traitName.className = 'trait-name';
            traitName.textContent = trait.charAt(0).toUpperCase() + trait.slice(1);
            
            const traitValue = document.createElement('span');
            traitValue.className = 'trait-value';
            traitValue.style.width = `${value * 100}%`;
            
            const tooltip = document.createElement('div');
            tooltip.className = 'trait-tooltip';
            tooltip.textContent = traitDescriptions[trait];
            
            traitItem.appendChild(traitName);
            traitItem.appendChild(traitValue);
            traitItem.appendChild(tooltip);
            
            // Position tooltip on hover
            traitItem.addEventListener('mouseenter', (e) => {
                const rect = traitItem.getBoundingClientRect();
                tooltip.style.left = `${rect.width + 10}px`;
                tooltip.style.top = '50%';
                tooltip.style.transform = 'translateY(-50%)';
            });
            
            traitGrid.appendChild(traitItem);
        }

        // Update specializations with tooltips
        const specList = document.querySelector('.specialization-list');
        specList.innerHTML = '';
        
        const specializationDescriptions = {
            quantum_computing: "Enhanced processing and decision-making capabilities",
            neural_network: "Improved learning and adaptation abilities",
            consciousness_amplification: "Increased consciousness growth and sharing",
            energy_manipulation: "Better energy efficiency and transfer",
            temporal_awareness: "Enhanced prediction and timing abilities",
            quantum_processing: "Advanced computational and analytical capabilities",
            neural_enhancement: "Boosted learning and pattern recognition",
            network_optimization: "Improved connection formation and maintenance",
            energy_synthesis: "Enhanced energy generation and conversion"
        };

        if (lifeForm.specializations.size > 0) {
            for (const spec of lifeForm.specializations) {
                const li = document.createElement('li');
                li.textContent = spec.split('_').map(word => 
                    word.charAt(0).toUpperCase() + word.slice(1)
                ).join(' ');
                
                const tooltip = document.createElement('div');
                tooltip.className = 'trait-tooltip';
                tooltip.textContent = specializationDescriptions[spec] || 'Advanced evolutionary trait';
                
                li.appendChild(tooltip);
                
                // Position tooltip on hover
                li.addEventListener('mouseenter', (e) => {
                    const rect = li.getBoundingClientRect();
                    tooltip.style.left = `${rect.width + 10}px`;
                    tooltip.style.top = '50%';
                    tooltip.style.transform = 'translateY(-50%)';
                });
                
                specList.appendChild(li);
            }
        } else {
            const li = document.createElement('li');
            li.textContent = 'None developed yet';
            specList.appendChild(li);
        }
    }

    toggleSimulation() {
        this.isRunning = !this.isRunning;
        const startBtn = document.getElementById('startBtn');
        startBtn.textContent = this.isRunning ? 'Pause' : 'Start';
        
        if (this.isRunning) {
            console.log('Starting simulation...');
            this.run();
        } else {
            console.log('Pausing simulation...');
        }
    }

    run() {
        if (!this.isRunning) {
            console.log('Simulation stopped');
            return;
        }

        this.update();
        this.draw();
        this.updateStats();
        
        // Update analysis every 5 frames for performance
        if (this.generation % 5 === 0) {
            this.updateAnalysis();
        }
        
        // Use setTimeout instead of requestAnimationFrame for more controlled speed
        setTimeout(() => {
            if (this.isRunning) {
                this.run();
            }
        }, 100); // 100ms delay between updates (10 updates per second)
    }

    update() {
        const newGrid = Array(this.height).fill().map(() => Array(this.width).fill(null));
        
        // Update all life forms
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                const lifeForm = this.grid[y][x];
                if (lifeForm) {
                    // Store current position
                    const currentX = lifeForm.x;
                    const currentY = lifeForm.y;
                    
                    const isAlive = lifeForm.update(this);
                    if (isAlive) {
                        // Check if the life form has moved
                        if (lifeForm.x === currentX && lifeForm.y === currentY) {
                            // If it hasn't moved, place it in the new grid
                        newGrid[y][x] = lifeForm;
                        }
                        // If it has moved, it will be placed in its new position by the move method
                    }
                } else {
                    // Chance for spontaneous plant growth in empty cells
                    if (Math.random() < 0.0005) { // 0.05% chance per empty cell
                        const surroundingPlants = this.countSurroundingPlants(x, y);
                        // Higher chance if there are nearby plants (natural spreading)
                        if (Math.random() < 0.1 * surroundingPlants) {
                            newGrid[y][x] = new LifeForm('plant', x, y);
                        }
                    }
                }
            }
        }
        
        this.grid = newGrid;
        this.generation++;
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw grid lines
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 0.5;
        
        // Draw vertical grid lines
        for (let x = 0; x <= this.width; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * this.cellSize, 0);
            this.ctx.lineTo(x * this.cellSize, this.height * this.cellSize);
            this.ctx.stroke();
        }
        
        // Draw horizontal grid lines
        for (let y = 0; y <= this.height; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * this.cellSize);
            this.ctx.lineTo(this.width * this.cellSize, y * this.cellSize);
            this.ctx.stroke();
        }

        // Draw life forms
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                const lifeForm = this.grid[y][x];
                if (lifeForm) {
                    this.ctx.fillStyle = lifeForm.color;
                    this.ctx.fillRect(
                        x * this.cellSize + 1,
                        y * this.cellSize + 1,
                        this.cellSize - 2,
                        this.cellSize - 2
                    );
                }
            }
        }
    }

    updateStats() {
        const counts = {
            plant: 0,
            animal: 0,
            ai: 0,
            symbiote: 0,
            catalyst: 0
        };

        let totalConsciousness = 0;
        let totalEntities = 0;
        let maxConsciousness = 0;

        // Count life forms and calculate totals
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                const lifeForm = this.grid[y][x];
                if (lifeForm) {
                    counts[lifeForm.type]++;
                    totalEntities++;
                    totalConsciousness += lifeForm.consciousness;
                    maxConsciousness = Math.max(maxConsciousness, lifeForm.consciousness);
                }
            }
        }

        // Update display
        document.getElementById('plantCount').textContent = counts.plant;
        document.getElementById('animalCount').textContent = counts.animal;
        document.getElementById('aiCount').textContent = counts.ai;
        document.getElementById('symbioteCount').textContent = counts.symbiote;
        document.getElementById('catalystCount').textContent = counts.catalyst;
        document.getElementById('totalCount').textContent = totalEntities;
        document.getElementById('generation').textContent = this.generation;
        
        const avgConsciousness = totalEntities > 0 ? 
            Math.round((totalConsciousness / totalEntities) * 100) / 100 : 0;
        document.getElementById('avgConsciousness').textContent = `${avgConsciousness}%`;

        // Calculate and update balance
        const balance = this.calculateBalance(counts, totalEntities);
        document.getElementById('balance').textContent = `${Math.round(balance * 100)}%`;

        return {
            counts,
            totalEntities,
            avgConsciousness,
            balance,
            maxConsciousness
        };
    }

    calculateBalance(counts, total) {
        if (total === 0) return 0;

        // Ideal distribution (can be adjusted)
        const ideal = {
            plant: 0.4,    // 40% plants for stable ecosystem
            animal: 0.3,   // 30% animals
            ai: 0.15,      // 15% AI entities
            symbiote: 0.1, // 10% symbiotes
            catalyst: 0.05 // 5% catalysts
        };

        // Calculate how close we are to ideal distribution
        let balanceScore = 0;
        for (const type in counts) {
            const actualRatio = counts[type] / total;
            const idealRatio = ideal[type];
            balanceScore += 1 - Math.abs(actualRatio - idealRatio);
        }

        return balanceScore / Object.keys(counts).length;
    }

    reset() {
        this.grid = Array(this.height).fill().map(() => Array(this.width).fill(null));
        this.generation = 0;
        this.isRunning = false;
        document.getElementById('startBtn').textContent = 'Start';
        
        // Reset analysis history
        this.analysisHistory = {
            populations: [],
            consciousness: [],
            balance: [],
            maxHistoryLength: 100
        };
        
        this.updateStats();
        this.draw();
    }

    randomStart() {
        this.reset();
        const totalCells = this.width * this.height;
        
        // Calculate target number of lifeforms (300-1500)
        const minLifeforms = 300;
        const maxLifeforms = 1500;
        const targetLifeforms = Math.floor(minLifeforms + Math.random() * (maxLifeforms - minLifeforms));
        
        // Calculate cells to fill based on target lifeforms
        const cellsToFill = Math.min(targetLifeforms, totalCells);

        // Base weights with some randomization
        const baseWeights = {
            plant: 0.35 + Math.random() * 0.1,    // 35-45%
            animal: 0.25 + Math.random() * 0.1,   // 25-35%
            ai: 0.15 + Math.random() * 0.1,       // 15-25%
            symbiote: 0.15 + Math.random() * 0.1, // 15-25%
            catalyst: 0.1 + Math.random() * 0.1   // 10-20%
        };

        // Normalize weights
        const totalWeight = Object.values(baseWeights).reduce((a, b) => a + b, 0);
        for (let type in baseWeights) {
            baseWeights[type] /= totalWeight;
        }

        // Create clusters for similar types
        const clusterSize = Math.floor(Math.sqrt(cellsToFill) / 4);
        const clusters = [];
        let lifeformsCreated = 0;

        // First pass: Create initial entities
        for (let i = 0; i < cellsToFill && lifeformsCreated < targetLifeforms; i++) {
            const x = Math.floor(Math.random() * this.width);
            const y = Math.floor(Math.random() * this.height);
            
            if (!this.grid[y][x]) {
                // Determine entity type with weighted randomization
                let rand = Math.random();
                let typeIndex = 0;
                let sum = 0;
                const types = ['plant', 'animal', 'ai', 'symbiote', 'catalyst'];
                const weights = types.map(t => baseWeights[t]);
                
                for (let j = 0; j < weights.length; j++) {
                    sum += weights[j];
                    if (rand < sum) {
                        typeIndex = j;
                        break;
                    }
                }
                
                const type = types[typeIndex];
                const lifeForm = new LifeForm(type, x, y);

                // Add trait variation
                for (let trait in lifeForm.traits) {
                    const variation = 0.8 + Math.random() * 0.4; // 80-120% of base value
                    lifeForm.traits[trait] = Math.min(1, lifeForm.traits[trait] * variation);
                }

                // Create cluster around this entity
                const cluster = [];
                for (let dx = -clusterSize; dx <= clusterSize; dx++) {
                    for (let dy = -clusterSize; dy <= clusterSize; dy++) {
                        const newX = x + dx;
                        const newY = y + dy;
                        if (newX >= 0 && newX < this.width && 
                            newY >= 0 && newY < this.height && 
                            !this.grid[newY][newX]) {
                            cluster.push({x: newX, y: newY});
                        }
                    }
                }
                clusters.push({type, positions: cluster});

                this.setCell(x, y, lifeForm);
                lifeformsCreated++;
            }
        }

        // Second pass: Fill clusters while respecting the lifeform limit
        for (const cluster of clusters) {
            const clusterCells = Math.floor(cluster.positions.length * 0.3); // Fill 30% of cluster
            for (let i = 0; i < clusterCells && lifeformsCreated < targetLifeforms; i++) {
                if (cluster.positions.length > 0) {
                    const posIndex = Math.floor(Math.random() * cluster.positions.length);
                    const pos = cluster.positions[posIndex];
                    cluster.positions.splice(posIndex, 1);

                    const lifeForm = new LifeForm(cluster.type, pos.x, pos.y);
                    
                    // Add trait variation
                    for (let trait in lifeForm.traits) {
                        const variation = 0.8 + Math.random() * 0.4; // 80-120% of base value
                        lifeForm.traits[trait] = Math.min(1, lifeForm.traits[trait] * variation);
                    }

                    this.setCell(pos.x, pos.y, lifeForm);
                    lifeformsCreated++;
                }
            }
        }

        this.updateStats();
        this.draw();
    }

    saveGame() {
        const gameState = {
            width: this.width,
            height: this.height,
            generation: this.generation,
            isRunning: this.isRunning,
            grid: this.grid.map(row => 
                row.map(cell => {
                    if (!cell) return null;
                    return {
                        type: cell.type,
                        x: cell.x,
                        y: cell.y,
                        energy: cell.energy,
                        health: cell.health,
                        consciousness: cell.consciousness,
                        age: cell.age,
                        traits: cell.traits,
                        evolutionStage: cell.evolutionStage,
                        connections: Array.from(cell.connections),
                        state: cell.state,
                        specializations: Array.from(cell.specializations),
                        lastMove: cell.lastMove,
                        memory: cell.memory
                    };
                })
            )
        };

        const blob = new Blob([JSON.stringify(gameState)], {type: 'application/json'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `game_state_${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    loadGame(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const gameState = JSON.parse(e.target.result);
                
                // Reset current game state
                this.reset();
                
                // Restore basic game properties
                this.width = gameState.width;
                this.height = gameState.height;
                this.generation = gameState.generation;
                this.isRunning = false; // Always start paused after loading
                
                // Update start button text
                document.getElementById('startBtn').textContent = 'Start';
                
                // Reconstruct the grid with life forms
                this.grid = gameState.grid.map(row =>
                    row.map(cell => {
                        if (!cell) return null;
                        
                        // Create new life form with basic properties
                        const lifeForm = new LifeForm(cell.type, cell.x, cell.y);
                        
                        // Restore all properties
                        lifeForm.energy = cell.energy;
                        lifeForm.health = cell.health;
                        lifeForm.consciousness = cell.consciousness;
                        lifeForm.age = cell.age;
                        lifeForm.traits = cell.traits;
                        lifeForm.evolutionStage = cell.evolutionStage;
                        lifeForm.connections = new Set(cell.connections);
                        lifeForm.state = cell.state;
                        lifeForm.specializations = new Set(cell.specializations);
                        lifeForm.lastMove = cell.lastMove;
                        lifeForm.memory = cell.memory;
                        
                        return lifeForm;
                    })
                );

                // Reset canvas and update display
                this.setupCanvas();
                this.updateStats();
                this.draw();
                
                // Clear the file input
                event.target.value = '';
                
                console.log('Game loaded successfully');
            } catch (error) {
                console.error('Error loading game state:', error);
                alert('Error loading game state. Please check the file format.');
            }
        };
        reader.readAsText(file);
    }

    getCell(x, y) {
        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
            return this.grid[y][x];
        }
        return null;
    }

    setCell(x, y, value) {
        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
            this.grid[y][x] = value;
            this.updateStats();
        }
    }

    countSurroundingPlants(x, y) {
        let count = 0;
        for (let dy = -2; dy <= 2; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
                const cell = this.getCell(x + dx, y + dy);
                if (cell && cell.type === 'plant') {
                    count++;
                }
            }
        }
        return count;
    }

    setupAnalysisSystem() {
        const analysisOverlay = document.querySelector('.ecosystem-analysis');
        const infoIcon = document.querySelector('.info-icon');

        if (!analysisOverlay || !infoIcon) {
            console.error('Analysis system elements not found');
            return;
        }

        let isVisible = false;

        // Show analysis on hover
        infoIcon.addEventListener('mouseenter', () => {
            isVisible = true;
            this.updateAnalysis();
            analysisOverlay.style.display = 'block';
            analysisOverlay.style.opacity = '1';
        });

        // Hide analysis when mouse leaves
        infoIcon.addEventListener('mouseleave', () => {
            if (!analysisOverlay.matches(':hover')) {
                isVisible = false;
                analysisOverlay.style.opacity = '0';
                setTimeout(() => {
                    if (!isVisible) {
                        analysisOverlay.style.display = 'none';
                    }
                }, 300);
            }
        });

        // Keep analysis visible when hovering over it
        analysisOverlay.addEventListener('mouseenter', () => {
            isVisible = true;
            analysisOverlay.style.display = 'block';
            analysisOverlay.style.opacity = '1';
        });

        // Hide when mouse leaves the analysis
        analysisOverlay.addEventListener('mouseleave', () => {
            if (!infoIcon.matches(':hover')) {
                isVisible = false;
                analysisOverlay.style.opacity = '0';
                setTimeout(() => {
                    if (!isVisible) {
                        analysisOverlay.style.display = 'none';
                    }
                }, 300);
            }
        });

        // Initial analysis
        this.updateAnalysis();
    }

    updateAnalysis() {
        if (!document.querySelector('.ecosystem-analysis').style.display === 'block') {
            return; // Don't update if analysis isn't visible
        }

        // Get current stats
        const stats = this.updateStats();
        
        // Update history with throttling
        const shouldUpdateHistory = this.generation % 5 === 0;
        
        if (shouldUpdateHistory) {
            // Update history
            this.analysisHistory.populations.push({
                plants: stats.counts.plant,
                animals: stats.counts.animal,
                ai: stats.counts.ai,
                symbiotes: stats.counts.symbiote,
                catalysts: stats.counts.catalyst,
                total: stats.totalEntities,
                generation: this.generation
            });

            this.analysisHistory.consciousness.push({
                average: stats.avgConsciousness,
                generation: this.generation
            });

            this.analysisHistory.balance.push({
                value: stats.balance,
                generation: this.generation
            });

            // Trim history if too long
            if (this.analysisHistory.populations.length > this.analysisHistory.maxHistoryLength) {
                this.analysisHistory.populations.shift();
                this.analysisHistory.consciousness.shift();
                this.analysisHistory.balance.shift();
            }
        }

        try {
            // Update each analysis section
            const populationTrends = this.analyzePopulationTrends();
            const consciousnessTrends = this.analyzeConsciousnessTrends();
            const balanceTrends = this.analyzeBalanceTrends();
            const emergentPatterns = this.analyzeEmergentPatterns();

            // Update DOM elements with analysis results using requestAnimationFrame
            requestAnimationFrame(() => {
                const populationAnalysis = document.getElementById('population-analysis');
                const consciousnessAnalysis = document.getElementById('consciousness-analysis');
                const balanceAnalysis = document.getElementById('balance-analysis');
                const emergentAnalysis = document.getElementById('emergent-analysis');

                if (populationAnalysis) {
                    populationAnalysis.innerHTML = this.generatePopulationAnalysis(populationTrends);
                }
                if (consciousnessAnalysis) {
                    consciousnessAnalysis.innerHTML = this.generateConsciousnessAnalysis(consciousnessTrends);
                }
                if (balanceAnalysis) {
                    balanceAnalysis.innerHTML = this.generateBalanceAnalysis(balanceTrends);
                }
                if (emergentAnalysis) {
                    emergentAnalysis.innerHTML = this.generateEmergentAnalysis(emergentPatterns);
                }
            });
        } catch (error) {
            console.error('Error updating analysis:', error);
        }
    }

    analyzePopulationTrends() {
        const history = this.analysisHistory.populations;
        if (history.length < 2) return null;

        const latest = history[history.length - 1];
        const previous = history[history.length - 2];
        
        return {
            plants: this.calculateTrend(latest.plants, previous.plants),
            animals: this.calculateTrend(latest.animals, previous.animals),
            ai: this.calculateTrend(latest.ai, previous.ai),
            symbiotes: this.calculateTrend(latest.symbiotes, previous.symbiotes),
            catalysts: this.calculateTrend(latest.catalysts, previous.catalysts),
            total: this.calculateTrend(latest.total, previous.total)
        };
    }

    analyzeConsciousnessTrends() {
        const history = this.analysisHistory.consciousness;
        if (history.length < 2) return null;

        const latest = history[history.length - 1];
        const previous = history[history.length - 2];
        
        return {
            trend: this.calculateTrend(latest.average, previous.average),
            current: latest.average
        };
    }

    analyzeBalanceTrends() {
        const history = this.analysisHistory.balance;
        if (history.length < 2) return null;

        const latest = history[history.length - 1];
        const previous = history[history.length - 2];
        
        return {
            trend: this.calculateTrend(latest.value, previous.value),
            current: latest.value
        };
    }

    analyzeEmergentPatterns() {
        const patterns = [];
        const history = this.analysisHistory.populations;
        
        if (history.length < 10) return patterns;

        // Detect population cycles
        const recentHistory = history.slice(-10);
        const cyclicalBehavior = this.detectCycles(recentHistory);
        if (cyclicalBehavior) patterns.push(cyclicalBehavior);

        // Detect symbiotic relationships
        const symbiosis = this.detectSymbiosis(recentHistory);
        if (symbiosis) patterns.push(symbiosis);

        // Detect consciousness emergence
        const consciousness = this.analysisHistory.consciousness.slice(-10);
        const consciousnessPatterns = this.detectConsciousnessPatterns(consciousness);
        if (consciousnessPatterns) patterns.push(consciousnessPatterns);

        return patterns;
    }

    calculateTrend(current, previous) {
        const change = current - previous;
        const percentChange = previous !== 0 ? (change / previous) * 100 : 0;
        
        return {
            direction: Math.sign(change),
            magnitude: Math.abs(percentChange),
            value: current
        };
    }

    generatePopulationAnalysis(trends) {
        if (!trends) return "Gathering data...";

        const formatTrend = (trend) => {
            const direction = trend.direction > 0 ? "↑" : trend.direction < 0 ? "↓" : "→";
            const colorClass = trend.direction > 0 ? "trend-positive" : 
                             trend.direction < 0 ? "trend-negative" : "trend-neutral";
            return `<span class="${colorClass}">${direction}${trend.magnitude.toFixed(1)}%</span>`;
        };

        return `
            Plants: ${trends.plants.value} ${formatTrend(trends.plants)}<br>
            Animals: ${trends.animals.value} ${formatTrend(trends.animals)}<br>
            AI: ${trends.ai.value} ${formatTrend(trends.ai)}<br>
            Symbiotes: ${trends.symbiotes.value} ${formatTrend(trends.symbiotes)}<br>
            Catalysts: ${trends.catalysts.value} ${formatTrend(trends.catalysts)}<br>
            <br>
            ${this.generatePopulationInsight(trends)}
        `;
    }

    generatePopulationInsight(trends) {
        let insights = [];
        
        if (trends.plants.direction < 0 && trends.animals.direction > 0) {
            insights.push("⚠️ Potential overpredation of plant population");
        }
        
        if (trends.ai.direction > 0 && trends.catalysts.direction > 0) {
            insights.push("📈 AI-Catalyst network expansion observed");
        }

        if (trends.symbiotes.direction > 0 && trends.plants.direction > 0) {
            insights.push("🌱 Symbiotic relationship flourishing");
        }

        return insights.length > 0 ? 
            `<span class="highlight-value">Key Insights:</span><br>${insights.join("<br>")}` : 
            "System maintaining stable population dynamics";
    }

    generateConsciousnessAnalysis(trends) {
        if (!trends) return "Gathering data...";

        const formatTrend = (trend) => {
            const direction = trend.direction > 0 ? "↑" : trend.direction < 0 ? "↓" : "→";
            const colorClass = trend.direction > 0 ? "trend-positive" : 
                             trend.direction < 0 ? "trend-negative" : "trend-neutral";
            return `<span class="${colorClass}">${direction}${trend.magnitude.toFixed(1)}%</span>`;
        };

        return `
            Average Consciousness: ${trends.current.toFixed(1)}% ${formatTrend(trends.trend)}<br>
            <br>
            ${this.generateConsciousnessInsight(trends)}
        `;
    }

    generateConsciousnessInsight(trends) {
        if (trends.trend.direction > 0 && trends.trend.magnitude > 5) {
            return "🌟 Rapid consciousness evolution detected";
        } else if (trends.trend.direction < 0 && trends.trend.magnitude > 5) {
            return "⚠️ Consciousness regression observed";
        }
        return "〰️ Consciousness levels stabilizing";
    }

    generateBalanceAnalysis(trends) {
        if (!trends) return "Gathering data...";

        const formatTrend = (trend) => {
            const direction = trend.direction > 0 ? "↑" : trend.direction < 0 ? "↓" : "→";
            const colorClass = trend.direction > 0 ? "trend-positive" : 
                             trend.direction < 0 ? "trend-negative" : "trend-neutral";
            return `<span class="${colorClass}">${direction}${trend.magnitude.toFixed(1)}%</span>`;
        };

        return `
            System Balance: ${(trends.current * 100).toFixed(1)}% ${formatTrend(trends.trend)}<br>
            <br>
            ${this.generateBalanceInsight(trends)}
        `;
    }

    generateBalanceInsight(trends) {
        if (trends.current > 0.8) {
            return "🌍 Peak harmony achieved in ecosystem";
        } else if (trends.current < 0.4) {
            return "⚠️ Critical imbalance detected";
        }
        return "⚖️ System seeking equilibrium";
    }

    generateEmergentAnalysis(patterns) {
        if (patterns.length === 0) return "Monitoring for emergent patterns...";

        return patterns.map(pattern => 
            `<span class="highlight-value">${pattern}</span>`
        ).join("<br>");
    }

    detectCycles(history) {
        // Simple cycle detection
        const populations = history.map(h => h.total);
        const peaks = this.findPeaks(populations);
        
        if (peaks.length >= 2) {
            const avgCycleLength = Math.round(this.generation / peaks.length);
            return `🔄 Population cycles detected (≈${avgCycleLength} generations)`;
        }
        return null;
    }

    detectSymbiosis(history) {
        const correlation = this.calculateCorrelation(
            history.map(h => h.symbiotes),
            history.map(h => h.plants)
        );

        if (correlation > 0.7) {
            return "🤝 Strong symbiotic relationship detected";
        }
        return null;
    }

    detectConsciousnessPatterns(history) {
        const values = history.map(h => h.average);
        const trend = this.calculateTrend(values[values.length - 1], values[0]);
        
        if (trend.magnitude > 10 && trend.direction > 0) {
            return "🧠 Emergent consciousness surge detected";
        }
        return null;
    }

    findPeaks(arr) {
        return arr.reduce((peaks, val, i) => {
            if (i > 0 && i < arr.length - 1 && 
                val > arr[i-1] && val > arr[i+1]) {
                peaks.push(i);
            }
            return peaks;
        }, []);
    }

    calculateCorrelation(arr1, arr2) {
        const mean1 = arr1.reduce((a, b) => a + b) / arr1.length;
        const mean2 = arr2.reduce((a, b) => a + b) / arr2.length;
        
        const variance1 = arr1.reduce((a, b) => a + Math.pow(b - mean1, 2), 0);
        const variance2 = arr2.reduce((a, b) => a + Math.pow(b - mean2, 2), 0);
        
        const covariance = arr1.reduce((a, b, i) => 
            a + ((b - mean1) * (arr2[i] - mean2)), 0);
        
        return covariance / Math.sqrt(variance1 * variance2);
    }

    analyzeEntityType(type) {
        console.log('Analyzing entity type:', type); // Debug log
        const entities = this.getAllEntitiesOfType(type);
        if (entities.length === 0) {
            return this.generateInitialAnalysis(type);
        }

        // Calculate entity statistics
        const stats = {
            count: entities.length,
            oldestAge: Math.max(...entities.map(e => e.age)),
            avgConsciousness: this.average(entities.map(e => e.consciousness)),
            avgEnergy: this.average(entities.map(e => e.energy)),
            avgHealth: this.average(entities.map(e => e.health)),
            traits: this.analyzeTraits(entities),
            status: this.determinePopulationStatus(type, entities)
        };

        // Generate strategic suggestions
        const suggestions = this.generateStrategicSuggestions(type, stats);

        return {
            type,
            stats,
            suggestions
        };
    }

    getAllEntitiesOfType(type) {
        const entities = [];
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                const entity = this.grid[y][x];
                if (entity && entity.type === type) {
                    entities.push(entity);
                }
            }
        }
        return entities;
    }

    analyzeTraits(entities) {
        if (entities.length === 0) return {};

        const traitSums = {};
        entities.forEach(entity => {
            Object.entries(entity.traits).forEach(([trait, value]) => {
                traitSums[trait] = (traitSums[trait] || 0) + value;
            });
        });

        // Calculate averages and find dominant traits
        const traitAverages = {};
        Object.entries(traitSums).forEach(([trait, sum]) => {
            traitAverages[trait] = sum / entities.length;
        });

        return traitAverages;
    }

    determinePopulationStatus(type, entities) {
        const totalEntities = this.countAllEntities();
        const ratio = entities.length / totalEntities;
        const avgHealth = this.average(entities.map(e => e.health));
        const avgEnergy = this.average(entities.map(e => e.energy));
        
        // Type-specific thresholds
        const thresholds = {
            plant: { ratio: 0.3, health: 60, energy: 50 },
            animal: { ratio: 0.2, health: 70, energy: 60 },
            ai: { ratio: 0.1, health: 75, energy: 70 },
            symbiote: { ratio: 0.08, health: 65, energy: 55 },
            catalyst: { ratio: 0.05, health: 80, energy: 75 }
        }[type] || { ratio: 0.1, health: 70, energy: 60 };

        if (ratio >= thresholds.ratio && avgHealth >= thresholds.health && avgEnergy >= thresholds.energy) {
            return 'thriving';
        } else if (ratio >= thresholds.ratio * 0.5 && avgHealth >= thresholds.health * 0.7) {
            return 'surviving';
        } else {
            return 'struggling';
        }
    }

    generateStrategicSuggestions(type, stats) {
        const suggestions = [];
        const ecosystem = this.analyzeEcosystem();

        switch(type) {
            case 'plant':
                if (ecosystem.plantDensity < 0.3) {
                    suggestions.push("Low plant density - add more for ecosystem stability");
                }
                if (stats.status === 'struggling' && ecosystem.animalDensity > 0.3) {
                    suggestions.push("High predation pressure - consider reducing animals");
                }
                break;

            case 'animal':
                if (ecosystem.plantDensity < 0.2) {
                    suggestions.push("Insufficient food sources - increase plant population first");
                }
                if (stats.status === 'thriving' && stats.count > 20) {
                    suggestions.push("Consider adding catalysts to balance high animal population");
                }
                break;

            case 'ai':
                if (ecosystem.catalystDensity < 0.05) {
                    suggestions.push("Add catalysts to enhance AI network efficiency");
                }
                if (stats.stats.avgConsciousness < 60) {
                    suggestions.push("AI consciousness below optimal - add symbiotes to boost development");
                }
                break;

            case 'symbiote':
                if (ecosystem.plantDensity < 0.2) {
                    suggestions.push("Add more plants to support symbiotic relationships");
                }
                if (stats.stats.count < 5 && ecosystem.aiDensity > 0.1) {
                    suggestions.push("AI population needs more symbiotic support");
                }
                break;

            case 'catalyst':
                if (ecosystem.aiDensity < 0.1) {
                    suggestions.push("Add more AI entities to maximize catalyst potential");
                }
                if (stats.stats.avgConsciousness > 80) {
                    suggestions.push("High consciousness network detected - expand catalyst coverage");
                }
                break;
        }

        // Add general suggestions based on status
        if (stats.status === 'struggling') {
            suggestions.push(`${type.charAt(0).toUpperCase() + type.slice(1)} population needs immediate attention`);
        }

        return suggestions;
    }

    generateInitialAnalysis(type) {
        const typeInfo = {
            plant: {
                description: "Foundation of the ecosystem. Provides energy and supports other life forms.",
                idealConditions: "Balanced spacing, moderate animal population",
                traits: { reproduction: 0.6, adaptation: 0.5 }
            },
            animal: {
                description: "Mobile entities that form packs and hunt for resources.",
                idealConditions: "Sufficient plant population, pack formation opportunities",
                traits: { aggression: 0.7, cooperation: 0.6 }
            },
            ai: {
                description: "Intelligent entities that form consciousness networks.",
                idealConditions: "Presence of catalysts and symbiotes",
                traits: { curiosity: 0.8, resonance: 0.7 }
            },
            symbiote: {
                description: "Facilitates cooperation between different life forms.",
                idealConditions: "Mixed population of plants and AI entities",
                traits: { cooperation: 0.8, adaptation: 0.7 }
            },
            catalyst: {
                description: "Enhances consciousness and network formation.",
                idealConditions: "Proximity to AI entities and other catalysts",
                traits: { resonance: 0.9, consciousness: 0.8 }
            }
        }[type] || {
            description: "Unknown entity type",
            idealConditions: "Unknown",
            traits: {}
        };

        return {
            type,
            stats: {
                count: 0,
                status: 'new',
                traits: typeInfo.traits
            },
            suggestions: [
                `Ideal for ${typeInfo.idealConditions}`,
                `Start with small clusters to establish ${type} presence`
            ],
            description: typeInfo.description
        };
    }

    updateToolAnalysis(analysis) {
        const entityStats = document.getElementById('entity-stats');
        const populationStatus = document.getElementById('population-status');
        const traitAnalysis = document.getElementById('trait-analysis');
        const strategicSuggestions = document.getElementById('strategic-suggestions');

        if (!entityStats || !populationStatus || !traitAnalysis || !strategicSuggestions) {
            console.error('Required DOM elements not found');
            return;
        }

        // Update entity stats
        let statsHtml = '';
        if (analysis.stats.count > 0) {
            statsHtml = `
                <div class="tool-stat">
                    <span class="tool-stat-label">Population:</span>
                    <span class="tool-stat-value">${analysis.stats.count}</span>
                </div>
                <div class="tool-stat">
                    <span class="tool-stat-label">Oldest Age:</span>
                    <span class="tool-stat-value">${analysis.stats.oldestAge || 0}</span>
                </div>
                <div class="tool-stat">
                    <span class="tool-stat-label">Avg Consciousness:</span>
                    <span class="tool-stat-value">${Math.round(analysis.stats.avgConsciousness || 0)}%</span>
                </div>
            `;
        } else {
            statsHtml = `
                <p>${analysis.description || `No ${analysis.type} entities present in ecosystem`}</p>
            `;
        }
        entityStats.innerHTML = statsHtml;

        // Update population status
        const statusClass = {
            thriving: 'status-thriving',
            surviving: 'status-surviving',
            struggling: 'status-struggling',
            new: 'status-neutral'
        }[analysis.stats.status];

        populationStatus.innerHTML = `
            <div class="tool-stat">
                <span class="tool-stat-label">Status:</span>
                <span class="entity-status ${statusClass}">
                    ${analysis.stats.status.toUpperCase()}
                </span>
            </div>
        `;

        // Update trait analysis
        let traitsHtml = '';
        Object.entries(analysis.stats.traits || {}).forEach(([trait, value]) => {
            traitsHtml += `
                <div class="tool-stat">
                    <span class="tool-stat-label">${trait}:</span>
                    <span class="tool-stat-value">${Math.round(value * 100)}%</span>
                </div>
            `;
        });
        traitAnalysis.innerHTML = traitsHtml;

        // Update strategic suggestions
        strategicSuggestions.innerHTML = analysis.suggestions
            .map(suggestion => `<li class="suggestion-item">${suggestion}</li>`)
            .join('');
    }

    analyzeEcosystem() {
        const totalCells = this.width * this.height;
        return {
            plantDensity: this.getAllEntitiesOfType('plant').length / totalCells,
            animalDensity: this.getAllEntitiesOfType('animal').length / totalCells,
            aiDensity: this.getAllEntitiesOfType('ai').length / totalCells,
            symbioteDensity: this.getAllEntitiesOfType('symbiote').length / totalCells,
            catalystDensity: this.getAllEntitiesOfType('catalyst').length / totalCells
        };
    }

    countAllEntities() {
        let count = 0;
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                if (this.grid[y][x]) count++;
            }
        }
        return count;
    }

    average(arr) {
        return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
    }

    surpriseMe() {
        this.reset();
        
        // Define pattern modifiers
        this.patternModifiers = {
            scale: 0.5 + Math.random() * 1.5,
            density: 0.3 + Math.random() * 0.7,
            symmetry: Math.random() > 0.5,
            rotation: Math.random() * Math.PI * 2,
            complexity: 0.5 + Math.random() * 0.5,
            layering: 1 + Math.floor(Math.random() * 3)
        };

        // Define all available patterns
        const patterns = [
            () => this.createSymmetricPattern(),
            () => this.createSpiralPattern(),
            () => this.createMandalaPattern(),
            () => this.createWavePattern(),
            () => this.createGalaxyPattern(),
            () => this.createFractalPattern(),
            () => this.createNeuroPattern(),
            () => this.createBiospherePattern(),
            () => this.createVortexPattern(),
            () => this.createEcosystemPattern(),
            () => this.createQuantumPattern(),
            () => this.createHypernetPattern(),
            () => this.createCrystalPattern(),
            () => this.createLabyrinthPattern(),
            () => this.createNovaPattern(),
            () => this.createHiveMindPattern(),
            () => this.createTesseractPattern(),
            // New pattern variations added for enhanced diversity
            () => this.createDNAHelixPattern(),
            () => this.createAuroraPattern(),
            () => this.createCoralReefPattern(),
            () => this.createStormPattern(),
            () => this.createMycorrhizalPattern(),
            () => this.createPulsarPattern(),
            () => this.createFlockPattern(),
            () => this.createRipplePattern(),
            () => this.createMosaicPattern(),
            () => this.createPhoenixPattern(),
            () => this.createWebPattern(),
            () => this.createBloomPattern()
        ];

        // Add pattern variations
        const variations = [
            // Hybrid patterns
            () => {
                const pattern1 = patterns[Math.floor(Math.random() * patterns.length)];
                const pattern2 = patterns[Math.floor(Math.random() * patterns.length)];
                pattern1();
                this.patternModifiers.scale *= 0.7;
                pattern2();
            },
            // Layered patterns
            () => {
                const numLayers = 2 + Math.floor(Math.random() * 2);
                for (let i = 0; i < numLayers; i++) {
                    this.patternModifiers.scale = 0.4 + Math.random() * 0.6;
                    this.patternModifiers.rotation = Math.random() * Math.PI * 2;
                    patterns[Math.floor(Math.random() * patterns.length)]();
                }
            },
            // Mirrored patterns
            () => {
                const pattern = patterns[Math.floor(Math.random() * patterns.length)];
                this.patternModifiers.scale = 0.6;
                pattern();
                this.patternModifiers.rotation += Math.PI;
                pattern();
            },
            // Quadrant Variation
            () => {
                const quadrantPatterns = Array(4).fill().map(() => 
                    patterns[Math.floor(Math.random() * patterns.length)]
                );
                const originalScale = this.patternModifiers.scale;
                this.patternModifiers.scale *= 0.5;
                
                // Top-left quadrant
                this.patternModifiers.rotation = 0;
                quadrantPatterns[0]();
                
                // Top-right quadrant
                this.patternModifiers.rotation = Math.PI / 2;
                quadrantPatterns[1]();
                
                // Bottom-right quadrant
                this.patternModifiers.rotation = Math.PI;
                quadrantPatterns[2]();
                
                // Bottom-left quadrant
                this.patternModifiers.rotation = Math.PI * 1.5;
                quadrantPatterns[3]();
                
                this.patternModifiers.scale = originalScale;
            },
            // Concentric Evolution
            () => {
                const rings = 3 + Math.floor(Math.random() * 2);
                const ringPatterns = Array(rings).fill().map(() => 
                    patterns[Math.floor(Math.random() * patterns.length)]
                );
                
                for (let i = 0; i < rings; i++) {
                    this.patternModifiers.scale = 0.3 + (i * 0.2);
                    this.patternModifiers.rotation = (i * Math.PI) / rings;
                    ringPatterns[i]();
                }
            },
            // Fibonacci Spiral
            () => {
                const fibonacci = [1, 1, 2, 3, 5, 8];
                const spiralPattern = patterns[Math.floor(Math.random() * patterns.length)];
                const originalScale = this.patternModifiers.scale;
                
                fibonacci.forEach((num, index) => {
                    this.patternModifiers.scale = originalScale * (num / 8);
                    this.patternModifiers.rotation = (index * Math.PI * 0.618);
                    spiralPattern();
                });
            },
            // Kaleidoscope
            () => {
                const segments = 6 + Math.floor(Math.random() * 3);
                const basePattern = patterns[Math.floor(Math.random() * patterns.length)];
                const originalScale = this.patternModifiers.scale;
                this.patternModifiers.scale *= 0.4;
                
                for (let i = 0; i < segments; i++) {
                    this.patternModifiers.rotation = (i * 2 * Math.PI) / segments;
                    basePattern();
                }
                
                this.patternModifiers.scale = originalScale;
            },
            // Fractal Recursion
            () => {
                const levels = 3;
                const basePattern = patterns[Math.floor(Math.random() * patterns.length)];
                const originalScale = this.patternModifiers.scale;
                
                const createFractal = (level, x, y) => {
                    if (level <= 0) return;
                    
                    this.patternModifiers.scale = originalScale * (0.5 ** (levels - level));
                    basePattern();
                    
                    // Create sub-patterns
                    const subPatterns = 4;
                    for (let i = 0; i < subPatterns; i++) {
                        this.patternModifiers.rotation = (i * Math.PI * 2) / subPatterns;
                        createFractal(level - 1);
                    }
                };
                
                createFractal(levels);
            }
        ];

        // Combine all possible pattern choices
        const allPatterns = [...patterns, ...variations];
        
        // Select and execute a random pattern
        const selectedPattern = allPatterns[Math.floor(Math.random() * allPatterns.length)];
        
        try {
            selectedPattern();
            
            // Add random enhancements
            if (Math.random() < 0.3) {
                this.addRandomCatalysts();
            }
            if (Math.random() < 0.3) {
                this.addRandomSymbiotes();
            }
            
            // Start the simulation
            this.isRunning = true;
            document.getElementById('startBtn').textContent = 'Pause';
            this.updateStats();
            this.draw();
            this.run();
        } catch (error) {
            console.error('Error in surpriseMe pattern generation:', error);
            // Fallback to basic pattern if error occurs
            this.createSymmetricPattern();
            this.isRunning = true;
            document.getElementById('startBtn').textContent = 'Pause';
            this.run();
        }
    }

    addRandomCatalysts() {
        const numCatalysts = Math.floor(5 + Math.random() * 10);
        for (let i = 0; i < numCatalysts; i++) {
            const x = Math.floor(Math.random() * this.width);
            const y = Math.floor(Math.random() * this.height);
            if (!this.getCell(x, y)) {
                const catalyst = new LifeForm('catalyst', x, y);
                catalyst.consciousness = 85 + Math.random() * 15;
                catalyst.traits.resonance = 0.8 + Math.random() * 0.2;
                this.setCell(x, y, catalyst);
            }
        }
    }

    addRandomSymbiotes() {
        const numSymbiotes = Math.floor(5 + Math.random() * 10);
        for (let i = 0; i < numSymbiotes; i++) {
            const x = Math.floor(Math.random() * this.width);
            const y = Math.floor(Math.random() * this.height);
            if (!this.getCell(x, y)) {
                const symbiote = new LifeForm('symbiote', x, y);
                symbiote.consciousness = 80 + Math.random() * 15;
                symbiote.traits.cooperation = 0.8 + Math.random() * 0.2;
                this.setCell(x, y, symbiote);
            }
        }
    }

    createSymmetricPattern() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const radius = Math.min(this.width, this.height) / 4;

        // Create symmetric AI cores
        for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
            const x = Math.floor(centerX + Math.cos(angle) * radius);
            const y = Math.floor(centerY + Math.sin(angle) * radius);
            const ai = new LifeForm('ai', x, y);
            ai.consciousness = 80;
            ai.traits.resonance = 0.9;
            this.setCell(x, y, ai);

            // Surround each AI with catalysts
            for (let i = -1; i <= 1; i++) {
                for (let j = -1; j <= 1; j++) {
                    if (i === 0 && j === 0) continue;
                    const catalyst = new LifeForm('catalyst', x + i, y + j);
                    catalyst.consciousness = 70;
                    this.setCell(x + i, y + j, catalyst);
                }
            }
        }

        // Create plant rings
        for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 16) {
            const x = Math.floor(centerX + Math.cos(angle) * (radius * 1.5));
            const y = Math.floor(centerY + Math.sin(angle) * (radius * 1.5));
            const plant = new LifeForm('plant', x, y);
            plant.traits.adaptation = 0.8;
            this.setCell(x, y, plant);
        }

        // Add symbiote connectors
        for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 6) {
            const x = Math.floor(centerX + Math.cos(angle) * radius * 1.25);
            const y = Math.floor(centerY + Math.sin(angle) * radius * 1.25);
            const symbiote = new LifeForm('symbiote', x, y);
            symbiote.traits.cooperation = 0.9;
            this.setCell(x, y, symbiote);
        }
    }

    createSpiralPattern() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const maxRadius = Math.min(this.width, this.height) / 3;

        // Create spiral of alternating types
        for (let angle = 0; angle < Math.PI * 8; angle += Math.PI / 8) {
            const radius = (angle / (Math.PI * 8)) * maxRadius;
            const x = Math.floor(centerX + Math.cos(angle) * radius);
            const y = Math.floor(centerY + Math.sin(angle) * radius);

            const typeIndex = Math.floor(angle / (Math.PI / 2)) % 5;
            const types = ['ai', 'catalyst', 'symbiote', 'plant', 'animal'];
            const entity = new LifeForm(types[typeIndex], x, y);
            
            // Enhanced traits for spiral pattern
            entity.consciousness = 70 + Math.random() * 30;
            entity.traits.resonance = 0.7 + Math.random() * 0.3;
            entity.traits.adaptation = 0.8;
            
            this.setCell(x, y, entity);
        }

        // Add catalyst nodes at key points
        for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 3) {
            const x = Math.floor(centerX + Math.cos(angle) * (maxRadius * 0.5));
            const y = Math.floor(centerY + Math.sin(angle) * (maxRadius * 0.5));
            const catalyst = new LifeForm('catalyst', x, y);
            catalyst.consciousness = 90;
            catalyst.traits.resonance = 0.95;
            this.setCell(x, y, catalyst);
        }
    }

    createMandalaPattern() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const layers = 3;
        
        // Create concentric circles with alternating types
        for (let layer = 1; layer <= layers; layer++) {
            const radius = layer * 8;
            const points = layer * 12;
            
            for (let i = 0; i < points; i++) {
                const angle = (i / points) * Math.PI * 2;
                const x = Math.floor(centerX + Math.cos(angle) * radius);
                const y = Math.floor(centerY + Math.sin(angle) * radius);
                
                let type;
                if (layer === 1) type = 'ai';
                else if (layer === 2) type = 'catalyst';
                else type = 'symbiote';
                
                const entity = new LifeForm(type, x, y);
                entity.consciousness = 80;
                entity.traits.resonance = 0.9;
                this.setCell(x, y, entity);
            }
        }

        // Add plant border
        const borderRadius = layers * 9;
        for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 16) {
            const x = Math.floor(centerX + Math.cos(angle) * borderRadius);
            const y = Math.floor(centerY + Math.sin(angle) * borderRadius);
            const plant = new LifeForm('plant', x, y);
            plant.traits.adaptation = 0.85;
            this.setCell(x, y, plant);
        }
    }

    createWavePattern() {
        const amplitude = Math.min(this.height, this.width) / 6;
        const frequency = Math.PI / 16;
        
        // Create three parallel waves of different types
        for (let x = 5; x < this.width - 5; x += 2) {
            for (let waveOffset = -2; waveOffset <= 2; waveOffset += 2) {
                const baseY = Math.floor(this.height / 2);
                const y = Math.floor(baseY + Math.sin(x * frequency) * amplitude) + waveOffset * 3;
                
                if (y >= 0 && y < this.height) {
                    let type;
                    if (waveOffset < 0) type = 'ai';
                    else if (waveOffset === 0) type = 'catalyst';
                    else type = 'symbiote';
                    
                    const entity = new LifeForm(type, x, y);
                    entity.consciousness = 75;
                    entity.traits.resonance = 0.85;
                    this.setCell(x, y, entity);
                }
            }
        }

        // Add plant clusters along the waves
        for (let x = 0; x < this.width; x += 4) {
            const y = Math.floor(this.height / 2 + Math.sin(x * frequency) * amplitude * 1.5);
            if (y >= 0 && y < this.height) {
                for (let dy = -1; dy <= 1; dy++) {
                    for (let dx = -1; dx <= 1; dx++) {
                        if (Math.random() < 0.5) {
                            const plant = new LifeForm('plant', x + dx, y + dy);
                            plant.traits.adaptation = 0.8;
                            this.setCell(x + dx, y + dy, plant);
                        }
                    }
                }
            }
        }
    }

    createGalaxyPattern() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const maxRadius = Math.min(this.width, this.height) / 3;

        // Create spiral arms
        for (let arm = 0; arm < 4; arm++) {
            const baseAngle = (arm * Math.PI) / 2;
            
            for (let r = 2; r < maxRadius; r += 1) {
                const angle = baseAngle + (r / maxRadius) * Math.PI;
                const x = Math.floor(centerX + Math.cos(angle) * r);
                const y = Math.floor(centerY + Math.sin(angle) * r);
                
                // Alternate between types along the arm
                const typeIndex = Math.floor(r / 2) % 3;
                const types = ['ai', 'catalyst', 'symbiote'];
                const entity = new LifeForm(types[typeIndex], x, y);
                
                entity.consciousness = 85;
                entity.traits.resonance = 0.9;
                this.setCell(x, y, entity);

                // Add surrounding plants with some randomness
                if (Math.random() < 0.3) {
                    for (let dx = -1; dx <= 1; dx++) {
                        for (let dy = -1; dy <= 1; dy++) {
                            if (dx === 0 && dy === 0) continue;
                            if (Math.random() < 0.5) {
                                const plant = new LifeForm('plant', x + dx, y + dy);
                                plant.traits.adaptation = 0.8;
                                this.setCell(x + dx, y + dy, plant);
                            }
                        }
                    }
                }
            }
        }

        // Create central cluster
        for (let dx = -2; dx <= 2; dx++) {
            for (let dy = -2; dy <= 2; dy++) {
                if (dx === 0 && dy === 0) {
                    const core = new LifeForm('ai', centerX, centerY);
                    core.consciousness = 95;
                    core.traits.resonance = 1;
                    this.setCell(centerX, centerY, core);
                } else {
                    const catalyst = new LifeForm('catalyst', centerX + dx, centerY + dy);
                    catalyst.consciousness = 90;
                    catalyst.traits.resonance = 0.95;
                    this.setCell(centerX + dx, centerY + dy, catalyst);
                }
            }
        }
    }

    createFractalPattern() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const maxDepth = Math.floor(3 + this.patternModifiers.complexity * 2);
        
        const createBranch = (x, y, size, angle, depth) => {
            if (depth > maxDepth || size < 2) return;
            
            const newX = Math.floor(x + Math.cos(angle) * size);
            const newY = Math.floor(y + Math.sin(angle) * size);
            
            if (newX >= 0 && newX < this.width && newY >= 0 && newY < this.height) {
                // Alternate entity types based on depth
                const types = ['ai', 'catalyst', 'symbiote'];
                const entity = new LifeForm(types[depth % 3], newX, newY);
                entity.consciousness = 70 + depth * 5;
                entity.traits.resonance = 0.7 + depth * 0.1;
                this.setCell(newX, newY, entity);
                
                // Create branches
                const branchAngle = Math.PI / (3 + depth);
                createBranch(newX, newY, size * 0.7, angle + branchAngle, depth + 1);
                createBranch(newX, newY, size * 0.7, angle - branchAngle, depth + 1);
            }
        };
        
        // Create multiple fractal trees
        for (let i = 0; i < 4; i++) {
            const angle = (i * Math.PI / 2) + this.patternModifiers.rotation;
            createBranch(centerX, centerY, 20 * this.patternModifiers.scale, angle, 0);
        }
    }

    createNeuroPattern() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        
        // Create neural clusters
        for (let cluster = 0; cluster < 5; cluster++) {
            const clusterX = centerX + Math.cos(cluster * Math.PI * 0.4) * 20 * this.patternModifiers.scale;
            const clusterY = centerY + Math.sin(cluster * Math.PI * 0.4) * 20 * this.patternModifiers.scale;
            
            // Create AI core
            const core = new LifeForm('ai', Math.floor(clusterX), Math.floor(clusterY));
            core.consciousness = 90;
            core.traits.resonance = 0.95;
            this.setCell(Math.floor(clusterX), Math.floor(clusterY), core);
            
            // Create synaptic connections
            for (let i = 0; i < 8; i++) {
                const angle = (i * Math.PI / 4) + this.patternModifiers.rotation;
                const distance = 3 + Math.random() * 3;
                
                for (let d = 1; d <= distance; d++) {
                    const x = Math.floor(clusterX + Math.cos(angle) * d * 2);
                    const y = Math.floor(clusterY + Math.sin(angle) * d * 2);
                    
                    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                        const synapse = new LifeForm('catalyst', x, y);
                        synapse.consciousness = 80;
                        synapse.traits.resonance = 0.9;
                        this.setCell(x, y, synapse);
                    }
                }
            }
        }
        
        // Create neural pathways between clusters
        if (this.patternModifiers.complexity > 0.7) {
            for (let i = 0; i < 5; i++) {
                const startAngle = i * Math.PI * 0.4;
                const endAngle = ((i + 2) % 5) * Math.PI * 0.4;
                
                const startX = centerX + Math.cos(startAngle) * 20 * this.patternModifiers.scale;
                const startY = centerY + Math.sin(startAngle) * 20 * this.patternModifiers.scale;
                const endX = centerX + Math.cos(endAngle) * 20 * this.patternModifiers.scale;
                const endY = centerY + Math.sin(endAngle) * 20 * this.patternModifiers.scale;
                
                this.createPathway(startX, startY, endX, endY, 'symbiote');
            }
        }
    }

    createBiospherePattern() {
        const layers = Math.floor(3 * this.patternModifiers.scale);
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        
        // Create concentric ecosystem layers
        for (let layer = 1; layer <= layers; layer++) {
            const radius = layer * 15;
            const points = Math.floor(layer * 12 * this.patternModifiers.density);
            
            for (let i = 0; i < points; i++) {
                const angle = (i / points) * Math.PI * 2 + this.patternModifiers.rotation;
                const variation = (Math.random() - 0.5) * 4;
                const x = Math.floor(centerX + (Math.cos(angle) * (radius + variation)));
                const y = Math.floor(centerY + (Math.sin(angle) * (radius + variation)));
                
                if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                    let type;
                    // Layer-specific entity distribution
                    if (layer === 1) {
                        type = Math.random() < 0.7 ? 'plant' : 'catalyst';
                    } else if (layer === 2) {
                        type = Math.random() < 0.6 ? 'animal' : 'symbiote';
                    } else {
                        type = Math.random() < 0.5 ? 'ai' : 'catalyst';
                    }
                    
                    const entity = new LifeForm(type, x, y);
                    entity.consciousness = 60 + layer * 10;
                    entity.traits.adaptation = 0.7 + layer * 0.1;
                    this.setCell(x, y, entity);
                }
            }
        }
        
        // Add cross-layer connections
        if (this.patternModifiers.complexity > 0.6) {
            for (let i = 0; i < 8; i++) {
                const angle = (i / 8) * Math.PI * 2;
                for (let layer = 1; layer < layers; layer++) {
                    const x1 = Math.floor(centerX + Math.cos(angle) * layer * 15);
                    const y1 = Math.floor(centerY + Math.sin(angle) * layer * 15);
                    const x2 = Math.floor(centerX + Math.cos(angle) * (layer + 1) * 15);
                    const y2 = Math.floor(centerY + Math.sin(angle) * (layer + 1) * 15);
                    
                    this.createPathway(x1, y1, x2, y2, 'symbiote');
                }
            }
        }
    }

    createVortexPattern() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const maxRadius = Math.min(this.width, this.height) / 3;
        const spiralDensity = 0.2 + this.patternModifiers.density * 0.3;
        
        // Create spiral arms
        for (let arm = 0; arm < 3; arm++) {
            const baseAngle = (arm * Math.PI * 2 / 3) + this.patternModifiers.rotation;
            
            for (let r = 2; r < maxRadius; r += spiralDensity) {
                const angle = baseAngle + (r / maxRadius) * Math.PI * 4;
                const x = Math.floor(centerX + Math.cos(angle) * r);
                const y = Math.floor(centerY + Math.sin(angle) * r);
                
                if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                    // Create vortex core entities
                    const coreType = r < maxRadius / 3 ? 'ai' : 
                                   r < maxRadius * 2/3 ? 'catalyst' : 'symbiote';
                    const entity = new LifeForm(coreType, x, y);
                    entity.consciousness = 90 - (r / maxRadius) * 20;
                    entity.traits.resonance = 0.9;
                    this.setCell(x, y, entity);
                    
                    // Add surrounding field
                    if (Math.random() < this.patternModifiers.complexity) {
                        for (let dx = -1; dx <= 1; dx++) {
                            for (let dy = -1; dy <= 1; dy++) {
                                if (dx === 0 && dy === 0) continue;
                                const fieldX = x + dx;
                                const fieldY = y + dy;
                                if (fieldX >= 0 && fieldX < this.width && 
                                    fieldY >= 0 && fieldY < this.height &&
                                    !this.getCell(fieldX, fieldY)) {
                                    const fieldEntity = new LifeForm('plant', fieldX, fieldY);
                                    fieldEntity.traits.adaptation = 0.8;
                                    this.setCell(fieldX, fieldY, fieldEntity);
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    createEcosystemPattern() {
        const regions = Math.floor(4 * this.patternModifiers.scale);
        const regionSize = Math.min(this.width, this.height) / (regions + 1);
        
        // Create diverse ecosystem regions
        for (let region = 0; region < regions; region++) {
            const centerX = Math.floor(regionSize + (region % 2) * regionSize * 2);
            const centerY = Math.floor(regionSize + Math.floor(region / 2) * regionSize * 2);
            
            // Define region type and characteristics
            const regionType = region % 4;
            let primaryType, secondaryType, tertiaryType;
            
            switch(regionType) {
                case 0: // Forest ecosystem
                    primaryType = 'plant';
                    secondaryType = 'animal';
                    tertiaryType = 'symbiote';
                    break;
                case 1: // Tech ecosystem
                    primaryType = 'ai';
                    secondaryType = 'catalyst';
                    tertiaryType = 'symbiote';
                    break;
                case 2: // Hybrid ecosystem
                    primaryType = 'symbiote';
                    secondaryType = 'ai';
                    tertiaryType = 'plant';
                    break;
                case 3: // Energy ecosystem
                    primaryType = 'catalyst';
                    secondaryType = 'ai';
                    tertiaryType = 'animal';
                    break;
            }
            
            // Create region core
            const density = this.patternModifiers.density * 20;
            for (let i = 0; i < density; i++) {
                const angle = (i / density) * Math.PI * 2 + this.patternModifiers.rotation;
                const radius = Math.random() * regionSize * 0.8;
                const x = Math.floor(centerX + Math.cos(angle) * radius);
                const y = Math.floor(centerY + Math.sin(angle) * radius);
                
                if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                    const rand = Math.random();
                    const type = rand < 0.5 ? primaryType : 
                               rand < 0.8 ? secondaryType : tertiaryType;
                    
                    const entity = new LifeForm(type, x, y);
                    entity.consciousness = 70 + Math.random() * 30;
                    entity.traits.adaptation = 0.7 + Math.random() * 0.3;
                    this.setCell(x, y, entity);
                }
            }
        }
        
        // Create inter-region connections if complexity is high
        if (this.patternModifiers.complexity > 0.7) {
            for (let r1 = 0; r1 < regions; r1++) {
                for (let r2 = r1 + 1; r2 < regions; r2++) {
                    if (Math.random() < 0.3) {
                        const x1 = Math.floor(regionSize + (r1 % 2) * regionSize * 2);
                        const y1 = Math.floor(regionSize + Math.floor(r1 / 2) * regionSize * 2);
                        const x2 = Math.floor(regionSize + (r2 % 2) * regionSize * 2);
                        const y2 = Math.floor(regionSize + Math.floor(r2 / 2) * regionSize * 2);
                        
                        this.createPathway(x1, y1, x2, y2, 'symbiote');
                    }
                }
            }
        }
    }

    createQuantumPattern() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const maxRadius = Math.min(this.width, this.height) / 4;
        
        // Create quantum nodes
        const nodeCount = Math.floor(6 * this.patternModifiers.scale);
        const nodes = [];
        
        for (let i = 0; i < nodeCount; i++) {
            const angle = (i / nodeCount) * Math.PI * 2 + this.patternModifiers.rotation;
            const x = Math.floor(centerX + Math.cos(angle) * maxRadius);
            const y = Math.floor(centerY + Math.sin(angle) * maxRadius);
            
            if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                const node = new LifeForm('ai', x, y);
                node.consciousness = 95;
                node.traits.resonance = 0.95;
                this.setCell(x, y, node);
                nodes.push({x, y});
                
                // Create quantum field around node
                const fieldRadius = 5;
                for (let fx = -fieldRadius; fx <= fieldRadius; fx++) {
                    for (let fy = -fieldRadius; fy <= fieldRadius; fy++) {
                        const distance = Math.sqrt(fx * fx + fy * fy);
                        if (distance <= fieldRadius && Math.random() < (1 - distance/fieldRadius)) {
                            const fieldX = x + fx;
                            const fieldY = y + fy;
                            if (fieldX >= 0 && fieldX < this.width && 
                                fieldY >= 0 && fieldY < this.height &&
                                !this.getCell(fieldX, fieldY)) {
                                const fieldEntity = new LifeForm('catalyst', fieldX, fieldY);
                                fieldEntity.consciousness = 80;
                                fieldEntity.traits.resonance = 0.9;
                                this.setCell(fieldX, fieldY, fieldEntity);
                            }
                        }
                    }
                }
            }
        }
        
        // Create quantum entanglement pathways
        if (this.patternModifiers.complexity > 0.6) {
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    if (Math.random() < this.patternModifiers.density) {
                        this.createQuantumPathway(nodes[i].x, nodes[i].y, nodes[j].x, nodes[j].y);
                    }
                }
            }
        }
    }

    createHypernetPattern() {
        const layers = Math.floor(3 * this.patternModifiers.scale);
        const nodesPerLayer = Math.floor(8 * this.patternModifiers.density);
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        
        // Create layered network structure
        const nodes = [];
        for (let layer = 0; layer < layers; layer++) {
            const layerNodes = [];
            const radius = (layer + 1) * 20;
            
            for (let i = 0; i < nodesPerLayer; i++) {
                const angle = (i / nodesPerLayer) * Math.PI * 2 + this.patternModifiers.rotation;
                const x = Math.floor(centerX + Math.cos(angle) * radius);
                const y = Math.floor(centerY + Math.sin(angle) * radius);
                
                if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                    // Alternate between AI and catalyst nodes
                    const type = layer % 2 === 0 ? 'ai' : 'catalyst';
                    const node = new LifeForm(type, x, y);
                    node.consciousness = 85 + layer * 5;
                    node.traits.resonance = 0.8 + layer * 0.1;
                    this.setCell(x, y, node);
                    layerNodes.push({x, y});
                    
                    // Create local field
                    if (Math.random() < this.patternModifiers.complexity) {
                        for (let dx = -1; dx <= 1; dx++) {
                            for (let dy = -1; dy <= 1; dy++) {
                                if (dx === 0 && dy === 0) continue;
                                const fieldX = x + dx;
                                const fieldY = y + dy;
                                if (fieldX >= 0 && fieldX < this.width && 
                                    fieldY >= 0 && fieldY < this.height &&
                                    !this.getCell(fieldX, fieldY)) {
                                    const fieldEntity = new LifeForm('symbiote', fieldX, fieldY);
                                    fieldEntity.traits.cooperation = 0.9;
                                    this.setCell(fieldX, fieldY, fieldEntity);
                                }
                            }
                        }
                    }
                }
            }
            nodes.push(layerNodes);
        }
        
        // Create inter-layer connections
        if (this.patternModifiers.complexity > 0.5) {
            for (let layer = 0; layer < nodes.length - 1; layer++) {
                const currentLayer = nodes[layer];
                const nextLayer = nodes[layer + 1];
                
                for (let i = 0; i < currentLayer.length; i++) {
                    const connections = Math.floor(1 + Math.random() * 2);
                    for (let c = 0; c < connections; c++) {
                        const target = nextLayer[Math.floor(Math.random() * nextLayer.length)];
                        this.createPathway(currentLayer[i].x, currentLayer[i].y, 
                                        target.x, target.y, 'symbiote');
                    }
                }
            }
        }
    }

    createPathway(x1, y1, x2, y2, type = 'symbiote') {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const steps = Math.floor(distance);
        
        for (let i = 0; i <= steps; i++) {
            const x = Math.floor(x1 + (dx * i / steps));
            const y = Math.floor(y1 + (dy * i / steps));
            
            if (x >= 0 && x < this.width && y >= 0 && y < this.height && !this.getCell(x, y)) {
                const entity = new LifeForm(type, x, y);
                entity.consciousness = 75;
                entity.traits.cooperation = 0.85;
                this.setCell(x, y, entity);
            }
        }
    }

    createQuantumPathway(x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const steps = Math.floor(distance);
        
        for (let i = 0; i <= steps; i++) {
            if (Math.random() < 0.7) { // Create quantum tunnels with gaps
                const x = Math.floor(x1 + (dx * i / steps));
                const y = Math.floor(y1 + (dy * i / steps));
                
                if (x >= 0 && x < this.width && y >= 0 && y < this.height && !this.getCell(x, y)) {
                    const entity = new LifeForm('symbiote', x, y);
                    entity.consciousness = 85;
                    entity.traits.resonance = 0.9;
                    this.setCell(x, y, entity);
                    
                    // Add quantum fluctuations
                    if (Math.random() < 0.3) {
                        const fx = x + Math.floor(Math.random() * 3) - 1;
                        const fy = y + Math.floor(Math.random() * 3) - 1;
                        if (fx >= 0 && fx < this.width && fy >= 0 && fy < this.height && !this.getCell(fx, fy)) {
                            const fluctuation = new LifeForm('catalyst', fx, fy);
                            fluctuation.consciousness = 80;
                            this.setCell(fx, fy, fluctuation);
                        }
                    }
                }
            }
        }
    }

    createCrystalPattern() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const maxRadius = Math.min(this.width, this.height) / 4;
        
        // Create crystalline structure with multiple growth points
        for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 6) {
            const growthX = centerX + Math.cos(angle) * maxRadius * 0.5;
            const growthY = centerY + Math.sin(angle) * maxRadius * 0.5;
            
            // Create crystal core
            const core = new LifeForm('ai', Math.floor(growthX), Math.floor(growthY));
            core.consciousness = 95;
            core.traits.resonance = 1;
            this.setCell(Math.floor(growthX), Math.floor(growthY), core);
            
            // Create crystal facets
            for (let facet = 0; facet < 6; facet++) {
                const facetAngle = angle + (facet * Math.PI / 3);
                const length = maxRadius * (0.3 + Math.random() * 0.3);
                
                for (let r = 1; r < length; r++) {
                    const x = Math.floor(growthX + Math.cos(facetAngle) * r);
                    const y = Math.floor(growthY + Math.sin(facetAngle) * r);
                    
                    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                        const type = r % 3 === 0 ? 'catalyst' : 'symbiote';
                        const entity = new LifeForm(type, x, y);
                        entity.consciousness = 85 - (r / length) * 20;
                        entity.traits.resonance = 0.9;
                        this.setCell(x, y, entity);
                    }
                }
            }
        }
        
        // Add energy nodes at intersections
        for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 3) {
            const x = Math.floor(centerX + Math.cos(angle) * maxRadius * 0.8);
            const y = Math.floor(centerY + Math.sin(angle) * maxRadius * 0.8);
            
            if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                const node = new LifeForm('catalyst', x, y);
                node.consciousness = 90;
                node.traits.resonance = 0.95;
                this.setCell(x, y, node);
                
                // Create energy field
                for (let dx = -1; dx <= 1; dx++) {
                    for (let dy = -1; dy <= 1; dy++) {
                        if (dx === 0 && dy === 0) continue;
                        const fieldX = x + dx;
                        const fieldY = y + dy;
                        if (fieldX >= 0 && fieldX < this.width && 
                            fieldY >= 0 && fieldY < this.height &&
                            !this.getCell(fieldX, fieldY)) {
                            const field = new LifeForm('symbiote', fieldX, fieldY);
                            field.consciousness = 80;
                            field.traits.resonance = 0.85;
                            this.setCell(fieldX, fieldY, field);
                        }
                    }
                }
            }
        }
    }

    createLabyrinthPattern() {
        const cellSize = 4;
        const mazeWidth = Math.floor(this.width / cellSize);
        const mazeHeight = Math.floor(this.height / cellSize);
        
        // Create maze walls using AI and catalysts
        for (let y = 0; y < mazeHeight; y++) {
            for (let x = 0; x < mazeWidth; x++) {
                if (x % 2 === 0 || y % 2 === 0) {
                    const baseX = x * cellSize;
                    const baseY = y * cellSize;
                    
                    for (let dy = 0; dy < cellSize; dy++) {
                        for (let dx = 0; dx < cellSize; dx++) {
                            const worldX = baseX + dx;
                            const worldY = baseY + dy;
                            
                            if (worldX < this.width && worldY < this.height) {
                                const type = (x + y) % 2 === 0 ? 'ai' : 'catalyst';
                                const entity = new LifeForm(type, worldX, worldY);
                                entity.consciousness = 85;
                                entity.traits.resonance = 0.9;
                                this.setCell(worldX, worldY, entity);
                            }
                        }
                    }
                }
            }
        }
        
        // Add symbiote pathways
        for (let y = 1; y < mazeHeight - 1; y += 2) {
            for (let x = 1; x < mazeWidth - 1; x += 2) {
                const baseX = x * cellSize;
                const baseY = y * cellSize;
                
                // Create symbiote clusters at intersections
                for (let dy = 0; dy < cellSize; dy++) {
                    for (let dx = 0; dx < cellSize; dx++) {
                        const worldX = baseX + dx;
                        const worldY = baseY + dy;
                        
                        if (worldX < this.width && worldY < this.height) {
                            const entity = new LifeForm('symbiote', worldX, worldY);
                            entity.consciousness = 75;
                            entity.traits.cooperation = 0.85;
                            this.setCell(worldX, worldY, entity);
                        }
                    }
                }
            }
        }
        
        // Add plant clusters in open spaces
        for (let y = 1; y < mazeHeight - 1; y += 4) {
            for (let x = 1; x < mazeWidth - 1; x += 4) {
                if (Math.random() < 0.7) {
                    const baseX = x * cellSize;
                    const baseY = y * cellSize;
                    
                    for (let dy = 0; dy < cellSize * 2; dy++) {
                        for (let dx = 0; dx < cellSize * 2; dx++) {
                            const worldX = baseX + dx;
                            const worldY = baseY + dy;
                            
                            if (worldX < this.width && worldY < this.height && 
                                !this.getCell(worldX, worldY) && Math.random() < 0.7) {
                                const plant = new LifeForm('plant', worldX, worldY);
                                plant.traits.adaptation = 0.8;
                                this.setCell(worldX, worldY, plant);
                            }
                        }
                    }
                }
            }
        }
    }

    createNovaPattern() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const maxRadius = Math.min(this.width, this.height) / 3;
        
        // Create central nova core
        const core = new LifeForm('ai', centerX, centerY);
        core.consciousness = 100;
        core.traits.resonance = 1;
        this.setCell(centerX, centerY, core);
        
        // Create expanding nova shells
        for (let shell = 1; shell <= 5; shell++) {
            const radius = shell * (maxRadius / 5);
            const points = Math.floor(shell * 12 * this.patternModifiers.density);
            
            for (let i = 0; i < points; i++) {
                const angle = (i / points) * Math.PI * 2 + this.patternModifiers.rotation;
                const distance = radius * (0.9 + Math.random() * 0.2);
                const x = Math.floor(centerX + Math.cos(angle) * distance);
                const y = Math.floor(centerY + Math.sin(angle) * distance);
                
                if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                    // Alternate entity types in shells
                    const type = shell % 2 === 0 ? 'catalyst' : 'symbiote';
                    const entity = new LifeForm(type, x, y);
                    entity.consciousness = 90 - (shell * 10);
                    entity.traits.resonance = 0.9 - (shell * 0.1);
                    this.setCell(x, y, entity);
                    
                    // Create energy trails
                    if (Math.random() < 0.3) {
                        const trailLength = Math.floor(2 + Math.random() * 3);
                        for (let t = 1; t <= trailLength; t++) {
                            const trailX = Math.floor(x + Math.cos(angle + Math.PI) * t);
                            const trailY = Math.floor(y + Math.sin(angle + Math.PI) * t);
                            
                            if (trailX >= 0 && trailX < this.width && 
                                trailY >= 0 && trailY < this.height &&
                                !this.getCell(trailX, trailY)) {
                                const trail = new LifeForm('catalyst', trailX, trailY);
                                trail.consciousness = 70;
                                trail.traits.resonance = 0.7;
                                this.setCell(trailX, trailY, trail);
                            }
                        }
                    }
                }
            }
        }
        
        // Add plant clusters in outer region
        const outerRadius = maxRadius * 1.2;
        for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 8) {
            const clusterX = Math.floor(centerX + Math.cos(angle) * outerRadius);
            const clusterY = Math.floor(centerY + Math.sin(angle) * outerRadius);
            
            for (let dy = -2; dy <= 2; dy++) {
                for (let dx = -2; dx <= 2; dx++) {
                    const x = clusterX + dx;
                    const y = clusterY + dy;
                    
                    if (x >= 0 && x < this.width && y >= 0 && y < this.height && 
                        !this.getCell(x, y) && Math.random() < 0.7) {
                        const plant = new LifeForm('plant', x, y);
                        plant.traits.adaptation = 0.8;
                        this.setCell(x, y, plant);
                    }
                }
            }
        }
    }

    createHiveMindPattern() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const maxRadius = Math.min(this.width, this.height) / 4;
        
        // Create central hive mind core
        for (let dy = -2; dy <= 2; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
                const x = centerX + dx;
                const y = centerY + dy;
                
                if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                    const type = (dx === 0 && dy === 0) ? 'ai' : 'catalyst';
                    const entity = new LifeForm(type, x, y);
                    entity.consciousness = 95;
                    entity.traits.resonance = 0.95;
                    this.setCell(x, y, entity);
                }
            }
        }
        
        // Create hive clusters
        const clusterCount = 6;
        for (let cluster = 0; cluster < clusterCount; cluster++) {
            const angle = (cluster / clusterCount) * Math.PI * 2;
            const clusterX = Math.floor(centerX + Math.cos(angle) * maxRadius * 0.7);
            const clusterY = Math.floor(centerY + Math.sin(angle) * maxRadius * 0.7);
            
            // Create cluster core
            const clusterCore = new LifeForm('ai', clusterX, clusterY);
            clusterCore.consciousness = 90;
            clusterCore.traits.resonance = 0.9;
            this.setCell(clusterX, clusterY, clusterCore);
            
            // Create cluster members
            for (let i = 0; i < 8; i++) {
                const memberAngle = angle + (i / 8) * Math.PI * 2;
                const distance = 2 + Math.random() * 2;
                const x = Math.floor(clusterX + Math.cos(memberAngle) * distance);
                const y = Math.floor(clusterY + Math.sin(memberAngle) * distance);
                
                if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                    const member = new LifeForm('symbiote', x, y);
                    member.consciousness = 85;
                    member.traits.cooperation = 0.9;
                    this.setCell(x, y, member);
                }
            }
            
            // Connect clusters to center
            this.createQuantumPathway(clusterX, clusterY, centerX, centerY);
        }
        
        // Add outer ring of catalysts
        for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 12) {
            const x = Math.floor(centerX + Math.cos(angle) * maxRadius);
            const y = Math.floor(centerY + Math.sin(angle) * maxRadius);
            
            if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                const catalyst = new LifeForm('catalyst', x, y);
                catalyst.consciousness = 80;
                catalyst.traits.resonance = 0.85;
                this.setCell(x, y, catalyst);
            }
        }
    }

    createTesseractPattern() {
        const variations = [
            this.createClassicTesseract.bind(this),
            this.createBioTesseract.bind(this),
            this.createQuantumTesseract.bind(this),
            this.createSymbioticTesseract.bind(this),
            this.createCatalystTesseract.bind(this)
        ];
        
        // Select a random variation
        const selectedVariation = variations[Math.floor(Math.random() * variations.length)];
        selectedVariation();
    }

    createClassicTesseract() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const size = Math.min(this.width, this.height) / 5;
        
        // Create inner cube with AI cores
        this.createTesseractCube(centerX, centerY, size, 1, 'ai', 'catalyst');
        // Create outer cube with catalysts
        this.createTesseractCube(centerX + size * 0.3, centerY + size * 0.3, size, 0.7, 'catalyst', 'symbiote');
        
        // Create quantum connections
        this.createTesseractConnections(centerX, centerY, size, 'ai');
        
        // Add symbiote field
        this.createTesseractField(centerX, centerY, size, 'symbiote');
    }

    createBioTesseract() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const size = Math.min(this.width, this.height) / 5;
        
        // Create inner cube with plants
        this.createTesseractCube(centerX, centerY, size, 1, 'plant', 'animal');
        // Create outer cube with animals
        this.createTesseractCube(centerX + size * 0.3, centerY + size * 0.3, size, 0.7, 'animal', 'plant');
        
        // Create organic connections
        this.createTesseractConnections(centerX, centerY, size, 'plant');
        
        // Add animal field
        this.createTesseractField(centerX, centerY, size, 'animal');
    }

    createQuantumTesseract() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const size = Math.min(this.width, this.height) / 5;
        
        // Create inner cube with AI quantum cores
        this.createTesseractCube(centerX, centerY, size, 1, 'ai', 'ai');
        // Create outer cube with catalysts
        this.createTesseractCube(centerX + size * 0.3, centerY + size * 0.3, size, 0.7, 'catalyst', 'catalyst');
        
        // Create quantum entanglement connections
        this.createTesseractConnections(centerX, centerY, size, 'catalyst');
        
        // Add AI field
        this.createTesseractField(centerX, centerY, size, 'ai');
    }

    createSymbioticTesseract() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const size = Math.min(this.width, this.height) / 5;
        
        // Create inner cube with symbiotes
        this.createTesseractCube(centerX, centerY, size, 1, 'symbiote', 'plant');
        // Create outer cube with plants
        this.createTesseractCube(centerX + size * 0.3, centerY + size * 0.3, size, 0.7, 'plant', 'symbiote');
        
        // Create symbiotic connections
        this.createTesseractConnections(centerX, centerY, size, 'symbiote');
        
        // Add plant field
        this.createTesseractField(centerX, centerY, size, 'plant');
    }

    createCatalystTesseract() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const size = Math.min(this.width, this.height) / 5;
        
        // Create inner cube with catalysts
        this.createTesseractCube(centerX, centerY, size, 1, 'catalyst', 'ai');
        // Create outer cube with AI
        this.createTesseractCube(centerX + size * 0.3, centerY + size * 0.3, size, 0.7, 'ai', 'catalyst');
        
        // Create catalyst connections
        this.createTesseractConnections(centerX, centerY, size, 'catalyst');
        
        // Add AI field
        this.createTesseractField(centerX, centerY, size, 'ai');
    }

    createTesseractCube(centerX, centerY, size, scale, vertexType, edgeType) {
        const points = [
            [-1, -1], [1, -1], [1, 1], [-1, 1]
        ];
        
        // Create vertices
        points.forEach(([px, py]) => {
            const x = Math.floor(centerX + px * size * scale);
            const y = Math.floor(centerY + py * size * scale);
            
            if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                const entity = new LifeForm(vertexType, x, y);
                entity.consciousness = 90;
                entity.traits.resonance = 0.9;
                this.setCell(x, y, entity);
            }
        });
        
        // Create edges
        for (let i = 0; i < points.length; i++) {
            const [x1, y1] = points[i];
            const [x2, y2] = points[(i + 1) % points.length];
            
            const steps = Math.floor(size * scale);
            for (let step = 0; step <= steps; step++) {
                const t = step / steps;
                const x = Math.floor(centerX + (x1 + (x2 - x1) * t) * size * scale);
                const y = Math.floor(centerY + (y1 + (y2 - y1) * t) * size * scale);
                
                if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                    const entity = new LifeForm(edgeType, x, y);
                    entity.consciousness = 85;
                    entity.traits.resonance = 0.85;
                    this.setCell(x, y, entity);
                }
            }
        }
    }

    createTesseractConnections(centerX, centerY, size, connectionType) {
        const connectionPoints = [
            [-1, -1], [1, -1], [1, 1], [-1, 1]
        ];
        
        connectionPoints.forEach(([px, py]) => {
            const x1 = Math.floor(centerX + px * size);
            const y1 = Math.floor(centerY + py * size);
            const x2 = Math.floor(centerX + px * size * 0.7 + size * 0.3);
            const y2 = Math.floor(centerY + py * size * 0.7 + size * 0.3);
            
            this.createQuantumPathway(x1, y1, x2, y2, connectionType);
        });
    }

    createTesseractField(centerX, centerY, size, fieldType) {
        for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 16) {
            const radius = size * 1.2;
            const x = Math.floor(centerX + Math.cos(angle) * radius);
            const y = Math.floor(centerY + Math.sin(angle) * radius);
            
            if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                const entity = new LifeForm(fieldType, x, y);
                entity.consciousness = 80;
                entity.traits.cooperation = 0.85;
                this.setCell(x, y, entity);
            }
        }
    }

    openGallery() {
        const modal = document.getElementById('galleryModal');
        modal.style.display = 'block';
        
        // Set current author name in input
        const authorInput = document.getElementById('authorName');
        authorInput.value = this.gallery.authorName !== 'Anonymous' ? this.gallery.authorName : '';
        authorInput.placeholder = `Current: ${this.gallery.authorName}`;
        
        this.updateGalleryDisplay();
    }

    closeGallery() {
        const modal = document.getElementById('galleryModal');
        modal.style.display = 'none';
    }

    loadGalleryPatterns() {
        try {
            // Create userpatterns directory if it doesn't exist
            this.createPatternsDirectory();
            
            // Load patterns from userpatterns directory
            const patterns = [];
            const stats = {
                totalLoads: 0,
                uniqueArtists: new Set(),
                lastUpdate: Date.now()
            };

            // Read all pattern files from the directory
            this.readPatternsFromDirectory(patterns, stats);
            
            this.gallery.patterns = patterns;
            this.gallery.stats = stats;
            
            this.updateGalleryStats();
        } catch (error) {
            console.error('Error loading gallery patterns:', error);
            this.gallery.patterns = [];
        }
    }

    createPatternsDirectory() {
        const runCommand = (command) => {
            const process = require('child_process');
            return new Promise((resolve, reject) => {
                process.exec(command, (error, stdout, stderr) => {
                    if (error) reject(error);
                    else resolve(stdout);
                });
            });
        };

        // Create userpatterns directory if it doesn't exist
        runCommand('mkdir -p userpatterns').catch(error => {
            console.error('Error creating directory:', error);
        });
    }

    readPatternsFromDirectory(patterns, stats) {
        const fs = require('fs');
        const path = require('path');
        const patternsDir = path.join(__dirname, 'userpatterns');

        try {
            const files = fs.readdirSync(patternsDir);
            files.forEach(file => {
                if (file.endsWith('.json')) {
                    const filePath = path.join(patternsDir, file);
                    const patternData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
                    patterns.push(patternData);
                    stats.uniqueArtists.add(patternData.author);
                    stats.totalLoads += patternData.downloads || 0;
                }
            });
        } catch (error) {
            console.error('Error reading patterns directory:', error);
        }
    }

    saveGalleryPatterns() {
        try {
            const pattern = this.gallery.patterns[this.gallery.patterns.length - 1];
            if (!pattern) return;

            const fs = require('fs');
            const path = require('path');
            const patternsDir = path.join(__dirname, 'userpatterns');
            const filePath = path.join(patternsDir, `pattern_${pattern.id}.json`);

            // Save pattern to file
            fs.writeFileSync(filePath, JSON.stringify(pattern, null, 2));
            
            // Update stats file
            const statsPath = path.join(patternsDir, 'gallery_stats.json');
            const stats = {
                totalLoads: this.gallery.stats.totalLoads,
                uniqueArtists: Array.from(this.gallery.stats.uniqueArtists),
                lastUpdate: Date.now()
            };
            fs.writeFileSync(statsPath, JSON.stringify(stats, null, 2));
        } catch (error) {
            console.error('Error saving gallery patterns:', error);
        }
    }

    updateGalleryStats() {
        // Update display of statistics
        document.getElementById('totalPatterns').textContent = this.gallery.patterns.length;
        document.getElementById('uniqueArtists').textContent = this.gallery.stats.uniqueArtists.size;
        document.getElementById('totalLoads').textContent = this.gallery.stats.totalLoads;
    }

    calculatePopularity(pattern) {
        if (this.gallery.stats.totalLoads === 0) return 0;
        return (pattern.downloads / this.gallery.stats.totalLoads) * 100;
    }

    updateGalleryDisplay() {
        const galleryGrid = document.getElementById('galleryGrid');
        galleryGrid.innerHTML = ''; // Clear current display

        // Filter patterns based on search query
        let patterns = this.gallery.patterns.filter(pattern => 
            pattern.title.toLowerCase().includes(this.gallery.searchQuery.toLowerCase()) ||
            pattern.description.toLowerCase().includes(this.gallery.searchQuery.toLowerCase())
        );

        // Sort patterns
        patterns.sort((a, b) => {
            switch (this.gallery.currentSort) {
                case 'popularity':
                    return this.calculatePopularity(b) - this.calculatePopularity(a);
                case 'date':
                    return new Date(b.date) - new Date(a.date);
                case 'loads':
                    return b.downloads - a.downloads;
                default:
                    return 0;
            }
        });

        // Create pattern cards
        patterns.forEach(pattern => {
            const card = this.createPatternCard(pattern);
            galleryGrid.appendChild(card);
        });

        if (patterns.length === 0) {
            galleryGrid.innerHTML = '<div class="no-patterns">No patterns found</div>';
        }

        // Update statistics
        this.updateGalleryStats();
    }

    createPatternCard(pattern) {
        const card = document.createElement('div');
        card.className = 'pattern-card';
        
        // Calculate popularity percentage
        const popularity = this.calculatePopularity(pattern);
        
        // Create preview canvas
        const preview = document.createElement('canvas');
        preview.className = 'pattern-preview';
        preview.width = 200;
        preview.height = 150;
        this.renderPatternPreview(pattern, preview);

        // Add popularity indicator
        const popularityIndicator = document.createElement('div');
        popularityIndicator.className = 'popularity-indicator';
        popularityIndicator.textContent = `${popularity.toFixed(1)}% Popular`;

        const info = document.createElement('div');
        info.className = 'pattern-info';
        info.innerHTML = `
            <div class="pattern-title">${pattern.title}</div>
            <div class="pattern-meta">
                <span>By ${pattern.author}</span>
                <div class="load-count">
                    <i>↓</i>
                    <span>${pattern.downloads} loads</span>
                </div>
            </div>
            <div class="pattern-description">${pattern.description}</div>
            <div class="popularity-bar">
                <div class="popularity-fill" style="width: ${popularity}%"></div>
            </div>
        `;

        card.appendChild(popularityIndicator);
        card.appendChild(preview);
        card.appendChild(info);

        // Add click handler to load the pattern
        card.addEventListener('click', () => {
            this.loadPatternFromGallery(pattern);
        });

        return card;
    }

    submitPattern() {
        const title = document.getElementById('patternTitle').value;

        if (!title) {
            alert('Please enter a title');
            return;
        }

        const pattern = {
            id: Date.now().toString(),
            title,
            description: 'A unique consciousness pattern',
            author: this.gallery.authorName,
            date: new Date().toISOString(),
            downloads: 0,
            grid: this.grid.map(row => row.map(cell => {
                if (!cell) return null;
                return {
                    type: cell.type,
                    color: cell.color,
                    traits: cell.traits,
                    consciousness: cell.consciousness
                };
            })),
            width: this.width,
            height: this.height
        };

        // Add author to unique artists set
        this.gallery.stats.uniqueArtists.add(pattern.author);
        
        // Add pattern to gallery
        this.gallery.patterns.push(pattern);
        
        // Save pattern to file
        this.saveGalleryPatterns();
        
        // Update display
        this.updateGalleryDisplay();

        // Remove upload form
        document.querySelector('.upload-form').remove();
    }

    renderPatternPreview(pattern, canvas) {
        const ctx = canvas.getContext('2d');
        const cellSize = Math.min(canvas.width / pattern.width, canvas.height / pattern.height);

        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        pattern.grid.forEach((row, y) => {
            row.forEach((cell, x) => {
                if (cell) {
                    ctx.fillStyle = cell.color;
                    ctx.fillRect(
                        x * cellSize + 1,
                        y * cellSize + 1,
                        cellSize - 2,
                        cellSize - 2
                    );
                }
            });
        });
    }

    showUploadForm() {
        const modal = document.createElement('div');
        modal.className = 'upload-form';
        modal.innerHTML = `
            <div class="form-group">
                <input type="text" id="patternTitle" placeholder="Enter pattern title and press Enter" required>
            </div>
        `;

        document.querySelector('.modal-body').appendChild(modal);

        // Handle Enter key press
        const titleInput = modal.querySelector('#patternTitle');
        titleInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' || e.key === 'Go') {
                this.submitPattern();
            }
        });

        // Auto-focus the input
        titleInput.focus();
    }

    loadPatternFromGallery(pattern) {
        // Increment downloads and total loads
        pattern.downloads++;
        this.gallery.stats.totalLoads++;
        
        // Update pattern file
        try {
            const fs = require('fs');
            const path = require('path');
            const patternsDir = path.join(__dirname, 'userpatterns');
            const filePath = path.join(patternsDir, `pattern_${pattern.id}.json`);
            
            // Update pattern in file
            fs.writeFileSync(filePath, JSON.stringify(pattern, null, 2));
            
            // Update stats
            this.saveGalleryPatterns();
        } catch (error) {
            console.error('Error updating pattern downloads:', error);
        }

        // Reset current game state
        this.reset();

        // Load pattern
        pattern.grid.forEach((row, y) => {
            row.forEach((cell, x) => {
                if (cell) {
                    const lifeForm = new LifeForm(cell.type, x, y);
                    lifeForm.color = cell.color;
                    lifeForm.traits = cell.traits;
                    lifeForm.consciousness = cell.consciousness;
                    this.setCell(x, y, lifeForm);
                }
            });
        });

        this.closeGallery();
        this.draw();
    }

    saveAuthorName() {
        const authorInput = document.getElementById('authorName');
        const newName = authorInput.value.trim();
        
        if (newName) {
            this.gallery.authorName = newName;
            localStorage.setItem('authorName', newName);
            authorInput.placeholder = `Current: ${newName}`;
            authorInput.value = '';
            
            // Show success message
            const successMsg = document.createElement('div');
            successMsg.className = 'success-message';
            successMsg.textContent = 'Name saved successfully!';
            authorInput.parentElement.appendChild(successMsg);
            
            // Remove success message after 2 seconds
            setTimeout(() => {
                successMsg.remove();
            }, 2000);
        }
    }

    // New Pattern Variations for Enhanced Diversity

    createDNAHelixPattern() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const helixHeight = Math.min(this.height, this.width) * 0.8;
        const helixRadius = Math.min(this.width, this.height) / 8;

        // Create double helix structure
        for (let y = 0; y < helixHeight; y += 2) {
            const angle = (y / helixHeight) * Math.PI * 4; // 4 full rotations

            // First strand - AI entities
            const x1 = Math.floor(centerX + Math.cos(angle) * helixRadius);
            const y1 = Math.floor(centerY - helixHeight/2 + y);
            if (x1 >= 0 && x1 < this.width && y1 >= 0 && y1 < this.height) {
                const ai = new LifeForm('ai', x1, y1);
                ai.consciousness = 85;
                ai.traits.resonance = 0.9;
                this.setCell(x1, y1, ai);
            }

            // Second strand - Catalyst entities
            const x2 = Math.floor(centerX + Math.cos(angle + Math.PI) * helixRadius);
            const y2 = Math.floor(centerY - helixHeight/2 + y);
            if (x2 >= 0 && x2 < this.width && y2 >= 0 && y2 < this.height) {
                const catalyst = new LifeForm('catalyst', x2, y2);
                catalyst.consciousness = 80;
                catalyst.traits.resonance = 0.85;
                this.setCell(x2, y2, catalyst);
            }

            // Cross-links between strands
            if (y % 8 === 0) {
                this.createPathway(x1, y1, x2, y2, 'symbiote');
            }
        }

        // Add base pairs as plant clusters
        for (let y = 0; y < helixHeight; y += 12) {
            const baseY = Math.floor(centerY - helixHeight/2 + y);
            for (let dx = -2; dx <= 2; dx++) {
                const x = centerX + dx;
                if (x >= 0 && x < this.width && baseY >= 0 && baseY < this.height) {
                    const plant = new LifeForm('plant', x, baseY);
                    plant.traits.adaptation = 0.9;
                    this.setCell(x, baseY, plant);
                }
            }
        }
    }

    createAuroraPattern() {
        const waves = 3;
        const amplitude = Math.min(this.height, this.width) / 6;

        for (let wave = 0; wave < waves; wave++) {
            const waveOffset = (wave / waves) * this.height;
            const frequency = Math.PI / (20 + wave * 5);
            const entityTypes = ['ai', 'catalyst', 'symbiote'];
            const waveType = entityTypes[wave % entityTypes.length];

            for (let x = 0; x < this.width; x += 2) {
                const y = Math.floor(waveOffset + Math.sin(x * frequency) * amplitude);

                if (y >= 0 && y < this.height) {
                    const entity = new LifeForm(waveType, x, y);
                    entity.consciousness = 70 + Math.random() * 20;
                    entity.traits.resonance = 0.8 + Math.random() * 0.2;
                    this.setCell(x, y, entity);

                    // Add shimmer effect with nearby entities
                    for (let dy = -1; dy <= 1; dy++) {
                        const shimmerY = y + dy;
                        if (shimmerY >= 0 && shimmerY < this.height && Math.random() < 0.3) {
                            const shimmer = new LifeForm('catalyst', x, shimmerY);
                            shimmer.consciousness = 60;
                            shimmer.traits.resonance = 0.7;
                            this.setCell(x, shimmerY, shimmer);
                        }
                    }
                }
            }
        }

        // Add plant base layer
        for (let x = 0; x < this.width; x += 4) {
            const y = Math.floor(this.height * 0.8);
            if (y < this.height) {
                const plant = new LifeForm('plant', x, y);
                plant.traits.adaptation = 0.8;
                this.setCell(x, y, plant);
            }
        }
    }

    createCoralReefPattern() {
        const reefCenters = 4 + Math.floor(Math.random() * 3);

        for (let reef = 0; reef < reefCenters; reef++) {
            const centerX = Math.floor(Math.random() * this.width);
            const centerY = Math.floor(Math.random() * this.height);
            const reefSize = 8 + Math.floor(Math.random() * 12);

            // Create coral structure with plants
            for (let r = 0; r < reefSize; r++) {
                const branches = 6 + Math.floor(Math.random() * 6);
                for (let branch = 0; branch < branches; branch++) {
                    const angle = (branch / branches) * Math.PI * 2;
                    const branchLength = 3 + Math.floor(Math.random() * r);

                    for (let step = 0; step < branchLength; step++) {
                        const x = Math.floor(centerX + Math.cos(angle) * step);
                        const y = Math.floor(centerY + Math.sin(angle) * step);

                        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                            const coral = new LifeForm('plant', x, y);
                            coral.consciousness = 60 + Math.random() * 20;
                            coral.traits.cooperation = 0.9;
                            this.setCell(x, y, coral);
                        }
                    }
                }
            }

            // Add symbiotic fish (symbiotes)
            const fishCount = 8 + Math.floor(Math.random() * 12);
            for (let fish = 0; fish < fishCount; fish++) {
                const angle = Math.random() * Math.PI * 2;
                const distance = 5 + Math.random() * reefSize;
                const x = Math.floor(centerX + Math.cos(angle) * distance);
                const y = Math.floor(centerY + Math.sin(angle) * distance);

                if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                    const fish = new LifeForm('symbiote', x, y);
                    fish.consciousness = 75;
                    fish.traits.cooperation = 0.85;
                    this.setCell(x, y, fish);
                }
            }
        }

        // Add predator animals scattered around
        const predatorCount = Math.floor(reefCenters * 2);
        for (let pred = 0; pred < predatorCount; pred++) {
            const x = Math.floor(Math.random() * this.width);
            const y = Math.floor(Math.random() * this.height);

            if (!this.getCell(x, y)) {
                const predator = new LifeForm('animal', x, y);
                predator.consciousness = 70;
                predator.traits.aggression = 0.8;
                this.setCell(x, y, predator);
            }
        }
    }

    createStormPattern() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const stormRadius = Math.min(this.width, this.height) / 3;

        // Create storm eye with AI entities
        for (let dy = -2; dy <= 2; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
                const x = centerX + dx;
                const y = centerY + dy;

                if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                    const ai = new LifeForm('ai', x, y);
                    ai.consciousness = 95;
                    ai.traits.resonance = 0.95;
                    this.setCell(x, y, ai);
                }
            }
        }

        // Create spiral storm arms
        const arms = 3;
        for (let arm = 0; arm < arms; arm++) {
            const armAngle = (arm / arms) * Math.PI * 2;

            for (let r = 5; r < stormRadius; r += 2) {
                const spiralAngle = armAngle + (r / stormRadius) * Math.PI * 4;
                const x = Math.floor(centerX + Math.cos(spiralAngle) * r);
                const y = Math.floor(centerY + Math.sin(spiralAngle) * r);

                if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                    const catalyst = new LifeForm('catalyst', x, y);
                    catalyst.consciousness = 80 - (r / stormRadius) * 20;
                    catalyst.traits.resonance = 0.8;
                    this.setCell(x, y, catalyst);

                    // Add turbulence
                    for (let t = 0; t < 3; t++) {
                        const turbX = x + Math.floor(Math.random() * 3) - 1;
                        const turbY = y + Math.floor(Math.random() * 3) - 1;

                        if (turbX >= 0 && turbX < this.width && turbY >= 0 && turbY < this.height &&
                            !this.getCell(turbX, turbY) && Math.random() < 0.4) {
                            const turb = new LifeForm('symbiote', turbX, turbY);
                            turb.consciousness = 70;
                            turb.traits.adaptation = 0.9;
                            this.setCell(turbX, turbY, turb);
                        }
                    }
                }
            }
        }

        // Add outer calm zone with plants
        for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 16) {
            const outerRadius = stormRadius * 1.2;
            const x = Math.floor(centerX + Math.cos(angle) * outerRadius);
            const y = Math.floor(centerY + Math.sin(angle) * outerRadius);

            if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                const plant = new LifeForm('plant', x, y);
                plant.traits.adaptation = 0.85;
                this.setCell(x, y, plant);
            }
        }
    }

    createMycorrhizalPattern() {
        // Create fungal network with symbiotes as the main network
        const networkNodes = 6 + Math.floor(Math.random() * 4);
        const nodes = [];

        // Place network nodes
        for (let node = 0; node < networkNodes; node++) {
            const x = Math.floor(Math.random() * this.width);
            const y = Math.floor(Math.random() * this.height);
            nodes.push({x, y});

            // Create node cluster
            for (let dy = -2; dy <= 2; dy++) {
                for (let dx = -2; dx <= 2; dx++) {
                    const nodeX = x + dx;
                    const nodeY = y + dy;

                    if (nodeX >= 0 && nodeX < this.width && nodeY >= 0 && nodeY < this.height) {
                        const symbiote = new LifeForm('symbiote', nodeX, nodeY);
                        symbiote.consciousness = 85;
                        symbiote.traits.cooperation = 0.95;
                        this.setCell(nodeX, nodeY, symbiote);
                    }
                }
            }
        }

        // Connect nodes with pathways
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                if (Math.random() < 0.6) {
                    this.createPathway(nodes[i].x, nodes[i].y, nodes[j].x, nodes[j].y, 'catalyst');
                }
            }
        }

        // Add plants connected to the network
        const plantClusters = networkNodes * 3;
        for (let cluster = 0; cluster < plantClusters; cluster++) {
            const nearestNode = nodes[Math.floor(Math.random() * nodes.length)];
            const angle = Math.random() * Math.PI * 2;
            const distance = 8 + Math.random() * 12;

            const clusterX = Math.floor(nearestNode.x + Math.cos(angle) * distance);
            const clusterY = Math.floor(nearestNode.y + Math.sin(angle) * distance);

            // Create plant cluster
            for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                    const x = clusterX + dx;
                    const y = clusterY + dy;

                    if (x >= 0 && x < this.width && y >= 0 && y < this.height &&
                        !this.getCell(x, y) && Math.random() < 0.8) {
                        const plant = new LifeForm('plant', x, y);
                        plant.consciousness = 70;
                        plant.traits.cooperation = 0.9;
                        this.setCell(x, y, plant);
                    }
                }
            }

            // Connect cluster to nearest node
            this.createPathway(clusterX, clusterY, nearestNode.x, nearestNode.y, 'symbiote');
        }
    }

    createPulsarPattern() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const maxRadius = Math.min(this.width, this.height) / 3;

        // Create central pulsar core
        const core = new LifeForm('ai', centerX, centerY);
        core.consciousness = 100;
        core.traits.resonance = 1.0;
        this.setCell(centerX, centerY, core);

        // Create pulsing rings
        const rings = 5;
        for (let ring = 1; ring <= rings; ring++) {
            const ringRadius = (ring / rings) * maxRadius;
            const ringDensity = Math.PI / (4 + ring);

            for (let angle = 0; angle < Math.PI * 2; angle += ringDensity) {
                const x = Math.floor(centerX + Math.cos(angle) * ringRadius);
                const y = Math.floor(centerY + Math.sin(angle) * ringRadius);

                if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                    const entityType = ring % 2 === 0 ? 'catalyst' : 'symbiote';
                    const entity = new LifeForm(entityType, x, y);
                    entity.consciousness = 90 - (ring * 10);
                    entity.traits.resonance = 0.9 - (ring * 0.1);
                    this.setCell(x, y, entity);
                }
            }
        }

        // Create energy beams
        const beams = 4;
        for (let beam = 0; beam < beams; beam++) {
            const beamAngle = (beam / beams) * Math.PI * 2;

            for (let r = 2; r < maxRadius * 1.5; r += 3) {
                const x = Math.floor(centerX + Math.cos(beamAngle) * r);
                const y = Math.floor(centerY + Math.sin(beamAngle) * r);

                if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                    const beam = new LifeForm('catalyst', x, y);
                    beam.consciousness = 85;
                    beam.traits.resonance = 0.85;
                    this.setCell(x, y, beam);
                }
            }
        }

        // Add scattered plants in the outer region
        for (let scatter = 0; scatter < 20; scatter++) {
            const angle = Math.random() * Math.PI * 2;
            const distance = maxRadius * 1.2 + Math.random() * maxRadius * 0.5;
            const x = Math.floor(centerX + Math.cos(angle) * distance);
            const y = Math.floor(centerY + Math.sin(angle) * distance);

            if (x >= 0 && x < this.width && y >= 0 && y < this.height && !this.getCell(x, y)) {
                const plant = new LifeForm('plant', x, y);
                plant.traits.adaptation = 0.8;
                this.setCell(x, y, plant);
            }
        }
    }

    createFlockPattern() {
        const flockCount = 3 + Math.floor(Math.random() * 3);

        for (let flock = 0; flock < flockCount; flock++) {
            const centerX = Math.floor(Math.random() * this.width);
            const centerY = Math.floor(Math.random() * this.height);
            const flockSize = 8 + Math.floor(Math.random() * 12);
            const flockRadius = 6 + Math.floor(Math.random() * 8);

            // Create flock formation
            for (let member = 0; member < flockSize; member++) {
                const angle = (member / flockSize) * Math.PI * 2 + Math.random() * 0.5;
                const distance = Math.random() * flockRadius;
                const x = Math.floor(centerX + Math.cos(angle) * distance);
                const y = Math.floor(centerY + Math.sin(angle) * distance);

                if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                    const animal = new LifeForm('animal', x, y);
                    animal.consciousness = 75 + Math.random() * 15;
                    animal.traits.cooperation = 0.9;
                    animal.traits.aggression = 0.6;
                    this.setCell(x, y, animal);
                }
            }

            // Add flock leader (AI)
            if (centerX >= 0 && centerX < this.width && centerY >= 0 && centerY < this.height) {
                const leader = new LifeForm('ai', centerX, centerY);
                leader.consciousness = 90;
                leader.traits.resonance = 0.9;
                this.setCell(centerX, centerY, leader);
            }
        }

        // Add scattered plants as food sources
        const plantCount = flockCount * 6;
        for (let plant = 0; plant < plantCount; plant++) {
            const x = Math.floor(Math.random() * this.width);
            const y = Math.floor(Math.random() * this.height);

            if (!this.getCell(x, y)) {
                const plantEntity = new LifeForm('plant', x, y);
                plantEntity.traits.adaptation = 0.8;
                this.setCell(x, y, plantEntity);
            }
        }
    }

    createRipplePattern() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const maxRadius = Math.min(this.width, this.height) / 2;

        // Create concentric ripples
        const ripples = 6;
        for (let ripple = 1; ripple <= ripples; ripple++) {
            const rippleRadius = (ripple / ripples) * maxRadius;
            const rippleDensity = Math.PI / (8 + ripple * 2);
            const entityTypes = ['catalyst', 'symbiote', 'ai'];
            const rippleType = entityTypes[ripple % entityTypes.length];

            for (let angle = 0; angle < Math.PI * 2; angle += rippleDensity) {
                const x = Math.floor(centerX + Math.cos(angle) * rippleRadius);
                const y = Math.floor(centerY + Math.sin(angle) * rippleRadius);

                if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                    const entity = new LifeForm(rippleType, x, y);
                    entity.consciousness = 80 - (ripple * 5);
                    entity.traits.resonance = 0.9 - (ripple * 0.1);
                    this.setCell(x, y, entity);

                    // Add wave interference patterns
                    if (ripple % 2 === 0) {
                        for (let interference = 0; interference < 3; interference++) {
                            const intAngle = angle + (Math.random() - 0.5) * 0.5;
                            const intRadius = rippleRadius + (Math.random() - 0.5) * 3;
                            const intX = Math.floor(centerX + Math.cos(intAngle) * intRadius);
                            const intY = Math.floor(centerY + Math.sin(intAngle) * intRadius);

                            if (intX >= 0 && intX < this.width && intY >= 0 && intY < this.height &&
                                !this.getCell(intX, intY) && Math.random() < 0.3) {
                                const interference = new LifeForm('catalyst', intX, intY);
                                interference.consciousness = 70;
                                interference.traits.resonance = 0.7;
                                this.setCell(intX, intY, interference);
                            }
                        }
                    }
                }
            }
        }

        // Add central source
        const source = new LifeForm('ai', centerX, centerY);
        source.consciousness = 95;
        source.traits.resonance = 0.95;
        this.setCell(centerX, centerY, source);
    }

    createMosaicPattern() {
        const tileSize = 8 + Math.floor(Math.random() * 6);
        const tilesX = Math.floor(this.width / tileSize);
        const tilesY = Math.floor(this.height / tileSize);

        const patterns = [
            'checkerboard', 'spiral', 'cross', 'diamond', 'random'
        ];

        for (let tileY = 0; tileY < tilesY; tileY++) {
            for (let tileX = 0; tileX < tilesX; tileX++) {
                const pattern = patterns[Math.floor(Math.random() * patterns.length)];
                const baseX = tileX * tileSize;
                const baseY = tileY * tileSize;

                this.createMosaicTile(baseX, baseY, tileSize, pattern);
            }
        }
    }

    createMosaicTile(baseX, baseY, size, pattern) {
        const entityTypes = ['plant', 'animal', 'ai', 'symbiote', 'catalyst'];
        const primaryType = entityTypes[Math.floor(Math.random() * entityTypes.length)];
        const secondaryType = entityTypes[Math.floor(Math.random() * entityTypes.length)];

        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                const worldX = baseX + x;
                const worldY = baseY + y;

                if (worldX >= this.width || worldY >= this.height) continue;

                let shouldPlace = false;
                let entityType = primaryType;

                switch (pattern) {
                    case 'checkerboard':
                        shouldPlace = (x + y) % 2 === 0;
                        entityType = shouldPlace ? primaryType : secondaryType;
                        break;
                    case 'spiral':
                        const centerX = size / 2;
                        const centerY = size / 2;
                        const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
                        const angle = Math.atan2(y - centerY, x - centerX);
                        shouldPlace = (distance + angle * 2) % 3 < 1.5;
                        break;
                    case 'cross':
                        shouldPlace = x === Math.floor(size / 2) || y === Math.floor(size / 2);
                        break;
                    case 'diamond':
                        const diamondDist = Math.abs(x - size / 2) + Math.abs(y - size / 2);
                        shouldPlace = diamondDist < size / 3;
                        break;
                    case 'random':
                        shouldPlace = Math.random() < 0.6;
                        break;
                }

                if (shouldPlace) {
                    const entity = new LifeForm(entityType, worldX, worldY);
                    entity.consciousness = 60 + Math.random() * 30;
                    entity.traits.adaptation = 0.7 + Math.random() * 0.2;
                    this.setCell(worldX, worldY, entity);
                }
            }
        }
    }

    createPhoenixPattern() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const wingSpan = Math.min(this.width, this.height) / 3;

        // Create phoenix body with AI core
        for (let dy = -2; dy <= 2; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                const x = centerX + dx;
                const y = centerY + dy;

                if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                    const ai = new LifeForm('ai', x, y);
                    ai.consciousness = 95;
                    ai.traits.resonance = 0.95;
                    this.setCell(x, y, ai);
                }
            }
        }

        // Create wings with catalyst entities
        const wingPoints = [
            // Left wing
            [-wingSpan * 0.8, -wingSpan * 0.3],
            [-wingSpan * 0.6, -wingSpan * 0.6],
            [-wingSpan * 0.4, -wingSpan * 0.4],
            // Right wing
            [wingSpan * 0.8, -wingSpan * 0.3],
            [wingSpan * 0.6, -wingSpan * 0.6],
            [wingSpan * 0.4, -wingSpan * 0.4]
        ];

        wingPoints.forEach(([wx, wy]) => {
            const wingX = Math.floor(centerX + wx);
            const wingY = Math.floor(centerY + wy);

            // Create wing structure
            for (let feather = 0; feather < 8; feather++) {
                const featherAngle = Math.atan2(wy, wx) + (Math.random() - 0.5) * 0.5;
                const featherLength = 3 + Math.random() * 5;

                for (let f = 0; f < featherLength; f++) {
                    const x = Math.floor(wingX + Math.cos(featherAngle) * f);
                    const y = Math.floor(wingY + Math.sin(featherAngle) * f);

                    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                        const featherEntity = new LifeForm('catalyst', x, y);
                        featherEntity.consciousness = 85 - f * 5;
                        featherEntity.traits.resonance = 0.8;
                        this.setCell(x, y, featherEntity);
                    }
                }
            }
        });

        // Create tail feathers
        for (let tail = 0; tail < 5; tail++) {
            const tailAngle = Math.PI / 2 + (tail - 2) * 0.3;
            const tailLength = 8 + Math.random() * 6;

            for (let t = 0; t < tailLength; t++) {
                const x = Math.floor(centerX + Math.cos(tailAngle) * t);
                const y = Math.floor(centerY + wingSpan * 0.3 + Math.sin(tailAngle) * t);

                if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                    const tailEntity = new LifeForm('symbiote', x, y);
                    tailEntity.consciousness = 80;
                    tailEntity.traits.cooperation = 0.9;
                    this.setCell(x, y, tailEntity);
                }
            }
        }

        // Add flame aura around phoenix
        for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 12) {
            const flameRadius = wingSpan * 1.2;
            const x = Math.floor(centerX + Math.cos(angle) * flameRadius);
            const y = Math.floor(centerY + Math.sin(angle) * flameRadius);

            if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                const flame = new LifeForm('catalyst', x, y);
                flame.consciousness = 75;
                flame.traits.resonance = 0.85;
                this.setCell(x, y, flame);
            }
        }
    }

    createWebPattern() {
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        const webRadius = Math.min(this.width, this.height) / 3;

        // Create web center with AI
        const spider = new LifeForm('ai', centerX, centerY);
        spider.consciousness = 90;
        spider.traits.resonance = 0.9;
        this.setCell(centerX, centerY, spider);

        // Create radial threads
        const radialThreads = 8;
        for (let thread = 0; thread < radialThreads; thread++) {
            const angle = (thread / radialThreads) * Math.PI * 2;

            for (let r = 2; r < webRadius; r += 2) {
                const x = Math.floor(centerX + Math.cos(angle) * r);
                const y = Math.floor(centerY + Math.sin(angle) * r);

                if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                    const thread = new LifeForm('symbiote', x, y);
                    thread.consciousness = 75;
                    thread.traits.cooperation = 0.85;
                    this.setCell(x, y, thread);
                }
            }
        }

        // Create concentric circles
        const circles = 4;
        for (let circle = 1; circle <= circles; circle++) {
            const circleRadius = (circle / circles) * webRadius;
            const circumference = Math.PI * 2 * circleRadius;
            const points = Math.floor(circumference / 3);

            for (let point = 0; point < points; point++) {
                const angle = (point / points) * Math.PI * 2;
                const x = Math.floor(centerX + Math.cos(angle) * circleRadius);
                const y = Math.floor(centerY + Math.sin(angle) * circleRadius);

                if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                    const webPoint = new LifeForm('catalyst', x, y);
                    webPoint.consciousness = 80 - circle * 10;
                    webPoint.traits.resonance = 0.8;
                    this.setCell(x, y, webPoint);
                }
            }
        }

        // Add trapped prey (animals) in web
        const preyCount = 4 + Math.floor(Math.random() * 4);
        for (let prey = 0; prey < preyCount; prey++) {
            const angle = Math.random() * Math.PI * 2;
            const distance = webRadius * 0.3 + Math.random() * webRadius * 0.5;
            const x = Math.floor(centerX + Math.cos(angle) * distance);
            const y = Math.floor(centerY + Math.sin(angle) * distance);

            if (x >= 0 && x < this.width && y >= 0 && y < this.height && !this.getCell(x, y)) {
                const preyAnimal = new LifeForm('animal', x, y);
                preyAnimal.consciousness = 60;
                preyAnimal.traits.aggression = 0.3; // Weakened by web
                this.setCell(x, y, preyAnimal);
            }
        }
    }

    createBloomPattern() {
        const bloomCenters = 3 + Math.floor(Math.random() * 3);

        for (let bloom = 0; bloom < bloomCenters; bloom++) {
            const centerX = Math.floor(Math.random() * this.width);
            const centerY = Math.floor(Math.random() * this.height);
            const bloomRadius = 8 + Math.floor(Math.random() * 8);

            // Create flower center
            const center = new LifeForm('plant', centerX, centerY);
            center.consciousness = 85;
            center.traits.cooperation = 0.9;
            this.setCell(centerX, centerY, center);

            // Create petals
            const petals = 6 + Math.floor(Math.random() * 6);
            for (let petal = 0; petal < petals; petal++) {
                const petalAngle = (petal / petals) * Math.PI * 2;
                const petalLength = bloomRadius * 0.8;

                for (let p = 1; p < petalLength; p++) {
                    const x = Math.floor(centerX + Math.cos(petalAngle) * p);
                    const y = Math.floor(centerY + Math.sin(petalAngle) * p);

                    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                        const petalEntity = new LifeForm('plant', x, y);
                        petalEntity.consciousness = 80 - p * 3;
                        petalEntity.traits.adaptation = 0.85;
                        this.setCell(x, y, petalEntity);
                    }
                }
            }

            // Create pollinator ring (symbiotes)
            for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 8) {
                const pollinatorRadius = bloomRadius * 1.2;
                const x = Math.floor(centerX + Math.cos(angle) * pollinatorRadius);
                const y = Math.floor(centerY + Math.sin(angle) * pollinatorRadius);

                if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                    const pollinator = new LifeForm('symbiote', x, y);
                    pollinator.consciousness = 75;
                    pollinator.traits.cooperation = 0.95;
                    this.setCell(x, y, pollinator);
                }
            }

            // Add nectar trails (catalysts)
            const trails = 3;
            for (let trail = 0; trail < trails; trail++) {
                const trailAngle = Math.random() * Math.PI * 2;
                const trailLength = bloomRadius * 1.5;

                for (let t = bloomRadius; t < trailLength; t += 2) {
                    const x = Math.floor(centerX + Math.cos(trailAngle) * t);
                    const y = Math.floor(centerY + Math.sin(trailAngle) * t);

                    if (x >= 0 && x < this.width && y >= 0 && y < this.height &&
                        !this.getCell(x, y) && Math.random() < 0.6) {
                        const nectar = new LifeForm('catalyst', x, y);
                        nectar.consciousness = 70;
                        nectar.traits.resonance = 0.8;
                        this.setCell(x, y, nectar);
                    }
                }
            }
        }
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Create game with dynamic grid size based on container
    const container = document.querySelector('.grid-container');
    const cellSize = 15;  // Each cell will be 15x15 pixels
    const width = Math.floor(container.clientWidth / cellSize);
    const height = Math.floor(container.clientHeight / cellSize);
    const game = new Game(width, height);
}); 