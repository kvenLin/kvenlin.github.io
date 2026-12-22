---
title: "LangChain4j-RAG高级-检索增强器"
date: 2024-07-28T22:53:28+08:00
categories: [AI]
tags: [LangChan4j, AI-Agent实现, 人工智能, 大模型应用, AI Agent]
csdnId: 140758017
source: https://blog.csdn.net/Box_clf/article/details/140758017
---

# Retrieval Augmentor 检索增强器

`RetrievalAugmentor` 是 RAG 管道的入口点。它负责使用从各种来源检索的相关 `Content` 来扩充 `ChatMessage` 。

可以在创建 `AiService` 期间指定 `RetrievalAugmentor` 的实例：

```java
Assistant assistant = AiServices.builder(Assistant.class)
    ...
    .retrievalAugmentor(retrievalAugmentor)
    .build();
```

每次调用 `AiService` 时，都会调用指定的 `RetrievalAugmentor` 来扩充当前的 `UserMessage` 。

可以使用`LangChain4j`中提供的 `RetrievalAugmentor` 的默认实现(`DefaultRetrievalAugmentor`) 或 实现自定义实现。

## Default Retrieval Augmentor 默认检索增强器

`LangChain4j` 提供了`RetrievalAugmentor`接口的现成实现： `DefaultRetrievalAugmentor` ，它应该适合大多数 `RAG` 用例。

官方使用示例:

```java
public class _04_Advanced_RAG_with_Metadata_Example {

    /**
     * Please refer to {@link Naive_RAG_Example} for a basic context.
     * <p>
     * Advanced RAG in LangChain4j is described here: https://github.com/langchain4j/langchain4j/pull/538
     * <p>
     * This example illustrates how to include document source and other metadata into the LLM prompt.
     */

    public static void main(String[] args) {

        Assistant assistant = createAssistant("documents/miles-of-smiles-terms-of-use.txt");

        // Ask "What is the name of the file where cancellation policy is defined?".
        // Observe how "file_name" metadata entry was injected into the prompt.
        startConversationWith(assistant);
    }

    private static Assistant createAssistant(String documentPath) {

        Document document = loadDocument(toPath(documentPath), new TextDocumentParser());

        EmbeddingModel embeddingModel = new BgeSmallEnV15QuantizedEmbeddingModel();

        EmbeddingStore<TextSegment> embeddingStore = new InMemoryEmbeddingStore<>();

        EmbeddingStoreIngestor ingestor = EmbeddingStoreIngestor.builder()
                .documentSplitter(DocumentSplitters.recursive(300, 0))
                .embeddingModel(embeddingModel)
                .embeddingStore(embeddingStore)
                .build();

        ingestor.ingest(document);

        ContentRetriever contentRetriever = EmbeddingStoreContentRetriever.builder()
                .embeddingStore(embeddingStore)
                .embeddingModel(embeddingModel)
                .build();

        // Each retrieved segment should include "file_name" and "index" metadata values in the prompt
        ContentInjector contentInjector = DefaultContentInjector.builder()
                // .promptTemplate(...) // Formatting can also be changed
                .metadataKeysToInclude(asList("file_name", "index"))
                .build();

        RetrievalAugmentor retrievalAugmentor = DefaultRetrievalAugmentor.builder()
                .contentRetriever(contentRetriever)
                .contentInjector(contentInjector)
                .build();

        ChatLanguageModel chatLanguageModel = OpenAiChatModel.builder()
                .apiKey(OPENAI_API_KEY)
                .baseUrl(OPENAI_API_URL)
                .logRequests(true)
                .build();

        return AiServices.builder(Assistant.class)
                .chatLanguageModel(chatLanguageModel)
                .retrievalAugmentor(retrievalAugmentor)
                .chatMemory(MessageWindowChatMemory.withMaxMessages(10))
                .build();
    }
}
```

源码逻辑梳理:

-   用户在定义`AiService`的时候需要设置是否需要检索增强器
-   在触发`AiService`的调用的时候会在`invoke()`函数中检查是否有添加`RetrievalAugmentor`增强器
-   如果有则会调用`context.retrievalAugmentor.augment(augmentationRequest)`对`Query`进行处理:

![](/img/csdn/ecb769ca940cfb4c751c696c.png)

-   `augment()`方法中使用的`QueryTransformer`有三种实现类:

-   -   `DefaultQueryTransformer`: **默认的转换器**，不会对`Query`做任何处理，而是封装成集合后返回。
    -   `ExpandingQueryTransformer`: **扩展转换器**，对Query进行措辞的修改和拆分为多个（默认3个）具体的Query，达到增强效果。
    -   `CompressingQueryTransformer`：**压缩转换器**，根据提供的历史聊天和当前提问内容，LLM理解后会给出更精确的提问。

![](/img/csdn/14f94c113b78bdfa99561ad5.jpg)

## Query

`Query`表示 `RAG` 管道中的用户查询。它包含查询文本和查询元数据。

### Query Metadata 查询元数据

`Query`中的`Metadata`包含可能对 `RAG` 管道的各个组件有用的信息，例如：

-   `Metadata.userMessage()` - 应该增强的原始`UserMessage`
-   `Metadata.chatMemoryId()` - `@MemoryId`注释的方法参数的值。这可用于识别用户并在检索期间应用访问限制或过滤器。
-   `Metadata.chatMemory()` - 所有历史的`ChatMessages` 。这可以帮助理解提出`Query`的上下文。

### Query Transformer 查询转换

`QueryTransformer`将给定的`Query`转换为一个或多个`Query` 。目标是通过**修改**或**扩展**原始`Query`来提高检索质量。

一些已知的改进检索的方法包括：

-   Query compression 查询压缩
-   Query expansion 查询扩展
-   Query re-writing 查询重写
-   Step-back prompting 后退提示
-   Hypothetical document embeddings (HyDE) 假设文档嵌入

## Content

`Content`表示与用户`Query`相关的内容。目前，它仅限于文本内容（即`TextSegment` ），但将来它可能支持其他模式（例如，图像、音频、视频等）。

## Content Retriever 内容检索

`ContentRetriever`使用给定的`Query`从底层数据源检索`Content` 。底层数据源几乎可以是任何东西：

-   `Embedding store` 陷入存储
-   `Full-text search engine` 全文搜索引擎
-   `Hybrid of vector and full-text search` 矢量和全文搜索的混合
-   `Web Search Engine` 网络搜索引擎
-   `Knowledge graph` 知识图谱
-   `SQL database` SQL数据库

### Embedding Store Content Retriever 嵌入存入内容检索

`EmbeddingStoreContentRetriever`使用`EmbeddingModel`来嵌入`Query`从`EmbeddingStore`检索相关`Content` 。

使用示例:

```java
EmbeddingStore embeddingStore = ...
EmbeddingModel embeddingModel = ...

ContentRetriever contentRetriever = EmbeddingStoreContentRetriever.builder()
    .embeddingStore(embeddingStore)
    .embeddingModel(embeddingModel)
    .maxResults(3)
     // maxResults can also be specified dynamically depending on the query
    .dynamicMaxResults(query -> 3)
    .minScore(0.75)
     // minScore can also be specified dynamically depending on the query
    .dynamicMinScore(query -> 0.75)
    .filter(metadataKey("userId").isEqualTo("12345"))
    // filter can also be specified dynamically depending on the query
    .dynamicFilter(query -> {
        String userId = getUserId(query.metadata().chatMemoryId());
        return metadataKey("userId").isEqualTo(userId);
    })
    .build();
```

### Web Search Content Retriever 网络搜索内容

`WebSearchContentRetriever`使用`WebSearchEngine`从网络检索相关`Content` 。

目前`WebSearchEngine`接口有 2 个实现:

-   `langchain4j-web-search-engine-google-custom`模块中的`GoogleCustomWebSearchEngine`
-   `langchain4j-web-search-engine-tavily`模块中的`TavilyWebSearchEngine`

使用示例:

```java
WebSearchEngine googleSearchEngine = GoogleCustomWebSearchEngine.builder()
        .apiKey(System.getenv("GOOGLE_API_KEY"))
        .csi(System.getenv("GOOGLE_SEARCH_ENGINE_ID"))
        .build();

ContentRetriever contentRetriever = WebSearchContentRetriever.builder()
        .webSearchEngine(googleSearchEngine)
        .maxResults(3)
        .build();
```

### SQL Database Content Retriever SQL数据库内容检索

`SqlDatabaseContentRetriever`是`ContentRetriever`的**实验性**实现，可以在`langchain4j-experimental-sql`模块中找到。后续可能会删除或改动较大，所以并不推荐直接使用到生产。

它使用`DataSource`和`LLM`为给定的自然语言`Query`生成并执行 `SQL` 查询。

使用示例:

```java
public class _10_Advanced_RAG_SQL_Database_Retreiver_Example {


    /**
     * Please refer to {@link Naive_RAG_Example} for a basic context.
     * <p>
     * Advanced RAG in LangChain4j is described here: https://github.com/langchain4j/langchain4j/pull/538
     * <p>
     * This example demonstrates how to use SQL database content retriever.
     * <p>
     * WARNING! Although fun and exciting, {@link SqlDatabaseContentRetriever} is dangerous to use!
     * Do not ever use it in production! The database user must have very limited READ-ONLY permissions!
     * Although the generated SQL is somewhat validated (to ensure that the SQL is a SELECT statement),
     * there is no guarantee that it is harmless. Use it at your own risk!
     * <p>
     * In this example we will use an in-memory H2 database with 3 tables: customers, products and orders.
     * See "resources/sql" directory for more details.
     * <p>
     * This example requires "langchain4j-experimental-sql" dependency.
     */

    public static void main(String[] args) {

        Assistant assistant = createAssistant();

        // You can ask questions such as "How many customers do we have?" and "What is our top seller?".
        startConversationWith(assistant);
    }

    private static Assistant createAssistant() {

        DataSource dataSource = createDataSource();

        ChatLanguageModel chatLanguageModel = OpenAiChatModel.withApiKey(OPENAI_API_KEY);

        ContentRetriever contentRetriever = SqlDatabaseContentRetriever.builder()
                .dataSource(dataSource)
                .chatLanguageModel(chatLanguageModel)
                .build();

        return AiServices.builder(Assistant.class)
                .chatLanguageModel(chatLanguageModel)
                .contentRetriever(contentRetriever)
                .chatMemory(MessageWindowChatMemory.withMaxMessages(10))
                .build();
    }

    private static DataSource createDataSource() {

        JdbcDataSource dataSource = new JdbcDataSource();
        dataSource.setURL("jdbc:h2:mem:test;DB_CLOSE_DELAY=-1");
        dataSource.setUser("sa");
        dataSource.setPassword("sa");

        String createTablesScript = read("sql/create_tables.sql");
        execute(createTablesScript, dataSource);

        String prefillTablesScript = read("sql/prefill_tables.sql");
        execute(prefillTablesScript, dataSource);

        return dataSource;
    }

    private static String read(String path) {
        try {
            return new String(Files.readAllBytes(toPath(path)));
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }

    private static void execute(String sql, DataSource dataSource) {
        try (Connection connection = dataSource.getConnection(); Statement statement = connection.createStatement()) {
            for (String sqlStatement : sql.split(";")) {
                statement.execute(sqlStatement.trim());
            }
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }
}
```

### Azure AI Search Content Retriever Azure AI 搜索内容检索

`AzureAiSearchContentRetriever`可以在`langchain4j-azure-ai-search`模块中找到。

### Neo4j Content Retriever Neo4j 内容检索

`Neo4jContentRetriever`可以在`langchain4j-neo4j`模块中找到。

## Query Router 查询路由

`QueryRouter`负责将`Query`路由到适当的`ContentRetriever` 。

### Default Query Router 默认查询路由

`DefaultQueryRouter`是`DefaultRetrievalAugmentor`中使用的默认实现。它将每个`Query`路由到所有配置的`ContentRetriever` 。

### Language Model Query Router 大语言模型查询路由

`LanguageModelQueryRouter`使用`LLM`决定将给定的`Query`路由到何处。
