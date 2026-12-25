/**
 * Short learning-log entries, newest first. These sit below the essays on the
 * Writing page, so keep each one to a sentence or two.
 */
const entries = [
  {
    date: "Thu, Dec 24",
    text: "Learned GDB, LLDB and Ghidra, along with the basics of binary exploitation.",
  },
  {
    date: "Fri, Nov 27",
    text: "Refined my portfolio’s design system with reusable typography, spacing and motion tokens, and experimented with scroll-aware navigation.",
  },
  {
    date: "Sat, Nov 21",
    text: "Worked on a real-time collaborative sprint tracker using React, Express, MongoDB Atlas and Socket.IO, exploring JWT authentication and workspace-based real-time events.",
  },
  {
    date: "Mon, Nov 16",
    text: "Explored semantic retrieval and LLM-based ranking through JobMatch, a résumé-to-job matching prototype using BGE embeddings and FastAPI.",
  },
  {
    date: "Sun, Nov 1",
    text: "Experimented with splitting Transformer inference across two phones using WebRTC DataChannels, Web Workers and QR pairing in MiniMoL.",
  },
  {
    date: "Sat, Oct 10",
    text: "Explored word embeddings, vector dimensions and representation learning for a small language-model project.",
  },
  {
    date: "Wed, Oct 7",
    text: "Experimented with deploying a FastAPI app on Render and replacing an in-memory to-do list with MongoDB.",
  },
  {
    date: "Tue, Sep 8",
    text: "Debugged a native MediaPipe crash on macOS by isolating the hand-landmarker test and changing library versions. Got live camera inference working again.",
  },
  {
    date: "Sat, Sep 5",
    text: "Trained and evaluated a six-class temporal GRU for hand-action recognition using MediaPipe landmarks, and tested predictions on video clips.",
  },
  {
    date: "Fri, Sep 4",
    text: "Experimented with real-time 3D human mesh generation from webcam footage using HMR.",
  },
  {
    date: "Wed, Sep 2",
    text: "Annotated an action-recognition dataset using Roboflow and explored YOLO, MediaPipe, ONNX Runtime and model quantisation.",
  },
  {
    date: "Sun, Aug 19",
    text: "Built an agentic AI assistant with LangChain and Tavily for live web access.",
  },
  {
    date: "Sun, Aug 16",
    text: "JavaScript fundamentals, DOM manipulation and WebAssembly basics.",
  },
  {
    date: "Sat, Aug 15",
    text: "Studied the JavaScript event loop with Coder Army and set up ngrok.",
  },
  {
    date: "Fri, Aug 14",
    text: "Learned end-to-end API testing with Postman — HTTP methods, collections, environment variables and test scripts. Practised React useRef and custom CSS layouts.",
  },
  {
    date: "Thu, Aug 13",
    text: "React useRef and reference management.",
  },
  {
    date: "Tue, Aug 11",
    text: "LeetCode arrays and stacks — prefix products, sliding window and heap/priority-queue problems.",
  },
  {
    date: "Mon, Aug 10",
    text: "Explored a custom chess game using python-chess, and practised responsive CSS square layouts.",
  },
  {
    date: "Thu, Aug 6",
    text: (
      <>
        Started learning low-level design from{" "}
        <a
          href="https://www.youtube.com/watch?v=UsNl8kcU4UA&list=PLQEaRBV9gAFvzp6XhcNFpk1WdOcyVo9qT&index=5"
          target="_blank"
          rel="noopener noreferrer"
        >
          Coder Army
        </a>
        .
      </>
    ),
  },
  {
    date: "Wed, Aug 5",
    text: (
      <>
        Completed the{" "}
        <a
          href="https://www.youtube.com/watch?v=Xv-gTGw4i_Y&list=PLQEaRBV9gAFvNWnpaGZOeRbt-CMr6z7t5&index=6"
          target="_blank"
          rel="noopener noreferrer"
        >
          CSS playlist
        </a>{" "}
        from Coder Army and started low-level design the same day.
      </>
    ),
  },
];

export default entries;
