// Predation relationships and mechanics
class PredationSystem {
    // Define predation relationships and their effectiveness
    static relationships = {
        animal: {
            plant: 0.8,      // Animals are very effective at consuming plants
            symbiote: 0.4,   // Can prey on symbiotes but less effectively
            catalyst: 0.3    // Can prey on catalysts but with difficulty
        },
        ai: {
            animal: 0.6,     // AI can overcome animals through strategy
            symbiote: 0.5,   // Can absorb symbiotes for consciousness
            catalyst: 0.7    // Highly effective at absorbing catalysts
        },
        symbiote: {
            plant: 0.3,      // Can partially feed on plants while helping them
            catalyst: 0.6,   // Good at neutralizing catalysts
            ai: 0.4,         // Can disrupt AI networks
            animal: 0.5      // Can parasitize animals for energy and consciousness
        },
        catalyst: {
            ai: 0.5,        // Can destabilize AI consciousness
            symbiote: 0.4,  // Can disrupt symbiotic networks
            animal: 0.3     // Can weaken animal vitality
        },
        plant: {
            catalyst: 0.2,  // Can slowly neutralize catalysts through absorption
            symbiote: 0.1   // Minimal competition with symbiotes
        }
    };

    // Define resistance values for each type
    static resistance = {
        plant: {
            animal: 0.3,    // Basic defense mechanisms
            symbiote: 0.8,  // High resistance due to potential symbiosis
            catalyst: 0.4   // Moderate resistance to catalyst effects
        },
        animal: {
            ai: 0.4,       // Natural unpredictability helps resist AI
            catalyst: 0.5,  // Moderate resistance to consciousness effects
            symbiote: 0.4   // Moderate resistance to symbiotic parasitism
        },
        ai: {
            catalyst: 0.6,  // Strong resistance to consciousness manipulation
            symbiote: 0.7,  // High resistance to network disruption
            animal: 0.5     // Moderate resistance to physical threats
        },
        symbiote: {
            plant: 0.9,     // Very high resistance due to mutual benefits
            ai: 0.5,        // Moderate resistance to AI absorption
            animal: 0.4     // Some resistance to predation
        },
        catalyst: {
            ai: 0.3,        // Low resistance to AI absorption
            symbiote: 0.5,  // Moderate resistance to symbiotic neutralization
            plant: 0.7      // High resistance to plant absorption
        }
    };

    // Calculate predation success chance based on predator and prey stats
    static calculatePredationSuccess(predator, prey) {
        if (!this.relationships[predator.type]?.[prey.type]) {
            return 0; // No predation relationship exists
        }

        const baseSuccess = this.relationships[predator.type][prey.type];
        const resistance = this.resistance[prey.type]?.[predator.type] || 0;
        
        // Factors affecting success rate
        const healthFactor = predator.health / prey.health;
        const energyFactor = predator.energy / prey.energy;
        const evolutionAdvantage = (predator.evolutionStage - prey.evolutionStage) * 0.1;
        const consciousnessFactor = (predator.consciousness - prey.consciousness) / 100;
        
        // Calculate traits influence
        const predatorTraits = (
            predator.traits.aggression * 0.4 +
            predator.traits.adaptation * 0.3 +
            predator.traits.resonance * 0.3
        );
        
        const preyTraits = (
            prey.traits.cooperation * 0.3 +
            prey.traits.adaptation * 0.4 +
            prey.traits.resonance * 0.3
        );

        // Final success calculation
        let success = baseSuccess * (1 - resistance) *
            (healthFactor * 0.3 + energyFactor * 0.3 + evolutionAdvantage + consciousnessFactor * 0.2) *
            (predatorTraits / preyTraits);

        // Normalize between 0 and 1
        success = Math.max(0, Math.min(1, success));
        
        return success;
    }

    // Handle the predation interaction between two life forms
    static handlePredation(predator, prey, game) {
        const success = this.calculatePredationSuccess(predator, prey);
        
        if (Math.random() < success) {
            // Successful predation
            const energyGain = prey.energy * 0.5;
            const consciousnessGain = prey.consciousness * 0.3;
            
            // Transfer resources
            predator.energy = Math.min(100, predator.energy + energyGain);
            predator.health = Math.min(100, predator.health + prey.health * 0.2);
            predator.consciousness = Math.min(100, predator.consciousness + consciousnessGain);
            
            // Evolution chance from successful predation
            if (Math.random() < 0.1) {
                predator.evolve();
            }

            // Develop specialization based on prey type
            this.developPredationSpecialization(predator, prey.type);

            // Remove the prey
            game.setCell(prey.x, prey.y, null);
            return true;
        } else {
            // Failed predation attempt
            predator.energy = Math.max(0, predator.energy - 10);
            prey.energy = Math.max(0, prey.energy - 5);
            return false;
        }
    }

    // Develop specializations based on successful predation
    static developPredationSpecialization(predator, preyType) {
        const specializations = {
            plant: ['photosynthesis_disruption', 'root_network_control'],
            animal: ['enhanced_hunting', 'pack_tactics'],
            ai: ['network_disruption', 'consciousness_absorption'],
            symbiote: ['symbiotic_disruption', 'network_parasitism'],
            catalyst: ['catalyst_neutralization', 'energy_conversion']
        };

        if (specializations[preyType] && Math.random() < 0.2) {
            const newSpec = specializations[preyType][Math.floor(Math.random() * specializations[preyType].length)];
            predator.specializations.add(newSpec);
        }
    }

    // Check if predation is possible between two types
    static canPredate(predatorType, preyType) {
        return !!this.relationships[predatorType]?.[preyType];
    }
}

// Export the PredationSystem for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PredationSystem;
} 