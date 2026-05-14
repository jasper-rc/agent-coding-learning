class TutorAgent {
    constructor() {
        this.name = 'TutorAgent';
        this.knowledgeBase = this.initializeKnowledgeBase();
        this.teachingMetrics = {
            lessonsProvided: 0,
            avgSatisfaction: 0,
            topicsCovered: new Set()
        };
    }

    initializeKnowledgeBase() {
        return {
            concepts: new Map([
                ['javascript', {
                    topics: ['变量', '函数', '异步', 'DOM', '事件'],
                    difficulty: 'beginner',
                    resources: ['MDN', 'JavaScript.info']
                }],
                ['async', {
                    topics: ['Promise', 'async/await', '回调', '事件循环'],
                    difficulty: 'intermediate',
                    resources: ['MDN Async Guide']
                }],
                ['react', {
                    topics: ['组件', 'Hooks', '状态', '生命周期'],
                    difficulty: 'intermediate',
                    resources: ['React Docs']
                }],
                ['typescript', {
                    topics: ['类型', '接口', '泛型', '装饰器'],
                    difficulty: 'intermediate',
                    resources: ['TypeScript Docs']
                }],
                ['algorithm', {
                    topics: ['排序', '搜索', '树', '图', '动态规划'],
                    difficulty: 'advanced',
                    resources: ['LeetCode', 'CLRS']
                }]
            ]),
            learningPaths: {
                beginner: [
                    '基础语法',
                    '数据类型',
                    '控制流',
                    '函数基础',
                    '数组操作'
                ],
                intermediate: [
                    '异步编程',
                    '面向对象',
                    '模块化',
                    '错误处理',
                    '测试基础'
                ],
                advanced: [
                    '设计模式',
                    '性能优化',
                    '源码阅读',
                    '系统设计',
                    '架构设计'
                ]
            },
            teachingStrategies: {
                conceptual: '先讲解概念,再实践应用',
                practical: '通过代码示例引导理解',
                socratic: '通过提问引导思考',
                'project-based': '通过项目实践学习'
            }
        };
    }

    async process(task) {
        const { context, step } = task;
        this.teachingMetrics.lessonsProvided++;

        const explanation = await this.explain(context.input, context.userLevel);

        this.teachingMetrics.topicsCovered.add(this.detectTopic(context.input));

        return {
            explanation: explanation.content,
            confidence: explanation.confidence,
            learningPath: explanation.learningPath,
            examples: explanation.examples,
            resources: explanation.resources
        };
    }

    async explain(input, userLevel = 'intermediate') {
        const topic = this.detectTopic(input);
        const strategy = this.selectStrategy(input);

        const explanation = await this.generateExplanation(topic, strategy, userLevel);
        
        const learningPath = this.generateLearningPath(topic, userLevel);
        
        const examples = this.generateExamples(topic);
        
        const resources = this.getResources(topic);

        return {
            content: explanation,
            confidence: 0.9,
            learningPath,
            examples,
            resources,
            strategy
        };
    }

    detectTopic(input) {
        const inputLower = input.toLowerCase();
        const topics = {
            'async/await': ['async', 'await', '异步'],
            'promise': ['promise', 'then', 'catch'],
            '闭包': ['闭包', 'closure'],
            '原型': ['原型', 'prototype', '继承'],
            'typescript': ['typescript', '类型', 'interface', '泛型'],
            'react': ['react', '组件', 'hook', 'useState', 'useEffect'],
            '算法': ['算法', 'algorithm', '排序', '复杂度'],
            '前端': ['前端', 'html', 'css', 'dom'],
            'node': ['node', '服务端', 'backend'],
            '测试': ['测试', 'test', 'jest', '单元测试']
        };

        for (const [topic, keywords] of Object.entries(topics)) {
            if (keywords.some(k => inputLower.includes(k))) {
                return topic;
            }
        }

        return 'general';
    }

    selectStrategy(input) {
        if (input.includes('为什么') || input.includes('why') || input.includes('原理')) {
            return 'conceptual';
        }
        if (input.includes('怎么') || input.includes('how') || input.includes('做')) {
            return 'practical';
        }
        if (input.includes('?') || input.includes('？')) {
            return 'socratic';
        }
        return 'practical';
    }

    async generateExplanation(topic, strategy, userLevel) {
        const explanations = {
            'async/await': {
                conceptual: `async/await 是 ES2017 引入的异步编程语法糖,让异步代码看起来像同步代码一样。

【核心原理】
1. async 函数总是返回一个 Promise
2. await 暂停函数执行,等待 Promise resolve
3. await 后的代码相当于 Promise.then() 的回调

【为什么需要】
传统的 Promise chain (.then().then()) 容易导致回调地狱,代码难以阅读和维护。`,
                practical: `【基本用法】

// async 函数声明
async function fetchData() {
  try {
    const response = await fetch('/api/data');
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('请求失败:', error);
  }
}

// 并行执行
const [users, posts] = await Promise.all([
  fetch('/api/users'),
  fetch('/api/posts')
]);`,
                socratic: `想想这样一个场景:你要去图书馆借书,需要先查目录(异步),然后取书(异步)。

不使用 async/await:
fetchBooks().then(books => {
  processBooks(books).then(processed => {
    display(processed);
  });
});

使用 async/await:
const books = await fetchBooks();
const processed = await processBooks(books);
display(processed);

哪种更清晰?这就是 async/await 的价值所在。`
            },
            '闭包': {
                conceptual: `闭包是指能够访问另一个函数作用域变量的函数。

【核心概念】
- 函数 A 返回函数 B
- 函数 B 可以访问函数 A 的变量
- 这个"记住"的过程就是闭包

【形成条件】
1. 函数嵌套
2. 内部函数引用外部变量
3. 内部函数被外部引用`,
                practical: `【常见用法】

// 1. 数据封装
function createCounter() {
  let count = 0;
  return {
    increment: () => ++count,
    getCount: () => count
  };
}

const counter = createCounter();
console.log(counter.increment()); // 1
console.log(counter.increment()); // 2

// 2. 函数工厂
function multiply(factor) {
  return function(num) {
    return num * factor;
  };
}

const double = multiply(2);
console.log(double(5)); // 10`,
                socratic: `想象你有个笔记本,记录了每次考试的分数。每次考试后,你会翻开笔记本查看之前的分数。

这个笔记本就是闭包——它"记住"了每次考试的历史,而你(内部函数)可以随时查看。

闭包让函数能够"携带"它出生时的环境,即使它在别的地方被调用。`
            },
            'typescript': {
                conceptual: `TypeScript 是 JavaScript 的超集,添加了类型系统。

【核心价值】
1. 编译时检查,提前发现错误
2. 类型推断,提升代码可读性
3. IDE 智能提示,提高开发效率
4. 代码即文档`,
                practical: `【基础类型】

// 基础类型
let name: string = 'Tom';
let age: number = 25;
let isStudent: boolean = true;
let hobbies: string[] = ['reading', 'coding'];
let person: { name: string; age: number } = { name: 'Tom', age: 25 };

// 接口
interface User {
  id: number;
  name: string;
  email?: string; // 可选属性
}

function greet(user: User): string {
  return \`Hello, \${user.name}!\`;
}

// 泛型
function identity<T>(arg: T): T {
  return arg;
}`,
                socratic: `如果把 JavaScript 看作原始的手绘地图,TypeScript 就像是带有精确测量和标注的专业地图。

手绘地图快速但可能不准确,专业地图需要更多时间绘制,但能帮你避免迷路(运行时错误)。

这就是为什么大型项目更倾向 TypeScript——前期投入,长期回报。`
            }
        };

        const topicExplanation = explanations[topic] || explanations['general'];
        return topicExplanation[strategy] || topicExplanation.practical;
    }

    generateLearningPath(topic, userLevel) {
        const paths = {
            'async/await': {
                beginner: [
                    { step: 1, content: '理解同步 vs 异步', duration: '1天' },
                    { step: 2, content: '学习 Promise 基础', duration: '2天' },
                    { step: 3, content: '掌握 async/await 语法', duration: '2天' },
                    { step: 4, content: '实践错误处理', duration: '1天' },
                    { step: 5, content: '学习并发模式', duration: '2天' }
                ],
                intermediate: [
                    { step: 1, content: '深入理解事件循环', duration: '2天' },
                    { step: 2, content: 'Promise 高级用法', duration: '3天' },
                    { step: 3, content: '异步设计模式', duration: '3天' },
                    { step: 4, content: '性能优化技巧', duration: '2天' }
                ],
                advanced: [
                    { step: 1, content: '阅读 Promise 源码', duration: '3天' },
                    { step: 2, content: '实现异步库', duration: '5天' },
                    { step: 3, content: '异步架构设计', duration: '5天' }
                ]
            }
        };

        const topicPath = paths[topic];
        if (!topicPath) {
            return this.getDefaultPath(userLevel);
        }

        return topicPath[userLevel] || topicPath.intermediate;
    }

    getDefaultPath(userLevel) {
        const paths = {
            beginner: [
                { step: 1, content: '了解基本概念', duration: '1天' },
                { step: 2, content: '学习语法基础', duration: '3天' },
                { step: 3, content: '实践简单示例', duration: '2天' },
                { step: 4, content: '完成基础项目', duration: '5天' }
            ],
            intermediate: [
                { step: 1, content: '深入核心概念', duration: '3天' },
                { step: 2, content: '学习最佳实践', duration: '3天' },
                { step: 3, content: '项目实战', duration: '7天' }
            ],
            advanced: [
                { step: 1, content: '阅读源码', duration: '5天' },
                { step: 2, content: '系统设计', duration: '7天' },
                { step: 3, content: '架构实践', duration: '10天' }
            ]
        };
        return paths[userLevel] || paths.intermediate;
    }

    generateExamples(topic) {
        return [
            {
                title: '基础示例',
                code: this.getBasicExample(topic)
            },
            {
                title: '进阶示例',
                code: this.getAdvancedExample(topic)
            }
        ];
    }

    getBasicExample(topic) {
        const examples = {
            'async/await': `async function main() {
  console.log('开始');
  const data = await fetchData();
  console.log('获取:', data);
  console.log('完成');
}`,
            '闭包': `function greeting(name) {
  return function() {
    console.log('Hello, ' + name);
  };
}
const hello = greeting('World');
hello();`,
            'typescript': `let message: string = "Hello TypeScript";
console.log(message);`,
            'react': `function App() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(c => c+1)}>
    Clicked {count} times
  </button>;
}`
        };
        return examples[topic] || '// 示例代码';
    }

    getAdvancedExample(topic) {
        const examples = {
            'async/await': `async function parallel() {
  const [users, posts, comments] = await Promise.all([
    api.getUsers(),
    api.getPosts(),
    api.getComments()
  ]);
  return { users, posts, comments };
}`,
            '闭包': `function memoize(fn) {
  const cache = {};
  return function(...args) {
    const key = JSON.stringify(args);
    return cache[key] || (cache[key] = fn(...args));
  };
}`,
            'typescript': `interface Cache<T> {
  get(key: string): T | undefined;
  set(key: string, value: T): void;
}`,
            'react': `function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}`
        };
        return examples[topic] || '// 进阶示例';
    }

    getResources(topic) {
        const resources = {
            'async/await': [
                { name: 'MDN async/await', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function' },
                { name: 'JavaScript.info', url: 'https://javascript.info/async-await' }
            ],
            '闭包': [
                { name: 'MDN Closures', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures' },
                { name: "You Don't Know JS", url: "https://github.com/getify/You-Dont-Know-JS" }
            ],
            'typescript': [
                { name: 'TypeScript Docs', url: 'https://www.typescriptlang.org/docs/' }
            ],
            'react': [
                { name: 'React Docs', url: 'https://react.dev' }
            ]
        };

        return resources[topic] || [
            { name: 'MDN Web Docs', url: 'https://developer.mozilla.org' },
            { name: 'Stack Overflow', url: 'https://stackoverflow.com' }
        ];
    }

    getMetrics() {
        return {
            lessonsProvided: this.teachingMetrics.lessonsProvided,
            topicsCovered: this.teachingMetrics.topicsCovered.size,
            avgConfidence: '90%'
        };
    }
}

module.exports = { TutorAgent };