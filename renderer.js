class GridRenderer {
    constructor(canvas, gridWidth, gridHeight) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.gridWidth = gridWidth;
        this.gridHeight = gridHeight;
        
        // Set canvas size to match container while maintaining aspect ratio
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        // Calculate cell size
        this.updateCellSize();
    }

    resizeCanvas() {
        const container = this.canvas.parentElement;
        const containerStyle = window.getComputedStyle(container);
        const maxWidth = parseInt(containerStyle.width) - 20; // Account for padding
        const maxHeight = parseInt(containerStyle.height) - 20;
        
        // Calculate size while maintaining aspect ratio
        const aspectRatio = this.gridWidth / this.gridHeight;
        let width = maxWidth;
        let height = width / aspectRatio;
        
        if (height > maxHeight) {
            height = maxHeight;
            width = height * aspectRatio;
        }
        
        this.canvas.width = width;
        this.canvas.height = height;
        this.updateCellSize();
    }

    updateCellSize() {
        this.cellWidth = this.canvas.width / this.gridWidth;
        this.cellHeight = this.canvas.height / this.gridHeight;
    }

    render(grid) {
        // Clear canvas
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw grid lines
        this.ctx.strokeStyle = '#1a1a1a';
        this.ctx.lineWidth = 0.5;
        
        // Vertical lines
        for (let x = 0; x <= this.gridWidth; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * this.cellWidth, 0);
            this.ctx.lineTo(x * this.cellWidth, this.canvas.height);
            this.ctx.stroke();
        }
        
        // Horizontal lines
        for (let y = 0; y <= this.gridHeight; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * this.cellHeight);
            this.ctx.lineTo(this.canvas.width, y * this.cellHeight);
            this.ctx.stroke();
        }
        
        // Draw life forms
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                const cell = grid[y * this.gridWidth + x];
                if (cell) {
                    this.drawCell(x, y, cell);
                }
            }
        }
    }

    drawCell(x, y, cell) {
        const padding = 1;
        this.ctx.fillStyle = cell.color;
        this.ctx.fillRect(
            x * this.cellWidth + padding,
            y * this.cellHeight + padding,
            this.cellWidth - padding * 2,
            this.cellHeight - padding * 2
        );
        
        // Add glow effect based on consciousness
        if (cell.consciousness > 50) {
            const glow = (cell.consciousness - 50) / 50;
            this.ctx.shadowColor = cell.color;
            this.ctx.shadowBlur = 10 * glow;
            this.ctx.fillRect(
                x * this.cellWidth + padding,
                y * this.cellHeight + padding,
                this.cellWidth - padding * 2,
                this.cellHeight - padding * 2
            );
            this.ctx.shadowBlur = 0;
        }
    }

    addGlow(x, y, color, intensity) {
        this.ctx.shadowColor = color;
        this.ctx.shadowBlur = 10 * intensity;
        this.ctx.fillStyle = color;
        this.ctx.fillRect(
            x * this.cellWidth + 1,
            y * this.cellHeight + 1,
            this.cellWidth - 2,
            this.cellHeight - 2
        );
        this.ctx.shadowBlur = 0;
    }

    addSparkle(x, y, color) {
        const centerX = x * this.cellWidth + this.cellWidth / 2;
        const centerY = y * this.cellHeight + this.cellHeight / 2;
        const radius = Math.min(this.cellWidth, this.cellHeight) / 4;
        
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        this.ctx.fillStyle = color;
        this.ctx.fill();
        
        // Add sparkle effect
        this.ctx.shadowColor = color;
        this.ctx.shadowBlur = 5;
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, radius / 2, 0, Math.PI * 2);
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fill();
        this.ctx.shadowBlur = 0;
    }

    screenToGrid(screenX, screenY) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        
        const canvasX = (screenX - rect.left) * scaleX;
        const canvasY = (screenY - rect.top) * scaleY;
        
        return {
            x: Math.floor(canvasX / this.cellWidth),
            y: Math.floor(canvasY / this.cellHeight)
        };
    }
} 