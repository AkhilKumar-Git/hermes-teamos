# **Questionnaire Sheet — LLMs, RAG, Fine-Tuning, Agents, and Evaluation**

## **Instructions**

* Answer in your **own words**.  
* Do **not** give Google-style definitions only.  
* For every answer, include/understand:  
  * **definition**  
  * **why it matters**  
  * **one example**  
* Wherever relevant, make notes with **trade-offs**, not just features.  
* If two concepts sound similar, explicitly state the **difference**.

---

## **Section 1: Evaluation, Benchmarks, and Rubrics**

1. What is **evaluation** in AI systems?  
2. What is a **benchmark**?  
3. What is a **rubric**?  
4. What is the difference between **evaluation**, **benchmark**, and **rubric**?  
5. In a real AI system, where does a **benchmark** fit inside the broader **evaluation** process?  
6. Is a **benchmark** the same as a **rubric**? If not, how are they related?  
7. What is **LLM as a judge**?  
8. Where does **LLM as a judge** fit: benchmark, rubric, or broader evaluation pipeline? Explain.  
9. Why can using the **same model / same session** as evaluator create bias?  
10. If a model can judge its own output, why do we still need separate evaluation methods?  
11. Give one example of a **good eval setup** for an agentic AI use case.

---

## **Section 2: Inference, Latency, and Context Window**

12. What is **inference**?  
13. What is **latency**?  
14. What is **time to first token (TTFT)**?  
15. How is **inference** different from **latency**?  
16. How is **TTFT** different from total response time?  
17. What is a **context window**?  
18. Why is context window a hard limitation in LLM-based systems?  
19. Why is “more context” not always better?  
20. What is **context pollution**?  
21. Give one example where too much context reduces answer quality.

---

## **Section 3: Prompting, Prompt Caching, and Context Management**

22. What is **prompt caching**?  
23. What problem does prompt caching solve?  
24. Why is prompt caching **not** a substitute for RAG?  
25. What is the difference between:  
* putting everything in the prompt,  
* using prompt caching,  
* using retrieval?  
26. When would you use **summarization/compression** instead of sending raw context?

---

## **Section 4: RAG**

27. What is **RAG**?  
28. Why do we use RAG in the first place?  
29. Why can’t we always just upload a document into the prompt and ask questions?  
30. What problem does RAG solve beyond just “document question answering”?  
31. What are the steps in a basic RAG pipeline?  
32. What is **chunking** and why does it matter?  
33. What are **embeddings**?  
34. What is a **vector database**?  
35. What is the difference between **retrieval** and **generation** in a RAG system?  
36. Why can a RAG system still hallucinate?  
37. What is the difference between **keyword search**, **semantic search**, and **hybrid search**?  
38. What does “fetch only when needed” mean in the context of RAG?  
39. Why is RAG especially useful for **dynamic or frequently changing data**?  
40. Give one use case where RAG is clearly better than fine-tuning.

---

## **Section 5: Fine-Tuning**

41. What is **fine-tuning**?  
42. What exactly changes in a model during fine-tuning?  
43. How is fine-tuning different from prompting?  
44. How is fine-tuning different from RAG?  
45. What kind of problems are best solved with fine-tuning?  
46. Why is fine-tuning weak for frequently changing knowledge?  
47. Why can a fine-tuned model still become outdated?  
48. What are the cost and maintenance trade-offs of fine-tuning?  
49. Give one use case where fine-tuning is better than plain RAG.

---

## **Section 6: RAG vs Fine-Tuning vs Combined Systems**

50. For the same domain use case, how would you compare:  
* prompted model \+ RAG  
* fine-tuned model  
* fine-tuned model \+ RAG  
51. Which setup usually gives better **on-demand accuracy** for changing information, and why?  
52. If fine-tuning improves domain behavior, why do people still use RAG?  
53. Why doesn’t “higher specialization” automatically mean “higher accuracy”?  
54. Why can **fine-tuning \+ RAG** be more powerful than either one alone?  
55. Give one example where:  
* RAG alone is enough  
* fine-tuning alone is enough  
* both together make sense

---

## **Section 7: LLM Fundamentals**

56. What does it mean to say that an LLM is a **next-token predictor**?  
57. If an LLM is only predicting the next token, why does it appear intelligent?  
58. What is a **token**?  
59. Why are tokens not the same as words?  
60. What are **weights** and **parameters** in simple terms?  
61. What is the difference between:  
* training  
* inference  
* output generation?  
62. Why does an LLM not have true “memory” by itself?  
63. Why is an LLM not the same thing as an AI application like ChatGPT?

---

## **Section 8: LLM vs ChatGPT vs Agent**

64. What is **ChatGPT**: an LLM, an app, or a full AI system? Explain clearly.  
65. If open-source LLMs exist, why do people still use apps like ChatGPT or Claude?  
66. Which capabilities are usually provided by the **application layer** rather than the raw model? Examples:  
* memory  
* file upload  
* web search  
* speech-to-text  
* image generation  
* tool use  
67. What is the difference between an **LLM** and an **agent**?  
68. What extra components are needed to turn an LLM into an agent?  
69. Why does “LLM \+ tool access” still not fully explain an agent?

---

## **Section 9: Agent, Agentic AI, Agent Harness, and Observability**

70. What is an **agent**?  
71. What is **agentic AI**?  
72. What is the difference between an **agent** and **agentic AI**?  
73. When does a workflow become “agentic”?  
74. What is an **agent harness**?  
75. What components are usually part of an agent harness?  
76. What is **memory** in an agent system?  
77. What is the difference between **short-term memory** and **long-term memory**?  
78. What is **observability** in agentic systems?  
79. Why is observability important?  
80. What should we log in an agent system to debug failures?  
81. Give one example of an agent failure and explain how observability helps identify root cause.

---

## **Section 10: Tool Calling vs Function Calling**

82. What is **tool calling**?  
83. What is **function calling**?  
84. Are tool calling and function calling the same? If not, what is the practical difference?  
85. Why is a registered tool more reliable than pasting a function into a prompt?  
86. What is the difference between:  
* the model deciding to use a tool  
* the application executing the tool  
* the model reading the returned result?  
87. Why is structured schema-based tool calling important?  
88. What are the disadvantages of asking the model to “pretend” it used a function?  
89. Give one weather API example to explain tool calling vs function calling clearly.

---

## **Section 11: Application and Reasoning**

90. You are building a legal assistant. When would you use:  
* prompting  
* RAG  
* fine-tuning  
* fine-tuning \+ RAG?  
91. You are building a customer support bot with frequently changing policies. What architecture would you choose and why?  
92. You are building a medical-style chatbot with strict tone, formatting, and workflow requirements. What part should be handled by prompting, what by fine-tuning, and what by retrieval?  
93. You are building an agent that reads emails, checks weather, and creates reports. What parts belong to:  
* the LLM  
* tools  
* memory  
* orchestration / harness  
* observability?

---

## **Section 12: Reflection Questions**

94. Which concept are you still confused about, and why?  
95. Which concept do you think people often misunderstand the most?  
96. What is one distinction that looked small at first but is actually very important?  
97. Give three examples of “sounds similar, but not the same” from this topic.  
98. What questions should you ask yourself whenever you learn a new AI term?

---

## **Final Note**

 Do not answer mechanically. The goal is not to memorize terms.  
 The goal is to build the habit of asking:

* **Why does this exist?**  
* **What problem does it solve?**  
* **What are the trade-offs?**  
* **What is it often confused with?**