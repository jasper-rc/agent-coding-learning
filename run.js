#!/usr/bin/env node

const { AgentOrchestrator } = require('./src/core/AgentOrchestrator');

const args = process.argv.slice(2);
const taskArg = args.find(arg => arg.startsWith('--task='));
const helpArg = args.includes('--help') || args.includes('-h');

if (helpArg) {
    console.log(`
🤖 Agent Coding Learning - CLI Tool

Usage:
  node run.js --task="your task or question"

Examples:
  node run.js --task="解释闭包的概念"
  node run.js --task="分析这段代码"
  node run.js --task="如何学习 React"
  node run.js --task="debug这段代码: const x = fn();"

Options:
  --task, -t     Specify the task or question
  --help, -h     Show this help message
    `);
    process.exit(0);
}

if (!taskArg) {
    console.error('❌ Error: Please provide a task using --task="..."');
    console.log('Run: node run.js --help for usage information');
    process.exit(1);
}

const task = taskArg.split('=').slice(1).join('=');

const orchestrator = new AgentOrchestrator({
    maxDepth: 8,
    enableLongChain: true
});

const runTask = async (task) => {
    console.log('\n🎯 Task:', task);
    console.log('─'.repeat(50));

    const start = Date.now();
    const result = await orchestrator.processRequest({
        input: task,
        userLevel: 'intermediate'
    });
    const time = Date.now() - start;

    if (result.success) {
        console.log('\n✅ Result:\n');
        console.log(result.result.primaryResult);

        if (result.result.learningPath) {
            console.log('\n📚 Learning Path:');
            result.result.learningPath.forEach((step, idx) => {
                console.log(`  ${idx + 1}. ${step.content} (${step.duration})`);
            });
        }

        console.log('\n' + '─'.repeat(50));
        console.log(`⏱️ Time: ${time}ms | Depth: ${result.result.reasoningDepth} | Agents: ${result.metrics?.agentsUsed?.length || 1}`);
    } else {
        console.log('\n❌ Error:', result.error);
        if (result.fallback) {
            console.log('📝 Fallback:', result.fallback.primaryResult);
        }
    }
};

runTask(task).catch(console.error);