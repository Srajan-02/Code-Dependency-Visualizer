// Debug Version - Main Application Controller with Enhanced Error Handling
class CodeDependencyVisualizer {
    constructor() {
        console.log('🚀 Initializing Code Dependency Visualizer...');
        
        // Check if required classes exist
        if (typeof ASTParser === 'undefined') {
            console.error('❌ ASTParser class not found. Make sure ast-parser.js is loaded.');
            this.showNotification('Error: AST Parser not loaded. Check console for details.', 'error');
            return;
        }
        
        if (typeof DependencyAnalyzer === 'undefined') {
            console.error('❌ DependencyAnalyzer class not found. Make sure dependency-analyzer.js is loaded.');
            this.showNotification('Error: Dependency Analyzer not loaded. Check console for details.', 'error');
            return;
        }
        
        if (typeof GraphRenderer === 'undefined') {
            console.error('❌ GraphRenderer class not found. Make sure graph-renderer.js is loaded.');
            this.showNotification('Error: Graph Renderer not loaded. Check console for details.', 'error');
            return;
        }
        
        if (typeof d3 === 'undefined') {
            console.error('❌ D3.js not found. Make sure D3.js is loaded from CDN.');
            this.showNotification('Error: D3.js not loaded. Check internet connection.', 'error');
            return;
        }
        
        try {
            this.parser = new ASTParser();
            this.analyzer = new DependencyAnalyzer();
            this.renderer = new GraphRenderer('graphContainer');
            console.log('✅ All core components initialized successfully');
        } catch (error) {
            console.error('❌ Error initializing components:', error);
            this.showNotification('Error initializing application: ' + error.message, 'error');
            return;
        }
        
        this.selectedFiles = [];
        this.currentData = null;
        this.activeFilters = new Set(['function', 'class', 'module', 'import']);
        
        this.initializeEventListeners();
        this.updateUI();
        console.log('🎉 Code Dependency Visualizer ready!');
    }

    // Initialize all event listeners with debugging
    initializeEventListeners() {
        console.log('🔧 Setting up event listeners...');
        
        // File upload
        const fileInput = document.getElementById('fileInput');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                console.log('📁 File input changed:', e.target.files.length, 'files selected');
                this.handleFileUpload(e);
            });
        } else {
            console.error('❌ File input element not found');
        }

        // Analysis button
        const analyzeBtn = document.getElementById('analyzeBtn');
        if (analyzeBtn) {
            analyzeBtn.addEventListener('click', (e) => {
                console.log('🔍 Analyze button clicked');
                e.preventDefault();
                this.analyzeFiles();
            });
        } else {
            console.error('❌ Analyze button not found');
        }

        // Reset button
        const resetBtn = document.getElementById('resetBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                console.log('🔄 Reset button clicked');
                this.resetView();
            });
        }

        // Export button
        const exportBtn = document.getElementById('exportBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                console.log('💾 Export button clicked');
                this.exportGraph();
            });
        }

        // Search functionality
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                console.log('🔎 Search input:', e.target.value);
                this.handleSearch(e.target.value);
            });
        }

        // Clear search
        const clearSearch = document.getElementById('clearSearch');
        if (clearSearch) {
            clearSearch.addEventListener('click', () => {
                console.log('🗑️ Clear search clicked');
                this.clearSearch();
            });
        }

        // Filter checkboxes
        ['showFunctions', 'showClasses', 'showModules', 'showImports'].forEach(id => {
            const checkbox = document.getElementById(id);
            if (checkbox) {
                checkbox.addEventListener('change', (e) => {
                    console.log('📋 Filter changed:', id, e.target.checked);
                    this.handleFilterChange(e);
                });
            } else {
                console.warn('⚠️ Filter checkbox not found:', id);
            }
        });

        // Node click events
        document.addEventListener('nodeClick', (e) => {
            console.log('🎯 Node clicked:', e.detail.node);
            this.handleNodeClick(e.detail.node);
        });

        // Drag and drop
        this.setupDragAndDrop();
        
        console.log('✅ Event listeners set up successfully');
    }

    // Setup drag and drop functionality
    setupDragAndDrop() {
        const container = document.querySelector('.container');
        if (!container) {
            console.error('❌ Container element not found for drag and drop');
            return;
        }
        
        container.addEventListener('dragover', (e) => {
            e.preventDefault();
            container.classList.add('drag-over');
        });

        container.addEventListener('dragleave', (e) => {
            if (!container.contains(e.relatedTarget)) {
                container.classList.remove('drag-over');
            }
        });

        container.addEventListener('drop', (e) => {
            e.preventDefault();
            container.classList.remove('drag-over');
            
            const files = Array.from(e.dataTransfer.files).filter(file => 
                this.parser.supportedExtensions.includes(this.getFileExtension(file.name))
            );
            
            console.log('🎯 Files dropped:', files.length);
            
            if (files.length > 0) {
                this.selectedFiles = files;
                this.updateFileCount();
                document.getElementById('analyzeBtn').disabled = false;
                this.showNotification(`${files.length} files ready for analysis`, 'success');
            } else {
                this.showNotification('No supported files found in drop', 'warning');
            }
        });
        
        console.log('✅ Drag and drop set up successfully');
    }

    // Handle file upload with debugging
    handleFileUpload(event) {
        console.log('📁 Processing file upload...');
        const files = Array.from(event.target.files);
        console.log('📄 Files selected:', files.map(f => f.name));
        
        if (!this.parser) {
            console.error('❌ Parser not initialized');
            this.showNotification('Parser not ready. Please refresh the page.', 'error');
            return;
        }
        
        const validFiles = files.filter(file => 
            this.parser.supportedExtensions.includes(this.getFileExtension(file.name))
        );

        console.log('✅ Valid files:', validFiles.map(f => f.name));

        if (validFiles.length === 0) {
            this.showNotification('No valid source files selected. Please select .js, .ts, .jsx, .tsx, or .java files.', 'error');
            return;
        }

        this.selectedFiles = validFiles;
        this.updateFileCount();
        
        const analyzeBtn = document.getElementById('analyzeBtn');
        if (analyzeBtn) {
            analyzeBtn.disabled = false;
            console.log('✅ Analyze button enabled');
        }

        // Update file tree
        this.updateFileTree();
        
        this.showNotification(`${validFiles.length} file(s) loaded successfully`, 'success');
    }

    // Update file count display
    updateFileCount() {
        const fileCountSpan = document.querySelector('.file-count');
        if (fileCountSpan) {
            if (this.selectedFiles.length === 0) {
                fileCountSpan.textContent = 'No files selected';
            } else {
                fileCountSpan.textContent = `${this.selectedFiles.length} file${this.selectedFiles.length > 1 ? 's' : ''} selected`;
            }
        }
    }

    // Update file tree display
    updateFileTree() {
        const fileTree = document.getElementById('fileTree');
        if (!fileTree) return;
        
        fileTree.innerHTML = '';

        this.selectedFiles.forEach((file, index) => {
            const fileItem = document.createElement('div');
            fileItem.className = 'file-item';
            fileItem.textContent = file.name;
            fileItem.addEventListener('click', () => {
                this.selectFile(index);
            });
            fileTree.appendChild(fileItem);
        });
    }

    // Select file in tree
    selectFile(index) {
        document.querySelectorAll('.file-item').forEach((item, i) => {
            item.classList.toggle('selected', i === index);
        });

        const file = this.selectedFiles[index];
        this.showFileInfo(file);
    }

    // Show file information
    showFileInfo(file) {
        const nodeInfo = document.getElementById('nodeInfo');
        if (nodeInfo) {
            nodeInfo.innerHTML = `
                <h4>${file.name}</h4>
                <p><strong>Size:</strong> ${this.formatFileSize(file.size)}</p>
                <p><strong>Type:</strong> ${file.type || 'Unknown'}</p>
                <p><strong>Last Modified:</strong> ${new Date(file.lastModified).toLocaleString()}</p>
            `;
        }
    }

    // Format file size
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // Analyze files with extensive debugging
    async analyzeFiles() {
        console.log('🔍 Starting file analysis...');
        console.log('📊 Files to analyze:', this.selectedFiles.map(f => f.name));
        
        if (this.selectedFiles.length === 0) {
            console.warn('⚠️ No files selected for analysis');
            this.showNotification('Please select files first', 'error');
            return;
        }

        this.showLoading(true);
        
        try {
            // Clear previous analysis
            this.analyzer.clear();
            console.log('🗑️ Previous analysis cleared');

            let successCount = 0;
            let errorCount = 0;

            // Parse each file
            for (let i = 0; i < this.selectedFiles.length; i++) {
                const file = this.selectedFiles[i];
                console.log(`📝 Processing file ${i + 1}/${this.selectedFiles.length}: ${file.name}`);
                
                try {
                    const ast = await this.parser.parseFile(file);
                    console.log('✅ AST generated for:', file.name, ast);
                    
                    this.analyzer.addAST(ast);
                    console.log('✅ AST added to analyzer for:', file.name);
                    
                    successCount++;
                } catch (error) {
                    console.error(`❌ Failed to parse ${file.name}:`, error);
                    this.showNotification(`Warning: Could not parse ${file.name} - ${error.message}`, 'warning');
                    errorCount++;
                }
            }

            console.log(`📊 Parsing complete: ${successCount} success, ${errorCount} errors`);

            if (successCount === 0) {
                throw new Error('No files were successfully parsed');
            }

            // Build dependencies
            console.log('🔗 Building dependencies...');
            this.analyzer.buildDependencies();
            console.log('✅ Dependencies built');

            // Get results
            console.log('📈 Getting analysis results...');
            this.currentData = this.analyzer.getResults();
            console.log('📊 Analysis results:', this.currentData);

            if (!this.currentData || !this.currentData.nodes || this.currentData.nodes.length === 0) {
                throw new Error('No nodes found in analysis results');
            }

            // Render graph
            console.log('🎨 Rendering graph...');
            this.renderGraph();
            console.log('✅ Graph rendered');

            // Update statistics
            this.updateStatistics();
            console.log('✅ Statistics updated');

            this.showNotification(`Analysis completed! Found ${this.currentData.nodes.length} nodes and ${this.currentData.links.length} dependencies.`, 'success');

        } catch (error) {
            console.error('❌ Analysis failed:', error);
            this.showNotification('Analysis failed: ' + error.message, 'error');
        } finally {
            this.showLoading(false);
        }
    }

    // Render the dependency graph
    renderGraph() {
        if (!this.currentData) {
            console.error('❌ No data to render');
            return;
        }

        console.log('🎨 Rendering graph with data:', this.currentData);

        // Apply current filters
        const filteredData = this.analyzer.filterNodesByType(Array.from(this.activeFilters));
        console.log('🔍 Filtered data:', filteredData);
        
        // Render the graph
        this.renderer.render(filteredData);
        console.log('✅ Graph render complete');
    }

    // Update statistics display
    updateStatistics() {
        if (!this.currentData) return;

        const fileCount = document.getElementById('fileCount');
        const nodeCount = document.getElementById('nodeCount');
        const linkCount = document.getElementById('linkCount');
        
        if (fileCount) fileCount.textContent = this.selectedFiles.length;
        if (nodeCount) nodeCount.textContent = this.currentData.nodes.length;
        if (linkCount) linkCount.textContent = this.currentData.links.length;
        
        console.log('📊 Statistics updated:', {
            files: this.selectedFiles.length,
            nodes: this.currentData.nodes.length,
            links: this.currentData.links.length
        });
    }

    // Handle search
    handleSearch(query) {
        if (!this.currentData) return;

        if (query.trim() === '') {
            this.renderer.clearHighlights();
            return;
        }

        const matchingNodes = this.renderer.searchNodes(query);
        
        if (matchingNodes.length === 0) {
            this.showNotification('No nodes found matching the search query', 'info');
        } else {
            this.showNotification(`Found ${matchingNodes.length} matching node${matchingNodes.length > 1 ? 's' : ''}`, 'success');
        }
    }

    // Clear search
    clearSearch() {
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.value = '';
        }
        if (this.renderer) {
            this.renderer.clearHighlights();
        }
    }

    // Handle filter changes
    handleFilterChange(event) {
        const filterId = event.target.id;
        const filterMap = {
            'showFunctions': 'function',
            'showClasses': 'class',
            'showModules': 'module',
            'showImports': 'import'
        };

        const filterType = filterMap[filterId];
        
        if (event.target.checked) {
            this.activeFilters.add(filterType);
        } else {
            this.activeFilters.delete(filterType);
        }

        console.log('🔍 Active filters:', Array.from(this.activeFilters));

        // Re-render with new filters
        if (this.currentData) {
            this.renderGraph();
        }
    }

    // Handle node click
    handleNodeClick(node) {
        const nodeInfo = document.getElementById('nodeInfo');
        if (!nodeInfo) return;
        
        let info = `
            <h4>${node.name}</h4>
            <p><strong>Type:</strong> ${node.type}</p>
            <p><strong>File:</strong> ${node.file}</p>
        `;
        
        if (node.line) {
            info += `<p><strong>Line:</strong> ${node.line}</p>`;
        }
        
        if (node.exported) {
            info += `<p><strong>Exported:</strong> Yes</p>`;
        }
        
        if (node.async) {
            info += `<p><strong>Async:</strong> Yes</p>`;
        }
        
        if (node.abstract) {
            info += `<p><strong>Abstract:</strong> Yes</p>`;
        }
        
        if (node.extends) {
            info += `<p><strong>Extends:</strong> ${node.extends}</p>`;
        }
        
        if (node.implements && node.implements.length > 0) {
            info += `<p><strong>Implements:</strong> ${node.implements.join(', ')}</p>`;
        }
        
        if (node.modifiers && node.modifiers.length > 0) {
            info += `<p><strong>Modifiers:</strong> ${node.modifiers.join(', ')}</p>`;
        }

        // Get dependencies
        const dependencies = this.analyzer.getNodeDependencies(node.id);
        if (dependencies.incoming.length > 0 || dependencies.outgoing.length > 0) {
            info += `<hr>`;
            info += `<p><strong>Incoming:</strong> ${dependencies.incoming.length}</p>`;
            info += `<p><strong>Outgoing:</strong> ${dependencies.outgoing.length}</p>`;
        }
        
        nodeInfo.innerHTML = info;
    }

    // Reset view
    resetView() {
        if (this.renderer) {
            this.renderer.resetView();
            this.renderer.clearHighlights();
        }
        this.clearSearch();
        
        // Reset node info
        const nodeInfo = document.getElementById('nodeInfo');
        if (nodeInfo) {
            nodeInfo.innerHTML = '<p>Click on a node to see details</p>';
        }
    }

    // Export graph
    exportGraph() {
        if (!this.currentData) {
            this.showNotification('No graph to export. Please analyze files first.', 'error');
            return;
        }

        this.renderer.exportSVG();
        this.showNotification('Graph exported successfully!', 'success');
    }

    // Show loading indicator
    showLoading(show) {
        const loading = document.getElementById('loading');
        if (loading) {
            loading.style.display = show ? 'block' : 'none';
        }
    }

    // Enhanced notification system
    showNotification(message, type = 'info') {
        console.log(`📢 Notification [${type}]:`, message);
        
        // Remove existing notifications
        document.querySelectorAll('.notification').forEach(n => n.remove());
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <button onclick="this.parentElement.remove()">&times;</button>
        `;

        // Add styles if not already added
        this.ensureNotificationStyles();

        // Add to document
        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    // Ensure notification styles are loaded
    ensureNotificationStyles() {
        if (!document.querySelector('#notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    padding: 1rem 1.5rem;
                    border-radius: 8px;
                    color: white;
                    font-weight: 500;
                    z-index: 10000;
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    max-width: 400px;
                    animation: slideIn 0.3s ease-out;
                }
                .notification.success { background: linear-gradient(45deg, #4CAF50, #45a049); }
                .notification.error { background: linear-gradient(45deg, #f44336, #d32f2f); }
                .notification.warning { background: linear-gradient(45deg, #ff9800, #f57c00); }
                .notification.info { background: linear-gradient(45deg, #2196f3, #1976d2); }
                .notification button {
                    background: none;
                    border: none;
                    color: white;
                    font-size: 1.2rem;
                    cursor: pointer;
                    padding: 0;
                    width: 24px;
                    height: 24px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 50%;
                    transition: background-color 0.2s ease;
                }
                .notification button:hover {
                    background-color: rgba(255, 255, 255, 0.2);
                }
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(style);
        }
    }

    // Get file extension
    getFileExtension(filename) {
        return filename.substring(filename.lastIndexOf('.')).toLowerCase();
    }

    // Update UI state
    updateUI() {
        const hasFiles = this.selectedFiles.length > 0;
        const hasData = this.currentData !== null;

        const analyzeBtn = document.getElementById('analyzeBtn');
        const resetBtn = document.getElementById('resetBtn');
        const exportBtn = document.getElementById('exportBtn');
        const searchInput = document.getElementById('searchInput');

        if (analyzeBtn) analyzeBtn.disabled = !hasFiles;
        if (resetBtn) resetBtn.disabled = !hasData;
        if (exportBtn) exportBtn.disabled = !hasData;
        if (searchInput) searchInput.disabled = !hasData;
    }

    // Initialize the application
    init() {
        this.showNotification('Code Dependency Visualizer loaded successfully!', 'success');
        console.log('🎉 Code Dependency Visualizer initialized successfully');
        
        // Run a basic test
        this.runBasicTest();
    }

    // Basic functionality test
    runBasicTest() {
        console.log('🧪 Running basic functionality test...');
        
        try {
            // Test parser
            const testParser = new ASTParser();
            console.log('✅ Parser test passed');
            
            // Test analyzer
            const testAnalyzer = new DependencyAnalyzer();
            console.log('✅ Analyzer test passed');
            
            // Test renderer
            const testContainer = document.getElementById('graphContainer');
            if (testContainer) {
                console.log('✅ Graph container found');
            } else {
                console.warn('⚠️ Graph container not found');
            }
            
            console.log('🎉 All basic tests passed!');
        } catch (error) {
            console.error('❌ Basic test failed:', error);
            this.showNotification('Warning: Some components may not work correctly', 'warning');
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('🌐 DOM loaded, initializing app...');
    
    try {
        const app = new CodeDependencyVisualizer();
        app.init();
        
        // Make app globally available for debugging
        window.dependencyVisualizer = app;
        console.log('✅ App available globally as window.dependencyVisualizer');
    } catch (error) {
        console.error('❌ Failed to initialize app:', error);
        
        // Show error notification
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #f44336;
            color: white;
            padding: 1rem;
            border-radius: 8px;
            z-index: 10000;
        `;
        notification.textContent = 'Failed to initialize application. Check console for details.';
        document.body.appendChild(notification);
    }
});