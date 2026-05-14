const { AgentOrchestrator } = require('../src/core/AgentOrchestrator');

console.log('\n' + '═'.repeat(60));
console.log('🤖 Agent Coding Learning - Comprehensive Demo');
console.log('═'.repeat(60) + '\n');

const runComprehensiveDemo = async () => {
    const orchestrator = new AgentOrchestrator({
        maxDepth: 8,
        enableLongChain: true
    });

    console.log('📊 Initializing Multi-Agent System...');
    console.log('   - Code Analyst Agent: ✓');
    console.log('   - Tutor Agent: ✓');
    console.log('   - Debug Agent: ✓');
    console.log('   - Long Chain Reasoning: ✓\n');

    console.log('═'.repeat(60));
    console.log('TEST 1: Code Analysis with Multi-Agent Collaboration');
    console.log('═'.repeat(60));

    const codeAnalysis = await orchestrator.processRequest({
        input: `分析这段代码:
async function fetchData(url) {
  const response = await fetch(url);
  const data = await response.json();
  return data;
}

const result = fetchData('/api/users');
console.log(result);`,
        userLevel: 'intermediate'
    });

    console.log('\n📄 Analysis Result:');
    console.log(codeAnalysis.result.primaryResult.slice(0, 500));

    console.log('\n📊 Metrics:');
    console.log(`   - Reasoning Depth: ${codeAnalysis.result.reasoningDepth}`);
    console.log(`   - Agents Used: ${codeAnalysis.metrics.agentsUsed.join(', ')}`);
    console.log(`   - Response Time: ${codeAnalysis.metrics.responseTime}ms`);

    console.log('\n' + '═'.repeat(60));
    console.log('TEST 2: Learning Path Generation with Long Chain Reasoning');
    console.log('═'.repeat(60));

    const learningPath = await orchestrator.processRequest({
        input: '我想学习 TypeScript,给我一个完整的学习路径",
        userLevel: 'beginner'
    });

    console.log('\n📚 Generated Learning Path:');
    if (learningPath.result.learningPath) {
        learningPath.result.learningPath.forEach((step, idx) => {
            console.log(`   ${idx + 1}. ${step.content} (${step.duration})`);
        });
    }

    console.log('\n📊 Metrics:');
    console.log(`   - Reasoning Depth: ${learningPath.result.reasoningDepth}`);
    console.log(`   - Confidence: ${(learningPath.result.confidence * 100).toFixed(1)}%`);

    console.log('\n' + '═'.repeat(60));
    console.log('TEST 3: Debugging with Root Cause Analysis');
    console.log('═'.repeat(60));

    const debugging = await orchestrator.processRequest({
        input: '调试这个错误: TypeError: Cannot read property "name" of undefined',
        userLevel: 'intermediate'
    });

    console.log('\n🔧 Debugging Result:');
    console.log(debugging.result.primaryResult?.slice(0, 600));

    console.log('\n' + '═'.repeat(60));
    console.log('TEST 4: Conceptual Explanation');
    console.log('═'.repeat(60));

    const explanation = await orchestrator.processRequest({
        input: '解释 JavaScript 闭包的工作原理,并给出示例',
        userLevel: 'intermediate'
    });

    console.log('\n📖 Explanation:');
    console.log(explanation.result.primaryResult?.slice(0, 400));

    console.log('\n' + '═'.repeat(60));
    console.log('SYSTEM PERFORMANCE METRICS');
    console.log('═'.repeat(60));

    const metrics = orchestrator.getMetrics();
    console.log(JSON.stringify(metrics, null, 2));

    console.log('\n' + '═'.repeat(60));
    console.log('✅ Demo Completed Successfully');
    console.log('═'.repeat(60) + '\n');
};

runComprehensiveDemo().catch(console.error);