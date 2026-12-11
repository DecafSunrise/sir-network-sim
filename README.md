# NPC Information Propagation Simulator

A proof-of-concept/MVP for modeling information flow across social networks in video games using an **SI (Susceptible → Infected) epidemic model**. This simulates how information (secret knowledge, rumors, quest hints) spreads through NPCs in cliques and across social groups.

## 🎮 Concept

Instead of a single event immediately unlocking dialog trees across all NPCs on a Skyrim-style map, NPCs learn information gradually through their social networks:

- **Susceptible NPCs** don't know the information yet
- **Infected NPCs** know the information and can spread it
- Information propagates through **cliques** (dense internal connections)
- Cross-clique connections (sparse) enable network-wide spread
- **No recovery** — once NPCs know something, they always remember it (SI model vs SIR)

## 🚀 Features

- **Interactive network visualization** using D3.js force-directed graphs
- **Turn-based simulation** with visual feedback
- **Adjustable parameters**:
  - Network size (20-100 NPCs)
  - Number of cliques (2-8 social groups)
  - Infection rate (0-100% propagation probability)
  - Initial infected count
- **Auto-play mode** for continuous simulation
- **Drag-and-drop nodes** to explore the graph interactively
- **Real-time statistics**: susceptible/infected counts, turn number, propagation rate

## 🛠️ Technologies

- **HTML5** — Structure
- **CSS3** — Modern gradient UI with dark theme
- **JavaScript (ES6+)** — Simulation logic
- **D3.js v7** — Network graph visualization

## 📁 Project Structure

```
SIR/
├── index.html      # Main UI and layout
├── styles.css      # Styling and theme
└── simulator.js    # Network generation, simulation, and visualization
```

## 🎯 How to Use

1. **Open `index.html`** in a web browser
2. **Generate a network** by clicking "🔄 Generate Network"
3. **Step through turns** with "▶️ Next Turn" or use "⏩ Auto Play" for continuous simulation
4. **Reset the simulation** with "🔁 Reset" to re-infect initial NPCs
5. **Drag nodes** to explore the network layout

## 🧪 Game Design Applications

This MVP demonstrates how you could implement:

- **Dynamic NPC knowledge**: NPCs only respond to information they've learned
- **Realistic rumor spreading**: Information diffuses through social groups
- **Faction awareness**: Cliques represent factions, guilds, or social groups
- **Discovery pacing**: Players discover information through multiple NPC pathways
- **Emergent narratives**: Unexpected information flow patterns emerge from the network

## 🔮 Future Enhancements

- **SIR Model**: Add "Recovered" state for temporary information or fading rumors
- **Message persistence**: NPCs forget information after N turns
- **Information types**: Different rumors travel through different networks
- **NPC importance weighting**: Central NPCs spread information faster
- **Visual history**: Trace information paths over time
- **Dialog system integration**: NPCs only mention facts they know

## 📖 The Science

This is based on **epidemic spreading models** from network science. The SI model is particularly useful for:

- **Information diffusion** (memes, knowledge, beliefs)
- **Virus propagation** (permanent infection)
- **Behavior adoption** (once adopted, never abandoned)

Unlike SIR (which includes recovery), SI assumes permanent adoption — perfect for information that NPCs always remember once learned.

## 🎨 Color Scheme

- **Susceptible NPCs**: Gray (#4a5568)
- **Infected NPCs**: Red (#ff6b6b)
- **Clique edges**: Gray (dense internal connections)
- **Cross-clique edges**: Cyan (#64ffda) (bridge connections)

## 📝 License

MIT License — Feel free to use this as a foundation for your game projects!

---

**Built with ❤️ for game developers exploring emergent narrative systems**