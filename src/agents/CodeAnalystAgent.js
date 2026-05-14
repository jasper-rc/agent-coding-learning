class CodeAnalystAgent {
    constructor() {
        this.name = 'CodeAnalystAgent';
        this.patterns = this.initializePatterns();
        this.metrics = {
            analysesPerformed: 0,
            avgConfidence: 0
        };
    }

    initializePatterns() {
        return {
            function: /function\s+(\w+)\s*\(/,
            class: /class\s+(\w+)/,
            async: /async\s+(function|\w+)/,
            import: /import\s+.*?from\s+['"](.+?)['"]/,
            export: /export\s+(default\s+)?(function|class|const)/,
            type: /(interface|type)\s+(\w+)/,
            variable: /(const|let|var)\s+(\w+)/,
            comment: /\/\/|\/\*|\*\//,
            loop: /(for|while|do)\s*\(/,
            conditional: /if\s*\(/
        };
    }

    async process(task) {
        const { context, step } = task;
        this.metrics.analysesPerformed++;

        const result = await this.analyzeCode(context.input);

        this.updateMetrics(result.confidence);

        return {
            analysis: result.analysis,
            confidence: result.confidence,
            details: result.details,
            suggestions: result.suggestions
        };
    }

    async analyzeCode(input) {
        const hasCode = this.detectCodePresence(input);
        
        if (hasCode) {
            return this.performDeepAnalysis(input);
        } else {
            return this.analyzeConceptual(input);
        }
    }

    detectCodePresence(input) {
        const codeIndicators = [
            /function\s*\(/,
            /class\s+/,
            /const\s+/,
            /let\s+/,
            /=>\s*\{?/,
            /import\s+/,
            /export\s+/,
            /\(\s*\)\s*=>/,
            /async\s+/,
            /await\s+/,
            /if\s*\(/,
            /for\s*\(/,
            /while\s*\(/
        ];

        return codeIndicators.some(pattern => pattern.test(input));
    }

    performDeepAnalysis(input) {
        const structure = this.analyzeStructure(input);
        const complexity = this.calculateComplexity(input);
        const patterns = this.detectPatterns(input);
        const issues = this.identifyIssues(input);

        const analysis = this.generateAnalysis(structure, complexity, patterns, issues);

        return {
            analysis,
            confidence: 0.92,
            details: {
                structure,
                complexity,
                patterns,
                issues
            },
            suggestions: this.generateSuggestions(issues, complexity)
        };
    }

    analyzeStructure(input) {
        const lines = input.split('\n');
        const structure = {
            totalLines: lines.length,
            codeLines: 0,
            commentLines: 0,
            blankLines: 0,
            functions: [],
            classes: [],
            imports: [],
            exports: []
        };

        lines.forEach((line, index) => {
            const trimmed = line.trim();
            
            if (trimmed === '') {
                structure.blankLines++;
                return;
            }

            if (trimmed.startsWith('//') || trimmed.startsWith('/*')) {
                structure.commentLines++;
                structure.codeLines++;
                return;
            }

            structure.codeLines++;

            const funcMatch = line.match(/function\s+(\w+)/);
            if (funcMatch) {
                structure.functions.push({ name: funcMatch[1], line: index + 1 });
            }

            const classMatch = line.match(/class\s+(\w+)/);
            if (classMatch) {
                structure.classes.push({ name: classMatch[1], line: index + 1 });
            }

            const importMatch = line.match(/import\s+(?:.*?from\s+)?['"]([^'"]+)['"]/);
            if (importMatch) {
                structure.imports.push(importMatch[1]);
            }

            const exportMatch = line.match(/export\s+(?:default\s+)?(?:function|class|const)/);
            if (exportMatch) {
                structure.exports.push({ line: index + 1 });
            }
        });

        return structure;
    }

    calculateComplexity(input) {
        let score = 0;
        
        const lines = input.split('\n');
        
        score += lines.length * 0.5;
        
        const functionMatches = input.match(/function\s+\w+/g);
        score += (functionMatches?.length || 0) * 2;
        
        const classMatches = input.match(/class\s+\w+/g);
        score += (classMatches?.length || 0) * 3;
        
        const ifMatches = input.match(/if\s*\(/g);
        score += (ifMatches?.length || 0) * 2;
        
        const loopMatches = input.match(/(for|while|do)\s*\(/g);
        score += (loopMatches?.length || 0) * 3;
        
        const asyncMatches = input.match(/async\s+/g);
        score += (asyncMatches?.length || 0) * 1;

        let complexity = 'low';
        if (score > 30) complexity = 'high';
        else if (score > 15) complexity = 'medium';

        return {
            score: Math.round(score),
            complexity,
            cyclomatic: Math.round(score / 10),
            maintainability: Math.max(0, 100 - score).toFixed(1)
        };
    }

    detectPatterns(input) {
        const patterns = [];

        if (/class\s+\w+\s*\{[\s\S]*\}\s*;?\s*$/.test(input)) {
            patterns.push({ name: 'Class', confidence: 0.95 });
        }

        if (/function\s+\w+\s*\([^)]*\)\s*\{[\s\S]*\}\s*$/m.test(input)) {
            patterns.push({ name: 'Function Declaration', confidence: 0.9 });
        }

        if (/\(\s*\)\s*=>\s*\{/.test(input)) {
            patterns.push({ name: 'Arrow Function', confidence: 0.9 });
        }

        if (/\.then\(|\.catch\(/.test(input)) {
            patterns.push({ name: 'Promise Chain', confidence: 0.85 });
        }

        if (/async\s+function|await\s+/.test(input)) {
            patterns.push({ name: 'Async/Await', confidence: 0.9 });
        }

        if (/useState|useEffect|useCallback/.test(input)) {
            patterns.push({ name: 'React Hooks', confidence: 0.95 });
        }

        if (/export\s+default/.test(input)) {
            patterns.push({ name: 'ES Module Export', confidence: 0.95 });
        }

        if (input.includes('constructor') && input.includes('super')) {
            patterns.push({ name: 'Class Inheritance', confidence: 0.9 });
        }

        if (/\b(facotry|singleton|observer|decorator)\b/i.test(input)) {
            patterns.push({ name: 'Design Pattern', confidence: 0.75 });
        }

        return patterns;
    }

    identifyIssues(input) {
        const issues = [];

        const consoleLogCount = (input.match(/console\.log/g) || []).length;
        if (consoleLogCount > 3) {
            issues.push({
                type: 'code_smell',
                severity: 'low',
                message: `发现 ${consoleLogCount} 处 console.log,建议使用专业日志工具`
            });
        }

        if (/var\s+/.test(input)) {
            issues.push({
                type: 'best_practice',
                severity: 'medium',
                message: '使用 var 声明变量,建议使用 const/let 替代'
            });
        }

        if (!/\.catch\(/.test(input) && /\.then\(/.test(input)) {
            issues.push({
                type: 'error_handling',
                severity: 'high',
                message: 'Promise 未添加错误处理,建议添加 .catch()'
            });
        }

        if (input.includes('==') && !input.includes('===')) {
            issues.push({
                type: 'type_safety',
                severity: 'medium',
                message: '使用 == 比较,建议使用 === 严格相等'
            });
        }

        if (input.length > 500 && !input.includes('function') && !input.includes('class')) {
            issues.push({
                type: 'structure',
                severity: 'low',
                message: '代码较长,建议拆分为多个函数'
            });
        }

        return issues;
    }

    analyzeConceptual(input) {
        return {
            analysis: `概念分析: ${input} 涉及编程实践中的重要概念。根据上下文分析,这是一个关于${this.detectDomain(input)}的问题。`,
            confidence: 0.88,
            details: {
                domain: this.detectDomain(input),
                relatedConcepts: this.findRelatedConcepts(input),
                examples: this.findExamples(input)
            },
            suggestions: [
                '建议提供具体代码以便更准确分析',
                '可以查看官方文档获取更多详情',
                '实践是掌握概念的最佳方式'
            ]
        };
    }

    detectDomain(input) {
        const domains = {
            javascript: ['javascript', 'js', '函数', '变量', 'async', 'promise'],
            web: ['html', 'css', 'dom', '浏览器', '前端'],
            backend: ['server', 'api', '数据库', 'node'],
            algorithm: ['算法', '排序', '搜索', '复杂度'],
            react: ['react', 'component', 'hooks', 'state']
        };

        for (const [domain, keywords] of Object.entries(domains)) {
            if (keywords.some(k => input.toLowerCase().includes(k))) {
                return domain;
            }
        }
        return 'general programming';
    }

    findRelatedConcepts(input) {
        return ['核心概念', '最佳实践', '常见用法'];
    }

    findExamples(input) {
        return ['示例代码可在文档中查看'];
    }

    generateAnalysis(structure, complexity, patterns, issues) {
        let analysis = `【代码分析报告】\n\n`;
        
        analysis += `📊 结构统计:\n`;
        analysis += `- 总行数: ${structure.totalLines}\n`;
        analysis += `- 代码行: ${structure.codeLines}\n`;
        analysis += `- 注释行: ${structure.commentLines}\n`;
        
        if (structure.functions.length > 0) {
            analysis += `- 函数: ${structure.functions.map(f => f.name).join(', ')}\n`;
        }
        if (structure.classes.length > 0) {
            analysis += `- 类: ${structure.classes.map(c => c.name).join(', ')}\n`;
        }
        if (structure.imports.length > 0) {
            analysis += `- 导入模块: ${structure.imports.join(', ')}\n`;
        }

        analysis += `\n📈 复杂度评估:\n`;
        analysis += `- 复杂度等级: ${complexity.complexity}\n`;
        analysis += `- 圈复杂度: ${complexity.cyclomatic}\n`;
        analysis += `- 可维护性: ${complexity.maintainability}%\n`;

        if (patterns.length > 0) {
            analysis += `\n🔍 识别模式:\n`;
            patterns.forEach(p => {
                analysis += `- ${p.name} (置信度: ${(p.confidence * 100).toFixed(0)}%)\n`;
            });
        }

        if (issues.length > 0) {
            analysis += `\n⚠️ 发现问题:\n`;
            issues.forEach(i => {
                analysis += `- [${i.severity}] ${i.message}\n`;
            });
        } else {
            analysis += `\n✅ 代码质量良好,未发现明显问题\n`;
        }

        return analysis;
    }

    generateSuggestions(issues, complexity) {
        const suggestions = [];

        if (issues.some(i => i.severity === 'high')) {
            suggestions.push('建议优先修复高优先级问题');
        }

        if (complexity.complexity === 'high') {
            suggestions.push('建议重构代码以降低复杂度');
        }

        suggestions.push('建议添加单元测试以保证代码质量');
        suggestions.push('考虑添加 JSDoc 注释提高可读性');

        return suggestions;
    }

    updateMetrics(confidence) {
        const total = this.metrics.analysesPerformed;
        const current = this.metrics.avgConfidence * (total - 1);
        this.metrics.avgConfidence = (current + confidence) / total;
    }

    getMetrics() {
        return {
            ...this.metrics,
            avgConfidence: (this.metrics.avgConfidence * 100).toFixed(1) + '%'
        };
    }
}

module.exports = { CodeAnalystAgent };