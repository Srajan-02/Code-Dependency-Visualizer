// Dependency Analyzer - Builds dependency graph from parsed ASTs
class DependencyAnalyzer {
    constructor() {
        this.nodes = new Map();
        this.links = [];
        this.fileAsts = new Map();
    }

    // Add parsed AST to analyzer
    addAST(ast) {
        this.fileAsts.set(ast.filename, ast);
        this.extractNodes(ast);
    }

    // Extract nodes from AST
    extractNodes(ast) {
        const filename = ast.filename;

        // Add module node
        this.addNode({
            id: filename,
            name: filename.split('/').pop(),
            type: 'module',
            file: filename,
            line: 1,
            fullPath: filename
        });

        // Extract functions
        if (ast.functions) {
            ast.functions.forEach(func => {
                this.addNode({
                    id: `${filename}::${func.name}`,
                    name: func.name,
                    type: 'function',
                    file: filename,
                    line: func.line,
                    async: func.async || false,
                    exported: func.exported || false,
                    parent: filename
                });
            });
        }

        // Extract classes
        if (ast.classes) {
            ast.classes.forEach(cls => {
                this.addNode({
                    id: `${filename}::${cls.name}`,
                    name: cls.name,
                    type: 'class',
                    file: filename,
                    line: cls.line,
                    extends: cls.extends,
                    implements: cls.implements || [],
                    exported: cls.exported || false,
                    abstract: cls.abstract || false,
                    parent: filename
                });
            });
        }

        // Extract methods (Java)
        if (ast.methods) {
            ast.methods.forEach(method => {
                this.addNode({
                    id: `${filename}::${method.name}`,
                    name: method.name,
                    type: 'function',
                    file: filename,
                    line: method.line,
                    modifiers: method.modifiers || [],
                    abstract: method.abstract || false,
                    parent: filename
                });
            });
        }

        // Extract interfaces
        if (ast.interfaces) {
            ast.interfaces.forEach(iface => {
                this.addNode({
                    id: `${filename}::${iface.name}`,
                    name: iface.name,
                    type: 'interface',
                    file: filename,
                    line: iface.line,
                    extends: iface.extends || [],
                    exported: iface.exported || false,
                    parent: filename
                });
            });
        }

        // Extract types (TypeScript)
        if (ast.types) {
            ast.types.forEach(type => {
                this.addNode({
                    id: `${filename}::${type.name}`,
                    name: type.name,
                    type: 'type',
                    file: filename,
                    line: type.line,
                    exported: type.exported || false,
                    parent: filename
                });
            });
        }

        // Extract imports as nodes
        if (ast.imports) {
            ast.imports.forEach(imp => {
                const importId = `import::${imp.path}`;
                this.addNode({
                    id: importId,
                    name: imp.path.split('/').pop() || imp.path,
                    type: 'import',
                    file: filename,
                    line: imp.line,
                    path: imp.path,
                    items: imp.items || [],
                    isExternal: this.isExternalImport(imp.path),
                    parent: filename
                });
            });
        }
    }

    // Add node to collection
    addNode(node) {
        if (!this.nodes.has(node.id)) {
            this.nodes.set(node.id, node);
        }
    }

    // Build dependency links between nodes
    buildDependencies() {
        this.links = [];

        for (const [filename, ast] of this.fileAsts) {
            this.buildFileDependencies(ast);
        }

        // Build cross-file dependencies
        this.buildCrossFileDependencies();
        
        // Build inheritance relationships
        this.buildInheritanceRelationships();
        
        // Build import relationships
        this.buildImportRelationships();
    }

    // Build dependencies within a file
    buildFileDependencies(ast) {
        const content = ast.content || '';
        const filename = ast.filename;

        // Find function calls within the file
        this.findFunctionCalls(content, ast);
        
        // Find class instantiations
        this.findClassInstantiations(content, ast);
        
        // Find method calls
        this.findMethodCalls(content, ast);
    }

    // Find function calls in content
    findFunctionCalls(content, ast) {
        const functionCallRegex = /(\w+)\s*\(/g;
        let match;

        while ((match = functionCallRegex.exec(content)) !== null) {
            const functionName = match[1];
            const line = this.getLineNumber(content, match.index);

            // Check if it's a function defined in this file
            if (ast.functions && ast.functions.some(f => f.name === functionName)) {
                this.addLink({
                    source: ast.filename,
                    target: `${ast.filename}::${functionName}`,
                    type: 'calls',
                    line: line
                });
            }

            // Check if it's a method call on imported modules
            const importedFunction = this.findImportedFunction(functionName, ast);
            if (importedFunction) {
                this.addLink({
                    source: ast.filename,
                    target: importedFunction,
                    type: 'calls',
                    line: line
                });
            }
        }
    }

    // Find class instantiations
    findClassInstantiations(content, ast) {
        const classInstantiationRegex = /new\s+(\w+)\s*\(/g;
        let match;

        while ((match = classInstantiationRegex.exec(content)) !== null) {
            const className = match[1];
            const line = this.getLineNumber(content, match.index);

            // Check if it's a class defined in this file
            if (ast.classes && ast.classes.some(c => c.name === className)) {
                this.addLink({
                    source: ast.filename,
                    target: `${ast.filename}::${className}`,
                    type: 'instantiates',
                    line: line
                });
            }

            // Check if it's an imported class
            const importedClass = this.findImportedClass(className, ast);
            if (importedClass) {
                this.addLink({
                    source: ast.filename,
                    target: importedClass,
                    type: 'instantiates',
                    line: line
                });
            }
        }
    }

    // Find method calls
    findMethodCalls(content, ast) {
        const methodCallRegex = /(\w+)\.(\w+)\s*\(/g;
        let match;

        while ((match = methodCallRegex.exec(content)) !== null) {
            const objectName = match[1];
            const methodName = match[2];
            const line = this.getLineNumber(content, match.index);

            // Try to resolve the method call
            const resolvedMethod = this.resolveMethodCall(objectName, methodName, ast);
            if (resolvedMethod) {
                this.addLink({
                    source: ast.filename,
                    target: resolvedMethod,
                    type: 'calls',
                    line: line
                });
            }
        }
    }

    // Build cross-file dependencies
    buildCrossFileDependencies() {
        for (const [filename, ast] of this.fileAsts) {
            if (ast.imports) {
                ast.imports.forEach(imp => {
                    // Find the target file for this import
                    const targetFile = this.resolveImportPath(imp.path, filename);
                    if (targetFile && this.fileAsts.has(targetFile)) {
                        const importNodeId = `import::${imp.path}`;
                        
                        // Link from current file to import node
                        this.addLink({
                            source: filename,
                            target: importNodeId,
                            type: 'imports',
                            line: imp.line || 1
                        });

                        // Link from import node to target file
                        this.addLink({
                            source: importNodeId,
                            target: targetFile,
                            type: 'references',
                            line: 1
                        });

                        // Link to specific imported items
                        if (imp.items) {
                            imp.items.forEach(item => {
                                const targetNodeId = `${targetFile}::${item}`;
                                if (this.nodes.has(targetNodeId)) {
                                    this.addLink({
                                        source: importNodeId,
                                        target: targetNodeId,
                                        type: 'imports_item',
                                        line: imp.line || 1
                                    });
                                }
                            });
                        }
                    }
                });
            }
        }
    }

    // Build inheritance relationships
    buildInheritanceRelationships() {
        for (const [filename, ast] of this.fileAsts) {
            // Class inheritance
            if (ast.classes) {
                ast.classes.forEach(cls => {
                    if (cls.extends) {
                        const sourceId = `${filename}::${cls.name}`;
                        const targetId = this.resolveClassName(cls.extends, filename);
                        
                        if (targetId) {
                            this.addLink({
                                source: sourceId,
                                target: targetId,
                                type: 'extends',
                                line: cls.line
                            });
                        }
                    }

                    // Interface implementation
                    if (cls.implements) {
                        cls.implements.forEach(iface => {
                            const sourceId = `${filename}::${cls.name}`;
                            const targetId = this.resolveClassName(iface, filename);
                            
                            if (targetId) {
                                this.addLink({
                                    source: sourceId,
                                    target: targetId,
                                    type: 'implements',
                                    line: cls.line
                                });
                            }
                        });
                    }
                });
            }

            // Interface inheritance
            if (ast.interfaces) {
                ast.interfaces.forEach(iface => {
                    if (iface.extends) {
                        iface.extends.forEach(parentInterface => {
                            const sourceId = `${filename}::${iface.name}`;
                            const targetId = this.resolveClassName(parentInterface, filename);
                            
                            if (targetId) {
                                this.addLink({
                                    source: sourceId,
                                    target: targetId,
                                    type: 'extends',
                                    line: iface.line
                                });
                            }
                        });
                    }
                });
            }
        }
    }

    // Build import relationships
    buildImportRelationships() {
        for (const [filename, ast] of this.fileAsts) {
            if (ast.imports) {
                ast.imports.forEach(imp => {
                    const importNodeId = `import::${imp.path}`;
                    
                    // Link from file to import
                    this.addLink({
                        source: filename,
                        target: importNodeId,
                        type: 'imports',
                        line: imp.line || 1
                    });
                });
            }
        }
    }

    // Add link to collection
    addLink(link) {
        // Avoid duplicate links
        const linkId = `${link.source}->${link.target}::${link.type}`;
        if (!this.links.some(l => `${l.source}->${l.target}::${l.type}` === linkId)) {
            this.links.push(link);
        }
    }

    // Resolve import path to actual filename
    resolveImportPath(importPath, fromFile) {
        // Simple resolution - in a real implementation, this would be more sophisticated
        if (importPath.startsWith('./') || importPath.startsWith('../')) {
            // Relative import
            const basePath = fromFile.substring(0, fromFile.lastIndexOf('/'));
            return this.normalizePath(basePath + '/' + importPath);
        } else if (!importPath.includes('/')) {
            // Might be a local file
            for (const filename of this.fileAsts.keys()) {
                if (filename.includes(importPath)) {
                    return filename;
                }
            }
        }
        return null;
    }

    // Normalize file path
    normalizePath(path) {
        const parts = path.split('/');
        const normalizedParts = [];
        
        for (const part of parts) {
            if (part === '..') {
                normalizedParts.pop();
            } else if (part !== '.' && part !== '') {
                normalizedParts.push(part);
            }
        }
        
        return normalizedParts.join('/');
    }

    // Check if import is external (node_modules, etc.)
    isExternalImport(importPath) {
        return !importPath.startsWith('./') && !importPath.startsWith('../') && !importPath.startsWith('/');
    }

    // Find imported function
    findImportedFunction(functionName, ast) {
        if (!ast.imports) return null;
        
        for (const imp of ast.imports) {
            if (imp.items && imp.items.includes(functionName)) {
                const targetFile = this.resolveImportPath(imp.path, ast.filename);
                if (targetFile) {
                    return `${targetFile}::${functionName}`;
                }
            }
        }
        return null;
    }

    // Find imported class
    findImportedClass(className, ast) {
        if (!ast.imports) return null;
        
        for (const imp of ast.imports) {
            if (imp.items && imp.items.includes(className)) {
                const targetFile = this.resolveImportPath(imp.path, ast.filename);
                if (targetFile) {
                    return `${targetFile}::${className}`;
                }
            }
        }
        return null;
    }

    // Resolve method call
    resolveMethodCall(objectName, methodName, ast) {
        // This is a simplified resolution - a full implementation would need type analysis
        
        // Check if objectName is a known class instance
        for (const [filename, fileAst] of this.fileAsts) {
            if (fileAst.classes) {
                for (const cls of fileAst.classes) {
                    if (cls.name === objectName) {
                        return `${filename}::${methodName}`;
                    }
                }
            }
        }
        
        return null;
    }

    // Resolve class name to full node ID
    resolveClassName(className, fromFile) {
        // First check in the same file
        const localId = `${fromFile}::${className}`;
        if (this.nodes.has(localId)) {
            return localId;
        }
        
        // Check in other files
        for (const [filename, ast] of this.fileAsts) {
            if (ast.classes && ast.classes.some(c => c.name === className && c.exported)) {
                return `${filename}::${className}`;
            }
            if (ast.interfaces && ast.interfaces.some(i => i.name === className && i.exported)) {
                return `${filename}::${className}`;
            }
        }
        
        return null;
    }

    // Get line number from content and index
    getLineNumber(content, index) {
        return content.substring(0, index).split('\n').length;
    }

    // Get analysis results
    getResults() {
        return {
            nodes: Array.from(this.nodes.values()),
            links: this.links,
            stats: {
                totalFiles: this.fileAsts.size,
                totalNodes: this.nodes.size,
                totalLinks: this.links.size,
                nodeTypes: this.getNodeTypeStats(),
                linkTypes: this.getLinkTypeStats()
            }
        };
    }

    // Get node type statistics
    getNodeTypeStats() {
        const stats = {};
        for (const node of this.nodes.values()) {
            stats[node.type] = (stats[node.type] || 0) + 1;
        }
        return stats;
    }

    // Get link type statistics
    getLinkTypeStats() {
        const stats = {};
        for (const link of this.links) {
            stats[link.type] = (stats[link.type] || 0) + 1;
        }
        return stats;
    }

    // Clear all data
    clear() {
        this.nodes.clear();
        this.links = [];
        this.fileAsts.clear();
    }

    // Filter nodes by type
    filterNodesByType(types) {
        const filteredNodes = Array.from(this.nodes.values()).filter(node => types.includes(node.type));
        const nodeIds = new Set(filteredNodes.map(n => n.id));
        
        const filteredLinks = this.links.filter(link => 
            nodeIds.has(link.source) && nodeIds.has(link.target)
        );
        
        return {
            nodes: filteredNodes,
            links: filteredLinks
        };
    }

    // Find nodes matching search query
    searchNodes(query) {
        const searchTerm = query.toLowerCase();
        return Array.from(this.nodes.values()).filter(node => 
            node.name.toLowerCase().includes(searchTerm) ||
            node.file.toLowerCase().includes(searchTerm)
        );
    }

    // Get node dependencies (incoming and outgoing)
    getNodeDependencies(nodeId) {
        const incoming = this.links.filter(link => link.target === nodeId);
        const outgoing = this.links.filter(link => link.source === nodeId);
        
        return { incoming, outgoing };
    }
}