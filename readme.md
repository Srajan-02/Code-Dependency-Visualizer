# 🕸️ Code Dependency Visualizer

> **Interactive tool for analyzing and visualizing code dependencies across JavaScript, TypeScript, and Java projects**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow.svg)](https://www.javascript.com/)
[![D3.js](https://img.shields.io/badge/D3.js-v7.8.5-orange.svg)](https://d3js.org/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)

## 📖 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Live Demo](#-live-demo)
- [Installation](#-installation)
- [Usage Guide](#-usage-guide)
- [Conflict Detection](#-conflict-detection)
- [Use Cases](#-use-cases)
- [Architecture Analysis](#-architecture-analysis)
- [API Reference](#-api-reference)
- [Examples](#-examples)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 Overview

The **Code Dependency Visualizer** is a powerful static analysis tool that parses source code files and creates interactive dependency graphs. It helps developers understand code architecture, identify circular dependencies, detect tight coupling, and spot potential design issues before they become problems.

### **What It Does**
- 🔍 **Parses** JavaScript, TypeScript, and Java files using AST analysis
- 🕸️ **Builds** comprehensive dependency graphs with relationship tracking
- 🎨 **Visualizes** dependencies using interactive D3.js force-directed graphs
- ⚡ **Detects** circular dependencies, architectural anti-patterns, and conflicts
- 📊 **Provides** real-time search, filtering, and statistical analysis

### **Why It Matters**
- **Prevent Technical Debt**: Catch architectural issues early
- **Improve Code Quality**: Visualize coupling and cohesion
- **Facilitate Refactoring**: Understand impact of changes
- **Enhance Team Communication**: Share visual architecture insights
- **Speed Up Onboarding**: Help new developers understand codebase structure

---

## ✨ Key Features

### 🔍 **Multi-Language Support**
- **JavaScript** (.js, .jsx) - Functions, classes, imports, exports
- **TypeScript** (.ts, .tsx) - Interfaces, types, generics, decorators
- **Java** (.java) - Classes, interfaces, methods, packages, inheritance

### 🎨 **Interactive Visualization**
- **Force-Directed Graph** with D3.js for natural dependency layout
- **Real-Time Filtering** by node types (functions, classes, modules, imports)
- **Search & Highlight** specific functions, classes, or files
- **Zoom, Pan & Drag** for exploring large codebases
- **Multiple Layouts** (force, hierarchical, circular, grid)
- **Export Functionality** (SVG format for documentation)

### 🔥 **Conflict Detection**
- **Circular Dependencies** - Detect and highlight dependency loops
- **Tight Coupling** - Identify overly connected components
- **Duplicate Functionality** - Spot repeated patterns
- **Resource Conflicts** - Find competing implementations
- **Anti-Pattern Detection** - God objects, singleton conflicts, etc.

### 📊 **Analytics Dashboard**
- **Dependency Statistics** - Node counts, relationship types, complexity metrics
- **File Explorer** - Browse uploaded files with details
- **Node Information Panel** - Detailed properties for selected elements
- **Real-Time Updates** - Live statistics as you explore

---

## 🚀 Live Demo

Try the tool with sample conflict files:
1. Download the [example conflict files](examples/)
2. Open the visualizer in your browser
3. Upload the files and click "Analyze Dependencies"
4. Explore the interactive dependency graph

---

## 📦 Installation

### **Quick Start (No Installation Required)**
1. **Download** all project files to a folder
2. **Open** `index.html` in a modern web browser
3. **Start analyzing** - no server required!

### **Recommended Setup (Local Server)**
```bash
# Clone or download the project
mkdir code-dependency-visualizer
cd code-dependency-visualizer

# Copy all project files here
# Then start a local server:

# Option 1: Python
python3 -m http.server 8080

# Option 2: Node.js (if installed)
npx http-server -p 8080

# Option 3: PHP (if installed)
php -S localhost:8080

# Visit: http://localhost:8080
```

### **File Structure**
```
code-dependency-visualizer/
├── 📄 index.html              # Main application entry point
├── 📄 styles.css              # Complete responsive styling
├── 📄 ast-parser.js           # AST parsing engine
├── 📄 dependency-analyzer.js  # Dependency analysis logic
├── 📄 graph-renderer.js       # D3.js visualization engine
├── 📄 app.js                  # Main application controller
├── 📄 README.md               # This documentation
├── 📁 examples/               # Sample code files for testing
└── 📁 docs/                   # Additional documentation
```

### **Browser Requirements**
- Chrome 60+ (Recommended)
- Firefox 55+
- Safari 12+
- Edge 79+

---

## 📚 Usage Guide

### **Basic Workflow**

#### 1️⃣ **Upload Files**
- Click **"Upload Source Files"** or drag & drop files
- Supports multiple file selection
- Only `.js`, `.ts`, `.jsx`, `.tsx`, `.java` files accepted
- Files are processed client-side (no server upload)

#### 2️⃣ **Analyze Dependencies**
- Click **"Analyze Dependencies"** button
- Watch real-time progress in console (F12 for debugging)
- Analysis includes AST parsing and relationship building

#### 3️⃣ **Explore the Graph**
- **Click nodes** to see detailed information
- **Drag nodes** to reposition and explore
- **Zoom/Pan** to navigate large dependency graphs
- **Search** for specific functions or classes

#### 4️⃣ **Filter & Focus**
- Use checkboxes to show/hide node types:
  - ☑️ **Functions** - Function declarations and expressions
  - ☑️ **Classes** - Class definitions and constructors
  - ☑️ **Modules** - File-level modules
  - ☑️ **Imports** - Import/require statements

#### 5️⃣ **Export Results**
- Click **"Export SVG"** to save the graph
- Use for documentation, presentations, or reports

### **Advanced Features**

#### **Search Functionality**
```
Search Examples:
- "UserService" - Find all UserService references
- "login" - Find all login-related functions
- "Auth" - Find authentication-related components
- "validate" - Find validation functions
```

#### **Keyboard Shortcuts**
- `Ctrl + F` - Focus search box
- `Escape` - Clear search and highlights
- `R` - Reset view to fit all nodes
- `Space` - Pause/resume force simulation

#### **Node Information Panel**
Click any node to see:
- **Name & Type** - Function, class, module, or import
- **File Location** - Source file and line number
- **Properties** - Export status, async, abstract, etc.
- **Dependencies** - Incoming and outgoing relationships
- **Inheritance** - Extends/implements relationships (if applicable)

---

## 🔥 Conflict Detection

### **Types of Conflicts Detected**

#### 1️⃣ **Circular Dependencies** 🔄
**What it is**: When modules or functions depend on each other in a loop
```javascript
// Example circular dependency:
UserService → AuthService → ValidationUtils → UserService
```
**Why it's bad**: 
- Makes code hard to test and maintain
- Can cause initialization issues
- Creates tight coupling between components

**Visual indicators**:
- Red highlighted paths showing the cycle
- Nodes involved in cycles are prominently marked
- Statistics panel shows circular dependency count

#### 2️⃣ **Tight Coupling** 🔗
**What it is**: When components have too many dependencies on each other
```javascript
// Example: DatabaseManager connected to everything
DatabaseManager ↔ UserService
DatabaseManager ↔ AuthService  
DatabaseManager ↔ ValidationUtils
DatabaseManager ↔ Logger
```
**Why it's bad**:
- Changes cascade through the system
- Components can't be tested in isolation
- Reduces reusability and modularity

**Visual indicators**:
- Hub nodes with many connections (large node size)
- Dense clusters of interconnected components
- High edge density in specific graph regions

#### 3️⃣ **Duplicate Functionality** 👥
**What it is**: Multiple implementations of similar functionality
```javascript
// Example: Multiple validation approaches
validateEmail()     // In ValidationUtils
isEmailValid()      // In UserService
checkEmailFormat()  // In AuthService
```
**Why it's bad**:
- Code duplication increases maintenance burden
- Inconsistent behavior across the application
- Higher chance of bugs and security issues

**Visual indicators**:
- Similar function names in different modules
- Parallel dependency patterns
- Multiple paths to achieve same functionality

#### 4️⃣ **Resource Conflicts** ⚡
**What it is**: Multiple components competing for same resources
```javascript
// Example: Multiple database connections
primaryConnection = mysql.createPool(config);
backupConnection = mysql.createPool(config);
readOnlyConnection = mysql.createPool(config);
```
**Why it's bad**:
- Resource waste and potential exhaustion
- Race conditions and data inconsistency
- Performance degradation

**Visual indicators**:
- Multiple similar resource-related nodes
- Competing initialization patterns
- Overlapping resource management functions

#### 5️⃣ **God Objects** 👑
**What it is**: Classes or modules that do too many things
```javascript
// Example: DatabaseManager that does everything
class DatabaseManager {
  // Database operations
  // Caching logic  
  // User management
  // Logging
  // Validation
  // Error handling
}
```
**Why it's bad**:
- Violates single responsibility principle
- Hard to maintain and test
- Creates bottlenecks in development

**Visual indicators**:
- Nodes with unusually high connection counts
- Central nodes that everything depends on
- Large node sizes indicating high complexity

### **How to Interpret Conflict Visualization**

#### **Color Coding**
- 🔴 **Red**: Critical issues (circular dependencies, conflicts)
- 🟠 **Orange**: Warning issues (tight coupling, high complexity)
- 🟡 **Yellow**: Moderate concerns (multiple dependencies)
- 🟢 **Green**: Healthy dependencies
- 🔵 **Blue**: Utility functions (typically low risk)
- 🟣 **Purple**: External imports and libraries

#### **Node Sizes**
- **Large nodes**: High connection count, potential bottlenecks
- **Medium nodes**: Normal dependency levels
- **Small nodes**: Low coupling, good isolation

#### **Edge Thickness**
- **Thick edges**: Heavy dependency usage, critical relationships
- **Medium edges**: Normal dependencies
- **Thin edges**: Light coupling, optional relationships

#### **Graph Patterns**
- **Circular clusters**: Potential circular dependencies
- **Star patterns**: Central hub with many dependencies (God object)
- **Chain patterns**: Sequential dependencies (good)
- **Mesh patterns**: High coupling (potential issue)

---

## 🎯 Use Cases

### 👨‍💼 **For Software Architects**

#### **Architecture Review & Planning**
```
Use Case: Planning a microservices migration
1. Upload entire codebase
2. Identify tightly coupled components
3. Find natural boundaries for service separation
4. Plan gradual decoupling strategy
```

#### **Technical Debt Assessment**
```
Use Case: Quarterly technical debt review
1. Analyze current dependency structure
2. Identify circular dependencies and God objects
3. Prioritize refactoring efforts
4. Track improvement over time
```

#### **New Feature Impact Analysis**
```
Use Case: Planning a major feature addition
1. Identify components that will be affected
2. Understand dependency chains
3. Plan integration points
4. Estimate development complexity
```

### 👨‍💻 **For Senior Developers**

#### **Code Review Enhancement**
```
Use Case: Pull request architectural review
1. Upload changed files plus dependencies
2. Visualize impact of proposed changes
3. Identify potential coupling issues
4. Suggest architectural improvements
```

#### **Refactoring Planning**
```
Use Case: Breaking down a monolithic class
1. Analyze current dependencies
2. Identify extraction opportunities
3. Plan step-by-step refactoring
4. Validate improvements with re-analysis
```

#### **Legacy Code Understanding**
```
Use Case: Working with unfamiliar legacy code
1. Upload relevant source files
2. Navigate dependency graph to understand flow
3. Identify key components and their relationships
4. Plan safe modification strategies
```

### 👥 **For Development Teams**

#### **Onboarding New Team Members**
```
Use Case: Helping new developers understand the codebase
1. Generate visual architecture overview
2. Show how major components interact
3. Highlight important dependency patterns
4. Create interactive exploration sessions
```

#### **Sprint Planning & Estimation**
```
Use Case: Estimating story complexity
1. Identify components affected by user stories
2. Understand dependency complexity
3. Better estimate development effort
4. Plan development sequence to minimize conflicts
```

#### **Cross-Team Coordination**
```
Use Case: Multiple teams working on shared codebase
1. Identify component ownership boundaries
2. Visualize inter-team dependencies
3. Plan integration points
4. Coordinate release strategies
```

### 🎓 **For Educational Purposes**

#### **Teaching Software Architecture**
```
Use Case: Computer science education
1. Show examples of good vs. bad architecture
2. Demonstrate impact of design decisions
3. Interactive exploration of design patterns
4. Visual learning of dependency concepts
```

#### **Code Quality Training**
```
Use Case: Developer training programs
1. Analyze real codebases for learning
2. Identify anti-patterns visually
3. Practice architectural thinking
4. Compare before/after refactoring results
```

### 💼 **For Technical Leadership**

#### **Technology Migration Planning**
```
Use Case: Planning framework or language migration
1. Understand current architecture dependencies
2. Identify migration boundaries
3. Plan incremental migration strategy
4. Track migration progress
```

#### **Team Performance Analysis**
```
Use Case: Understanding development bottlenecks
1. Identify components with high change frequency
2. Find architectural hotspots causing issues
3. Plan architectural improvements
4. Measure team productivity improvements
```

#### **Vendor/Library Assessment**
```
Use Case: Evaluating third-party dependencies
1. Visualize external dependency usage
2. Identify over-reliance on specific libraries
3. Plan dependency reduction or replacement
4. Assess security and maintenance risks
```

---

## 📊 Architecture Analysis

### **Metrics & Indicators**

#### **Complexity Metrics**
- **Node Count**: Total functions, classes, modules
- **Edge Count**: Total dependency relationships
- **Density**: Edges/Nodes ratio (higher = more coupled)
- **Centrality**: Most connected nodes (potential bottlenecks)
- **Clustering**: Groups of tightly connected components

#### **Quality Indicators**
- **Circular Dependencies**: Count and severity
- **God Objects**: Nodes with excessive connections
- **Orphaned Components**: Isolated or barely connected nodes
- **External Dependencies**: Third-party library usage
- **Duplicate Patterns**: Repeated dependency structures

#### **Architecture Patterns**
- **Layered Architecture**: Clear separation of concerns
- **Event-Driven**: Publisher-subscriber relationships
- **Service-Oriented**: Modular, loosely coupled services
- **Monolithic**: High coupling, centralized dependencies

### **Best Practices Analysis**

#### ✅ **Healthy Dependency Patterns**
```
Characteristics of good architecture:
- Low coupling between modules
- High cohesion within modules  
- Clear dependency direction (no cycles)
- Reasonable module sizes
- Appropriate abstraction levels
```

#### ❌ **Problematic Patterns to Avoid**
```
Red flags in dependency graphs:
- Circular dependency loops
- Hub nodes with 20+ connections
- Deep dependency chains (>5 levels)
- Bidirectional dependencies
- Scattered functionality
```

### **Refactoring Strategies**

#### **Breaking Circular Dependencies**
1. **Identify the cycle**: Use the visualizer to trace the loop
2. **Find the weakest link**: Look for optional or indirect dependencies
3. **Introduce abstraction**: Use interfaces or events to break direct coupling
4. **Verify improvement**: Re-analyze to confirm cycle elimination

#### **Reducing Tight Coupling**
1. **Identify hub nodes**: Find components with many connections
2. **Apply single responsibility**: Break large components into smaller ones
3. **Introduce mediators**: Use service layers or event buses
4. **Extract utilities**: Move shared logic to focused utility modules

#### **Eliminating God Objects**
1. **Analyze responsibilities**: What does this component actually do?
2. **Group related functionality**: Find natural cohesive groups
3. **Extract service objects**: Move distinct responsibilities to separate classes
4. **Introduce composition**: Use dependency injection instead of inheritance

---

## 🛠️ API Reference

### **Core Classes**

#### **ASTParser**
```javascript
const parser = new ASTParser();

// Parse a single file
const ast = await parser.parseFile(file);

// Get supported extensions
const extensions = parser.supportedExtensions; // ['.js', '.ts', '.java', ...]

// Parse different language types
const jsAst = parser.parseJavaScript(content, filename);
const tsAst = parser.parseTypeScript(content, filename);  
const javaAst = parser.parseJava(content, filename);
```

#### **DependencyAnalyzer**
```javascript
const analyzer = new DependencyAnalyzer();

// Add parsed AST files
analyzer.addAST(ast1);
analyzer.addAST(ast2);

// Build dependency relationships
analyzer.buildDependencies();

// Get analysis results
const results = analyzer.getResults();
// Returns: { nodes: [...], links: [...], stats: {...} }

// Filter by node types
const filtered = analyzer.filterNodesByType(['function', 'class']);

// Search functionality
const matches = analyzer.searchNodes('UserService');

// Get node dependencies
const deps = analyzer.getNodeDependencies(nodeId);
// Returns: { incoming: [...], outgoing: [...] }
```

#### **GraphRenderer**
```javascript
const renderer = new GraphRenderer('graphContainer');

// Render dependency graph
renderer.render(data);

// Search and highlight
const matches = renderer.searchNodes('searchTerm');

// Clear highlights
renderer.clearHighlights();

// Highlight specific node
renderer.highlightNode(node);

// Reset view
renderer.resetView();

// Export as SVG
renderer.exportSVG();

// Update layout
renderer.updateLayout('hierarchical'); // 'force', 'circular', 'grid'

// Get statistics
const stats = renderer.getStatistics();
```

### **Data Structures**

#### **AST Node Structure**
```javascript
{
  filename: "UserService.js",
  type: "javascript",
  functions: [
    {
      name: "createUser",
      line: 15,
      type: "function",
      async: true,
      exported: true
    }
  ],
  classes: [
    {
      name: "UserService", 
      line: 8,
      extends: "BaseService",
      implements: ["IUserService"],
      exported: true
    }
  ],
  imports: [
    {
      path: "./AuthService.js",
      items: ["AuthService"],
      line: 3
    }
  ]
}
```

#### **Dependency Graph Structure**
```javascript
{
  nodes: [
    {
      id: "UserService.js::createUser",
      name: "createUser",
      type: "function",
      file: "UserService.js",
      line: 15,
      exported: true,
      async: true
    }
  ],
  links: [
    {
      source: "UserService.js::createUser", 
      target: "AuthService.js::validateUser",
      type: "calls",
      line: 18
    }
  ],
  stats: {
    totalFiles: 5,
    totalNodes: 127,
    totalLinks: 203,
    nodeTypes: { function: 78, class: 23, module: 5, import: 21 },
    linkTypes: { calls: 156, imports: 21, extends: 8, implements: 18 }
  }
}
```

### **Configuration Options**

#### **Graph Renderer Configuration**
```javascript
const config = {
  width: 1200,
  height: 800,
  nodeRadius: {
    function: 8,
    class: 12, 
    module: 16,
    import: 6
  },
  colors: {
    function: '#4CAF50',
    class: '#2196F3',
    module: '#FF9800', 
    import: '#9C27B0'
  },
  forces: {
    link: 50,        // Link distance
    charge: -300,    // Node repulsion
    center: 1,       // Centering force
    collision: 2     // Collision detection
  }
};
```

---

## 💡 Examples

### **Example 1: Simple Circular Dependency**

#### **File A.js**
```javascript
import B from './B.js';

export class A {
  constructor() {
    this.b = new B();
  }
  
  methodA() {
    return this.b.methodB();
  }
}
```

#### **File B.js**
```javascript
import A from './A.js'; // Circular dependency!

export class B {
  methodB() {
    // Uses A somehow
    return A.staticMethod();
  }
}
```

#### **Expected Visualization**
- Two nodes: A.js and B.js
- Bidirectional arrows showing circular dependency
- Red highlighting indicating the conflict
- Warning in statistics panel

### **Example 2: God Object Pattern**

#### **DatabaseManager.js**
```javascript
export class DatabaseManager {
  // Database operations
  connect() { ... }
  query() { ... }
  
  // User management 
  createUser() { ... }
  deleteUser() { ... }
  
  // Caching
  setCache() { ... }
  getCache() { ... }
  
  // Logging
  log() { ... }
  error() { ... }
  
  // Validation
  validate() { ... }
}
```

#### **Expected Visualization**
- Large central node (DatabaseManager)
- Many incoming connections from other components
- Hub pattern clearly visible
- High complexity metrics in statistics

### **Example 3: Clean Architecture**

#### **Good Structure**
```javascript
// Domain Layer
export class User { ... }

// Repository Layer  
export class UserRepository { ... }

// Service Layer
export class UserService {
  constructor(repository) {
    this.repository = repository;
  }
}

// Controller Layer
export class UserController {
  constructor(service) {
    this.service = service;
  }
}
```

#### **Expected Visualization**
- Clear layered structure
- Unidirectional dependencies (top to bottom)
- No circular dependencies
- Balanced node sizes
- Clean separation of concerns

---

## 🤝 Contributing

### **Development Setup**
```bash
git clone <repository-url>
cd code-dependency-visualizer

# No build process required - pure vanilla JavaScript
# Just open index.html in browser or run local server

# For development with live reload:
npm install -g live-server
live-server --port=8080
```

### **Code Structure**
- **index.html** - Main entry point and UI structure
- **styles.css** - All styling and responsive design
- **ast-parser.js** - Language parsing and AST generation
- **dependency-analyzer.js** - Relationship analysis and graph building
- **graph-renderer.js** - D3.js visualization and interactions
- **app.js** - Application coordination and event handling

### **Adding New Language Support**
1. Extend `ASTParser` class with new parsing method
2. Add language detection in `parseFile()` method
3. Update `supportedExtensions` array
4. Add parsing regex patterns for language constructs
5. Update documentation and examples

### **Contributing Guidelines**
- Follow existing code style and patterns
- Add comments for complex logic
- Test with various file types and sizes
- Update documentation for new features
- Consider performance impact for large codebases

---

## 🏆 Portfolio Highlights

### **Technical Skills Demonstrated**
- **Static Code Analysis** - Complex AST parsing and relationship detection
- **Data Visualization** - Interactive D3.js graph rendering with real-time updates
- **JavaScript Architecture** - Modular design with clear separation of concerns
- **User Experience** - Intuitive interface with drag-and-drop, search, and filtering
- **Problem Solving** - Identifying and visualizing complex software architecture issues

### **Real-World Applications**
- **Code Quality Assessment** - Automated detection of architectural anti-patterns
- **Technical Debt Management** - Quantifiable metrics for refactoring prioritization
- **Team Communication** - Visual tool for discussing architecture decisions
- **Educational Tool** - Learning aid for understanding software design principles

### **Professional Value**
- **Scalable Solution** - Handles codebases from small projects to large enterprise applications
- **Technology Agnostic** - Supports multiple programming languages
- **No Dependencies** - Pure vanilla JavaScript with minimal external requirements
- **Extensible Design** - Easy to add new languages and analysis features

---

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **D3.js** - Powerful data visualization library
- **Modern Browser APIs** - FileReader, Drag & Drop, Canvas
- **Open Source Community** - Inspiration and best practices

---

## 📞 Support & Contact

- **GitHub Issues** - Bug reports and feature requests
- **Documentation** - Comprehensive guides and examples
- **Community** - Share your analysis results and insights

---

*Built with ❤️ for developers who care about code architecture and quality*