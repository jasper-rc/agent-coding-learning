const { AgentOrchestrator } = require('./core/AgentOrchestrator');

const orchestrator = new AgentOrchestrator({
    maxDepth: 8,
    enableLongChain: true,
    maxIterations: 5
});

const runDemo = async () => {
    console.log('\n' + '='.repeat(60));
    console.log('🤖 Agent Coding Learning System - Multi-Agent Demo');
    console.log('='.repeat(60) + '\n');

    const testCases = [
        {
            input: '解释 async/await 的工作原理',
            userLevel: 'intermediate'
        },
        {
            input: '这段代码有什么问题: const fn = () => { console.log(x); }',
            userLevel: 'beginner'
        },
        {
            input: '分析以下代码的结构和设计模式:\nclass User {\n  constructor(name) { this.name = name; }\n  greet() { return `Hello, ${this.name}`; }\n}',
            userLevel: 'intermediate'
        },
        {
            input: '如何学习 TypeScript,给我一个学习路径',
            userLevel: 'beginner'
        }
    ];

    for (let i = 0; i < testCases.length; i++) {
        const testCase = testCases[i];
        console.log(`\n📝 Test Case ${i + 1}: ${testCase.input.slice(0, 40)}...`);
        console.log('-'.repeat(60));

        const start = Date.now();
        const result = await orchestrator.processRequest(testCase);
        const time = Date.now() - start;

        console.log(`\n⏱️ Response Time: ${time}ms`);
        console.log(`📊 Reasoning Depth: ${result.metrics?.reasoningDepth || 1}`);
        console.log(`🤖 Agents Used: ${result.metrics?.agentsUsed?.join(', ') || 'orchestrator'}`);
        console.log(`✅ Success: ${result.success}`);

        if (result.success && result.result) {
            console.log('\n📄 Result:');
            console.log('-'.repeat(40));
            console.log(result.result.primaryResult?.slice(0, 800) || result.result);
            if (result.result.learningPath) {
                console.log('\n📚 Learning Path:');
                result.result.learningPath.forEach((step, idx) => {
                    console.log(`  ${idx + 1}. ${step.content} (${step.duration})`);
                });
            }
        }

        console.log('\n' + '='.repeat(60));
    }

    console.log('\n📈 System Metrics:');
    console.log(JSON.stringify(orchestrator.getMetrics(), null, 2));
};

runDemo().catch(console.error);

module.exports = { AgentOrchestrator };