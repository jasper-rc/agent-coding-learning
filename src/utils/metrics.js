const { AgentOrchestrator } = require('../core/AgentOrchestrator');

const runPerformanceTest = async () => {
    console.log('\n📊 Running Performance Tests...\n');

    const orchestrator = new AgentOrchestrator({
        maxDepth: 8,
        enableLongChain: true
    });

    const testCases = [
        { input: '分析这段代码的结构', userLevel: 'intermediate' },
        { input: '解释 async/await 原理', userLevel: 'beginner' },
        { input: '调试这个错误: undefined is not a function', userLevel: 'intermediate' },
        { input: 'React Hooks 的工作原理是什么', userLevel: 'intermediate' },
        { input: '学习 TypeScript 的最佳路径', userLevel: 'beginner' }
    ];

    const results = [];
    const startTime = Date.now();

    for (const testCase of testCases) {
        const result = await orchestrator.processRequest(testCase);
        results.push({
            input: testCase.input.slice(0, 30),
            success: result.success,
            depth: result.metrics?.reasoningDepth || 1,
            time: result.metrics?.responseTime || 0
        });
    }

    const totalTime = Date.now() - startTime;

    console.log('─'.repeat(40));
    console.log('📈 Performance Results');
    console.log('─'.repeat(40));
    console.log(`Total Tests: ${testCases.length}`);
    console.log(`Total Time: ${totalTime}ms`);
    console.log(`Average Time: ${(totalTime / testCases.length).toFixed(2)}ms`);
    console.log(`Success Rate: ${(results.filter(r => r.success).length / results.length * 100).toFixed(1)}%`);
    console.log(`Avg Reasoning Depth: ${(results.reduce((sum, r) => sum + r.depth, 0) / results.length).toFixed(1)}`);
    console.log('─'.repeat(40));

    console.log('\n📊 System Metrics:');
    console.log(JSON.stringify(orchestrator.getMetrics(), null, 2));

    console.log('\n✅ Performance Test Complete\n');
};

runPerformanceTest().catch(console.error);