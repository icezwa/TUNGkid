# 🧠 TUNGkid — Meme Analytics

> **Turning Memes into Cultural Data.**

TUNGkid is an AI-powered Meme Analytics Platform that transforms memes into structured, analyzable cultural data.

Instead of simply asking **"What is this meme?"**, TUNGkid aims to answer:

> **"What can memes tell us about what people think, feel, and care about?"**

---

## 🎯 Overview

Memes are more than jokes. They are a form of digital communication that can reflect:

* Emotions
* Social problems
* Topics people care about
* Cultural contexts
* Social trends
* Public attention

However, memes are usually unstructured data in the form of images, videos, and text.

**TUNGkid transforms these unstructured memes into structured data that can be analyzed through an interactive dashboard.**

---

## ✨ Key Features

### 🤖 AI Meme Analysis

Analyze memes across multiple dimensions:

| Dimension      | Description                                           |
| -------------- | ----------------------------------------------------- |
| **SDG**        | Relevant Sustainable Development Goals                |
| **Life Cycle** | Emerging, Growing, Trending, Peak, Declining, Revival |
| **Topic**      | Main subject of the meme                              |
| **Emotion**    | Dominant and secondary emotions                       |
| **Problem**    | Problems or issues represented                        |
| **Severity**   | Safety and harmful-content level                      |
| **Context**    | Social and cultural context                           |
| **Objective**  | What the meme is trying to communicate                |
| **Culture**    | Observable cultural context                           |
| **Age Group**  | Intended audience                                     |

---

### 🔍 Duplicate Detection

TUNGkid does not treat every uploaded image as a new meme.

The system uses image and semantic similarity to identify duplicate or near-duplicate memes.

For example:

```text
1,000 submissions
        ↓
650 unique memes
350 duplicate submissions
```

Instead of creating 1,000 meme records, TUNGkid keeps the canonical meme and tracks how frequently it appears.

---

### 📈 Meme Frequency & Attention

Each unique meme tracks:

* Appearance count
* First seen
* Last seen
* Daily frequency
* Weekly frequency
* Monthly frequency
* Growth rate

This allows TUNGkid to measure **attention within the collected dataset** rather than simply counting unique memes.

> **We don't count duplicates. We measure attention.**

---

### 🔄 Meme Life Cycle

Using frequency and time-series data, memes can be classified into different stages:

```text
Emerging
   ↓
Growing
   ↓
Trending
   ↓
Peak
   ↓
Declining
   ↓
Dormant
   ↓
Revival
```

This allows users to understand not only what a meme is, but also **what is happening to it over time**.

---

### 🛡️ Safety & Moderation

Uploaded memes pass through a moderation layer before entering the main analytics dataset.

Severity levels include:

* Level 0 — Safe
* Level 1 — Mild
* Level 2 — Sensitive
* Level 3 — Harmful
* Level 4 — Severe / Reject

High-severity content is excluded from the main analytics dataset.

---

### 📊 Analytics Dashboard

TUNGkid provides an interactive dashboard for exploring meme data.

Users can analyze:

* Topic distribution
* Emotion distribution
* Problem distribution
* Cultural context
* SDG relationships
* Meme life cycles
* Frequency trends
* Emerging topics
* Cross-dimensional relationships

Example analyses:

```text
Topic × Emotion
Culture × Topic
Problem × Age Group
SDG × Topic
Emotion × Objective
Life Cycle × Topic
```

---

## 🔬 How It Works

```text
              ┌──────────────┐
              │  Upload Meme │
              └──────┬───────┘
                     ↓
              ┌──────────────┐
              │ Safety Check │
              └──────┬───────┘
                     ↓
              ┌──────────────┐
              │  AI Analysis │
              └──────┬───────┘
                     ↓
          ┌──────────────────────┐
          │ Duplicate Detection  │
          └──────────┬───────────┘
                     ↓
             ┌───────────────┐
             │ Structured DB │
             └───────┬───────┘
                     ↓
          ┌─────────────────────┐
          │ Frequency & Trends  │
          └──────────┬──────────┘
                     ↓
             ┌──────────────┐
             │  Dashboard   │
             └──────────────┘
```

---

## 🧩 Data Model

TUNGkid separates **Unique Memes** from **Meme Submissions**.

### Meme

Represents a unique/canonical meme.

```text
meme_id
image_url
image_hash
ocr_text
topic
emotion
problem
culture
context
objective
sdg
severity
life_cycle
appearance_count
first_seen_at
last_seen_at
```

### Meme Submission

Represents every time a meme is submitted.

```text
submission_id
meme_id
submitted_at
source
similarity_score
duplicate
moderation_status
```

This separation allows TUNGkid to preserve historical frequency without polluting the unique meme dataset.

---

## 🧠 AI Analysis

TUNGkid uses multimodal AI to analyze both visual and textual information.

The AI analysis pipeline considers:

* Image content
* OCR text
* Visual context
* Language
* Cultural references
* Semantic meaning

Each classification can include a confidence score.

Example:

```json
{
  "topic": "Education",
  "emotion": {
    "primary": "Frustration",
    "confidence": 0.91
  },
  "culture": {
    "label": "Thai University Culture",
    "confidence": 0.87
  },
  "severity": {
    "level": 1,
    "label": "Mild"
  }
}
```

AI-generated classifications should be treated as probabilistic interpretations rather than absolute facts.

---

## 🛠️ Technology Stack

### Frontend

* React
* TypeScript
* Tailwind CSS
* shadcn/ui

### Backend / Database

* Supabase
* PostgreSQL
* Supabase Storage

### AI

* Multimodal AI / Vision Model
* OCR
* Semantic / Visual Similarity

### Analytics

* Interactive data visualization
* Time-series analysis
* Frequency analysis
* Cross-dimensional analysis

---

## 📁 Project Structure

```text
TUNGkid/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── hooks/
│   ├── types/
│   └── utils/
│
├── supabase/
│   ├── migrations/
│   └── functions/
│
├── public/
│
├── README.md
└── package.json
```

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/your-username/tungkid.git
cd tungkid
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

AI API keys should be stored securely on the server side and must **never be exposed in frontend code**.

### 4. Start the development server

```bash
npm run dev
```

The application will be available at the local development URL shown in the terminal.

---

## 📊 Example Insight

A dataset might reveal:

```text
Top Topic:
Education

Dominant Emotion:
Frustration + Humor

Most Common Context:
University Culture

Fastest Growing Topic:
AI

Most Frequent Meme:
Meme #024

Appearance Count:
342

Life Cycle:
Trending
```

These results can then be explored through the dashboard and cross-analysis tools.

> Note: Example values above are illustrative and do not represent real-world population statistics.

---

## 🎯 Project Goal

The goal of TUNGkid is not to claim that memes perfectly represent society.

Instead, TUNGkid provides a **data-driven lens** for studying the cultural signals contained within a collected meme dataset.

This distinction is important because meme data can contain:

* Sampling bias
* Cultural bias
* AI interpretation errors
* Platform bias
* Limited dataset coverage

Therefore, insights should always be interpreted within the context of the collected dataset.

---

## 🌱 Future Development

Potential future features include:

* 🎥 Video meme analysis
* 🎞️ GIF analysis
* 📝 Text-only meme analysis
* 🌐 Social media source integration
* 🗺️ Geographic trend analysis
* 🔮 Meme trend prediction
* 🧬 Meme genealogy / template evolution
* 🕸️ Meme similarity networks
* 📊 Larger-scale cultural trend analysis
* 🤖 Improved multimodal reasoning
* 🌍 Multi-language meme analysis

---

## 💡 What We Learned

Developing TUNGkid provided experience in:

* Applying AI to unstructured data
* Designing data pipelines
* Building AI-powered analytics systems
* Duplicate detection
* Time-series analysis
* Dashboard and data visualization
* Data quality and bias
* AI confidence and interpretability
* Turning raw data into meaningful insights
* Rapid product development for Hackathons

One of the most important lessons was:

> **AI classification is only the beginning. The real value comes from turning those classifications into structured data that can reveal patterns and insights.**

---

## 🏆 Hackathon Concept

TUNGkid combines:

**AI + Data Analytics + Computer Vision + Cultural Analysis**

to explore a simple question:

> **What can memes tell us about culture?**

---

# 🧠 TUNGkid

### Turning Memes into Cultural Data.

**Memes are not just jokes.
They are data about culture.**