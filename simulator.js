class NetworkSimulator {
    constructor() {
        this.nodes = [];
        this.links = [];
        this.turn = 0;
        this.isAutoPlaying = false;
        this.autoPlayInterval = null;
        
        this.initControls();
        this.generateNetwork();
        this.setupGraph();
        this.updateStats();
    }

    initControls() {
        // Network size control
        const networkSizeSlider = document.getElementById('network-size');
        const networkSizeValue = document.getElementById('network-size-value');
        networkSizeSlider.addEventListener('input', (e) => {
            networkSizeValue.textContent = e.target.value;
        });

        // Infection rate control
        const infectionRateSlider = document.getElementById('infection-rate');
        const infectionRateValue = document.getElementById('infection-rate-value');
        infectionRateSlider.addEventListener('input', (e) => {
            infectionRateValue.textContent = e.target.value + '%';
        });

        // Clique count control
        const cliqueCountSlider = document.getElementById('clique-count');
        const cliqueCountValue = document.getElementById('clique-count-value');
        cliqueCountSlider.addEventListener('input', (e) => {
            cliqueCountValue.textContent = e.target.value;
        });

        // Initial infected control
        const initialInfectedSlider = document.getElementById('initial-infected');
        const initialInfectedValue = document.getElementById('initial-infected-value');
        initialInfectedSlider.addEventListener('input', (e) => {
            initialInfectedValue.textContent = e.target.value;
        });

        // Button controls
        document.getElementById('btn-generate').addEventListener('click', () => {
            this.generateNetwork();
            this.setupGraph();
            this.updateStats();
        });

        document.getElementById('btn-step').addEventListener('click', () => {
            this.step();
        });

        document.getElementById('btn-auto').addEventListener('click', () => {
            this.toggleAutoPlay();
        });

        document.getElementById('btn-reset').addEventListener('click', () => {
            this.reset();
        });
    }

    generateNetwork() {
        const networkSize = parseInt(document.getElementById('network-size').value);
        const cliqueCount = parseInt(document.getElementById('clique-count').value);
        const initialInfectedCount = parseInt(document.getElementById('initial-infected').value);
        
        this.turn = 0;
        this.nodes = [];
        this.links = [];

        // Create cliques
        const cliques = [];
        const nodesPerClique = Math.floor(networkSize / cliqueCount);
        
        for (let c = 0; c < cliqueCount; c++) {
            const clique = {
                id: c,
                nodes: [],
                startX: (c % 3) * 400 + 200,
                startY: Math.floor(c / 3) * 300 + 150
            };
            
            // Create nodes for this clique
            for (let i = 0; i < nodesPerClique; i++) {
                const node = {
                    id: this.nodes.length,
                    clique: c,
                    infected: false,
                    x: clique.startX + (Math.random() - 0.5) * 200,
                    y: clique.startY + (Math.random() - 0.5) * 200
                };
                
                this.nodes.push(node);
                clique.nodes.push(node);
            }
            
            cliques.push(clique);
        }

        // Handle remaining nodes if network size doesn't divide evenly
        const remaining = networkSize % cliqueCount;
        for (let i = 0; i < remaining; i++) {
            const node = {
                id: this.nodes.length,
                clique: i,
                infected: false,
                x: cliques[i].startX + (Math.random() - 0.5) * 200,
                y: cliques[i].startY + (Math.random() - 0.5) * 200
            };
            this.nodes.push(node);
            cliques[i].nodes.push(node);
        }

        // Create intra-clique connections (dense within cliques)
        cliques.forEach(clique => {
            for (let i = 0; i < clique.nodes.length; i++) {
                for (let j = i + 1; j < clique.nodes.length; j++) {
                    if (Math.random() < 0.4) { // 40% chance of connection within clique
                        this.links.push({
                            source: clique.nodes[i],
                            target: clique.nodes[j],
                            type: 'clique'
                        });
                    }
                }
            }
        });

        // Create inter-clique connections (sparse between cliques)
        for (let c1 = 0; c1 < cliques.length; c1++) {
            for (let c2 = c1 + 1; c2 < cliques.length; c2++) {
                const crossConnections = Math.floor(Math.random() * 3) + 1; // 1-3 connections
                for (let i = 0; i < crossConnections; i++) {
                    const node1 = cliques[c1].nodes[Math.floor(Math.random() * cliques[c1].nodes.length)];
                    const node2 = cliques[c2].nodes[Math.floor(Math.random() * cliques[c2].nodes.length)];
                    this.links.push({
                        source: node1,
                        target: node2,
                        type: 'cross-clique'
                    });
                }
            }
        }

        // Randomly infect initial nodes
        const shuffled = [...this.nodes].sort(() => 0.5 - Math.random());
        for (let i = 0; i < Math.min(initialInfectedCount, shuffled.length); i++) {
            shuffled[i].infected = true;
        }
    }

    setupGraph() {
        const svg = d3.select('#network-graph');
        const width = svg.node().clientWidth;
        const height = svg.node().clientHeight;

        svg.selectAll('*').remove();

        // Create simulation
        this.simulation = d3.forceSimulation(this.nodes)
            .force('link', d3.forceLink(this.links).id(d => d.id).distance(d => 
                d.type === 'clique' ? 50 : 150
            ))
            .force('charge', d3.forceManyBody().strength(-100))
            .force('center', d3.forceCenter(width / 2, height / 2))
            .force('collision', d3.forceCollide().radius(15));

        // Create links
        this.link = svg.selectAll('line')
            .data(this.links)
            .enter()
            .append('line')
            .attr('stroke', d => d.type === 'clique' ? '#4a5568' : '#64ffda')
            .attr('stroke-width', d => d.type === 'clique' ? 1.5 : 2.5)
            .attr('stroke-opacity', 0.6);

        // Create nodes
        this.node = svg.selectAll('circle')
            .data(this.nodes)
            .enter()
            .append('circle')
            .attr('r', 8)
            .attr('fill', d => d.infected ? '#ff6b6b' : '#4a5568')
            .attr('stroke', d => d.infected ? '#ff8e8e' : '#718096')
            .attr('stroke-width', 2)
            .call(d3.drag()
                .on('start', (event, d) => this.dragStarted(event, d))
                .on('drag', (event, d) => this.dragged(event, d))
                .on('end', (event, d) => this.dragEnded(event, d)));

        // Update positions on simulation tick
        this.simulation.on('tick', () => {
            this.link
                .attr('x1', d => d.source.x)
                .attr('y1', d => d.source.y)
                .attr('x2', d => d.target.x)
                .attr('y2', d => d.target.y);

            this.node
                .attr('cx', d => d.x)
                .attr('cy', d => d.y);
        });
    }

    dragStarted(event, d) {
        if (!event.active) this.simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
    }

    dragged(event, d) {
        d.fx = event.x;
        d.fy = event.y;
    }

    dragEnded(event, d) {
        if (!event.active) this.simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
    }

    step() {
        const infectionRate = parseInt(document.getElementById('infection-rate').value) / 100;
        
        // Find all infected nodes
        const infectedNodes = this.nodes.filter(n => n.infected);
        
        // Try to infect neighbors
        infectedNodes.forEach(source => {
            // Find all neighbors
            const neighbors = this.links
                .filter(link => link.source === source || link.target === source)
                .map(link => link.source === source ? link.target : link.source);
            
            neighbors.forEach(target => {
                if (!target.infected && Math.random() < infectionRate) {
                    target.infected = true;
                }
            });
        });

        this.turn++;
        this.updateGraph();
        this.updateStats();
    }

    updateGraph() {
        this.node
            .transition()
            .duration(300)
            .attr('fill', d => d.infected ? '#ff6b6b' : '#4a5568')
            .attr('stroke', d => d.infected ? '#ff8e8e' : '#718096');
    }

    updateStats() {
        const susceptible = this.nodes.filter(n => !n.infected).length;
        const infected = this.nodes.filter(n => n.infected).length;
        const total = this.nodes.length;
        const propagationRate = ((infected / total) * 100).toFixed(1);

        document.getElementById('susceptible-count').textContent = susceptible;
        document.getElementById('infected-count').textContent = infected;
        document.getElementById('turn-count').textContent = this.turn;
        document.getElementById('propagation-rate').textContent = propagationRate + '%';
    }

    toggleAutoPlay() {
        this.isAutoPlaying = !this.isAutoPlaying;
        const btn = document.getElementById('btn-auto');
        
        if (this.isAutoPlaying) {
            btn.textContent = '⏸️ Pause';
            btn.style.background = '#ff6b6b';
            this.autoPlayInterval = setInterval(() => {
                const infected = this.nodes.filter(n => n.infected).length;
                if (infected < this.nodes.length) {
                    this.step();
                } else {
                    this.toggleAutoPlay();
                }
            }, 500);
        } else {
            btn.textContent = '⏩ Auto Play';
            btn.style.background = '#64ffda';
            clearInterval(this.autoPlayInterval);
        }
    }

    reset() {
        if (this.isAutoPlaying) {
            this.toggleAutoPlay();
        }
        this.nodes.forEach(node => node.infected = false);
        this.turn = 0;
        
        // Re-infect initial nodes
        const initialInfectedCount = parseInt(document.getElementById('initial-infected').value);
        const shuffled = [...this.nodes].sort(() => 0.5 - Math.random());
        for (let i = 0; i < Math.min(initialInfectedCount, shuffled.length); i++) {
            shuffled[i].infected = true;
        }
        
        this.updateGraph();
        this.updateStats();
    }
}

// Initialize the simulator when page loads
document.addEventListener('DOMContentLoaded', () => {
    new NetworkSimulator();
});