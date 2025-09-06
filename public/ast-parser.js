// AST Parser for JavaScript, TypeScript, and Java files
class ASTParser {
    constructor() {
        this.supportedExtensions = ['.js', '.ts', '.jsx', '.tsx', '.java'];
    }

    // Main parsing method
    async parseFile(file) {
        const content = await this.readFileContent(file);
        const extension = this.getFileExtension(file.name);

        let ast;

        switch (extension) {
            case '.js':
            case '.jsx':
                ast = this.parseJavaScript(content, file.name);
                break;
            case '.ts':
            case '.tsx':
                ast = this.parseTypeScript(content, file.name);
                break;
            case '.java':
                ast = this.parseJava(content, file.name);
                break;
            default:
                throw new Error(`Unsupported file type: ${extension}`);
        }

        // Attach dependencies
        ast.dependencies = this.findDependencies(content, ast);

        return ast;
    }

    // Read file content as text
    readFileContent(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(e);
            reader.readAsText(file);
        });
    }

    // Get file extension
    getFileExtension(filename) {
        return filename.substring(filename.lastIndexOf('.')).toLowerCase();
    }

    // Parse JavaScript/JSX files
    parseJavaScript(content, filename) {
        const ast = {
            filename,
            type: 'javascript',
            functions: [],
            classes: [],
            imports: [],
            exports: [],
            variables: [],
            dependencies: []
        };

        // Remove comments
        const cleanContent = this.removeComments(content);

        // Parse imports
        this.parseImports(cleanContent, ast);

        // Parse functions
        this.parseFunctions(cleanContent, ast);

        // Parse classes
        this.parseClasses(cleanContent, ast);

        // Parse exports
        this.parseExports(cleanContent, ast);

        // Parse variables
        this.parseVariables(cleanContent, ast);

        return ast;
    }

    // Parse TypeScript files
    parseTypeScript(content, filename) {
        const ast = this.parseJavaScript(content, filename);
        ast.type = 'typescript';

        // Additional TypeScript-specific parsing
        this.parseInterfaces(content, ast);
        this.parseTypes(content, ast);

        return ast;
    }

    // Parse Java files
    parseJava(content, filename) {
        const ast = {
            filename,
            type: 'java',
            classes: [],
            interfaces: [],
            methods: [],
            imports: [],
            package: null,
            fields: [],
            dependencies: []
        };

        const cleanContent = this.removeComments(content);

        // Parse package declaration
        this.parseJavaPackage(cleanContent, ast);

        // Parse imports
        this.parseJavaImports(cleanContent, ast);

        // Parse classes
        this.parseJavaClasses(cleanContent, ast);

        // Parse interfaces
        this.parseJavaInterfaces(cleanContent, ast);

        // Parse methods
        this.parseJavaMethods(cleanContent, ast);

        return ast;
    }

    // Remove comments from code
    removeComments(content) {
        // Remove single-line comments
        content = content.replace(/\/\/.*$/gm, '');

        // Remove multi-line comments
        content = content.replace(/\/\*[\s\S]*?\*\//g, '');

        return content;
    }

    // Parse import statements (JS/TS)
    parseImports(content, ast) {
        const importRegex = /import\s+(?:(?:\{[^}]*\}|\*\s+as\s+\w+|\w+)(?:\s*,\s*(?:\{[^}]*\}|\*\s+as\s+\w+|\w+))*\s+from\s+)?['"]([^'"]+)['"];?/g;
        let match;

        while ((match = importRegex.exec(content)) !== null) {
            const importPath = match[1];
            const fullMatch = match[0];

            // Extract imported items
            const importedItems = this.extractImportedItems(fullMatch);

            ast.imports.push({
                path: importPath,
                items: importedItems,
                line: this.getLineNumber(content, match.index),
                raw: fullMatch.trim()
            });
        }

        // Parse require statements
        const requireRegex = /(?:const|let|var)\s+(?:\{[^}]*\}|\w+)\s*=\s*require\(['"]([^'"]+)['"]\);?/g;
        while ((match = requireRegex.exec(content)) !== null) {
            ast.imports.push({
                path: match[1],
                items: ['default'],
                line: this.getLineNumber(content, match.index),
                raw: match[0].trim(),
                type: 'require'
            });
        }
    }

    // Extract imported items from import statement
    extractImportedItems(importStatement) {
        const items = [];

        // Default import
        const defaultMatch = importStatement.match(/import\s+(\w+)/);
        if (defaultMatch) {
            items.push(defaultMatch[1]);
        }

        // Named imports
        const namedMatch = importStatement.match(/\{([^}]+)\}/);
        if (namedMatch) {
            const namedImports = namedMatch[1].split(',').map(item => item.trim());
            items.push(...namedImports);
        }

        // Namespace import
        const namespaceMatch = importStatement.match(/\*\s+as\s+(\w+)/);
        if (namespaceMatch) {
            items.push(namespaceMatch[1]);
        }

        return items;
    }

    // Parse function declarations (JS/TS)
    parseFunctions(content, ast) {
        // Regular function declarations
        const functionRegex = /(?:export\s+)?(?:async\s+)?function\s+(\w+)\s*\([^)]*\)\s*\{/g;
        let match;

        while ((match = functionRegex.exec(content)) !== null) {
            ast.functions.push({
                name: match[1],
                line: this.getLineNumber(content, match.index),
                type: 'function',
                async: match[0].includes('async'),
                exported: match[0].includes('export')
            });
        }

        // Arrow functions
        const arrowRegex = /(?:const|let|var)\s+(\w+)\s*=\s*(?:\([^)]*\)|[^=])\s*=>\s*(?:\{|[^{])/g;
        while ((match = arrowRegex.exec(content)) !== null) {
            ast.functions.push({
                name: match[1],
                line: this.getLineNumber(content, match.index),
                type: 'arrow',
                async: match[0].includes('async')
            });
        }
    }

    // Parse class declarations (JS/TS)
    parseClasses(content, ast) {
        const classRegex = /(?:export\s+)?(?:abstract\s+)?class\s+(\w+)(?:\s+extends\s+(\w+))?(?:\s+implements\s+([^{]+))?\s*\{/g;
        let match;

        while ((match = classRegex.exec(content)) !== null) {
            ast.classes.push({
                name: match[1],
                extends: match[2] || null,
                implements: match[3] ? match[3].split(',').map(i => i.trim()) : [],
                line: this.getLineNumber(content, match.index),
                exported: match[0].includes('export'),
                abstract: match[0].includes('abstract')
            });
        }
    }

    // Parse export statements (JS/TS)
    parseExports(content, ast) {
        // Named exports
        const namedExportRegex = /export\s*\{([^}]+)\}/g;
        let match;

        while ((match = namedExportRegex.exec(content)) !== null) {
            const exports = match[1].split(',').map(item => item.trim());
            exports.forEach(exp => {
                ast.exports.push({
                    name: exp,
                    type: 'named',
                    line: this.getLineNumber(content, match.index)
                });
            });
        }

        // Default exports
        const defaultExportRegex = /export\s+default\s+(?:class\s+)?(\w+)/g;
        while ((match = defaultExportRegex.exec(content)) !== null) {
            ast.exports.push({
                name: match[1],
                type: 'default',
                line: this.getLineNumber(content, match.index)
            });
        }
    }

    // Parse variable declarations (JS/TS)
    parseVariables(content, ast) {
        const variableRegex = /(?:const|let|var)\s+([a-zA-Z_$][\w$]*)\s*=/g;
        let match;

        while ((match = variableRegex.exec(content)) !== null) {
            ast.variables.push({
                name: match[1],
                line: this.getLineNumber(content, match.index),
                type: 'variable'
            });
        }
    }

    // Parse TypeScript interfaces
    parseInterfaces(content, ast) {
        ast.interfaces = [];
        const interfaceRegex = /(?:export\s+)?interface\s+(\w+)(?:\s+extends\s+([^{]+))?\s*\{/g;
        let match;

        while ((match = interfaceRegex.exec(content)) !== null) {
            ast.interfaces.push({
                name: match[1],
                extends: match[2] ? match[2].split(',').map(i => i.trim()) : [],
                line: this.getLineNumber(content, match.index),
                exported: match[0].includes('export')
            });
        }
    }

    // Parse TypeScript types
    parseTypes(content, ast) {
        ast.types = [];
        const typeRegex = /(?:export\s+)?type\s+(\w+)\s*=/g;
        let match;

        while ((match = typeRegex.exec(content)) !== null) {
            ast.types.push({
                name: match[1],
                line: this.getLineNumber(content, match.index),
                exported: match[0].includes('export')
            });
        }
    }

    // Parse Java package declaration
    parseJavaPackage(content, ast) {
        const packageRegex = /package\s+([a-zA-Z][\w.]*);/;
        const match = packageRegex.exec(content);
        if (match) {
            ast.package = match[1];
        }
    }

    // Parse Java imports
    parseJavaImports(content, ast) {
        const importRegex = /import\s+(?:static\s+)?([a-zA-Z][\w.*]*);/g;
        let match;

        while ((match = importRegex.exec(content)) !== null) {
            ast.imports.push({
                path: match[1],
                line: this.getLineNumber(content, match.index),
                static: match[0].includes('static')
            });
        }
    }

    // Parse Java classes
    parseJavaClasses(content, ast) {
        const classRegex = /(?:public\s+|private\s+|protected\s+)?(?:abstract\s+|final\s+)?class\s+(\w+)(?:\s+extends\s+(\w+))?(?:\s+implements\s+([^{]+))?\s*\{/g;
        let match;

        while ((match = classRegex.exec(content)) !== null) {
            ast.classes.push({
                name: match[1],
                extends: match[2] || null,
                implements: match[3] ? match[3].split(',').map(i => i.trim()) : [],
                line: this.getLineNumber(content, match.index),
                modifiers: this.extractJavaModifiers(match[0])
            });
        }
    }

    // Parse Java interfaces
    parseJavaInterfaces(content, ast) {
        const interfaceRegex = /(?:public\s+|private\s+|protected\s+)?interface\s+(\w+)(?:\s+extends\s+([^{]+))?\s*\{/g;
        let match;

        while ((match = interfaceRegex.exec(content)) !== null) {
            ast.interfaces.push({
                name: match[1],
                extends: match[2] ? match[2].split(',').map(i => i.trim()) : [],
                line: this.getLineNumber(content, match.index),
                modifiers: this.extractJavaModifiers(match[0])
            });
        }
    }

    // Parse Java methods
    parseJavaMethods(content, ast) {
        const methodRegex = /(?:public|private|protected)\s+(?:static\s+)?(?:final\s+)?(?:abstract\s+)?(?:\w+(?:<[^>]+>)?)\s+(\w+)\s*\([^)]*\)\s*(?:throws\s+[^{]+)?\s*[{;]/g;
        let match;

        while ((match = methodRegex.exec(content)) !== null) {
            ast.methods.push({
                name: match[1],
                line: this.getLineNumber(content, match.index),
                modifiers: this.extractJavaModifiers(match[0]),
                abstract: match[0].includes('abstract')
            });
        }
    }

    // Extract Java modifiers from declaration
    extractJavaModifiers(declaration) {
        const modifiers = [];
        if (declaration.includes('public')) modifiers.push('public');
        if (declaration.includes('private')) modifiers.push('private');
        if (declaration.includes('protected')) modifiers.push('protected');
        if (declaration.includes('static')) modifiers.push('static');
        if (declaration.includes('final')) modifiers.push('final');
        if (declaration.includes('abstract')) modifiers.push('abstract');
        return modifiers;
    }

    // Get line number from content and index
    getLineNumber(content, index) {
        return content.substring(0, index).split('\n').length;
    }

    // Find dependencies within parsed content
    findDependencies(content, ast) {
        const dependencies = [];

        // Find function calls
        const functionCallRegex = /(\w+)\s*\(/g;
        let match;

        while ((match = functionCallRegex.exec(content)) !== null) {
            const functionName = match[1];

            // Check if it's a known function
            if (ast.functions.some(f => f.name === functionName)) {
                dependencies.push({
                    from: 'current',
                    to: functionName,
                    type: 'function_call',
                    line: this.getLineNumber(content, match.index)
                });
            }
        }

        // Find class instantiations
        const classInstantiationRegex = /new\s+(\w+)\s*\(/g;
        while ((match = classInstantiationRegex.exec(content)) !== null) {
            const className = match[1];

            if (ast.classes.some(c => c.name === className)) {
                dependencies.push({
                    from: 'current',
                    to: className,
                    type: 'class_instantiation',
                    line: this.getLineNumber(content, match.index)
                });
            }
        }

        return dependencies;
    }
}
