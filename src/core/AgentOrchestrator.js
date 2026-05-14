const { CodeAnalystAgent } = require('../agents/CodeAnalystAgent');
const { TutorAgent } = require('../agents/TutorAgent');
const { DebugAgent } = require('../agents/DebugAgent');
const { LongChainReasoning } = require('./LongChainReasoning');

class AgentOrchestrator {
    constructor(config = {}) {
        this.config = {
            maxIterations: config.maxIterations || 5,
            timeout: config.timeout || 30000,
            enableLongChain: config.enableLongChain !== false,
            ...config
        };

        this.agents = {
            analyst: new CodeAnalystAgent(),
            tutor: new TutorAgent(),
            debug: new DebugAgent()
        };

        this.reasoningEngine = new LongChainReasoning({
            maxDepth: config.maxDepth || 8,
            enableReflection: true
        });

        this.metrics = {
            totalRequests: 0,
            successfulRequests: 0,
            avgResponseTime: 0,
            agentCalls: {},
            reasoningSteps: []
        };

        this.knowledgeGraph = this.initializeKnowledgeGraph();
    }

    initializeKnowledgeGraph() {
        return {
            nodes: new Map(),
            edges: [],
            concepts: new Map(),
            learningPaths: []
        };
    }

    async processRequest(request) {
        const startTime = Date.now();
        this.metrics.totalRequests++;

        try {
            const context = await this.buildContext(request);
            
            let result;
            if (this.config.enableLongChain) {
                result = await this.longChainProcess(context);
            } else {
                result = await this.simpleProcess(context);
            }

            const responseTime = Date.now() - startTime;
            this.updateMetrics(responseTime, result);

            return {
                success: true,
                result,
                metrics: {
                    responseTime,
                    reasoningDepth: result.reasoningDepth || 1,
                    agentsUsed: result.agentsUsed || []
                }
            };

        } catch (error) {
            this.metrics.totalRequests++;
            return {
                success: false,
                error: error.message,
                fallback: await this.simpleProcess(request)
            };
        }
    }

    async buildContext(request) {
        const context = {
            id: `req_${Date.now()}`,
            input: request.input || request.task || request,
            type: this.classifyRequest(request),
            userLevel: request.userLevel || 'intermediate',
            timestamp: new Date().toISOString(),
            history: this.reasoningEngine.getHistory()
        };

        this.enhanceWithKnowledgeGraph(context);
        return context;
    }

    classifyRequest(request) {
        const input = (request.input || request.task || request).toLowerCase();
        
        if (input.includes('debug') || input.includes('error') || input.includes('报错')) {
            return 'debug';
        } else if (input.includes('learn') || input.includes('教学') || input.includes('解释')) {
            return 'tutor';
        } else if (input.includes('analyze') || input.includes('分析') || input.includes('review')) {
            return 'analysis';
        }
        return 'general';
    }

    enhanceWithKnowledgeGraph(context) {
        const concepts = this.findRelevantConcepts(context.input);
        context.relevantConcepts = concepts;
        context.learningHistory = this.getLearningHistory();
    }

    findRelevantConcepts(input) {
        const concepts = [];
        const keywords = this.extractKeywords(input);
        
        for (const [concept, data] of this.knowledgeGraph.concepts) {
            if (keywords.some(k => concept.toLowerCase().includes(k))) {
                concepts.push({ concept, ...data });
            }
        }
        return concepts;
    }

    extractKeywords(input) {
        return input.split(/\s+/).filter(w => w.length > 3);
    }

    getLearningHistory() {
        return this.reasoningEngine.getHistory().slice(-5);
    }

    async longChainProcess(context) {
        const reasoningResult = await this.reasoningEngine.reason(context);

        const agentTasks = this.routeToAgents(context, reasoningResult);
        
        const agentResults = await this.executeMultiAgent(agentTasks);
        
        const synthesized = this.synthesizeResults(agentResults, reasoningResult);

        return {
            reasoningDepth: reasoningResult.depth,
            agentsUsed: Object.keys(agentTasks),
            steps: reasoningResult.steps,
            primaryResult: synthesized.final,
            supportingEvidence: synthesized.evidence,
            learningPath: synthesized.learningPath,
            confidence: synthesized.confidence
        };
    }

    routeToAgents(context, reasoningResult) {
        const tasks = {};
        const reasoningSteps = reasoningResult.steps || [];

        for (const step of reasoningSteps) {
            switch (step.type) {
                case 'code_analysis':
                    tasks.analyst = { context, step };
                    break;
                case 'teaching':
                    tasks.tutor = { context, step };
                    break;
                case 'debugging':
                    tasks.debug = { context, step };
                    break;
            }
        }

        if (Object.keys(tasks).length === 0) {
            if (context.type === 'debug') {
                tasks.debug = { context, step: { type: 'debugging' } };
            } else if (context.type === 'tutor' || context.type === 'analysis') {
                tasks.tutor = { context, step: { type: 'teaching' } };
                tasks.analyst = { context, step: { type: 'code_analysis' } };
            } else {
                tasks.analyst = { context, step: { type: 'code_analysis' } };
            }
        }

        return tasks;
    }

    async executeMultiAgent(tasks) {
        const results = {};
        const promises = [];

        for (const [agentName, task] of Object.entries(tasks)) {
            const agent = this.agents[agentName];
            if (agent) {
                promises.push(
                    agent.process(task).then(result => {
                        results[agentName] = result;
                    })
                );
            }
        }

        await Promise.all(promises);

        for (const [name, count] of Object.entries(tasks)) {
            this.metrics.agentCalls[name] = (this.metrics.agentCalls[name] || 0) + 1;
        }

        return results;
    }

    synthesizeResults(agentResults, reasoningResult) {
        const evidence = [];
        let confidence = 0;
        let final = '';
        let learningPath = [];

        for (const [agentName, result] of Object.entries(agentResults)) {
            evidence.push({
                source: agentName,
                data: result.analysis || result.explanation || result.solution
            });

            if (result.confidence) {
                confidence += result.confidence;
            }

            if (result.learningPath) {
                learningPath = result.learningPath;
            }
        }

        if (agentResults.analyst) {
            final = this.generateAnalysisSummary(agentResults, reasoningResult);
            confidence = confidence / Object.keys(agentResults).length || 0.85;
        } else if (agentResults.tutor) {
            final = agentResults.tutor.explanation;
            confidence = agentResults.tutor.confidence || 0.9;
        } else if (agentResults.debug) {
            final = agentResults.debug.solution;
            confidence = agentResults.debug.confidence || 0.88;
        }

        return { final, evidence, confidence, learningPath };
    }

    generateAnalysisSummary(agentResults, reasoningResult) {
        let summary = '';

        if (agentResults.analyst?.analysis) {
            summary += `【代码分析】${agentResults.analyst.analysis}\n\n`;
        }
        if (agentResults.tutor?.explanation) {
            summary += `【学习指导】${agentResults.tutor.explanation}\n\n`;
        }
        if (agentResults.debug?.solution) {
            summary += `【解决方案】${agentResults.debug.solution}`;
        }

        return summary || '综合分析完成';
    }

    async simpleProcess(context) {
        const type = context.type;
        const agent = type === 'debug' ? 'debug' : 
                      type === 'tutor' ? 'tutor' : 'analyst';
        
        const result = await this.agents[agent].process({ context, step: { type: 'simple' } });
        
        return {
            reasoningDepth: 1,
            agentsUsed: [agent],
            steps: [{ type: 'simple', result }],
            primaryResult: result.analysis || result.explanation || result.solution,
            confidence: 0.75
        };
    }

    updateMetrics(responseTime, result) {
        this.metrics.successfulRequests++;
        
        const total = this.metrics.avgResponseTime * (this.metrics.successfulRequests - 1);
        this.metrics.avgResponseTime = (total + responseTime) / this.metrics.successfulRequests;

        if (result.steps) {
            this.metrics.reasoningSteps.push({
                depth: result.reasoningDepth,
                timestamp: Date.now()
            });
        }
    }

    getMetrics() {
        return {
            totalRequests: this.metrics.totalRequests,
            successRate: (this.metrics.successfulRequests / this.metrics.totalRequests * 100).toFixed(2) + '%',
            avgResponseTime: this.metrics.avgResponseTime.toFixed(2) + 'ms',
            agentUsage: this.metrics.agentCalls,
            recentReasoningDepth: this.metrics.reasoningSteps.slice(-10).map(s => s.depth)
        };
    }

    addConcept(concept, data) {
        this.knowledgeGraph.concepts.set(concept, {
            ...data,
            addedAt: Date.now()
        });
    }

    resetMetrics() {
        this.metrics = {
            totalRequests: 0,
            successfulRequests: 0,
            avgResponseTime: 0,
            agentCalls: {},
            reasoningSteps: []
        };
    }
}

module.exports = { AgentOrchestrator };