// Graph Renderer - D3.js based visualization
class GraphRenderer {
    constructor(containerId) {
        this.container = d3.select(`#${containerId}`);
        this.svg = null;
        this.simulation = null;
        this.nodes = [];
        this.links = [];
        this.zoom = null;
        this.tooltip = null;
        
        // Configuration
        this.config = {
            width: 1200,
            height: 800,
            nodeRadius: {
                function: 8,
                class: 12,
                module: 16,
                import: 6,
                interface: 10,
                type: 8
            },
            colors: {
                function: '#4CAF50',
                class: '#2196F3',
                module: '#FF9800',
                import: '#9C27B0',
                interface: '#00BCD4',
                type: '#795548'
            },
            forces: {
                link: 50,
                charge: -300,
                center: 1,
                collision: 2
            }
        };

        this.initializeContainer();
    }

    // Initialize the SVG container
    initializeContainer() {
        // Clear existing content
        this.container.selectAll('*').remove();
        
        // Get container dimensions
        const containerRect = this.container.node().getBoundingClientRect();
        this.config.width = containerRect.width || 1200;
        this.config.height = containerRect.height || 800;

        // Create SVG
        this.svg = this.container
            .append('svg')
            .attr('width', '100%')
            .attr('height', '100%')
            .attr('viewBox', `0 0 ${this.config.width} ${this.config.height}`);

        // Add zoom behavior
        this.zoom = d3.zoom()
            .scaleExtent([0.1, 4])
            .on('zoom', (event) => {
                this.svg.select('.graph-group')
                    .attr('transform', event.transform);
            });

        this.svg.call(this.zoom);

        // Create main graph group
        this.graphGroup = this.svg.append('g').attr('class', 'graph-group');

        // Add arrow markers for directed edges
        this.svg.append('defs')
            .selectAll('marker')
            .data(['end'])
            .enter().append('marker')
            .attr('id', 'arrowhead')
            .attr('viewBox', '0 -5 10 10')
            .attr('refX', 15)
            .attr('refY', 0)
            .attr('markerWidth', 6)
            .attr('markerHeight', 6)
            .attr('orient', 'auto')
            .append('path')
            .attr('d', 'M0,-5L10,0L0,5')
            .attr('class', 'arrowhead')
            .style('fill', '#999');

        // Initialize tooltip
        this.tooltip = d3.select('body').append('div')
            .attr('class', 'tooltip')
            .style('opacity', 0);

        // Add resize listener
        window.addEventListener('resize', () => {
            this.handleResize();
        });
    }

    // Handle window resize
    handleResize() {
        const containerRect = this.container.node().getBoundingClientRect();
        this.config.width = containerRect.width || 1200;
        this.config.height = containerRect.height || 800;
        
        this.svg.attr('viewBox', `0 0 ${this.config.width} ${this.config.height}`);
        
        if (this.simulation) {
            this.simulation
                .force('center', d3.forceCenter(this.config.width / 2, this.config.height / 2))
                .alpha(0.3)
                .restart();
        }
    }

    // Render the graph
    render(data) {
        this.nodes = data.nodes.map(d => ({ ...d }));
        this.links = data.links.map(d => ({ ...d }));

        // Clear existing elements
        this.graphGroup.selectAll('.link').remove();
        this.graphGroup.selectAll('.node').remove();
        this.graphGroup.selectAll('.label').remove();

        this.createSimulation();
        this.renderLinks();
        this.renderNodes();
        this.renderLabels();

        // Start simulation
        this.simulation.nodes(this.nodes);
        this.simulation.force('link').links(this.links);
        this.simulation.alpha(1).restart();
    }

    // Create force simulation
    createSimulation() {
        if (this.simulation) {
            this.simulation.stop();
        }

        this.simulation = d3.forceSimulation()
            .force('link', d3.forceLink()
                .id(d => d.id)
                .distance(this.config.forces.link)
                .strength(0.1))
            .force('charge', d3.forceManyBody()
                .strength(this.config.forces.charge))
            .force('center', d3.forceCenter(this.config.width / 2, this.config.height / 2))
            .force('collision', d3.forceCollide()
                .radius(d => this.getNodeRadius(d) * this.config.forces.collision))
            .on('tick', () => this.onTick());
    }

    // Render links
    renderLinks() {
        this.linkElements = this.graphGroup.selectAll('.link')
            .data(this.links)
            .enter().append('path')
            .attr('class', 'link')
            .attr('stroke-width', d => this.getLinkWidth(d))
            .attr('stroke', d => this.getLinkColor(d))
            .attr('marker-end', 'url(#arrowhead)');
    }

    // Render nodes
    renderNodes() {
        this.nodeElements = this.graphGroup.selectAll('.node')
            .data(this.nodes)
            .enter().append('circle')
            .attr('class', d => `node ${d.type}`)
            .attr('r', d => this.getNodeRadius(d))
            .attr('fill', d => this.getNodeColor(d))
            .attr('stroke', d => this.getNodeStroke(d))
            .attr('stroke-width', 2)
            .call(d3.drag()
                .on('start', (event, d) => this.onDragStart(event, d))
                .on('drag', (event, d) => this.onDrag(event, d))
                .on('end', (event, d) => this.onDragEnd(event, d)))
            .on('click', (event, d) => this.onNodeClick(event, d))
            .on('mouseover', (event, d) => this.onNodeMouseOver(event, d))
            .on('mouseout', (event, d) => this.onNodeMouseOut(event, d));
    }

    // Render labels
    renderLabels() {
        this.labelElements = this.graphGroup.selectAll('.label')
            .data(this.nodes.filter(d => d.type !== 'import' || !this.isExternalImport(d)))
            .enter().append('text')
            .attr('class', 'node-label')
            .attr('text-anchor', 'middle')
            .attr('dy', '.35em')
            .text(d => this.getNodeLabel(d))
            .style('font-size', d => this.getLabelFontSize(d))
            .style('pointer-events', 'none');
    }

    // Simulation tick handler
    onTick() {
        // Update link positions
        this.linkElements
            .attr('d', d => {
                const dx = d.target.x - d.source.x;
                const dy = d.target.y - d.source.y;
                const dr = Math.sqrt(dx * dx + dy * dy);
                
                // Calculate curve for multiple links between same nodes
                const curve = this.calculateCurve(d);
                
                return `M${d.source.x},${d.source.y}Q${d.source.x + dx/2 + curve},${d.source.y + dy/2 + curve} ${d.target.x},${d.target.y}`;
            });

        // Update node positions
        this.nodeElements
            .attr('cx', d => d.x)
            .attr('cy', d => d.y);

        // Update label positions
        this.labelElements
            .attr('x', d => d.x)
            .attr('y', d => d.y);
    }

    // Calculate curve for links
    calculateCurve(link) {
        const sameLinks = this.links.filter(l => 
            (l.source.id === link.source.id && l.target.id === link.target.id) ||
            (l.source.id === link.target.id && l.target.id === link.source.id)
        );
        
        if (sameLinks.length > 1) {
            const index = sameLinks.indexOf(link);
            return (index - sameLinks.length / 2) * 20;
        }
        return 0;
    }

    // Get node radius based on type
    getNodeRadius(node) {
        return this.config.nodeRadius[node.type] || 8;
    }

    // Get node color based on type
    getNodeColor(node) {
        return this.config.colors[node.type] || '#999';
    }

    // Get node stroke color
    getNodeStroke(node) {
        const color = d3.color(this.getNodeColor(node));
        return color.darker(0.5);
    }

    // Get link width based on type
    getLinkWidth(link) {
        const widths = {
            'calls': 2,
            'imports': 3,
            'extends': 4,
            'implements': 3,
            'instantiates': 2,
            'references': 1
        };
        return widths[link.type] || 2;
    }

    // Get link color based on type
    getLinkColor(link) {
        const colors = {
            'calls': '#4CAF50',
            'imports': '#2196F3',
            'extends': '#FF9800',
            'implements': '#9C27B0',
            'instantiates': '#F44336',
            'references': '#999'
        };
        return colors[link.type] || '#999';
    }

    // Get node label
    getNodeLabel(node) {
        if (node.name.length > 15) {
            return node.name.substring(0, 12) + '...';
        }
        return node.name;
    }

    // Get label font size
    getLabelFontSize(node) {
        const sizes = {
            module: '14px',
            class: '12px',
            function: '11px',
            interface: '11px',
            type: '10px',
            import: '9px'
        };
        return sizes[node.type] || '11px';
    }

    // Check if import is external
    isExternalImport(node) {
        return node.type === 'import' && node.isExternal;
    }

    // Drag event handlers
    onDragStart(event, d) {
        if (!event.active) this.simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
    }

    onDrag(event, d) {
        d.fx = event.x;
        d.fy = event.y;
    }

    onDragEnd(event, d) {
        if (!event.active) this.simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
    }

    // Node click handler
    onNodeClick(event, node) {
        // Highlight connected nodes
        this.highlightNode(node);
        
        // Dispatch custom event
        const clickEvent = new CustomEvent('nodeClick', {
            detail: { node, event }
        });
        document.dispatchEvent(clickEvent);
    }

    // Node mouseover handler
    onNodeMouseOver(event, node) {
        // Show tooltip
        this.showTooltip(event, node);
        
        // Highlight node
        d3.select(event.target).classed('hovered', true);
    }

    // Node mouseout handler
    onNodeMouseOut(event, node) {
        // Hide tooltip
        this.hideTooltip();
        
        // Remove highlight
        d3.select(event.target).classed('hovered', false);
    }

    // Show tooltip
    showTooltip(event, node) {
        const tooltip = this.tooltip;
        const content = this.generateTooltipContent(node);
        
        tooltip.transition()
            .duration(200)
            .style('opacity', 0.9);
        
        tooltip.html(content)
            .style('left', (event.pageX + 10) + 'px')
            .style('top', (event.pageY - 28) + 'px');
    }

    // Hide tooltip
    hideTooltip() {
        this.tooltip.transition()
            .duration(500)
            .style('opacity', 0);
    }

    // Generate tooltip content
    generateTooltipContent(node) {
        let content = `<strong>${node.name}</strong><br/>`;
        content += `Type: ${node.type}<br/>`;
        content += `File: ${node.file}<br/>`;
        
        if (node.line) {
            content += `Line: ${node.line}<br/>`;
        }
        
        if (node.exported) {
            content += `Exported: Yes<br/>`;
        }
        
        if (node.async) {
            content += `Async: Yes<br/>`;
        }
        
        if (node.abstract) {
            content += `Abstract: Yes<br/>`;
        }
        
        if (node.modifiers && node.modifiers.length > 0) {
            content += `Modifiers: ${node.modifiers.join(', ')}<br/>`;
        }
        
        return content;
    }

    // Highlight node and its connections
    highlightNode(targetNode) {
        // Reset all highlights
        this.clearHighlights();
        
        // Find connected nodes
        const connectedNodes = new Set([targetNode.id]);
        const connectedLinks = [];
        
        this.links.forEach(link => {
            if (link.source.id === targetNode.id || link.target.id === targetNode.id) {
                connectedNodes.add(link.source.id);
                connectedNodes.add(link.target.id);
                connectedLinks.push(link);
            }
        });
        
        // Highlight connected nodes
        this.nodeElements
            .classed('highlighted', d => d.id === targetNode.id)
            .classed('connected', d => connectedNodes.has(d.id) && d.id !== targetNode.id)
            .classed('dimmed', d => !connectedNodes.has(d.id));
        
        // Highlight connected links
        this.linkElements
            .classed('highlighted', d => connectedLinks.includes(d))
            .classed('dimmed', d => !connectedLinks.includes(d));
        
        // Update labels
        this.labelElements
            .classed('highlighted', d => d.id === targetNode.id)
            .classed('dimmed', d => !connectedNodes.has(d.id));
    }

    // Clear all highlights
    clearHighlights() {
        this.nodeElements
            .classed('highlighted', false)
            .classed('connected', false)
            .classed('dimmed', false);
        
        this.linkElements
            .classed('highlighted', false)
            .classed('dimmed', false);
        
        this.labelElements
            .classed('highlighted', false)
            .classed('dimmed', false);
    }

    // Search and highlight nodes
    searchNodes(query) {
        this.clearHighlights();
        
        if (!query || query.trim() === '') {
            return [];
        }
        
        const searchTerm = query.toLowerCase();
        const matchingNodes = this.nodes.filter(node =>
            node.name.toLowerCase().includes(searchTerm) ||
            node.file.toLowerCase().includes(searchTerm)
        );
        
        // Highlight matching nodes
        this.nodeElements
            .classed('search-match', d => matchingNodes.includes(d))
            .classed('dimmed', d => !matchingNodes.includes(d));
        
        this.labelElements
            .classed('search-match', d => matchingNodes.includes(d))
            .classed('dimmed', d => !matchingNodes.includes(d));
        
        return matchingNodes;
    }

    // Filter graph by node types
    filterByTypes(types) {
        this.nodeElements
            .style('display', d => types.includes(d.type) ? 'block' : 'none');
        
        this.labelElements
            .style('display', d => types.includes(d.type) ? 'block' : 'none');
        
        this.linkElements
            .style('display', d => {
                const sourceVisible = types.includes(d.source.type);
                const targetVisible = types.includes(d.target.type);
                return sourceVisible && targetVisible ? 'block' : 'none';
            });
    }

    // Reset view to fit all nodes
    resetView() {
        this.clearHighlights();
        
        if (this.nodes.length === 0) return;
        
        // Calculate bounds
        const bounds = this.calculateBounds();
        const width = bounds.maxX - bounds.minX;
        const height = bounds.maxY - bounds.minY;
        
        // Calculate scale and translation
        const scale = Math.min(
            this.config.width / (width + 100),
            this.config.height / (height + 100),
            2
        );
        
        const translateX = (this.config.width - width * scale) / 2 - bounds.minX * scale;
        const translateY = (this.config.height - height * scale) / 2 - bounds.minY * scale;
        
        // Apply transformation
        this.svg.transition()
            .duration(750)
            .call(this.zoom.transform, d3.zoomIdentity
                .translate(translateX, translateY)
                .scale(scale));
    }

    // Calculate bounds of all nodes
    calculateBounds() {
        if (this.nodes.length === 0) {
            return { minX: 0, minY: 0, maxX: 100, maxY: 100 };
        }
        
        let minX = Infinity, minY = Infinity;
        let maxX = -Infinity, maxY = -Infinity;
        
        this.nodes.forEach(node => {
            if (node.x !== undefined && node.y !== undefined) {
                minX = Math.min(minX, node.x);
                minY = Math.min(minY, node.y);
                maxX = Math.max(maxX, node.x);
                maxY = Math.max(maxY, node.y);
            }
        });
        
        return { minX, minY, maxX, maxY };
    }

    // Export graph as SVG
    exportSVG() {
        const svgElement = this.svg.node();
        const serializer = new XMLSerializer();
        const svgString = serializer.serializeToString(svgElement);
        
        // Create blob and download
        const blob = new Blob([svgString], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = 'dependency-graph.svg';
        a.click();
        
        URL.revokeObjectURL(url);
    }

    // Update graph layout
    updateLayout(layoutType = 'force') {
        switch (layoutType) {
            case 'hierarchical':
                this.applyHierarchicalLayout();
                break;
            case 'circular':
                this.applyCircularLayout();
                break;
            case 'grid':
                this.applyGridLayout();
                break;
            default:
                // Force layout is default
                break;
        }
    }

    // Apply hierarchical layout
    applyHierarchicalLayout() {
        // Group nodes by type/level
        const levels = {
            import: 0,
            module: 1,
            class: 2,
            interface: 2,
            function: 3,
            type: 3
        };
        
        const nodesByLevel = {};
        this.nodes.forEach(node => {
            const level = levels[node.type] || 2;
            if (!nodesByLevel[level]) nodesByLevel[level] = [];
            nodesByLevel[level].push(node);
        });
        
        // Position nodes by level
        Object.keys(nodesByLevel).forEach(level => {
            const nodes = nodesByLevel[level];
            const y = (parseInt(level) + 1) * this.config.height / (Object.keys(nodesByLevel).length + 1);
            
            nodes.forEach((node, i) => {
                node.fx = (i + 1) * this.config.width / (nodes.length + 1);
                node.fy = y;
            });
        });
        
        this.simulation.alpha(0.3).restart();
    }

    // Apply circular layout
    applyCircularLayout() {
        const centerX = this.config.width / 2;
        const centerY = this.config.height / 2;
        const radius = Math.min(this.config.width, this.config.height) / 3;
        
        this.nodes.forEach((node, i) => {
            const angle = (2 * Math.PI * i) / this.nodes.length;
            node.fx = centerX + radius * Math.cos(angle);
            node.fy = centerY + radius * Math.sin(angle);
        });
        
        this.simulation.alpha(0.3).restart();
    }

    // Apply grid layout
    applyGridLayout() {
        const cols = Math.ceil(Math.sqrt(this.nodes.length));
        const cellWidth = this.config.width / cols;
        const cellHeight = this.config.height / Math.ceil(this.nodes.length / cols);
        
        this.nodes.forEach((node, i) => {
            const col = i % cols;
            const row = Math.floor(i / cols);
            
            node.fx = (col + 0.5) * cellWidth;
            node.fy = (row + 0.5) * cellHeight;
        });
        
        this.simulation.alpha(0.3).restart();
    }

    // Get graph statistics
    getStatistics() {
        const nodeTypes = {};
        const linkTypes = {};
        
        this.nodes.forEach(node => {
            nodeTypes[node.type] = (nodeTypes[node.type] || 0) + 1;
        });
        
        this.links.forEach(link => {
            linkTypes[link.type] = (linkTypes[link.type] || 0) + 1;
        });
        
        return {
            totalNodes: this.nodes.length,
            totalLinks: this.links.length,
            nodeTypes,
            linkTypes
        };
    }

    // Clean up
    destroy() {
        if (this.simulation) {
            this.simulation.stop();
        }
        
        if (this.tooltip) {
            this.tooltip.remove();
        }
        
        this.container.selectAll('*').remove();
        
        window.removeEventListener('resize', this.handleResize);
    }
}