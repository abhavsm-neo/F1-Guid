import { useState, useEffect, useRef, useMemo, useCallback, memo, Component } from "react";
import { createPortal } from "react-dom";
import { CIRCUIT_PATHS } from "./circuitPaths.js";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 4px; }

  :root {
    --bg: #060608;
    --bg2: #0a0a12;
    --bg3: #0f0f1a;
    --border: rgba(255,255,255,0.07);
    --border2: rgba(255,255,255,0.12);
    --text: #f0f0fa;
    --text2: #b0b0c8;
    --text3: #606080;
    --text4: #404060;
    --accent: #e10600;
    --card-bg: rgba(14,14,24,0.8);
    --glass: rgba(255,255,255,0.04);
    --glass-border: rgba(255,255,255,0.08);
    --glow: rgba(225,6,0,0.15);
    --glow-strong: rgba(225,6,0,0.3);
    --shadow: 0 8px 32px rgba(0,0,0,0.6), 0 1px 0 rgba(255,255,255,0.04) inset;
    --shadow-hover: 0 20px 60px rgba(0,0,0,0.8), 0 0 30px rgba(225,6,0,0.08);
  }
  .light-mode {
    --bg: #eeeef5;
    --bg2: #f8f8ff;
    --bg3: #e4e4ef;
    --border: rgba(0,0,0,0.08);
    --border2: rgba(0,0,0,0.14);
    --text: #08081a;
    --text2: #2a2a40;
    --text3: #505068;
    --text4: #808098;
    --card-bg: rgba(255,255,255,0.75);
    --glass: rgba(255,255,255,0.5);
    --glass-border: rgba(0,0,0,0.06);
    --glow: rgba(225,6,0,0.08);
    --glow-strong: rgba(225,6,0,0.15);
    --shadow: 0 8px 32px rgba(0,0,0,0.12), 0 1px 0 rgba(255,255,255,0.8) inset;
    --shadow-hover: 0 20px 60px rgba(0,0,0,0.18), 0 0 30px rgba(225,6,0,0.06);
  }

  html, body, #root {
    width: 100%;
    min-height: 100vh;
    background: var(--bg);
    color: var(--text);
    font-family: 'Outfit', sans-serif;
    transition: background 0.4s, color 0.4s;
  }

  .f1-app {
    width: 100%;
    min-height: 100vh;
    background: var(--bg);
    position: relative;
    overflow-x: clip;
    transition: background 0.4s;
  }

  /* ── Animated background ── */
  .grid-bg {
    position: fixed;
    inset: 0;
    background-image:
      linear-gradient(rgba(225,6,0,0.025) 1px, transparent 1px),
      linear-gradient(90deg, rgba(225,6,0,0.025) 1px, transparent 1px);
    background-size: 60px 60px;
    pointer-events: none;
    z-index: 0;
  }
  .orb {
    position: fixed;
    border-radius: 50%;
    filter: blur(80px);
    pointer-events: none;
    z-index: 0;
    animation: orbFloat 12s ease-in-out infinite;
    opacity: 0.5;
  }
  .orb-1 { width: 600px; height: 600px; background: radial-gradient(circle, rgba(225,6,0,0.12), transparent 70%); top: -200px; left: -100px; animation-delay: 0s; }
  .orb-2 { width: 400px; height: 400px; background: radial-gradient(circle, rgba(100,0,200,0.06), transparent 70%); top: 30%; right: -100px; animation-delay: -4s; }
  .orb-3 { width: 500px; height: 500px; background: radial-gradient(circle, rgba(225,6,0,0.07), transparent 70%); bottom: -100px; left: 30%; animation-delay: -8s; }
  .light-mode .orb-1 { opacity: 0.25; }
  .light-mode .orb-2 { opacity: 0.15; }
  .light-mode .orb-3 { opacity: 0.2; }
  @keyframes orbFloat {
    0%, 100% { transform: translateY(0px) scale(1); }
    33% { transform: translateY(-30px) scale(1.05); }
    66% { transform: translateY(20px) scale(0.97); }
  }

  .content { position: relative; z-index: 1; width: 100%; }

  /* ── Hero ── */
  .hero {
    background: linear-gradient(135deg, var(--bg) 0%, rgba(40,3,3,0.9) 50%, var(--bg) 100%);
    border-bottom: 1px solid rgba(225,6,0,0.3);
    padding: clamp(28px, 6vw, 56px) 20px clamp(24px, 5vw, 40px);
    text-align: center;
    position: relative;
    overflow: hidden;
    width: 100%;
  }
  .hero::before {
    content: 'F1';
    position: absolute;
    font-family: 'Outfit', sans-serif;
    font-size: clamp(120px, 32vw, 380px);
    font-weight: 900;
    color: transparent;
    -webkit-text-stroke: 1px rgba(225,6,0,0.06);
    top: 50%; left: 50%;
    transform: translate(-50%, -50%);
    pointer-events: none;
    white-space: nowrap;
    letter-spacing: -10px;
  }
  /* Speed lines */
  .hero::after {
    content: '';
    position: absolute;
    inset: 0;
    background: repeating-linear-gradient(
      90deg,
      transparent,
      transparent 120px,
      rgba(225,6,0,0.015) 120px,
      rgba(225,6,0,0.015) 121px
    );
    pointer-events: none;
    animation: speedSweep 8s linear infinite;
  }
  @keyframes speedSweep {
    from { transform: translateX(-120px); }
    to { transform: translateX(0px); }
  }
  .hero-title {
    font-family: 'Outfit', sans-serif;
    font-size: clamp(22px, 6vw, 60px);
    font-weight: 900;
    color: var(--text);
    position: relative; z-index: 1;
    text-shadow: 0 0 40px rgba(255,255,255,0.05);
  }
  .hero-title span {
    color: #e10600;
    text-shadow: 0 0 30px rgba(225,6,0,0.5), 0 0 60px rgba(225,6,0,0.2);
  }
  .hero-sub {
    font-size: clamp(9px, 2.2vw, 13px);
    color: var(--text3);
    margin-top: 10px;
    position: relative; z-index: 1;
  }

  /* ── Countdown ── */
  .countdown-wrap {
    position: relative; z-index: 1;
    margin-top: 22px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }
  .countdown-label {
    font-size: clamp(8px, 1.8vw, 10px);
    color: var(--text4);
    font-family: 'Outfit', sans-serif;
  }
  .countdown-race {
    font-size: clamp(10px, 2.5vw, 14px);
    color: #e10600;
    font-family: 'Outfit', sans-serif;
    font-weight: 700;
    text-shadow: 0 0 20px rgba(225,6,0,0.4);
  }
  .countdown-tiles {
    display: flex;
    gap: clamp(8px, 2vw, 14px);
    margin-top: 6px;
  }
  .countdown-tile {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }
  .countdown-num {
    font-family: 'Outfit', sans-serif;
    font-size: clamp(22px, 5vw, 40px);
    font-weight: 900;
    color: var(--text);
    background: rgba(225,6,0,0.06);
    border: 1px solid rgba(225,6,0,0.25);
    border-radius: 6px;
    padding: clamp(8px, 2vw, 12px) clamp(12px, 3vw, 22px);
    min-width: clamp(50px, 11vw, 80px);
    text-align: center;
    line-height: 1;
    box-shadow: 0 0 20px rgba(225,6,0,0.08), inset 0 1px 0 rgba(255,255,255,0.06);
    backdrop-filter: blur(8px);
    transition: box-shadow 0.3s;
  }
  .countdown-num:hover { box-shadow: 0 0 30px rgba(225,6,0,0.2), inset 0 1px 0 rgba(255,255,255,0.08); }
  .countdown-unit {
    font-size: clamp(7px, 1.5vw, 9px);
    color: var(--text4);
    font-family: 'Outfit', sans-serif;
  }

  /* ── Circuits ── */
  .circuit-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
    gap: 16px;
  }
  .circuit-card {
    background: var(--card-bg);
    border: 1px solid var(--glass-border);
    border-radius: 10px;
    overflow: hidden;
    transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    cursor: pointer;
    box-shadow: var(--shadow);
    backdrop-filter: blur(12px);
  }
  .circuit-card:hover {
    border-color: rgba(225,6,0,0.4);
    transform: translateY(-5px) scale(1.01);
    box-shadow: var(--shadow-hover);
  }
  .circuit-card-header {
    padding: 14px 16px 10px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: flex-start;
    gap: 10px;
  }
  .circuit-flag { font-size: 28px; line-height: 1; }
  .circuit-name {
    font-family: 'Outfit', sans-serif;
    font-size: 13px;
    font-weight: 700;
    color: var(--text);
    margin-bottom: 3px;
  }
  .circuit-country { font-size: 13px; color: var(--text3); }
  .circuit-round {
    margin-left: auto;
    font-family: 'Outfit', sans-serif;
    font-size: 12px;
    color: #e10600;
    white-space: nowrap;
    text-shadow: 0 0 10px rgba(225,6,0,0.3);
  }
  .circuit-body { padding: 12px 16px 14px; }
  .circuit-stats {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-bottom: 10px;
  }
  .circuit-stat-item { display: flex; flex-direction: column; gap: 2px; }
  .circuit-stat-lbl { font-size: 12px; color: var(--text4); font-family: 'Outfit', sans-serif; }
  .circuit-stat-val { font-size: 12px; color: var(--text2); font-weight: 600; }
  .circuit-desc { font-size: 12px; color: var(--text3); line-height: 1.7; margin-top: 8px; }
  .circuit-tag {
    display: inline-block;
    margin: 3px 3px 0 0;
    padding: 2px 8px;
    background: rgba(225,6,0,0.07);
    border: 1px solid rgba(225,6,0,0.2);
    border-radius: 20px;
    font-size: 12px;
    color: #e10600;
    font-family: 'Outfit', sans-serif;
  }

  /* ── Nav ── */
  .nav {
    display: flex;
    justify-content: center;
    padding: 0 8px;
    background: rgba(10,10,18,0.75);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border-bottom: 1px solid var(--border);
    position: sticky;
    top: 0;
    z-index: 100;
    width: 100%;
    box-shadow: 0 4px 24px rgba(0,0,0,0.4);
  }
  .light-mode .nav {
    background: rgba(248,248,255,0.8);
    box-shadow: 0 4px 24px rgba(0,0,0,0.1);
  }
  .nav-inner {
    display: flex;
    justify-content: center;
    max-width: 1200px;
    width: 100%;
    align-items: stretch;
  }
  .nav-group {
    position: relative;
    flex: 1;
  }
  .nav-group-label {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 14px 10px;
    font-family: 'Outfit', sans-serif;
    font-size: clamp(10px, 2.5vw, 13px);
    font-weight: 600;
    color: var(--text2);
    cursor: pointer;
    transition: color 0.2s;
    white-space: nowrap;
    user-select: none;
    border-bottom: 2px solid transparent;
    width: 100%;
  }
  .nav-group-label:hover { color: var(--text); }
  .nav-group.open .nav-group-label,
  .nav-group:hover .nav-group-label,
  .nav-group.has-active .nav-group-label {
    color: var(--text);
    border-bottom-color: #e10600;
    text-shadow: 0 0 20px rgba(225,6,0,0.3);
  }
  .nav-chevron {
    font-size: 12px;
    color: var(--text4);
    transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
    flex-shrink: 0;
  }
  .nav-group.open .nav-chevron,
  .nav-group:hover .nav-chevron { transform: rotate(180deg); color: #e10600; }
  .nav-dropdown {
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%) translateY(-8px);
    background: rgba(10,10,18,0.92);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    border: 1px solid var(--glass-border);
    border-top: 2px solid #e10600;
    border-radius: 0 0 10px 10px;
    padding: 8px;
    min-width: 250px;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.2s, transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
    box-shadow: 0 24px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(225,6,0,0.1);
    z-index: 200;
  }
  .light-mode .nav-dropdown { background: rgba(248,248,255,0.95); }
  .nav-group.open .nav-dropdown,
  .nav-group:hover .nav-dropdown {
    opacity: 1;
    pointer-events: all;
    transform: translateX(-50%) translateY(0);
  }
  .nav-group:first-child .nav-dropdown { left: 0; transform: translateX(0) translateY(-8px); }
  .nav-group:first-child.open .nav-dropdown,
  .nav-group:first-child:hover .nav-dropdown { transform: translateX(0) translateY(0); }
  .nav-group:last-child .nav-dropdown { left: auto; right: 0; transform: translateX(0) translateY(-8px); }
  .nav-group:last-child.open .nav-dropdown,
  .nav-group:last-child:hover .nav-dropdown { transform: translateX(0) translateY(0); }

  .nav-dropdown-item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 10px 12px;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.15s;
    border: none;
    background: none;
    width: 100%;
    text-align: left;
  }
  .nav-dropdown-item:hover { background: rgba(225,6,0,0.06); transform: translateX(3px); }
  .nav-dropdown-item.active { background: rgba(225,6,0,0.1); border-left: 2px solid #e10600; padding-left: 10px; }
  .nav-dropdown-icon { font-size: 18px; flex-shrink: 0; margin-top: 1px; }
  .nav-dropdown-title {
    font-family: 'Outfit', sans-serif;
    font-size: 13px;
    font-weight: 700;
    color: var(--text);
    margin-bottom: 2px;
  }
  .nav-dropdown-item.active .nav-dropdown-title { color: #e10600; }
  .nav-dropdown-desc { font-size: 13px; color: var(--text3); line-height: 1.4; }
  .nav-btn {
    padding: clamp(5px, 1.5vw, 8px) clamp(8px, 2vw, 14px);
    background: transparent;
    border: 1px solid var(--border2);
    color: var(--text3);
    font-family: 'Outfit', sans-serif;
    font-size: clamp(9px, 2vw, 12px);
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    border-radius: 4px;
    white-space: nowrap;
  }
  .nav-btn:hover { border-color: #e10600; color: var(--text); box-shadow: 0 0 10px rgba(225,6,0,0.15); }
  .nav-btn.active { background: #e10600; border-color: #e10600; color: #fff; box-shadow: 0 0 20px rgba(225,6,0,0.3); }
  .theme-toggle {
    display: flex;
    align-items: center;
    padding: 0 12px;
    cursor: pointer;
    background: none;
    border: none;
    font-size: 18px;
    transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    flex-shrink: 0;
  }
  .theme-toggle:hover { transform: scale(1.3) rotate(15deg); }

  /* ── Global search bar ── */
  .global-search-bar {
    padding: 10px clamp(12px,4vw,20px);
    background: rgba(10,10,18,0.6);
    backdrop-filter: blur(16px);
    border-bottom: 1px solid var(--border);
    display: flex;
    justify-content: center;
  }
  .light-mode .global-search-bar { background: rgba(248,248,255,0.7); }

  .main {
    padding: clamp(16px, 4vw, 40px) clamp(12px, 4vw, 20px);
    max-width: 1200px;
    width: 100%;
    margin: 0 auto;
  }

  /* ── Section entrance animation ── */
  @keyframes sectionIn {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: none; }
  }
  .section-enter {
    animation: sectionIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  /* Global button press feedback */
  button { transition: transform 0.12s ease, filter 0.15s ease; }
  button:active:not(:disabled) { transform: scale(0.96); filter: brightness(0.9); }

  /* Spinning refresh icon */
  @keyframes spin { to { transform: rotate(360deg); } }
  .spin { display: inline-block; animation: spin 0.9s linear infinite; }

  /* Respect reduced motion */
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
    .orb { animation: none !important; }
  }

  /* ── Staggered card animation ── */
  @keyframes cardIn {
    from { opacity: 0; transform: translateY(20px) scale(0.97); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
  .card-grid > *, .circuit-grid > *, .records-grid > *, .news-grid > * {
    animation: cardIn 0.4s cubic-bezier(0.22, 1, 0.36, 1) both;
  }
  .card-grid > *:nth-child(1), .circuit-grid > *:nth-child(1), .records-grid > *:nth-child(1), .news-grid > *:nth-child(1) { animation-delay: 0.05s; }
  .card-grid > *:nth-child(2), .circuit-grid > *:nth-child(2), .records-grid > *:nth-child(2), .news-grid > *:nth-child(2) { animation-delay: 0.10s; }
  .card-grid > *:nth-child(3), .circuit-grid > *:nth-child(3), .records-grid > *:nth-child(3), .news-grid > *:nth-child(3) { animation-delay: 0.15s; }
  .card-grid > *:nth-child(4), .circuit-grid > *:nth-child(4), .records-grid > *:nth-child(4), .news-grid > *:nth-child(4) { animation-delay: 0.20s; }
  .card-grid > *:nth-child(n+5), .circuit-grid > *:nth-child(n+5), .records-grid > *:nth-child(n+5), .news-grid > *:nth-child(n+5) { animation-delay: 0.25s; }

  .section-title {
    font-family: 'Outfit', sans-serif;
    font-size: clamp(16px, 4vw, 32px);
    font-weight: 900;
    color: var(--text);
    margin-bottom: 8px;
  }
  .section-title span {
    color: #e10600;
    text-shadow: 0 0 20px rgba(225,6,0,0.3);
  }
  .section-line {
    height: 2px;
    background: linear-gradient(90deg, #e10600, rgba(225,6,0,0.3), transparent);
    margin-bottom: 24px;
    box-shadow: 0 0 10px rgba(225,6,0,0.2);
  }

  .year-toggle { display: flex; gap: 8px; margin-bottom: 20px; flex-wrap: wrap; }
  .year-btn {
    padding: 8px 20px;
    background: transparent;
    border: 1px solid var(--border2);
    color: var(--text3);
    font-family: 'Outfit', sans-serif;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.25s;
    border-radius: 6px;
  }
  .year-btn:hover { border-color: #e10600; color: var(--text); box-shadow: 0 0 12px rgba(225,6,0,0.15); }
  .year-btn.active { background: #e10600; border-color: #e10600; color: #fff; box-shadow: 0 0 20px rgba(225,6,0,0.35); }
  .new-badge {
    display: inline-block;
    padding: 2px 7px;
    background: rgba(0,220,120,0.12);
    border: 1px solid rgba(0,220,120,0.35);
    color: #00dc78;
    font-size: 12px;
    font-weight: 700;
    border-radius: 20px;
    margin-left: 6px;
    vertical-align: middle;
    box-shadow: 0 0 8px rgba(0,220,120,0.15);
  }

  /* ── Glass card ── */
  .card {
    background: var(--card-bg);
    border: 1px solid var(--glass-border);
    border-radius: 10px;
    padding: 18px;
    transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    box-shadow: var(--shadow);
    backdrop-filter: blur(12px);
  }
  .card:hover { border-color: rgba(225,6,0,0.3); box-shadow: var(--shadow-hover); transform: translateY(-2px); }

  .card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 290px), 1fr));
    gap: 16px;
  }

  .how-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr));
    gap: 14px;
    margin-bottom: 24px;
  }
  .how-card {
    background: var(--card-bg);
    border: 1px solid var(--glass-border);
    border-left: 3px solid #e10600;
    padding: 18px;
    border-radius: 8px;
    box-shadow: var(--shadow);
    backdrop-filter: blur(12px);
    transition: all 0.3s;
  }
  .how-card:hover { transform: translateY(-3px); box-shadow: var(--shadow-hover); border-left-color: #ff3020; }
  .how-card h3 {
    font-family: 'Outfit', sans-serif;
    font-size: 13px;
    color: #e10600;
    margin-bottom: 8px;
    text-shadow: 0 0 10px rgba(225,6,0,0.25);
  }
  .how-card p { font-size: 13px; color: var(--text2); line-height: 1.7; }

  /* ── Quiz ── */
  .quiz-option {
    width: 100%; text-align: left; padding: 13px 16px;
    background: var(--card-bg); border: 1px solid var(--glass-border);
    color: var(--text); font-family: 'Outfit', sans-serif; font-size: 13px;
    cursor: pointer; border-radius: 8px; transition: all 0.2s; margin-bottom: 8px;
    display: flex; align-items: center; gap: 10px;
    backdrop-filter: blur(8px); box-shadow: var(--shadow);
  }
  .quiz-option:hover:not(:disabled) { border-color: rgba(225,6,0,0.4); background: rgba(225,6,0,0.04); transform: translateX(4px); }
  .quiz-option.correct { background: rgba(0,220,120,0.08); border-color: #00dc78; color: #00dc78; box-shadow: 0 0 20px rgba(0,220,120,0.1); }
  .quiz-option.wrong { background: rgba(225,6,0,0.08); border-color: #e10600; color: #e10600; box-shadow: 0 0 20px rgba(225,6,0,0.1); }
  .quiz-option:disabled { cursor: default; }
  .quiz-progress { height: 3px; background: var(--border); border-radius: 2px; margin-bottom: 24px; overflow: hidden; }
  .quiz-progress-fill { height: 100%; background: linear-gradient(90deg, #e10600, #ff6040); border-radius: 2px; transition: width 0.5s cubic-bezier(0.22, 1, 0.36, 1); box-shadow: 0 0 8px rgba(225,6,0,0.4); }

  /* ── Predictor ── */
  .predictor-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  @media (max-width: 600px) { .predictor-grid { grid-template-columns: 1fr; } }

  /* ── Mobile responsive helpers (added) ── */
  @media (max-width: 600px) {
    .nav-group-label { padding: 12px 6px; font-size: 13px; }
    .nav-dropdown { min-width: 200px; }
    .countdown-tiles { gap: 6px; }
    .countdown-num { padding: 6px 10px; min-width: 44px; }
    .driver-stat-row { gap: 6px; }
    .circuit-grid, .news-grid, .card-grid { gap: 12px; }
    button, .nav-dropdown-item, .mobile-sheet-item { min-height: 40px; }
  }
  @media (max-width: 480px) {
    .hero { padding: 24px 12px 20px; }
    .countdown-tiles { gap: 4px; }
  }
  .predictor-driver-btn {
    display: flex; align-items: center; gap: 10px; width: 100%;
    padding: 9px 12px; background: var(--card-bg); border: 1px solid var(--glass-border);
    color: var(--text); font-family: 'Outfit', sans-serif; font-size: 12px;
    cursor: pointer; border-radius: 6px; transition: all 0.2s; text-align: left;
    backdrop-filter: blur(8px);
  }
  .predictor-driver-btn:hover:not(:disabled) { border-color: rgba(225,6,0,0.35); transform: translateX(3px); }
  .predictor-driver-btn.selected { opacity: 0.35; cursor: not-allowed; }
  .predictor-slot {
    display: flex; align-items: center; gap: 10px;
    padding: 9px 12px; background: var(--card-bg); border: 1px solid var(--glass-border);
    border-radius: 6px; margin-bottom: 6px; min-height: 42px;
    backdrop-filter: blur(8px); transition: all 0.2s;
  }
  .predictor-slot:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
  .predictor-slot-num { font-family: 'Outfit', sans-serif; font-size: 12px; color: #e10600; font-weight: 700; min-width: 20px; text-shadow: 0 0 8px rgba(225,6,0,0.3); }

  /* ── News ── */
  .news-card {
    background: var(--card-bg); border: 1px solid var(--glass-border);
    border-radius: 10px; padding: 16px; transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    cursor: pointer; text-decoration: none; display: block;
    backdrop-filter: blur(12px); box-shadow: var(--shadow);
  }
  .news-card:hover { border-color: rgba(225,6,0,0.35); transform: translateY(-4px); box-shadow: var(--shadow-hover); }
  .news-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%,340px),1fr)); gap: 16px; }
  .news-source { font-family: 'Outfit', sans-serif; font-size: 12px; color: #e10600; margin-bottom: 6px; text-shadow: 0 0 8px rgba(225,6,0,0.25); }
  .news-title { font-size: 14px; font-weight: 700; color: var(--text); line-height: 1.4; margin-bottom: 8px; }
  .news-date { font-size: 13px; color: var(--text3); }
  .news-img { width: 100%; height: 160px; object-fit: cover; border-radius: 6px; margin-bottom: 12px; background: var(--bg3); }

  /* ── Session Times ── */
  .session-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%,180px),1fr)); gap: 10px; margin-bottom: 20px; }
  .session-card {
    background: var(--card-bg); border: 1px solid var(--glass-border);
    border-radius: 8px; padding: 14px; text-align: center;
    backdrop-filter: blur(10px); box-shadow: var(--shadow);
    transition: all 0.25s;
  }
  .session-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-hover); }
  .session-type { font-family: 'Outfit', sans-serif; font-size: 12px; color: #e10600; margin-bottom: 6px; }
  .session-time { font-family: 'Outfit', sans-serif; font-size: 16px; font-weight: 700; color: var(--text); }
  .session-date { font-size: 13px; color: var(--text3); margin-top: 4px; }

  /* ── Points Graph ── */
  .graph-wrap { overflow-x: auto; margin-bottom: 24px; }
  .graph-bar-row { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
  .graph-bar-name { font-size: 12px; color: var(--text2); min-width: 130px; text-align: right; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .graph-bar-track { flex: 1; height: 22px; background: var(--bg3); border-radius: 4px; overflow: hidden; position: relative; min-width: 0; }
  .graph-bar-fill { height: 100%; border-radius: 4px; transition: width 0.8s cubic-bezier(0.22, 1, 0.36, 1); display: flex; align-items: center; justify-content: flex-end; padding-right: 8px; box-shadow: 0 0 8px currentColor; }
  .graph-bar-val { font-family: 'Outfit', sans-serif; font-size: 12px; font-weight: 700; color: #fff; white-space: nowrap; }

  /* ── Pos badges ── */
  .points-table td { padding: 8px 12px; border-bottom: 1px solid var(--border); color: var(--text2); }
  .points-table tr:nth-child(even) td { background: var(--card-bg); }
  .points-table tr:hover td { background: var(--bg3); }
  .pos-badge {
    display: inline-flex; align-items: center; justify-content: center;
    width: 28px; height: 28px;
    background: var(--bg3); border: 1px solid var(--border2);
    border-radius: 50%; font-weight: 700; color: var(--text); font-size: 13px;
    transition: all 0.2s;
  }
  .pos-badge.p1 { background: #e10600; border-color: #e10600; color: #fff; box-shadow: 0 0 12px rgba(225,6,0,0.4); }
  .pos-badge.p2 { background: #c0c0c0; border-color: #c0c0c0; color: #000; }
  .pos-badge.p3 { background: #cd7f32; border-color: #cd7f32; color: #fff; }

  /* ── Driver card ── */
  .driver-card {
    background: var(--card-bg);
    border: 1px solid var(--glass-border);
    border-radius: 12px;
    overflow: hidden;
    transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    box-shadow: var(--shadow);
    backdrop-filter: blur(14px);
    will-change: transform;
  }
  .driver-card:hover {
    border-color: rgba(225,6,0,0.35);
    box-shadow: var(--shadow-hover);
  }
  .driver-header {
    padding: 14px 14px;
    display: flex;
    align-items: center;
    gap: 10px;
    border-bottom: 1px solid var(--border);
    background: linear-gradient(135deg, rgba(225,6,0,0.04), transparent);
  }
  .driver-number {
    font-family: 'Outfit', sans-serif;
    font-size: clamp(22px, 4vw, 32px);
    font-weight: 900;
    color: #e10600;
    min-width: 42px;
    line-height: 1;
    flex-shrink: 0;
    text-shadow: 0 0 20px rgba(225,6,0,0.4);
  }
  .driver-info { flex: 1; min-width: 0; }
  .driver-name {
    font-family: 'Outfit', sans-serif;
    font-size: clamp(10px, 2.2vw, 13px);
    font-weight: 700;
    color: var(--text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .driver-country { font-size: 13px; color: var(--text3); margin-top: 2px; }
  .driver-team-badge {
    flex-shrink: 0;
    padding: 4px 8px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 700;
    white-space: nowrap;
  }
  .driver-body { padding: 14px; }
  .driver-stat-row { display: flex; gap: 8px; margin-bottom: 12px; }
  .driver-stat {
    text-align: center;
    background: var(--bg3);
    border: 1px solid var(--border);
    padding: 8px 6px;
    border-radius: 8px;
    flex: 1;
    transition: all 0.2s;
  }
  .driver-stat:hover { border-color: rgba(225,6,0,0.3); background: rgba(225,6,0,0.04); }
  .driver-stat-val {
    font-family: 'Outfit', sans-serif;
    font-size: clamp(13px, 2.5vw, 18px);
    font-weight: 700;
    color: #e10600;
    text-shadow: 0 0 12px rgba(225,6,0,0.3);
  }
  .driver-stat-lbl { font-size: 12px; color: var(--text3); margin-top: 2px; }
  .driver-desc { font-size: 12px; color: var(--text2); line-height: 1.7; margin-bottom: 10px; }
  .driver-media { font-size: 12px; color: var(--text3); font-style: italic; border-left: 2px solid #e10600; padding-left: 10px; margin-top: 8px; box-shadow: -2px 0 8px rgba(225,6,0,0.1); }

  /* ── Animated rating bars ── */
  .rating-bar-wrap { margin: 6px 0; }
  .rating-label { display: flex; justify-content: space-between; font-size: 12px; color: var(--text3); margin-bottom: 4px; }
  .rating-bar { height: 4px; background: var(--border); border-radius: 4px; overflow: hidden; }
  @keyframes barSlide {
    from { width: 0; }
    to { width: var(--bar-w); }
  }
  .rating-fill {
    height: 100%;
    border-radius: 4px;
    background: linear-gradient(90deg, #e10600, #ff6040);
    box-shadow: 0 0 8px rgba(225,6,0,0.4);
    width: var(--bar-w);
    animation: barSlide 0.8s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  /* ── Team card ── */
  .team-card {
    background: var(--card-bg);
    border: 1px solid var(--glass-border);
    border-radius: 12px;
    overflow: hidden;
    transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    box-shadow: var(--shadow);
    backdrop-filter: blur(14px);
  }
  .team-card:hover { transform: translateY(-5px); box-shadow: var(--shadow-hover); }
  .team-header {
    padding: 16px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    gap: 12px;
    background: linear-gradient(135deg, rgba(255,255,255,0.02), transparent);
  }
  .team-color-block { width: 5px; height: 52px; border-radius: 4px; flex-shrink: 0; box-shadow: 0 0 12px currentColor; }
  .team-name {
    font-family: 'Outfit', sans-serif;
    font-size: clamp(10px, 2.2vw, 14px);
    font-weight: 700;
    color: var(--text);
  }
  .team-base { font-size: 13px; color: var(--text3); margin-top: 3px; }
  .team-body { padding: 14px; }

  /* ── How-grid etc ── */
  .points-wrap {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    align-items: start;
  }
  .points-table { width: 100%; border-collapse: collapse; font-size: 13px; }
  .points-table th {
    background: #e10600; color: #fff;
    padding: 9px 12px; text-align: left;
    font-family: 'Outfit', sans-serif;
    font-size: 12px;
  }
  .points-table td { padding: 8px 12px; border-bottom: 1px solid var(--border); color: var(--text2); }
  .points-table tr:nth-child(even) td { background: var(--card-bg); }
  .points-table tr:hover td { background: var(--bg3); }

  .search-wrap { margin-bottom: 14px; position: relative; }
  .search-input {
    width: 100%;
    background: var(--card-bg);
    border: 1px solid var(--glass-border);
    border-radius: 8px;
    padding: 11px 14px 11px 38px;
    color: var(--text);
    font-family: 'Outfit', sans-serif;
    font-size: 14px;
    outline: none;
    transition: all 0.25s;
    backdrop-filter: blur(8px);
    box-shadow: var(--shadow);
  }
  .search-input:focus { border-color: rgba(225,6,0,0.4); box-shadow: 0 0 0 3px rgba(225,6,0,0.08), var(--shadow); }
  .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text3); font-size: 13px; }

  .filter-row { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 16px; }
  .filter-pill {
    padding: 5px 12px;
    background: var(--card-bg);
    border: 1px solid var(--glass-border);
    border-radius: 20px;
    color: var(--text3);
    font-size: 12px;
    cursor: pointer;
    transition: all 0.2s;
    font-family: 'Outfit', sans-serif;
    backdrop-filter: blur(8px);
  }
  .filter-pill:hover { border-color: rgba(225,6,0,0.4); color: var(--text); transform: translateY(-1px); }
  .filter-pill.active { background: #e10600; border-color: #e10600; color: #fff; box-shadow: 0 0 16px rgba(225,6,0,0.35); }

  .expand-btn {
    background: transparent;
    border: 1px solid var(--border2);
    color: var(--text3);
    padding: 6px 12px;
    font-size: 12px;
    cursor: pointer;
    font-family: 'Outfit', sans-serif;
    margin-top: 10px;
    transition: all 0.2s;
    border-radius: 20px;
  }
  .expand-btn:hover { border-color: #e10600; color: #e10600; box-shadow: 0 0 10px rgba(225,6,0,0.15); }

  .champ-table { width: 100%; border-collapse: collapse; }
  .champ-table th { background: var(--bg3); color: #e10600; padding: 8px 10px; font-size: 12px; text-align: left; font-family: 'Outfit', sans-serif; }
  .champ-table td { padding: 8px 10px; border-bottom: 1px solid var(--border); font-size: 12px; color: var(--text2); }
  .champ-table tr:hover td { background: var(--card-bg); }
  .gold { color: #ffd700; font-weight: 700; text-shadow: 0 0 8px rgba(255,215,0,0.3); }
  .silver { color: #c0c0c0; }

  .timeline { position: relative; padding-left: 26px; }
  .timeline::before {
    content: ''; position: absolute;
    left: 8px; top: 0; bottom: 0;
    width: 2px;
    background: linear-gradient(180deg, #e10600, transparent);
    box-shadow: 0 0 6px rgba(225,6,0,0.3);
  }
  .timeline-item { position: relative; margin-bottom: 28px; }
  .timeline-dot {
    position: absolute; left: -21px; top: 4px;
    width: 10px; height: 10px;
    background: #e10600; border-radius: 50%;
    border: 2px solid var(--bg);
    box-shadow: 0 0 8px rgba(225,6,0,0.5);
  }
  .timeline-year { font-family: 'Outfit', sans-serif; font-size: 12px; color: #e10600; font-weight: 700; margin-bottom: 5px; text-shadow: 0 0 10px rgba(225,6,0,0.3); }
  .timeline-content { font-size: 13px; color: var(--text2); line-height: 1.7; }
  .timeline-change {
    background: var(--card-bg); border: 1px solid var(--glass-border);
    border-left: 3px solid #e10600;
    padding: 12px 14px; margin-top: 8px;
    border-radius: 0 8px 8px 0; font-size: 12px; color: var(--text2);
    backdrop-filter: blur(8px); box-shadow: var(--shadow);
    transition: all 0.2s;
  }
  .timeline-change:hover { transform: translateX(4px); box-shadow: var(--shadow-hover); }
  .change-tag {
    display: inline-block; padding: 2px 8px; border-radius: 20px;
    font-size: 12px; font-weight: 700; margin-right: 4px; margin-bottom: 4px;
  }
  .tag-in { background: rgba(0,200,100,0.12); color: #00c864; border: 1px solid rgba(0,200,100,0.25); }
  .tag-out { background: rgba(225,6,0,0.12); color: #e10600; border: 1px solid rgba(225,6,0,0.25); }
  .tag-reason { background: rgba(255,200,0,0.08); color: #ffc800; border: 1px solid rgba(255,200,0,0.18); }

  .glossary-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
    gap: 10px;
  }
  .glossary-card {
    background: var(--card-bg);
    border: 1px solid var(--glass-border);
    border-left: 3px solid #e10600;
    border-radius: 8px;
    padding: 14px 16px;
    cursor: pointer;
    transition: all 0.25s;
    backdrop-filter: blur(10px);
    box-shadow: var(--shadow);
  }
  .glossary-card:hover { background: rgba(225,6,0,0.04); border-color: rgba(225,6,0,0.35); transform: translateX(4px); box-shadow: var(--shadow-hover); }
  .glossary-term {
    font-family: 'Outfit', sans-serif;
    font-size: 13px;
    font-weight: 700;
    color: #e10600;
    margin-bottom: 5px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    text-shadow: 0 0 8px rgba(225,6,0,0.2);
  }
  .glossary-def { font-size: 12px; color: var(--text3); line-height: 1.7; }
  .glossary-cat {
    display: inline-block;
    padding: 1px 8px;
    border-radius: 20px;
    font-size: 12px;
    font-family: 'Outfit', sans-serif;
    margin-left: 6px;
  }

  .rule-card {
    background: var(--card-bg);
    border: 1px solid var(--glass-border);
    border-radius: 10px;
    overflow: hidden;
    margin-bottom: 10px;
    transition: all 0.25s;
    backdrop-filter: blur(12px);
    box-shadow: var(--shadow);
  }
  .rule-card:hover { border-color: rgba(225,6,0,0.25); box-shadow: var(--shadow-hover); }
  .rule-header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px 18px;
    cursor: pointer;
    user-select: none;
  }
  .rule-icon { font-size: 20px; flex-shrink: 0; }
  .rule-title {
    font-family: 'Outfit', sans-serif;
    font-size: 13px;
    font-weight: 700;
    color: var(--text);
    flex: 1;
  }
  .rule-chevron { color: var(--text3); font-size: 12px; transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1); }
  .rule-chevron.open { transform: rotate(180deg); color: #e10600; }
  .rule-body { padding: 0 18px 16px; border-top: 1px solid var(--border); }
  .rule-plain { font-size: 13px; color: var(--text2); line-height: 1.8; margin-top: 12px; }
  .rule-example {
    margin-top: 10px;
    padding: 12px 14px;
    background: rgba(225,6,0,0.04);
    border-left: 3px solid #e10600;
    font-size: 12px;
    color: var(--text3);
    line-height: 1.7;
    border-radius: 0 6px 6px 0;
    box-shadow: -3px 0 10px rgba(225,6,0,0.1);
  }

  .compare-table { width: 100%; border-collapse: collapse; }
  .compare-table th {
    padding: 10px 14px;
    font-family: 'Outfit', sans-serif;
    font-size: 12px;
    text-align: left;
  }
  .compare-table td { padding: 12px 14px; border-bottom: 1px solid var(--border); font-size: 13px; color: var(--text2); vertical-align: top; }
  .compare-table tr:hover td { background: rgba(225,6,0,0.02); }
  .compare-aspect { font-weight: 700; color: var(--text3); font-size: 12px; font-family: 'Outfit', sans-serif; }
  .compare-winner { color: #00dc78; font-weight: 700; text-shadow: 0 0 8px rgba(0,220,120,0.3); }
  .compare-badge {
    display: inline-block; padding: 2px 8px; border-radius: 20px;
    font-size: 12px; font-weight: 700; font-family: 'Outfit', sans-serif; margin-bottom: 3px;
  }

  .records-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
    gap: 16px;
  }
  .record-card {
    background: var(--card-bg);
    border: 1px solid var(--glass-border);
    border-radius: 12px;
    overflow: hidden;
    box-shadow: var(--shadow);
    backdrop-filter: blur(12px);
    transition: all 0.3s;
  }
  .record-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-hover); border-color: rgba(225,6,0,0.25); }
  .record-header {
    background: linear-gradient(135deg, var(--bg3), var(--card-bg));
    padding: 14px 16px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .record-title {
    font-family: 'Outfit', sans-serif;
    font-size: 13px;
    font-weight: 700;
    color: var(--text);
  }
  .record-icon { font-size: 22px; }
  .record-body { padding: 12px 16px; }
  .record-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 0;
    border-bottom: 1px solid var(--border);
    transition: all 0.15s;
  }
  .record-row:last-child { border-bottom: none; }
  .record-row:hover { padding-left: 4px; }
  .record-rank { font-size: 16px; min-width: 26px; }
  .record-driver-name { font-size: 13px; font-weight: 600; color: var(--text); }
  .record-value { font-family: 'Outfit', sans-serif; font-size: 13px; font-weight: 700; color: #e10600; margin-left: auto; text-shadow: 0 0 8px rgba(225,6,0,0.25); }

  .team-row { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 4px; }
  .team-pill {
    padding: 3px 8px;
    background: var(--bg3);
    border: 1px solid var(--border);
    border-radius: 20px;
    font-size: 13px;
    color: var(--text2);
  }
  .team-detail { font-size: 12px; color: var(--text3); line-height: 1.7; }

  /* ══════════════════════════════════════════════
     UI/UX IMPROVEMENTS
  ══════════════════════════════════════════════ */

  /* ── Consistent type scale ── */
  :root {
    --fs-xs: 10px;
    --fs-sm: 12px;
    --fs-md: 13px;
    --fs-lg: 15px;
    --fs-xl: 18px;
    --space-xs: 6px;
    --space-sm: 12px;
    --space-md: 20px;
    --space-lg: 32px;
  }

  /* ── Better light mode ── */
  .light-mode body,
  .light-mode .f1-app { background: #f4f4f8; }
  .light-mode .hero {
    background: linear-gradient(135deg, #f4f4f8 0%, #f0e8e8 50%, #f4f4f8 100%);
  }
  .light-mode .nav {
    box-shadow: 0 1px 0 rgba(0,0,0,0.08), 0 4px 16px rgba(0,0,0,0.06);
  }
  .light-mode .driver-card,
  .light-mode .team-card,
  .light-mode .circuit-card,
  .light-mode .card,
  .light-mode .how-card,
  .light-mode .glossary-card,
  .light-mode .rule-card,
  .light-mode .record-card,
  .light-mode .news-card,
  .light-mode .h2h-card {
    background: rgba(255,255,255,0.9);
    box-shadow: 0 2px 12px rgba(0,0,0,0.08), 0 1px 0 rgba(255,255,255,1) inset;
  }
  .light-mode .driver-stat { background: #f0f0f8; }
  .light-mode .countdown-num {
    background: rgba(225,6,0,0.04);
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  }

  /* ── Button press/active states ── */
  .year-btn:active,
  .nav-btn:active,
  .filter-pill:active,
  .expand-btn:active,
  .quiz-option:active,
  .share-btn:active { transform: scale(0.97) !important; }
  .year-btn.active:hover { filter: brightness(1.1); }

  /* ── Section header with bookmark ── */
  .section-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 8px;
  }
  .section-intro {
    font-size: var(--fs-md);
    color: var(--text3);
    line-height: 1.75;
    margin-bottom: var(--space-md);
    max-width: 680px;
    border-left: 2px solid rgba(225,6,0,0.2);
    padding-left: 14px;
  }

  /* ── Featured next-race card ── */
  .featured-race-card {
    background: linear-gradient(135deg, rgba(225,6,0,0.08) 0%, var(--card-bg) 60%);
    border: 1px solid rgba(225,6,0,0.25);
    border-radius: 14px;
    padding: 20px 24px;
    margin-bottom: 28px;
    display: flex;
    align-items: center;
    gap: 20px;
    flex-wrap: wrap;
    backdrop-filter: blur(14px);
    box-shadow: 0 4px 24px rgba(225,6,0,0.08), var(--shadow);
    position: relative;
    overflow: hidden;
  }
  .featured-race-card::before {
    content: '';
    position: absolute;
    top: -40px; right: -40px;
    width: 180px; height: 180px;
    background: radial-gradient(circle, rgba(225,6,0,0.1), transparent 70%);
    pointer-events: none;
  }
  .featured-race-flag { font-size: 44px; line-height: 1; flex-shrink: 0; }
  .featured-race-info { flex: 1; min-width: 160px; }
  .featured-race-label {
    font-size: 12px; font-family: 'Outfit', sans-serif;
    color: #e10600;
    margin-bottom: 4px; opacity: 0.8;
  }
  .featured-race-name {
    font-family: 'Outfit', sans-serif;
    font-size: clamp(14px, 3vw, 20px);
    font-weight: 900; color: var(--text);
    text-shadow: 0 0 20px rgba(255,255,255,0.05);
  }
  .featured-race-sub {
    font-size: 12px; color: var(--text3); margin-top: 4px;
  }
  .featured-race-countdown {
    display: flex; gap: 10px; flex-shrink: 0;
  }
  .featured-tile {
    text-align: center;
    background: rgba(0,0,0,0.2);
    border: 1px solid rgba(225,6,0,0.2);
    border-radius: 8px;
    padding: 8px 12px;
    min-width: 52px;
    backdrop-filter: blur(8px);
  }
  .light-mode .featured-tile { background: rgba(255,255,255,0.6); }
  .featured-tile-num {
    font-family: 'Outfit', sans-serif;
    font-size: 20px; font-weight: 900; color: var(--text); line-height: 1;
  }
  .featured-tile-label {
    font-size: 12px; color: var(--text4);
    font-family: 'Outfit', sans-serif; margin-top: 3px;
  }

  /* ── Bottom mobile nav ── */
  .mobile-nav {
    display: none;
    position: fixed;
    bottom: 0; left: 0; right: 0;
    background: rgba(10,10,18,0.95);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border-top: 1px solid var(--border);
    z-index: 200;
    padding: 0 0 env(safe-area-inset-bottom, 0);
    box-shadow: 0 -4px 24px rgba(0,0,0,0.4);
  }
  .light-mode .mobile-nav { background: rgba(248,248,255,0.97); }
  .mobile-nav-inner {
    display: flex;
    justify-content: space-around;
    align-items: stretch;
  }
  .mobile-nav-btn {
    display: flex; flex-direction: column; align-items: center;
    gap: 3px; padding: 10px 6px;
    flex: 1; background: none; border: none;
    cursor: pointer; transition: all 0.2s;
    position: relative;
  }
  .mobile-nav-btn.active::after {
    content: ''; position: absolute; top: 0; left: 20%; right: 20%;
    height: 2px; background: #e10600;
    border-radius: 0 0 2px 2px;
    box-shadow: 0 0 6px rgba(225,6,0,0.5);
  }
  .mobile-nav-icon { font-size: 18px; }
  .mobile-nav-label {
    font-size: 12px; font-family: 'Outfit', sans-serif;
    color: var(--text3); text-align: center;
    white-space: nowrap;
  }
  .mobile-nav-btn.active .mobile-nav-label { color: #e10600; }
  .mobile-nav-more-sheet {
    position: fixed; inset: 0; z-index: 300;
    background: rgba(0,0,0,0.6); backdrop-filter: blur(4px);
    display: flex; align-items: flex-end;
    animation: sectionIn 0.25s both;
  }
  .mobile-nav-sheet-inner {
    background: var(--bg2);
    border-top: 2px solid #e10600;
    border-radius: 16px 16px 0 0;
    padding: 20px 16px calc(20px + env(safe-area-inset-bottom, 0));
    width: 100%;
    max-height: 80vh; overflow-y: auto;
  }
  .mobile-sheet-item {
    display: flex; align-items: center; gap: 14px;
    padding: 12px 14px; border-radius: 8px;
    cursor: pointer; transition: all 0.15s;
    background: none; border: none; width: 100%; text-align: left;
    margin-bottom: 4px;
  }
  .mobile-sheet-item:hover, .mobile-sheet-item:active { background: rgba(225,6,0,0.06); }
  .mobile-sheet-item.active { background: rgba(225,6,0,0.1); }
  @media (max-width: 640px) {
    .mobile-nav { display: block; }
    .nav { display: none; }
    .global-search-bar { display: none; }
    .main { padding: 14px 12px 80px; }
    .hero { padding: 20px 14px 16px; }
    .countdown-tiles { gap: 6px; }
    .countdown-num {
      font-size: 20px;
      min-width: 44px;
      padding: 6px 8px;
    }
    .card-grid { grid-template-columns: 1fr; }
    .driver-stat-row { gap: 4px; }
    .featured-race-card { padding: 16px; gap: 14px; }
    .featured-race-flag { font-size: 32px; }
    .featured-tile-num { font-size: 16px; }
    .compare-select-row { grid-template-columns: 1fr; }
    .tracker-chart { padding: 12px 8px; }
    .points-wrap { grid-template-columns: 1fr; }
  }

  /* ── Skeleton loaders ── */
  .skeleton-card {
    background: var(--card-bg);
    border: 1px solid var(--glass-border);
    border-radius: 12px;
    padding: 18px;
    box-shadow: var(--shadow);
  }
  .skel { border-radius: 4px; }
  .skel-title { height: 14px; width: 60%; margin-bottom: 10px; }
  .skel-line { height: 10px; margin-bottom: 7px; }
  .skel-line.w-80 { width: 80%; }
  .skel-line.w-60 { width: 60%; }
  .skel-line.w-40 { width: 40%; }
  .skel-img { height: 140px; width: 100%; margin-bottom: 12px; border-radius: 8px; }

  /* ── Empty state ── */
  .empty-state {
    display: flex; flex-direction: column; align-items: center;
    justify-content: center; padding: 60px 20px; text-align: center;
    color: var(--text4);
  }
  .empty-state-icon { font-size: 48px; margin-bottom: 14px; opacity: 0.5; }
  .empty-state-title {
    font-family: 'Outfit', sans-serif; font-size: 12px; color: var(--text3); margin-bottom: 6px;
  }
  .empty-state-sub { font-size: 12px; color: var(--text4); max-width: 240px; line-height: 1.6; }

  /* ── Expand btn — more visible ── */
  .expand-btn {
    display: flex; align-items: center; gap: 6px;
    background: transparent;
    border: 1px solid var(--border2);
    color: var(--text3);
    padding: 7px 14px;
    font-size: 13px;
    cursor: pointer;
    font-family: 'Outfit', sans-serif;
    margin-top: 12px;
    transition: all 0.2s;
    border-radius: 20px;
    width: 100%;
    justify-content: center;
  }
  .expand-btn:hover { border-color: #e10600; color: #e10600; box-shadow: 0 0 10px rgba(225,6,0,0.12); background: rgba(225,6,0,0.04); }
  .expand-btn-arrow { transition: transform 0.25s cubic-bezier(0.34,1.56,0.64,1); }
  .expand-btn-arrow.open { transform: rotate(180deg); }

  /* ── Breadcrumb ── */
  .breadcrumb {
    display: flex; align-items: center; gap: 6px;
    font-size: 12px; color: var(--text4);
    font-family: 'Outfit', sans-serif;
    margin-bottom: 16px;
  }
  .breadcrumb-sep { color: var(--text4); opacity: 0.5; }
  .breadcrumb-current { color: #e10600; }

  /* ── Pulse animation (for live indicator) ── */
  @keyframes pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.5; transform: scale(0.8); }
  }

  /* ── Toast notification ── */
  .toast {
    position: fixed; bottom: 80px; left: 50%; transform: translateX(-50%) translateY(0);
    background: var(--bg2); border: 1px solid var(--glass-border);
    border-left: 3px solid #e10600;
    border-radius: 10px; padding: 10px 18px;
    font-size: 13px; color: var(--text);
    box-shadow: 0 8px 30px rgba(0,0,0,0.5);
    z-index: 999; white-space: nowrap;
    backdrop-filter: blur(16px);
    animation: toastIn 0.3s cubic-bezier(0.34,1.56,0.64,1) both;
    pointer-events: none;
  }
  @keyframes toastIn {
    from { opacity: 0; transform: translateX(-50%) translateY(16px); }
    to { opacity: 1; transform: translateX(-50%) translateY(0); }
  }

  /* ── Richer search results ── */
  .search-result-item {
    display: flex; align-items: center; gap: 12px;
    width: 100%; padding: 10px 14px;
    background: none; border: none; cursor: pointer;
    text-align: left; border-bottom: 1px solid var(--border);
    transition: all 0.15s;
  }
  .search-result-item:hover { background: rgba(225,6,0,0.05); padding-left: 18px; }
  .search-result-item:last-child { border-bottom: none; }
  .search-result-icon { font-size: 18px; flex-shrink: 0; width: 32px; text-align: center; }
  .search-result-body { flex: 1; min-width: 0; }
  .search-result-title { font-size: 13px; font-weight: 700; color: var(--text); margin-bottom: 1px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .search-result-meta { font-size: 12px; color: var(--text3); }
  .search-result-type {
    font-size: 12px; padding: 2px 8px; border-radius: 20px;
    background: rgba(225,6,0,0.08); color: #e10600;
    font-family: 'Outfit', sans-serif; flex-shrink: 0;
    border: 1px solid rgba(225,6,0,0.15);
  }

  /* ── Light mode improvements ── */
  .light-mode .skeleton { background: linear-gradient(90deg, #e8e8f0 25%, #f0f0f8 50%, #e8e8f0 75%); background-size: 200% 100%; }
  .light-mode .onboarding-modal { background: #fff; }
  .light-mode .mobile-nav-sheet-inner { background: #fff; }
  .light-mode .search-result-item:hover { background: rgba(225,6,0,0.04); }

  .onboarding-overlay {
    position: fixed; inset: 0; z-index: 1000;
    background: rgba(0,0,0,0.85);
    display: flex; align-items: center; justify-content: center;
    padding: 20px; backdrop-filter: blur(6px);
    animation: sectionIn 0.4s both;
  }
  .onboarding-modal {
    background: var(--bg2); border: 1px solid rgba(225,6,0,0.3);
    border-radius: 16px; padding: 36px 32px; max-width: 520px; width: 100%;
    box-shadow: 0 40px 100px rgba(0,0,0,0.8), 0 0 60px rgba(225,6,0,0.1);
    position: relative;
  }
  .onboarding-option {
    width: 100%; padding: 16px 18px; margin-bottom: 10px;
    background: var(--card-bg); border: 1px solid var(--glass-border);
    border-radius: 10px; cursor: pointer; text-align: left;
    transition: all 0.25s; backdrop-filter: blur(8px);
    display: flex; align-items: center; gap: 14px;
  }
  .onboarding-option:hover { border-color: rgba(225,6,0,0.4); transform: translateX(4px); box-shadow: var(--shadow-hover); }

  /* ── Bookmarks ── */
  .bookmark-btn {
    background: none; border: none; cursor: pointer;
    font-size: 16px; transition: transform 0.25s cubic-bezier(0.34,1.56,0.64,1);
    padding: 2px; line-height: 1;
  }
  .bookmark-btn:hover { transform: scale(1.3); }
  .bookmarks-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px,1fr)); gap: 10px; }
  .bookmark-card {
    background: var(--card-bg); border: 1px solid var(--glass-border);
    border-radius: 10px; padding: 14px; cursor: pointer;
    transition: all 0.25s; backdrop-filter: blur(8px);
    display: flex; align-items: center; gap: 10px;
  }
  .bookmark-card:hover { border-color: rgba(225,6,0,0.4); transform: translateY(-2px); }

  /* ── Driver Compare / Radar ── */
  .compare-select-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
  .compare-driver-select {
    background: var(--card-bg); border: 1px solid var(--glass-border);
    border-radius: 8px; color: var(--text); font-family: 'Outfit', sans-serif;
    font-size: 13px; padding: 10px 12px; width: 100%; outline: none;
    cursor: pointer; transition: border-color 0.2s;
  }
  .compare-driver-select:focus { border-color: rgba(225,6,0,0.4); }
  .radar-wrap { display: flex; justify-content: center; margin: 20px 0; }
  .compare-stat-row { display: grid; grid-template-columns: 1fr auto 1fr; gap: 8px; align-items: center; margin-bottom: 10px; }
  .compare-bar-left { height: 8px; border-radius: 4px; margin-left: auto; transition: width 0.6s cubic-bezier(0.22,1,0.36,1); }
  .compare-bar-right { height: 8px; border-radius: 4px; margin-right: auto; transition: width 0.6s cubic-bezier(0.22,1,0.36,1); }
  .compare-stat-label { font-family: 'Outfit', sans-serif; font-size: 12px; color: var(--text3); text-align: center; }

  /* ── Championship Tracker ── */
  .tracker-year-tabs { display: flex; gap: 8px; margin-bottom: 20px; flex-wrap: wrap; }
  .tracker-legend { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 16px; }
  .tracker-legend-item { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--text2); }
  .tracker-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
  .tracker-chart { background: var(--card-bg); border: 1px solid var(--glass-border); border-radius: 12px; padding: 20px; backdrop-filter: blur(12px); overflow-x: auto; }
  .drama-badge {
    display: inline-block; padding: 3px 10px; border-radius: 20px;
    background: rgba(225,6,0,0.12); border: 1px solid rgba(225,6,0,0.3);
    font-size: 12px; color: #e10600; font-family: 'Outfit', sans-serif; margin-left: 8px;
    box-shadow: 0 0 8px rgba(225,6,0,0.15);
  }

  /* ── Team Quiz ── */
  .team-quiz-result {
    text-align: center; padding: 32px 20px;
    background: var(--card-bg); border-radius: 16px;
    border: 1px solid var(--glass-border);
    backdrop-filter: blur(14px); box-shadow: var(--shadow);
  }
  .team-result-name {
    font-family: 'Outfit', sans-serif; font-size: 24px; font-weight: 900; margin: 12px 0 8px;
  }

  /* ── Tyre Strategy ── */
  .tyre-legend { display: flex; gap: 12px; margin-bottom: 16px; flex-wrap: wrap; }
  .tyre-dot { width: 12px; height: 12px; border-radius: 50%; }
  .strategy-row { margin-bottom: 20px; }
  .strategy-label { font-size: 13px; color: var(--text3); margin-bottom: 6px; font-family: 'Outfit', sans-serif; }
  .strategy-track { height: 32px; background: var(--bg3); border-radius: 6px; overflow: hidden; display: flex; position: relative; border: 1px solid var(--glass-border); }
  .strategy-seg {
    height: 100%; display: flex; align-items: center; justify-content: center;
    font-size: 12px; font-family: 'Outfit', sans-serif; color: #000;
    font-weight: 700; position: relative;
    transition: filter 0.2s; cursor: default;
    border-right: 2px solid rgba(0,0,0,0.3);
  }
  .strategy-seg:last-child { border-right: none; }
  .strategy-seg:hover { filter: brightness(1.15); }
  .pit-marker { position: absolute; top: 0; bottom: 0; width: 2px; background: rgba(255,255,255,0.6); z-index: 1; }

  /* ── H2H Section ── */
  .h2h-card {
    background: var(--card-bg); border: 1px solid var(--glass-border);
    border-radius: 12px; padding: 20px; margin-bottom: 14px;
    backdrop-filter: blur(12px); box-shadow: var(--shadow); transition: all 0.25s;
  }
  .h2h-card:hover { box-shadow: var(--shadow-hover); transform: translateY(-2px); }
  .h2h-bar-wrap { height: 8px; background: var(--bg3); border-radius: 4px; overflow: hidden; margin: 8px 0; display: flex; }
  .h2h-bar-left { height: 100%; border-radius: 4px 0 0 4px; transition: width 0.8s cubic-bezier(0.22,1,0.36,1); }
  .h2h-bar-right { height: 100%; border-radius: 0 4px 4px 0; transition: width 0.8s cubic-bezier(0.22,1,0.36,1); }

  /* ── Share Card ── */
  .share-btn {
    display: flex; align-items: center; gap: 8px;
    padding: 10px 20px; background: linear-gradient(135deg, #e10600, #ff4020);
    border: none; color: #fff; font-family: 'Outfit', sans-serif;
    font-size: 13px; cursor: pointer;
    border-radius: 8px; transition: all 0.25s; margin-top: 14px;
    box-shadow: 0 4px 20px rgba(225,6,0,0.3);
  }
  .share-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 30px rgba(225,6,0,0.4); }

  /* ── Skeleton loader ── */
  @keyframes shimmer {
    from { background-position: -200% 0; }
    to { background-position: 200% 0; }
  }
  .skeleton {
    background: linear-gradient(90deg, var(--bg3) 25%, var(--bg2) 50%, var(--bg3) 75%);
    background-size: 200% 100%;
    animation: shimmer 1.4s infinite;
    border-radius: 6px;
  }

  @media (max-width: 600px) {
    .points-wrap { grid-template-columns: 1fr; }
    .filter-pill { font-size: 12px; padding: 4px 9px; }
    .compare-select-row { grid-template-columns: 1fr; }
    .tracker-year-tabs { gap: 6px; }
  }

  /* ── Homepage ── */
  .home-hero {
    background: linear-gradient(135deg, rgba(225,6,0,0.06) 0%, transparent 50%);
    border: 1px solid rgba(225,6,0,0.12);
    border-radius: 16px; padding: 32px 28px; margin-bottom: 28px;
    position: relative; overflow: hidden;
    backdrop-filter: blur(14px);
  }
  .home-hero::after {
    content: 'F1'; position: absolute; right: -20px; top: -30px;
    font-size: 140px; font-family: 'Outfit', sans-serif; font-weight: 900;
    color: rgba(225,6,0,0.04); pointer-events: none; line-height: 1;
    letter-spacing: -8px;
  }
  .home-quick-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 10px; margin-bottom: 28px;
  }
  .home-quick-card {
    background: var(--card-bg); border: 1px solid var(--glass-border);
    border-radius: 12px; padding: 16px 14px; cursor: pointer;
    transition: all 0.25s cubic-bezier(0.22,1,0.36,1);
    backdrop-filter: blur(10px);
    display: flex; flex-direction: column; gap: 6px;
  }
  .home-quick-card:hover { transform: translateY(-3px); border-color: rgba(225,6,0,0.3); box-shadow: var(--shadow-hover); }
  .home-quick-card:active { transform: scale(0.98); }
  .home-quick-icon { font-size: 22px; }
  .home-quick-label { font-family: 'Outfit', sans-serif; font-size: 12px; color: var(--text); font-weight: 700; }
  .home-quick-sub { font-size: 12px; color: var(--text4); line-height: 1.4; }
  .home-section-title {
    font-family: 'Outfit', sans-serif; font-size: 12px;
    color: #e10600;
    margin-bottom: 12px; margin-top: 4px;
    display: flex; align-items: center; gap: 8px;
  }
  .home-section-title::after {
    content: ''; flex: 1; height: 1px;
    background: linear-gradient(to right, rgba(225,6,0,0.2), transparent);
  }
  .power-rank-row {
    display: flex; align-items: center; gap: 14px;
    padding: 12px 16px; margin-bottom: 6px;
    background: var(--card-bg); border: 1px solid var(--glass-border);
    border-radius: 10px; cursor: pointer;
    transition: all 0.2s; backdrop-filter: blur(8px);
  }
  .power-rank-row:hover { transform: translateX(4px); box-shadow: var(--shadow-hover); }
  .power-rank-num {
    font-family: 'Outfit', sans-serif; font-size: 18px;
    font-weight: 900; color: var(--text4); min-width: 28px;
  }
  .power-rank-bar {
    height: 4px; border-radius: 2px; flex: 1;
    background: var(--bg3); overflow: hidden;
  }
  .power-rank-fill {
    height: 100%; border-radius: 2px;
    transition: width 0.8s cubic-bezier(0.22,1,0.36,1);
  }
  .changelog-item {
    display: flex; gap: 12px; padding: 10px 0;
    border-bottom: 1px solid var(--border);
  }
  .changelog-item:last-child { border-bottom: none; }
  .changelog-dot {
    width: 8px; height: 8px; border-radius: 50%;
    flex-shrink: 0; margin-top: 5px;
  }
  @media (max-width: 600px) {
    .home-quick-grid { grid-template-columns: repeat(2, 1fr); }
    .home-hero { padding: 20px 16px; }
    .home-hero::after { font-size: 80px; }
  }

  /* ── Circuit map image ── */
  .circuit-map-img {
    width: 100%; height: 140px; object-fit: contain;
    border-radius: 8px; background: var(--bg3);
    margin-bottom: 10px; display: block;
    filter: var(--circuit-img-filter, none);
    transition: filter 0.2s;
  }
  .circuit-card:hover .circuit-map-img { filter: var(--circuit-img-filter-hover, brightness(1.05)); }
  .circuit-map-fallback {
    width: 100%; height: 100px;
    display: flex; align-items: center; justify-content: center;
    background: var(--bg3); border-radius: 8px;
    font-size: 36px; margin-bottom: 10px;
    border: 1px solid var(--border);
  }
  .light-mode { --circuit-img-filter: none; --circuit-img-filter-hover: brightness(0.95); }

  /* ── Season preview ── */
  .preview-team-card {
    background: var(--card-bg); border: 1px solid var(--glass-border);
    border-radius: 14px; padding: 20px; margin-bottom: 12px;
    backdrop-filter: blur(12px); box-shadow: var(--shadow);
    transition: all 0.25s; position: relative; overflow: hidden;
  }
  .preview-team-card::before {
    content: ''; position: absolute; left: 0; top: 0; bottom: 0;
    width: 4px; border-radius: 14px 0 0 14px;
  }
  .preview-team-card:hover { box-shadow: var(--shadow-hover); transform: translateX(3px); }
  .preview-race-card {
    background: var(--card-bg); border: 1px solid var(--glass-border);
    border-radius: 12px; padding: 16px 18px; margin-bottom: 8px;
    backdrop-filter: blur(10px); cursor: pointer; transition: all 0.2s;
  }
  .preview-race-card:hover { border-color: rgba(225,6,0,0.25); box-shadow: var(--shadow); }
  .rookie-grid {
    display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 12px; margin-top: 4px;
  }
  .rookie-card {
    background: var(--card-bg); border: 1px solid var(--glass-border);
    border-radius: 12px; padding: 16px; backdrop-filter: blur(10px);
    transition: all 0.2s; box-shadow: var(--shadow);
  }
  .rookie-card:hover { box-shadow: var(--shadow-hover); transform: translateY(-2px); }
  .prediction-badge {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 3px 10px; border-radius: 20px;
    font-size: 12px; font-family: 'Outfit', sans-serif;
  }

  /* ─── PIT WALL SECTION — scoped under .pitwall-root ─────────────────────── */
  @keyframes pw-maskRevealUp {
    0%   { clip-path: inset(100% 0 0 0); transform: translateY(20px); }
    100% { clip-path: inset(0 0 0 0); transform: none; }
  }
  @keyframes pw-fadeSlow { from { opacity:0; } to { opacity:1; } }
  @keyframes pw-fadeUpSlow {
    from { opacity:0; transform:translateY(18px); }
    to   { opacity:1; transform:none; }
  }
  @keyframes pw-underlineDraw {
    0%   { transform: scaleX(0); transform-origin: left; }
    100% { transform: scaleX(1); transform-origin: left; }
  }
  @keyframes pw-ticker {
    0%   { transform:translateX(0); }
    100% { transform:translateX(-50%); }
  }
  @keyframes pw-pulseDot {
    0%,100% { opacity:0.5; transform:scale(1); }
    50%     { opacity:1; transform:scale(1.2); }
  }
  @keyframes pw-blink {
    0%,100% { opacity:1; }
    50%     { opacity:0.25; }
  }
  @keyframes pw-flagWave {
    0%,100% { transform:rotate(0); }
    50%     { transform:rotate(5deg); }
  }
  @keyframes pw-speedLine {
    0%   { transform:translateX(-200px); opacity:0; }
    20%  { opacity:0.5; }
    100% { transform:translateX(calc(100% + 200px)); opacity:0; }
  }
  @keyframes pw-barGrow {
    0%   { transform:scaleX(0); transform-origin:left; }
    100% { transform:scaleX(1); transform-origin:left; }
  }
  @keyframes pw-rowSlide {
    from { opacity:0; transform:translateX(-24px); }
    to   { opacity:1; transform:none; }
  }
  @keyframes pw-numCountUp {
    from { opacity:0; transform:translateY(14px); }
    to   { opacity:1; transform:none; }
  }
  @keyframes pw-checkerFadeIn {
    from { opacity:0; transform:scale(0.8); }
    to   { opacity:1; transform:scale(1); }
  }

  .pitwall-root {
    --pw-carbon:   #0a0a0a; --pw-carbon-2: #131313; --pw-carbon-3: #1d1d1d;
    --pw-paper:    #f2ece0; --pw-paper-2:  #e8e1d2; --pw-paper-3:  #d8d0bf;
    --pw-ink:      #0a0a0a; --pw-ink-2:    #4a4438; --pw-ink-3:    #8a8172;
    --pw-racing:   #e10600; --pw-racing-h: #ff2010; --pw-gold: #d4a017;
    --pw-rule:     #d4cec4;
    --pw-mercedes: #27F4D2; --pw-ferrari:  #E8002D; --pw-mclaren:     #FF8000;
    --pw-redbull:  #3671C6; --pw-williams: #64C4FF; --pw-haas:        #B6BABD;
    --pw-alpine:   #0093CC; --pw-audi:     #00877C; --pw-racingbulls: #6692FF;
    --pw-aston:    #229971; --pw-cadillac: #8A9099;
    background: var(--pw-paper);
    color: var(--pw-ink);
    font-family: 'Outfit', sans-serif;
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
    border-radius: 8px;
  }

  /* Ticker */
  .pitwall-root .pw-ticker-wrap {
    background: var(--pw-carbon); height: 44px; overflow: hidden;
    display: flex; align-items: center;
    border-bottom: 2px solid var(--pw-racing); position: relative;
    animation: pw-fadeSlow 0.9s ease both;
  }
  .pitwall-root .pw-ticker-wrap::before, .pitwall-root .pw-ticker-wrap::after {
    content:''; position:absolute; top:0; bottom:0; width:80px; z-index:2; pointer-events:none;
  }
  .pitwall-root .pw-ticker-wrap::before { left:0; background:linear-gradient(90deg, var(--pw-carbon), transparent); }
  .pitwall-root .pw-ticker-wrap::after  { right:0; background:linear-gradient(270deg, var(--pw-carbon), transparent); }
  .pitwall-root .pw-ticker-track {
    display:flex; white-space:nowrap;
    animation: pw-ticker 48s linear infinite; will-change:transform;
  }
  .pitwall-root .pw-ticker-track:hover { animation-play-state:paused; }
  .pitwall-root .pw-tick {
    display:inline-flex; align-items:center; gap:8px; padding:0 26px;
    font-family:'Outfit',sans-serif; font-size: 13px; font-weight:500; color:rgba(255,255,255,0.55);
  }
  .pitwall-root .pw-tick .sym { color:var(--pw-racing-h); font-weight:600; }
  .pitwall-root .pw-tick .val { color:#fff; font-weight:600; }
  .pitwall-root .pw-tick .pts { color:var(--pw-gold); font-weight:500; }
  .pitwall-root .pw-tick-dot { color:rgba(255,255,255,.2); padding:0 4px; font-size: 12px; }

  /* Hero */
  .pitwall-root .pw-hero {
    background:var(--pw-paper); padding:40px 36px 28px;
    position:relative; overflow:hidden;
    animation: pw-fadeUpSlow 1s ease both 0.2s;
  }
  .pitwall-root .pw-speed-line {
    position:absolute; top:0; left:0; height:1px;
    background:linear-gradient(90deg,transparent 0%,var(--pw-racing) 50%,transparent 100%);
    animation: pw-speedLine 5.5s ease-out infinite; pointer-events:none;
  }
  .pitwall-root .pw-speed-line:nth-child(1){top:18%;width:160px;animation-delay:1.8s;}
  .pitwall-root .pw-speed-line:nth-child(2){top:42%;width:220px;animation-delay:3.2s;}
  .pitwall-root .pw-speed-line:nth-child(3){top:68%;width:120px;animation-delay:2.4s;}
  .pitwall-root .pw-hero-top {
    display:flex; justify-content:space-between; align-items:flex-start;
    margin-bottom:24px; animation: pw-fadeUpSlow 1s ease both 0.2s;
  }
  .pitwall-root .pw-brand-eyebrow {
    display:inline-flex; align-items:center; gap:16px;
    font-family:'Outfit',sans-serif; font-size: 13px; font-weight:600; color:var(--pw-ink);
    animation: pw-checkerFadeIn 0.9s cubic-bezier(.2,.8,.2,1) both 0.5s;
  }
  .pitwall-root .pw-checker {
    display:inline-block; width:42px; height:26px;
    background: linear-gradient(45deg,#fff 25%,transparent 25%,transparent 75%,#fff 75%),
                linear-gradient(45deg,#fff 25%,transparent 25%,transparent 75%,#fff 75%);
    background-size:10px 10px; background-position:0 0,5px 5px; background-color:#000;
    animation: pw-flagWave 3s ease-in-out infinite; transform-origin:left center; flex-shrink:0;
  }
  .pitwall-root .pw-brand-right { text-align:right; animation: pw-fadeUpSlow 1s ease both 0.7s; }
  .pitwall-root .pw-greeting {
    font-family:'Outfit',sans-serif;  font-size:15px;
    color:var(--pw-ink-2); margin-bottom:4px;
  }
  .pitwall-root .pw-dateline {
    font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-3);
  }
  .pitwall-root .pw-title-wrap { position:relative; margin-bottom:24px; padding-bottom:20px; }
  .pitwall-root .pw-hero-title {
    font-family:'Outfit',sans-serif; font-weight:800;
    line-height:0.95; letter-spacing:-0.03em; color:var(--pw-ink);
  }
  .pitwall-root .pw-hero-title .line1 {
    display:block; font-size:clamp(48px,8vw,112px); line-height:1.1; overflow:hidden; padding-bottom:0.05em;
  }
  .pitwall-root .pw-hero-title .line1 span {
    display:inline-block; animation: pw-maskRevealUp 1.1s cubic-bezier(.2,.9,.25,1) both 0.9s;
  }
  .pitwall-root .pw-hero-title .line2 {
    display:block; font-size:clamp(48px,8vw,112px);  color:var(--pw-racing);
    line-height:1.1; overflow:hidden; margin-top:-0.05em; padding-bottom:0.05em;
  }
  .pitwall-root .pw-hero-title .line2 span {
    display:inline-block; animation: pw-maskRevealUp 1.1s cubic-bezier(.2,.9,.25,1) both 1.4s;
  }
  .pitwall-root .pw-title-underline {
    position:absolute; left:0; bottom:0; height:5px; width:100%;
    background:var(--pw-racing); transform:scaleX(0); transform-origin:left;
    animation: pw-underlineDraw 1.2s cubic-bezier(.3,.9,.3,1) both 2.2s;
  }
  .pitwall-root .pw-hero-sub {
    font-family:'Outfit',sans-serif; font-size: 13px; color:var(--pw-ink-2); padding-top:18px;
    border-top:1px solid var(--pw-ink);
    display:flex; justify-content:space-between; align-items:center;
    animation: pw-fadeUpSlow 1s ease both 2.8s; flex-wrap:wrap; gap:10px;
  }
  .pitwall-root .pw-live-badge {
    display:inline-flex; align-items:center; gap:10px; padding:8px 14px;
    background:var(--pw-racing); color:#fff; font-weight:700;
  }
  .pitwall-root .pw-live-badge::before {
    content:''; display:inline-block; width:7px; height:7px;
    background:#fff; border-radius:50%; animation: pw-blink 1.6s ease infinite;
  }

  /* Race hero block */
  .pitwall-root .pw-race-block {
    background:var(--pw-carbon); color:#fff; padding:40px 44px 42px;
    margin:0 0 0 0; position:relative; overflow:hidden;
    border-top:5px solid var(--pw-racing);
    animation: pw-fadeUpSlow 1.1s ease both 3.2s;
  }
  .pitwall-root .pw-race-block::before {
    content:''; position:absolute; inset:0;
    background: repeating-linear-gradient(135deg,rgba(255,255,255,0.022) 0 2px,transparent 2px 16px);
    pointer-events:none; z-index:0;
  }
  .pitwall-root .pw-race-block::after {
    content:''; position:absolute; top:0; right:0; width:240px; height:48px;
    background: linear-gradient(45deg,#fff 25%,transparent 25%,transparent 75%,#fff 75%),
                linear-gradient(45deg,#fff 25%,transparent 25%,transparent 75%,#fff 75%);
    background-size:14px 14px; background-position:0 0,7px 7px; background-color:#000;
    opacity:0.12; z-index:0;
  }
  .pitwall-root .pw-race-grid {
    display:grid; grid-template-columns:1.3fr 1fr; gap:48px; position:relative; z-index:1;
  }
  .pitwall-root .pw-race-meta-row { display:flex; align-items:center; gap:14px; margin-bottom:16px; }
  .pitwall-root .pw-race-round {
    font-family:'Outfit',sans-serif; font-size: 13px; font-weight:600; color:var(--pw-racing-h);
    padding:7px 13px; border:1px solid var(--pw-racing); background:rgba(225,6,0,0.12);
  }
  .pitwall-root .pw-race-flag-big { font-size:32px; animation: pw-flagWave 2.8s ease-in-out infinite; }
  .pitwall-root .pw-race-name {
    font-family:'Outfit',sans-serif; font-size:clamp(36px,5vw,68px); font-weight:700;
    line-height:0.92; letter-spacing:-0.025em; color:#fff; margin-bottom:14px;
  }
  .pitwall-root .pw-race-name em {  color:var(--pw-racing-h); font-weight:500; }
  .pitwall-root .pw-race-circuit { font-size:13px; color:rgba(255,255,255,0.68); margin-bottom:5px; }
  .pitwall-root .pw-race-circuit strong { color:#fff; font-weight:500; }
  .pitwall-root .pw-race-stats {
    display:flex; gap:32px; margin-top:22px; padding-top:20px;
    border-top:1px solid rgba(255,255,255,0.15);
  }
  .pitwall-root .pw-race-stat { display:flex; flex-direction:column; }
  .pitwall-root .pw-race-stat-label {
    font-family:'Outfit',sans-serif; font-size: 12px; color:rgba(255,255,255,0.5); margin-bottom:6px;
  }
  .pitwall-root .pw-race-stat-val {
    font-family:'Outfit',sans-serif; font-size:14px; font-weight:500; color:#fff;
  }
  .pitwall-root .pw-race-right { display:flex; flex-direction:column; justify-content:center; }
  .pitwall-root .pw-cd-label {
    font-family:'Outfit',sans-serif; font-size: 12px; color:rgba(255,255,255,0.55); margin-bottom:18px;
    display:flex; align-items:center; gap:10px;
  }
  .pitwall-root .pw-cd-label::before {
    content:''; width:7px; height:7px; background:var(--pw-racing);
    border-radius:50%; animation: pw-pulseDot 1.8s ease infinite;
  }
  .pitwall-root .pw-countdown { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; }
  .pitwall-root .pw-cd-cell {
    background:var(--pw-carbon-3); padding:18px 6px 14px; text-align:center;
    border:1px solid rgba(255,255,255,0.08);
  }
  .pitwall-root .pw-cd-num {
    font-family:'Outfit',sans-serif; font-size:clamp(30px,3.6vw,44px);
    font-weight:700; color:#fff; line-height:1; letter-spacing:-0.03em;
    font-variant-numeric:tabular-nums; animation: pw-numCountUp 0.8s ease both 3.8s;
  }
  .pitwall-root .pw-cd-label-sub {
    font-family:'Outfit',sans-serif; font-size: 12px; color:rgba(255,255,255,0.55); margin-top:10px;
  }

  /* Calendar strip */
  .pitwall-root .pw-cal-section { padding:44px 36px 0; animation: pw-fadeUpSlow 1s ease both 3.5s; }
  .pitwall-root .pw-cal-head {
    display:flex; align-items:baseline; justify-content:space-between; margin-bottom:18px;
  }
  .pitwall-root .pw-cal-title {
    font-family:'Outfit',sans-serif; font-size:26px; font-weight:500;
    letter-spacing:-0.015em; color:var(--pw-ink);
  }
  .pitwall-root .pw-cal-title em {  color:var(--pw-racing); font-weight:700; }
  .pitwall-root .pw-cal-meta {
    font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-3); font-weight:500;
  }
  .pitwall-root .pw-cal-strip-wrap {
    position:relative; overflow:hidden;
    border:2px solid var(--pw-ink); background:var(--pw-paper-2);
  }
  .pitwall-root .pw-cal-progress {
    position:absolute; top:0; left:0; right:0; height:3px;
    background:rgba(0,0,0,0.08); z-index:3;
  }
  .pitwall-root .pw-cal-progress-fill {
    height:100%; background:var(--pw-racing);
    transform:scaleX(0); transform-origin:left;
    animation: pw-barGrow 1.6s cubic-bezier(.3,.9,.3,1) both 4.2s;
  }
  .pitwall-root .pw-cal-strip {
    display:grid; grid-auto-flow:column; grid-auto-columns:minmax(128px,1fr);
    overflow-x:auto; scrollbar-width:thin;
  }
  .pitwall-root .pw-cal-strip::-webkit-scrollbar { height:4px; }
  .pitwall-root .pw-cal-strip::-webkit-scrollbar-thumb { background:var(--pw-ink); }
  .pitwall-root .pw-cal-round {
    padding:18px 14px 16px; border-right:1px solid var(--pw-rule);
    background:var(--pw-paper); transition:background 0.25s;
    min-height:144px; display:flex; flex-direction:column; cursor:default;
  }
  .pitwall-root .pw-cal-round:hover { background:var(--pw-paper-3); }
  .pitwall-root .pw-cal-round:last-child { border-right:none; }
  .pitwall-root .pw-cal-round.done { background:var(--pw-paper-2); }
  .pitwall-root .pw-cal-round.next { background:var(--pw-carbon); color:#fff; }
  .pitwall-root .pw-cal-round.next .pw-cal-flag-name { color:#fff; }
  .pitwall-root .pw-cal-round.next .pw-cal-date { color:rgba(255,255,255,0.75); }
  .pitwall-root .pw-cal-round.next .pw-cal-country { color:rgba(255,255,255,0.55); }
  .pitwall-root .pw-cal-rnum {
    font-family:'Outfit',sans-serif; font-size: 12px;
    color:var(--pw-ink-3); margin-bottom:10px; font-weight:600;
    display:flex; align-items:center; justify-content:space-between;
  }
  .pitwall-root .pw-cal-round.next .pw-cal-rnum { color:var(--pw-racing-h); }
  .pitwall-root .pw-cal-dot {
    width:8px; height:8px; border-radius:50%; background:var(--pw-gold); display:inline-block;
  }
  .pitwall-root .pw-cal-round:not(.done):not(.next) .pw-cal-dot { display:none; }
  .pitwall-root .pw-cal-round.next .pw-cal-dot { background:var(--pw-racing); animation: pw-pulseDot 1.6s ease infinite; }
  .pitwall-root .pw-cal-flag-emoji { font-size:22px; line-height:1; margin-bottom:7px; }
  .pitwall-root .pw-cal-country {
    font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-3); margin-bottom:3px; font-weight:500;
  }
  .pitwall-root .pw-cal-flag-name {
    font-family:'Outfit',sans-serif; font-size:16px; font-weight:500;
    color:var(--pw-ink); letter-spacing:-.01em; line-height:1.1; margin-bottom:auto;
  }
  .pitwall-root .pw-cal-date {
    font-family:'Outfit',sans-serif; font-size: 13px; color:var(--pw-ink-2); margin-top:12px; font-weight:500;
  }
  .pitwall-root .pw-cal-winner {
    font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-gold);
    margin-top:5px; font-weight:600;
    display:flex; align-items:center; gap:5px;
  }
  .pitwall-root .pw-cal-winner::before {
    content:''; display:inline-block; width:9px; height:9px; background:var(--pw-gold);
    clip-path:polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%);
  }

  /* Main grid */
  .pitwall-root .pw-main-section { padding:44px 36px 0; }
  .pitwall-root .pw-main-grid {
    display:grid; grid-template-columns:1.1fr 1fr 1fr;
    border:2px solid var(--pw-ink); background:var(--pw-paper);
  }
  .pitwall-root .pw-col { border-right:1px solid var(--pw-rule); display:flex; flex-direction:column; }
  .pitwall-root .pw-col:last-child { border-right:none; }
  .pitwall-root .pw-col-head {
    padding:20px 22px 18px; border-bottom:2px solid var(--pw-ink);
    background:var(--pw-paper); position:sticky; top:0; z-index:5;
  }
  .pitwall-root .pw-col-num {
    font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-3); margin-bottom:6px; font-weight:500;
  }
  .pitwall-root .pw-col-name {
    font-family:'Outfit',sans-serif; font-size:22px; font-weight:700;
    letter-spacing:-0.015em; color:var(--pw-ink); line-height:1;
  }
  .pitwall-root .pw-col-name em {  color:var(--pw-racing); font-weight:500; }
  .pitwall-root .pw-col-sub {
    font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-3); margin-top:8px;
  }

  /* Driver rows */
  .pitwall-root .pw-driver-row {
    display:grid; grid-template-columns:30px 1fr auto; align-items:center;
    gap:12px; padding:12px 22px; border-bottom:1px solid var(--pw-rule);
    position:relative; transition:background 0.2s,transform 0.2s;
    opacity:0; animation: pw-rowSlide 0.6s cubic-bezier(.25,.9,.3,1) both;
  }
  .pitwall-root .pw-driver-row::before {
    content:''; position:absolute; left:0; top:0; bottom:0;
    width:4px; background:var(--pw-team-color,var(--pw-ink-3));
  }
  .pitwall-root .pw-driver-row:hover { background:var(--pw-paper-2); transform:translateX(3px); }
  .pitwall-root .pw-driver-row.leader {
    background:linear-gradient(90deg,rgba(212,160,23,0.12) 0%,transparent 60%);
  }
  .pitwall-root .pw-driver-pos {
    font-family:'Outfit',sans-serif; font-size:12px;
    font-weight:700; color:var(--pw-ink-2); font-variant-numeric:tabular-nums;
  }
  .pitwall-root .pw-driver-info { display:flex; flex-direction:column; }
  .pitwall-root .pw-driver-line { display:flex; align-items:center; gap:7px; }
  .pitwall-root .pw-driver-name {
    font-family:'Outfit',sans-serif; font-size:15px; font-weight:500;
    color:var(--pw-ink); letter-spacing:-0.01em;
  }
  .pitwall-root .pw-driver-code {
    font-family:'Outfit',sans-serif; font-size: 12px; font-weight:700;
    color:#fff; background:var(--pw-team-color,var(--pw-ink-3));
    padding:2px 5px;
  }
  .pitwall-root .pw-driver-team { font-size: 12px; color:var(--pw-ink-3); margin-top:2px; }
  .pitwall-root .pw-driver-gap {
    color:var(--pw-ink-2); font-family:'Outfit',sans-serif; font-size: 12px; font-weight:500;
  }
  .pitwall-root .pw-pts-wrap { text-align:right; }
  .pitwall-root .pw-pts {
    font-family:'Outfit',sans-serif; font-size:18px; font-weight:700;
    color:var(--pw-ink); font-variant-numeric:tabular-nums; line-height:1;
  }
  .pitwall-root .pw-pts-sub {
    font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-3); margin-top:2px;
  }

  /* Constructor rows */
  .pitwall-root .pw-con-row {
    padding:14px 22px; border-bottom:1px solid var(--pw-rule);
    position:relative; transition:background 0.2s;
    opacity:0; animation: pw-rowSlide 0.6s cubic-bezier(.25,.9,.3,1) both;
  }
  .pitwall-root .pw-con-row:hover { background:var(--pw-paper-2); }
  .pitwall-root .pw-con-row::before {
    content:''; position:absolute; left:0; top:0; bottom:0;
    width:4px; background:var(--pw-team-color);
  }
  .pitwall-root .pw-con-top {
    display:grid; grid-template-columns:24px 1fr auto; align-items:center;
    gap:12px; margin-bottom:8px;
  }
  .pitwall-root .pw-con-pos { font-family:'Outfit',sans-serif; font-size: 13px; font-weight:700; color:var(--pw-ink-2); font-variant-numeric:tabular-nums; }
  .pitwall-root .pw-con-name { font-family:'Outfit',sans-serif; font-size:14px; font-weight:500; color:var(--pw-ink); letter-spacing:-0.01em; }
  .pitwall-root .pw-con-engine { font-size: 12px; color:var(--pw-ink-3); margin-top:1px; }
  .pitwall-root .pw-con-pts { font-family:'Outfit',sans-serif; font-size:16px; font-weight:700; color:var(--pw-ink); font-variant-numeric:tabular-nums; }
  .pitwall-root .pw-con-bar { height:4px; background:var(--pw-paper-3); position:relative; overflow:hidden; }
  .pitwall-root .pw-con-bar-fill {
    height:100%; background:var(--pw-team-color);
    transform:scaleX(0); transform-origin:left;
    animation: pw-barGrow 1.4s cubic-bezier(.3,.9,.3,1) both;
  }

  /* Paddock intel: podium + news */
  .pitwall-root .pw-podium-block { padding:20px 22px; border-bottom:1px solid var(--pw-rule); }
  .pitwall-root .pw-podium-head {
    font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-3); margin-bottom:12px; font-weight:500;
  }
  .pitwall-root .pw-podium-list { display:flex; flex-direction:column; gap:5px; }
  .pitwall-root .pw-pod-row {
    display:grid; grid-template-columns:30px 1fr auto; align-items:center;
    gap:10px; padding:9px 10px; transition:transform 0.2s;
  }
  .pitwall-root .pw-pod-row:hover { transform:translateX(3px); }
  .pitwall-root .pw-pod-row.p1 { background:linear-gradient(90deg,rgba(212,160,23,0.15),transparent); }
  .pitwall-root .pw-pod-row.p2 { background:linear-gradient(90deg,rgba(160,160,160,0.12),transparent); }
  .pitwall-root .pw-pod-row.p3 { background:linear-gradient(90deg,rgba(176,108,48,0.12),transparent); }
  .pitwall-root .pw-pod-badge {
    font-family:'Outfit',sans-serif; font-size: 12px; font-weight:700;
    text-align:center; padding:5px 0; color:#fff;
  }
  .pitwall-root .pw-pod-row.p1 .pw-pod-badge { background:#d4a017; }
  .pitwall-root .pw-pod-row.p2 .pw-pod-badge { background:#a0a0a0; }
  .pitwall-root .pw-pod-row.p3 .pw-pod-badge { background:#b06c30; }
  .pitwall-root .pw-pod-driver-name { font-family:'Outfit',sans-serif; font-size:14px; font-weight:500; color:var(--pw-ink); letter-spacing:-0.01em; line-height:1; }
  .pitwall-root .pw-pod-driver-team { font-size: 12px; color:var(--pw-ink-3); margin-top:2px; }
  .pitwall-root .pw-pod-time { font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-2); font-weight:500; }

  /* News */
  .pitwall-root .pw-news-item {
    padding:14px 22px; border-bottom:1px solid var(--pw-rule);
    position:relative; transition:background 0.2s,padding-left 0.2s;
  }
  .pitwall-root .pw-news-item::before { content:''; position:absolute; left:0; top:0; bottom:0; width:0; background:var(--pw-racing); transition:width 0.25s; }
  .pitwall-root .pw-news-item:hover { background:var(--pw-paper-2); padding-left:26px; }
  .pitwall-root .pw-news-item:hover::before { width:4px; }
  .pitwall-root .pw-news-meta { display:flex; align-items:center; justify-content:space-between; margin-bottom:7px; }
  .pitwall-root .pw-news-kicker {
    font-family:'Outfit',sans-serif; font-size: 12px; padding:2px 6px; background:var(--pw-racing); color:#fff; font-weight:600;
  }
  .pitwall-root .pw-news-num { font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-3); font-weight:500; }
  .pitwall-root .pw-news-headline {
    font-family:'Outfit',sans-serif; font-size:14px; font-weight:500;
    line-height:1.35; color:var(--pw-ink); letter-spacing:-0.01em; margin-bottom:5px;
  }
  .pitwall-root .pw-news-body { font-size: 13px; line-height:1.6; color:var(--pw-ink-2); }

  /* Stats ribbon */
  .pitwall-root .pw-stats-section { padding:36px 36px 0; }
  .pitwall-root .pw-stats-grid {
    display:grid; grid-template-columns:repeat(4,1fr);
    border:2px solid var(--pw-ink); background:var(--pw-carbon);
  }
  .pitwall-root .pw-stat {
    padding:26px 22px 22px; border-right:1px solid rgba(255,255,255,0.1);
    color:#fff; position:relative; overflow:hidden; transition:background 0.3s;
  }
  .pitwall-root .pw-stat:last-child { border-right:none; }
  .pitwall-root .pw-stat:hover { background:var(--pw-carbon-2); }
  .pitwall-root .pw-stat::after { content:''; position:absolute; bottom:0; left:0; height:3px; width:0; background:var(--pw-racing); transition:width 0.5s ease; }
  .pitwall-root .pw-stat:hover::after { width:100%; }
  .pitwall-root .pw-stat-label { font-family:'Outfit',sans-serif; font-size: 12px; color:rgba(255,255,255,0.55); margin-bottom:12px; }
  .pitwall-root .pw-stat-big { font-family:'Outfit',sans-serif; font-size:clamp(26px,2.8vw,36px); font-weight:700; color:#fff; line-height:1; letter-spacing:-0.02em; margin-bottom:8px; }
  .pitwall-root .pw-stat-big em {  color:var(--pw-racing-h); font-weight:500; }
  .pitwall-root .pw-stat-sub { font-size: 13px; color:rgba(255,255,255,0.58); }

  /* Footer */
  .pitwall-root .pw-footer-wrap { padding:28px 36px 36px; }
  .pitwall-root .pw-footer { border-top:1px solid var(--pw-ink); padding-top:20px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; }
  .pitwall-root .pw-f-note { font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-3); }
  .pitwall-root .pw-f-dot { display:inline-block; width:4px; height:4px; background:var(--pw-racing); vertical-align:middle; margin:0 8px; border-radius:50%; position:relative; top:-2px; }
  .pitwall-root .pw-f-brand { font-family:'Outfit',sans-serif; font-size:14px;  color:var(--pw-ink-2); }
  .pitwall-root .pw-f-brand em { color:var(--pw-racing); font-weight:500; }

  /* Loading skeleton for pitwall */
  .pitwall-root .pw-skel { background:var(--pw-paper-3); border-radius:3px; animation:skeletonPulse 1.4s ease infinite; }

  /* Responsive */
  @media (max-width:980px) {
    .pitwall-root .pw-hero { padding:28px 20px 22px; }
    .pitwall-root .pw-hero-top { flex-direction:column; gap:14px; }
    .pitwall-root .pw-brand-right { text-align:left; }
    .pitwall-root .pw-race-block { padding:28px 20px 30px; }
    .pitwall-root .pw-race-grid { grid-template-columns:1fr; gap:28px; }
    .pitwall-root .pw-cal-section, .pitwall-root .pw-main-section, .pitwall-root .pw-stats-section, .pitwall-root .pw-footer-wrap { padding-left:20px; padding-right:20px; }
    .pitwall-root .pw-main-grid { grid-template-columns:1fr; }
    .pitwall-root .pw-col { border-right:none; border-bottom:1px solid var(--pw-rule); }
    .pitwall-root .pw-col:last-child { border-bottom:none; }
    .pitwall-root .pw-col-head { position:relative; top:auto; }
    .pitwall-root .pw-stats-grid { grid-template-columns:1fr 1fr; }
    .pitwall-root .pw-stat:nth-child(2) { border-right:none; }
    .pitwall-root .pw-stat:nth-child(3),.pitwall-root .pw-stat:nth-child(4) { border-top:1px solid rgba(255,255,255,0.1); }
  }
  @media (max-width:540px) {
    .pitwall-root .pw-cd-num { font-size:28px; }
    .pitwall-root .pw-countdown { gap:5px; }
    .pitwall-root .pw-cd-cell { padding:14px 4px 10px; }
    .pitwall-root .pw-driver-name { font-size:13px; }
    .pitwall-root .pw-pts { font-size:16px; }
  }

  /* ── JSX component class names (matched to PitWallSection render) ── */
  .pitwall-root .pw-ticker-label { background:var(--pw-racing); color:#fff; font-family:'Outfit',sans-serif; font-size: 12px; font-weight:700; padding:0 10px; display:flex; align-items:center; flex-shrink:0; }
  .pitwall-root .pw-ticker-item { display:inline-flex; align-items:center; gap:8px; padding:0 18px; }
  .pitwall-root .pw-ticker-sym { font-family:'Outfit',sans-serif; font-size: 12px; font-weight:700; color:var(--pw-gold); }
  .pitwall-root .pw-ticker-val { font-family:'Outfit',sans-serif; font-size: 12px; font-weight:600; color:#fff; }
  .pitwall-root .pw-ticker-pts { font-family:'Outfit',sans-serif; font-size: 12px; color:rgba(255,255,255,.6); }
  .pitwall-root .pw-ticker-sep { color:rgba(255,255,255,.2); font-size: 12px; padding:0 6px; }

  .pitwall-root .pw-hero-inner { padding:44px 36px 36px; position:relative; z-index:1; }
  .pitwall-root .pw-hero-meta { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; margin-bottom:20px; }
  .pitwall-root .pw-edition { font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-3); }
  .pitwall-root .pw-hero-updated { display:flex; align-items:center; gap:6px; font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-3); margin-top:12px; }
  .pitwall-root .pw-live-dot { width:6px; height:6px; border-radius:50%; background:var(--pw-racing); display:inline-block; animation:pw-pulseDot 1.4s ease infinite; flex-shrink:0; }

  .pitwall-root .pw-race-inner { display:grid; grid-template-columns:1fr 1fr; gap:32px; padding:32px 36px; background:var(--pw-carbon); color:#fff; }
  .pitwall-root .pw-race-left { display:flex; flex-direction:column; justify-content:center; gap:6px; }
  .pitwall-root .pw-race-right { display:flex; flex-direction:column; justify-content:center; gap:16px; }
  .pitwall-root .pw-race-tag { font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-racing); margin-bottom:4px; }
  .pitwall-root .pw-race-flag { font-size:40px; line-height:1; animation:pw-flagWave 2.8s ease-in-out infinite; }
  .pitwall-root .pw-race-date { font-size:13px; color:rgba(255,255,255,.7); }
  .pitwall-root .pw-countdown-label { font-family:'Outfit',sans-serif; font-size: 12px; color:rgba(255,255,255,.5); margin-bottom:8px; }
  .pitwall-root .pw-cd-unit { display:flex; flex-direction:column; align-items:center; background:rgba(255,255,255,.07); border:1px solid rgba(255,255,255,.12); border-radius:6px; padding:12px 8px 8px; min-width:52px; }
  .pitwall-root .pw-cd-lbl { font-family:'Outfit',sans-serif; font-size: 12px; color:rgba(255,255,255,.45); margin-top:4px; }
  .pitwall-root .pw-season-progress { display:flex; flex-direction:column; gap:4px; }
  .pitwall-root .pw-sp-label { font-family:'Outfit',sans-serif; font-size: 12px; color:rgba(255,255,255,.5); }
  .pitwall-root .pw-sp-bar { height:4px; background:rgba(255,255,255,.15); border-radius:2px; overflow:hidden; }
  .pitwall-root .pw-sp-fill { height:100%; background:var(--pw-racing); border-radius:2px; transition:width 1s ease; }
  .pitwall-root .pw-sp-text { font-family:'Outfit',sans-serif; font-size: 12px; color:rgba(255,255,255,.4); }

  .pitwall-root .pw-cal-section { padding:36px 36px 0; }
  .pitwall-root .pw-cal-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:14px; }
  .pitwall-root .pw-cal-done-tick { font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-3); margin-top:4px; }
  .pitwall-root .pw-cal-next-badge { font-family:'Outfit',sans-serif; font-size: 12px; font-weight:700; color:var(--pw-racing); margin-top:4px; animation:pw-blink 1.2s step-end infinite; }

  .pitwall-root .pw-section-label { font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-3); margin-bottom:14px; padding-bottom:8px; border-bottom:1px solid var(--pw-rule); }

  .pitwall-root .pw-main-grid { display:grid; grid-template-columns:1fr 1.5fr 1fr; gap:0; padding:36px 36px 0; border-top:2px solid var(--pw-ink); margin-top:32px; }
  .pitwall-root .pw-col-left { padding-right:28px; }
  .pitwall-root .pw-col-center { padding:0 28px; }
  .pitwall-root .pw-col-right { padding-left:28px; }

  .pitwall-root .pw-last-race-name { font-family:'Outfit',sans-serif; font-size:18px; font-weight:700; color:var(--pw-ink); margin-bottom:4px; }
  .pitwall-root .pw-last-race-date { font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-3); margin-bottom:16px; }
  .pitwall-root .pw-skeleton { background:var(--pw-paper-3); border-radius:4px; animation:pw-pulseDot 1.4s ease infinite; opacity:.7; }
  .pitwall-root .pw-no-data { font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-3); padding:16px 0; }

  .pitwall-root .pw-podium { display:flex; flex-direction:column; gap:6px; margin-top:4px; }
  .pitwall-root .pw-podium-row { display:flex; align-items:center; gap:10px; padding:10px 12px; background:var(--pw-paper-2); border-radius:4px; border-left:3px solid var(--team-color,var(--pw-racing)); transition:transform .2s; }
  .pitwall-root .pw-podium-row:hover { transform:translateX(3px); }
  .pitwall-root .pw-podium-medal { font-size:18px; flex-shrink:0; }
  .pitwall-root .pw-podium-info { flex:1; }
  .pitwall-root .pw-podium-driver { font-family:'Outfit',sans-serif; font-size:13px; font-weight:600; color:var(--pw-ink); }
  .pitwall-root .pw-podium-team { font-size: 12px; color:var(--pw-ink-3); margin-top:2px; }
  .pitwall-root .pw-podium-time { font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-2); }

  .pitwall-root .pw-news-list { display:flex; flex-direction:column; gap:0; }
  .pitwall-root .pw-news-item { display:flex; align-items:flex-start; gap:10px; padding:12px 0; border-bottom:1px solid var(--pw-rule); text-decoration:none; color:inherit; transition:background .2s; }
  .pitwall-root .pw-news-item:last-child { border-bottom:none; }
  .pitwall-root .pw-news-item:hover { background:var(--pw-paper-2); margin:0 -8px; padding:12px 8px; border-radius:4px; }
  .pitwall-root .pw-news-thumb { width:60px; height:44px; object-fit:cover; border-radius:3px; flex-shrink:0; }
  .pitwall-root .pw-news-body { flex:1; }
  .pitwall-root .pw-news-title { font-family:'Outfit',sans-serif; font-size:13px; font-weight:600; color:var(--pw-ink); line-height:1.4; margin-bottom:4px; }
  .pitwall-root .pw-news-date { font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-3); }

  .pitwall-root .pw-standings-table { width:100%; border-collapse:collapse; }
  .pitwall-root .pw-standings-table th { font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-3); padding:6px 4px; border-bottom:2px solid var(--pw-rule); text-align:left; }
  .pitwall-root .pw-standings-table td { padding:8px 4px; border-bottom:1px solid var(--pw-rule); vertical-align:middle; }
  .pitwall-root .pw-driver-row { transition:background .15s; }
  .pitwall-root .pw-driver-row:hover { background:var(--pw-paper-2); }
  .pitwall-root .pw-pos { font-family:'Outfit',sans-serif; font-size: 13px; font-weight:700; color:var(--pw-ink-2); width:28px; }
  .pitwall-root .pw-driver-cell { display:flex; align-items:center; gap:8px; }
  .pitwall-root .pw-team-stripe { width:3px; height:28px; border-radius:2px; flex-shrink:0; }
  .pitwall-root .pw-driver-code { font-family:'Outfit',sans-serif; font-size: 13px; font-weight:700; color:var(--pw-ink); min-width:32px; }
  .pitwall-root .pw-driver-name { font-family:'Outfit',sans-serif; font-size:13px; color:var(--pw-ink); }
  .pitwall-root .pw-pts { font-family:'Outfit',sans-serif; font-size:13px; font-weight:700; color:var(--pw-ink); text-align:right; }
  .pitwall-root .pw-gap { font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-3); text-align:right; white-space:nowrap; }

  .pitwall-root .pw-ctor-list { display:flex; flex-direction:column; gap:12px; }
  .pitwall-root .pw-ctor-row { display:flex; flex-direction:column; gap:5px; }
  .pitwall-root .pw-ctor-header { display:flex; align-items:center; gap:8px; }
  .pitwall-root .pw-ctor-pos { font-family:'Outfit',sans-serif; font-size: 12px; font-weight:700; color:var(--pw-ink-3); min-width:20px; }
  .pitwall-root .pw-ctor-name { font-family:'Outfit',sans-serif; font-size:14px; font-weight:500; color:var(--pw-ink); flex:1; }
  .pitwall-root .pw-ctor-pts { font-family:'Outfit',sans-serif; font-size:12px; font-weight:700; color:var(--pw-ink); }
  .pitwall-root .pw-ctor-bar-bg { height:4px; background:var(--pw-paper-3); border-radius:2px; overflow:hidden; }
  .pitwall-root .pw-ctor-bar-fill { height:100%; border-radius:2px; transition:width 1.2s ease; }

  .pitwall-root .pw-stats-ribbon { display:flex; flex-wrap:wrap; background:var(--pw-carbon); margin-top:32px; border-top:1px solid rgba(255,255,255,.08); }
  .pitwall-root .pw-stat-item { flex:1; min-width:140px; padding:20px 24px; border-right:1px solid rgba(255,255,255,.08); }
  .pitwall-root .pw-stat-item:last-child { border-right:none; }
  .pitwall-root .pw-stat-label { font-family:'Outfit',sans-serif; font-size: 12px; color:rgba(255,255,255,.45); margin-bottom:8px; }
  .pitwall-root .pw-stat-value { font-family:'Outfit',sans-serif; font-size:clamp(18px,2vw,26px); font-weight:700; color:#fff; line-height:1.1; }

  .pitwall-root .pw-footer { background:var(--pw-paper); border-top:2px solid var(--pw-ink); padding:24px 36px; }
  .pitwall-root .pw-footer-inner { display:flex; flex-direction:column; gap:4px; }
  .pitwall-root .pw-footer-brand { font-family:'Outfit',sans-serif; font-size:18px; font-weight:700;  color:var(--pw-ink); }
  .pitwall-root .pw-footer-sub { font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-3); }
  .pitwall-root .pw-footer-time { font-family:'Outfit',sans-serif; font-size: 12px; color:var(--pw-ink-3); }

  @media (max-width:900px) {
    .pitwall-root .pw-race-inner { grid-template-columns:1fr; gap:20px; }
    .pitwall-root .pw-main-grid { grid-template-columns:1fr; padding:24px 20px 0; }
    .pitwall-root .pw-col-left,.pitwall-root .pw-col-center,.pitwall-root .pw-col-right { padding:0 0 24px; border-right:none; border-bottom:1px solid var(--pw-rule); }
    .pitwall-root .pw-col-right { border-bottom:none; }
    .pitwall-root .pw-hero-inner { padding:28px 20px 24px; }
    .pitwall-root .pw-cal-section,.pitwall-root .pw-footer { padding-left:20px; padding-right:20px; }
    .pitwall-root .pw-stats-ribbon { flex-direction:column; }
    .pitwall-root .pw-stat-item { border-right:none; border-bottom:1px solid rgba(255,255,255,.08); }
  }
  /* ═══════════════════════════════════════════════════════════════════════
     REDESIGN LAYER: tile-based dark UI (Outfit, dot grid, rounded widgets).
     Sits last in the sheet so it overrides the legacy rules above.
     ═══════════════════════════════════════════════════════════════════════ */
  :root {
    --bg: #0c0c0e;
    --bg2: #161619;
    --bg3: #1e1e22;
    --border: rgba(255,255,255,0.07);
    --border2: rgba(255,255,255,0.12);
    --text: #f5f5f7;
    --text2: rgba(245,245,247,0.74);
    --text3: rgba(245,245,247,0.52);
    --text4: rgba(245,245,247,0.36);
    --card-bg: #161619;
    --glass: rgba(255,255,255,0.05);
    --glass-border: rgba(255,255,255,0.07);
    --glow: transparent;
    --glow-strong: transparent;
    --shadow: none;
    --shadow-hover: 0 12px 32px rgba(0,0,0,0.35);
    --tile: #161619;
    --tile-2: #1e1e22;
    --dot: rgba(255,255,255,0.06);
    --radius: 26px;
    --radius-sm: 16px;
  }
  .light-mode {
    --bg: #f1f1f3;
    --bg2: #ffffff;
    --bg3: #ebebee;
    --border: rgba(0,0,0,0.07);
    --border2: rgba(0,0,0,0.12);
    --text: #111114;
    --text2: rgba(17,17,20,0.74);
    --text3: rgba(17,17,20,0.55);
    --text4: rgba(17,17,20,0.4);
    --card-bg: #ffffff;
    --glass: rgba(0,0,0,0.04);
    --glass-border: rgba(0,0,0,0.07);
    --shadow: none;
    --shadow-hover: 0 12px 32px rgba(0,0,0,0.08);
    --tile: #ffffff;
    --tile-2: #f3f3f5;
    --dot: rgba(0,0,0,0.07);
  }
  html, body, #root { font-family: 'Outfit', system-ui, sans-serif; font-variant-numeric: tabular-nums; }
  .f1-app {
    background-color: var(--bg);
    background-image: radial-gradient(var(--dot) 1px, transparent 1px);
    background-size: 22px 22px;
  }
  .grid-bg, .orb { display: none; }

  /* Top bar */
  .topbar {
    position: sticky; top: 0; z-index: 100;
    background: color-mix(in srgb, var(--bg) 82%, transparent);
    backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
    border-bottom: 1px solid var(--border);
  }
  .topbar-inner {
    max-width: 1240px; margin: 0 auto; padding: 12px clamp(14px, 3vw, 28px);
    display: flex; align-items: center; gap: 18px;
  }
  .brand { display: flex; align-items: center; gap: 10px; background: none; border: none; cursor: pointer; color: var(--text); font: 700 17px 'Outfit', sans-serif; padding: 0; }
  .brand-mark { width: 32px; height: 32px; border-radius: 10px; background: #e10600; display: grid; place-items: center; }
  .topbar .nav-inner { display: flex; gap: 4px; width: auto; max-width: none; justify-content: flex-start; align-items: center; flex: 1; }
  .topbar .nav-group { flex: none; }
  .pill, .topbar .nav-group-label {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 8px 14px; border-radius: 999px; border: none; background: transparent;
    font: 500 14px 'Outfit', sans-serif; color: var(--text2);
    letter-spacing: 0; text-transform: none; cursor: pointer; text-shadow: none; white-space: nowrap;
    border-bottom: none; width: auto; transition: background 0.15s, color 0.15s;
  }
  .pill:hover, .topbar .nav-group-label:hover { color: var(--text); background: var(--glass); }
  .pill.active,
  .topbar .nav-group.has-active .nav-group-label,
  .topbar .nav-group.open .nav-group-label { color: var(--text); background: var(--tile-2); text-shadow: none; border-bottom: none; }
  .topbar .nav-group:hover .nav-group-label { color: var(--text); text-shadow: none; }
  .topbar .nav-chevron { font-size: 0; width: 8px; height: 8px; border-right: 1.5px solid currentColor; border-bottom: 1.5px solid currentColor; transform: translateY(-2px) rotate(45deg); opacity: 0.5; }
  .topbar .nav-group.open .nav-chevron, .topbar .nav-group:hover .nav-chevron { transform: translateY(1px) rotate(225deg); color: inherit; }
  .topbar .nav-dropdown {
    top: calc(100% + 8px); left: 0; transform: translateY(-6px);
    background: var(--tile); border: 1px solid var(--border); border-top: 1px solid var(--border);
    border-radius: 20px; padding: 8px; min-width: 300px;
    box-shadow: 0 24px 60px rgba(0,0,0,0.45);
    backdrop-filter: none;
  }
  .topbar .nav-group.open .nav-dropdown, .topbar .nav-group:hover .nav-dropdown { transform: translateY(0); }
  .topbar .nav-group:first-child .nav-dropdown, .topbar .nav-group:last-child .nav-dropdown { left: 0; right: auto; }
  .topbar .nav-dropdown-item { border-radius: 12px; padding: 9px 12px; border-left: none; }
  .topbar .nav-dropdown-item:hover { background: var(--glass); transform: none; }
  .topbar .nav-dropdown-item.active { background: var(--tile-2); border-left: none; padding-left: 12px; }
  .topbar .nav-dropdown-item.active .nav-dropdown-title { color: var(--text); }
  .nav-dropdown-icon { display: none; }
  .nav-dropdown-title { font-weight: 600; font-size: 14px; }
  .topbar-actions { display: flex; align-items: center; gap: 8px; margin-left: auto; }
  .icon-btn {
    width: 38px; height: 38px; border-radius: 50%;
    display: grid; place-items: center;
    background: var(--glass); border: 1px solid var(--border); color: var(--text2);
    cursor: pointer; transition: background 0.15s, color 0.15s;
  }
  .icon-btn:hover { color: var(--text); background: var(--tile-2); }
  .icon-btn.on { color: #ffcc33; }
  .topbar-search { width: min(320px, 30vw); }
  .global-search-bar { display: none; }

  .main { max-width: 1240px; padding: clamp(18px, 3vw, 32px) clamp(14px, 3vw, 28px) 48px; }

  /* Section headings */
  .breadcrumb { font-size: 13px; letter-spacing: 0; text-transform: none; color: var(--text3); font-family: 'Outfit', sans-serif; }
  .breadcrumb-current { color: var(--text2); }
  .section-title { text-transform: none; letter-spacing: -0.015em; font-weight: 800; font-size: clamp(28px, 4.4vw, 44px); line-height: 1.05; margin: 6px 0 12px; }
  .section-title span { color: inherit; text-shadow: none; }
  .section-line { display: none; }
  .section-intro { border-left: none; padding-left: 0; font-size: 16px; color: var(--text3); line-height: 1.6; margin-bottom: 24px; }

  /* Cards become rounded tiles */
  .card, .driver-card, .team-card, .circuit-card, .glossary-card, .rule-card, .record-card, .news-card,
  .session-card, .how-card, .bookmark-card, .skeleton-card, .tracker-chart, .preview-team-card, .preview-race-card,
  .rookie-card, .team-quiz-result, .featured-race-card, .onboarding-modal {
    background: var(--tile); border: 1px solid var(--border); border-radius: var(--radius-sm);
    box-shadow: none; backdrop-filter: none; -webkit-backdrop-filter: none;
  }
  .card { border-radius: 22px; }
  .card:hover, .driver-card:hover, .team-card:hover, .circuit-card:hover, .glossary-card:hover,
  .record-card:hover, .news-card:hover, .how-card:hover, .bookmark-card:hover {
    border-color: var(--border2); box-shadow: var(--shadow-hover);
  }
  .year-btn, .filter-pill, .expand-btn, .nav-btn {
    border-radius: 999px; letter-spacing: 0; text-transform: none; font-family: 'Outfit', sans-serif; font-weight: 600;
  }
  .year-btn.active, .nav-btn.active { box-shadow: none; }
  .search-input { border-radius: 999px; }
  .card-grid > *, .circuit-grid > *, .records-grid > *, .news-grid > * { animation-duration: 0.3s; }

  /* Mobile bottom bar */
  .mobile-nav { background: color-mix(in srgb, var(--bg) 90%, transparent); box-shadow: none; }
  .mobile-nav-btn.active::after { display: none; }
  .mobile-nav-btn.active .mobile-nav-label { color: var(--text); font-weight: 700; }
  .mobile-nav-label { font-size: 13px; font-family: 'Outfit', sans-serif; }
  .mobile-nav-sheet-inner { background: var(--tile); border-top: 1px solid var(--border); border-radius: 26px 26px 0 0; }
  .mobile-nav-icon svg { display: block; }
  @media (max-width: 900px) { .topbar .nav-inner { display: none; } .topbar-search { width: auto; flex: 1; } }
  @media (max-width: 640px) { .topbar-search { display: none; } .topbar-actions .icon-btn.desk { display: none; } }

  /* ── Home board ── */
  .board { display: grid; grid-template-columns: repeat(12, 1fr); gap: 16px; }
  .tile {
    position: relative; overflow: hidden;
    background: var(--tile); border: 1px solid var(--border); border-radius: var(--radius);
    padding: 22px; color: var(--text);
  }
  .tile.link { cursor: pointer; transition: border-color 0.15s, transform 0.2s; }
  .tile.link:hover { border-color: var(--border2); }
  .span-7 { grid-column: span 7; } .span-5 { grid-column: span 5; } .span-4 { grid-column: span 4; }
  .span-3 { grid-column: span 3; } .span-6 { grid-column: span 6; } .span-12 { grid-column: span 12; }
  .tile-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
  .tile-title { font-size: 15px; font-weight: 600; color: var(--text2); }
  .tile-more { font-size: 13px; color: var(--text3); background: none; border: none; cursor: pointer; font-family: inherit; padding: 4px 0; }
  .tile-more:hover { color: var(--text); }
  .eyebrow { display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 500; color: rgba(255,255,255,0.8); }
  .eyebrow i { width: 8px; height: 8px; border-radius: 50%; background: currentColor; box-shadow: 0 0 0 3px color-mix(in srgb, currentColor 28%, transparent); }

  .hero-tile { min-height: 400px; display: flex; flex-direction: column; justify-content: space-between; color: #fff; border: none; }
  .hero-tile .car-no {
    position: absolute; right: -14px; top: -40px; font-size: 300px; font-weight: 800; line-height: 1;
    color: transparent; -webkit-text-stroke: 1.5px rgba(255,255,255,0.13); pointer-events: none; letter-spacing: -0.04em;
  }
  .hero-tile .first { font-size: 30px; font-weight: 300; margin-top: 36px; }
  .hero-tile .last { font-size: clamp(48px, 6.4vw, 76px); font-weight: 800; line-height: 0.98; letter-spacing: -0.02em; }
  .hero-tile .team-line { display: flex; align-items: center; gap: 10px; margin-top: 14px; font-size: 16px; color: rgba(255,255,255,0.78); }
  .hero-tile .team-line b { width: 22px; height: 4px; border-radius: 2px; }
  .glass-row { display: flex; gap: 10px; margin-top: 26px; position: relative; flex-wrap: wrap; }
  .glass {
    flex: 1; min-width: 92px; padding: 14px 16px; border-radius: 18px;
    background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.12);
    backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
  }
  .glass b { display: block; font-size: 28px; font-weight: 700; line-height: 1.1; }
  .glass span { font-size: 13px; color: rgba(255,255,255,0.65); }

  .race-tile { color: #fff; border: none; background: linear-gradient(160deg, #3a2406 0%, #1f1405 55%, #120d07 100%); display: flex; flex-direction: column; }
  .race-tile .eyebrow { color: #f5a623; }
  .race-tile .eyebrow span { color: rgba(255,255,255,0.85); }
  .race-name { font-size: clamp(30px, 3.2vw, 40px); font-weight: 800; line-height: 1.02; letter-spacing: -0.015em; margin-top: 12px; }
  .race-sub { color: #f5b041; font-size: 15px; margin-top: 8px; }
  .stage { position: relative; height: 230px; margin: 4px -10px 0; perspective: 900px; }
  .model {
    position: absolute; left: 50%; top: 50%; width: 260px; height: 260px; margin: -130px 0 0 -130px;
    transform-style: preserve-3d; transform: rotateX(58deg) rotateZ(-34deg);
    transition: transform 0.9s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .race-tile:hover .model { transform: rotateX(52deg) rotateZ(-8deg); }
  .model svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  .model .shadow { filter: blur(10px); opacity: 0.55; }
  .countdown-row { display: flex; gap: 8px; margin-top: auto; }
  .countdown-row .glass { min-width: 0; padding: 10px 12px; text-align: left; }
  .countdown-row .glass b { font-size: 24px; }

  .list-row { display: flex; align-items: center; gap: 12px; padding: 9px 0; border-top: 1px solid var(--border); font-size: 15px; }
  .list-row:first-of-type { border-top: none; }
  .list-row .pos { width: 18px; color: var(--text3); font-size: 14px; }
  .list-row .bar { width: 4px; height: 18px; border-radius: 2px; flex-shrink: 0; }
  .list-row .who { flex: 1; min-width: 0; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .list-row .who span { color: var(--text3); font-weight: 400; margin-left: 6px; font-size: 13px; }
  .list-row .val { font-weight: 700; }

  .podium { display: flex; gap: 8px; margin-top: 12px; }
  .pod { flex: 1; background: var(--tile-2); border-radius: 16px; padding: 12px; min-width: 0; }
  .pod .p { font-size: 13px; color: var(--text3); }
  .pod .who { font-size: 18px; font-weight: 700; margin-top: 4px; line-height: 1.2; }
  .pod .who span { display: block; font-size: 13px; color: var(--text3); font-weight: 400; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .pod .t { font-size: 13px; color: var(--text2); margin-top: 6px; }
  .flat-track { height: 150px; display: flex; justify-content: center; }
  .flat-track svg { height: 100%; width: auto; overflow: visible; }

  .cbar { margin-top: 12px; }
  .cbar:first-of-type { margin-top: 0; }
  .cbar .top { display: flex; justify-content: space-between; font-size: 14px; margin-bottom: 6px; }
  .cbar .top b { font-weight: 700; }
  .cbar .track { height: 8px; border-radius: 4px; background: var(--tile-2); overflow: hidden; }
  .cbar .fill { height: 100%; border-radius: 4px; }

  .mini-tile { display: flex; flex-direction: column; gap: 22px; min-height: 150px; }
  .mini-tile .ic { width: 42px; height: 42px; border-radius: 14px; display: grid; place-items: center; }
  .mini-tile .t1 { font-size: 18px; font-weight: 700; }
  .mini-tile .t2 { font-size: 14px; color: var(--text3); margin-top: 3px; line-height: 1.4; }
  .home-credit { grid-column: span 12; font-size: 12px; color: var(--text4); text-align: center; padding-top: 8px; }
  .home-credit a { color: inherit; }
  .skel-block { background: var(--tile-2); border-radius: 10px; animation: skelPulse 1.4s ease-in-out infinite; }
  @keyframes skelPulse { 50% { opacity: 0.5; } }
  .light-mode .tile.hero-tile .glass, .light-mode .race-tile .glass { background: rgba(255,255,255,0.12); }

  @media (max-width: 1000px) {
    .span-7, .span-5, .span-4, .span-6 { grid-column: span 12; }
    .span-3 { grid-column: span 6; }
  }
  @media (max-width: 620px) {
    .board { gap: 12px; }
    .span-3 { grid-column: span 12; }
    .tile { padding: 18px; border-radius: 22px; }
    .hero-tile { min-height: 360px; }
    .hero-tile .car-no { font-size: 210px; top: -24px; }
    .hero-tile .first { font-size: 24px; }
    .mini-tile { min-height: 0; flex-direction: row; align-items: center; gap: 14px; }
  }

  /* ── Shared page parts ── */
  .toolbar { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; margin-bottom: 16px; }
  .seg { display: inline-flex; padding: 4px; gap: 2px; border-radius: 999px; background: var(--tile); border: 1px solid var(--border); }
  .seg button { border: none; background: none; color: var(--text3); font: 600 14px 'Outfit', sans-serif; padding: 8px 16px; border-radius: 999px; cursor: pointer; white-space: nowrap; }
  .seg button:hover { color: var(--text); }
  .seg button.on { background: var(--text); color: var(--bg); }
  .search-field { flex: 1; min-width: 220px; display: flex; align-items: center; gap: 10px; padding: 0 16px; height: 44px; border-radius: 999px; background: var(--tile); border: 1px solid var(--border); color: var(--text3); }
  .search-field:focus-within { border-color: var(--border2); color: var(--text2); }
  .search-field input { flex: 1; background: none; border: none; outline: none; color: var(--text); font: 400 15px 'Outfit', sans-serif; min-width: 0; }
  .chip-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; }
  .chip-row.tight { margin-bottom: 0; gap: 6px; }
  .chip { display: inline-flex; align-items: center; gap: 8px; padding: 7px 14px; border-radius: 999px; border: 1px solid var(--border); background: var(--tile); color: var(--text2); font: 500 14px 'Outfit', sans-serif; cursor: pointer; white-space: nowrap; }
  .chip i { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
  .chip:hover { color: var(--text); border-color: var(--border2); }
  .chip.on { background: var(--text); color: var(--bg); border-color: var(--text); }
  .chip.static { cursor: default; background: var(--tile-2); padding: 5px 12px; font-size: 13px; }
  .tile-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); gap: 16px; align-items: start; }
  .note-tile { background: var(--tile); border: 1px solid var(--border); border-left: 4px solid var(--team, #e10600); border-radius: 18px; padding: 16px 20px; font-size: 15px; color: var(--text2); line-height: 1.6; margin-bottom: 18px; }
  .note-tile b { color: var(--text); }
  .btn-primary { display: inline-flex; align-items: center; justify-content: center; gap: 8px; width: 100%; margin-top: 22px; padding: 14px 20px; border-radius: 999px; border: none; background: var(--text); color: var(--bg); font: 600 15px 'Outfit', sans-serif; cursor: pointer; }
  .btn-primary:hover { filter: brightness(0.9); }
  .empty-state-icon { display: none; }
  .empty-state-title { font-family: 'Outfit', sans-serif; letter-spacing: 0; text-transform: none; font-size: 18px; }

  /* Team-coloured tile (drivers, teams) */
  button.tile { font: inherit; text-align: left; width: 100%; display: flex; flex-direction: column; align-items: stretch; }
  .team-tile { display: flex; flex-direction: column;
    color: #fff; border: none; min-height: 100%;
    background: linear-gradient(160deg, color-mix(in srgb, var(--team) 46%, #0b0b0d) 0%, color-mix(in srgb, var(--team) 16%, #0f0f12) 52%, #111114 100%);
  }
  .team-tile:hover { transform: translateY(-2px); }
  .team-tile .car-no, .sheet-hero .car-no {
    position: absolute; right: -8px; top: -26px; font-size: 170px; font-weight: 800; line-height: 1; letter-spacing: -0.04em;
    color: transparent; -webkit-text-stroke: 1.5px rgba(255,255,255,0.15); pointer-events: none;
  }
  .tt-meta { position: relative; display: inline-flex; align-items: center; gap: 8px; font-size: 14px; color: rgba(255,255,255,0.82); }
  .tt-meta i { width: 8px; height: 8px; border-radius: 50%; background: var(--team, #e10600); box-shadow: 0 0 0 3px color-mix(in srgb, var(--team, #e10600) 30%, transparent); }
  .tt-first { position: relative; font-size: 22px; font-weight: 300; margin-top: 30px; line-height: 1.1; }
  .tt-last { position: relative; font-size: 40px; font-weight: 800; line-height: 1; letter-spacing: -0.015em; }
  .tt-team { position: relative; font-size: 26px; font-weight: 800; line-height: 1.08; margin: 22px 0 14px; letter-spacing: -0.01em; }
  .tt-sub { position: relative; font-size: 15px; color: rgba(255,255,255,0.66); margin-top: 8px; }
  .tt-desc { position: relative; font-size: 14px; color: rgba(255,255,255,0.7); line-height: 1.55; margin-top: 16px;
    display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
  .tt-cta { position: relative; display: inline-flex; align-items: center; gap: 6px; margin-top: 16px; font-size: 14px; font-weight: 600; color: #fff; opacity: 0.85; }
  .team-tile:hover .tt-cta { opacity: 1; }
  .glass-row.compact { margin-top: 18px; gap: 8px; }
  .glass-row.compact .glass { padding: 10px 12px; min-width: 0; border-radius: 14px; }
  .glass-row.compact .glass b { font-size: 22px; }
  .glass-row.compact .glass span { font-size: 12px; }
  .kv { position: relative; display: grid; gap: 8px; margin-bottom: 14px; }
  .kv > span { display: flex; justify-content: space-between; gap: 12px; font-size: 14px; color: inherit; padding-bottom: 8px; border-bottom: 1px solid rgba(255,255,255,0.1); }
  .kv em { font-style: normal; opacity: 0.6; }
  .kv.big { margin: 4px 0 6px; }
  .kv.big > span { border-color: var(--border); font-size: 15px; }
  .kv.big em { color: var(--text3); opacity: 1; }

  /* Circuit tiles */
  .circuit-tile { min-height: 100%; }
  .circuit-tile.st-next, .circuit-tile.st-live { background: linear-gradient(160deg, #3a2406 0%, #1f1405 55%, #141008 100%); border-color: transparent; color: #fff; }
  .circuit-tile.st-cancelled { opacity: 0.6; }
  .ct-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 13px; color: var(--text3); }
  .st-next .ct-top, .st-live .ct-top { color: rgba(255,255,255,0.7); }
  .status { font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 999px; background: var(--tile-2); color: var(--text2); white-space: nowrap; }
  .status.st-next, .status.st-live { background: #f5a623; color: #1a1205; }
  .status.st-cancelled { background: rgba(232,0,45,0.16); color: #ff5a6e; }
  .status.st-done { background: var(--tile-2); color: var(--text3); }
  .ct-name { font-size: 24px; font-weight: 800; line-height: 1.08; margin-top: 12px; letter-spacing: -0.01em; }
  .st-cancelled .ct-name { text-decoration: line-through; text-decoration-thickness: 2px; }
  .ct-sub { font-size: 14px; color: var(--text3); margin-top: 4px; }
  .st-next .ct-sub, .st-live .ct-sub { color: #f5b041; }
  .stage.small { height: 180px; margin: 0 -10px; }
  .stage.small .model { width: 200px; height: 200px; margin: -100px 0 0 -100px; }
  .circuit-tile:hover .model, .circuit-hero:hover .model { transform: rotateX(52deg) rotateZ(-8deg); }
  .ct-foot { display: flex; gap: 10px; }
  .ct-foot > span { flex: 1; display: flex; flex-direction: column; gap: 2px; padding: 10px 12px; border-radius: 14px; background: var(--tile-2); font-size: 15px; font-weight: 600; min-width: 0; }
  .ct-foot > span em { font-style: normal; font-size: 12px; font-weight: 400; color: var(--text3); }
  .st-next .ct-foot > span, .st-live .ct-foot > span { background: rgba(255,255,255,0.08); }
  .st-next .ct-foot em, .st-live .ct-foot em { color: rgba(255,255,255,0.6); }

  /* Sheet (dialog) */
  .sheet-backdrop {
    position: fixed; inset: 0; z-index: 2000; background: rgba(0,0,0,0.62);
    backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
    display: flex; align-items: flex-start; justify-content: center; overflow-y: auto; padding: 40px 16px;
    animation: sectionIn 0.2s both;
  }
  .sheet { position: relative; width: 100%; max-width: 620px; background: var(--tile); border: 1px solid var(--border); border-radius: 28px; overflow: hidden; color: var(--text); font-family: 'Outfit', sans-serif; }
  .sheet.wide { max-width: 760px; }
  .sheet-close { position: absolute; top: 16px; right: 16px; z-index: 3; background: rgba(0,0,0,0.35); color: #fff; border-color: rgba(255,255,255,0.15); }
  .sheet-hero {
    position: relative; overflow: hidden; padding: 26px 26px 24px; color: #fff;
    background: linear-gradient(155deg, color-mix(in srgb, var(--team, #e10600) 50%, #0b0b0d) 0%, color-mix(in srgb, var(--team, #e10600) 20%, #0f0f12) 55%, #121215 100%);
  }
  .sheet-hero .car-no { font-size: 240px; top: -36px; }
  .sheet-hero .tt-first { margin-top: 34px; font-size: 28px; }
  .sheet-hero .tt-last { font-size: clamp(44px, 7vw, 64px); }
  .sheet-hero .glass-row { margin-top: 22px; }
  .circuit-hero { background: linear-gradient(160deg, #3a2406 0%, #1f1405 55%, #121010 100%); }
  .circuit-hero.st-done, .circuit-hero.st-upcoming { background: linear-gradient(160deg, #1b2230 0%, #13161d 55%, #111114 100%); }
  .circuit-hero.st-cancelled { background: linear-gradient(160deg, #2a0f14 0%, #171012 60%, #111114 100%); }
  .circuit-hero .tt-meta i { background: #f5a623; box-shadow: 0 0 0 3px rgba(245,166,35,0.3); }
  .stage.big { height: 300px; margin: 6px -26px 0; }
  .stage.big .model { width: 330px; height: 330px; margin: -165px 0 0 -165px; }
  .sheet-body { padding: 22px 26px 28px; }
  .sheet-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; align-items: start; }
  .sheet-h { font-size: 15px; font-weight: 600; color: var(--text2); margin: 22px 0 10px; }
  .sheet-h small { font-weight: 400; color: var(--text3); margin-left: 6px; font-size: 13px; }
  .sheet-body > .sheet-h:first-child, .sheet-cols .sheet-h { margin-top: 0; }
  .sheet-p { font-size: 15px; line-height: 1.65; color: var(--text2); }
  .sched { display: grid; gap: 6px; }
  .sched > div { display: flex; justify-content: space-between; gap: 12px; padding: 10px 14px; border-radius: 12px; background: var(--tile-2); font-size: 15px; }
  .sched > div span { color: var(--text3); }
  .sched > div.past { opacity: 0.5; }
  @media (max-width: 620px) {
    .sheet-backdrop { padding: 0; align-items: flex-end; }
    .sheet { border-radius: 26px 26px 0 0; max-height: 94vh; overflow-y: auto; }
    .sheet-cols { grid-template-columns: 1fr; }
    .sheet-hero .car-no { font-size: 180px; }
    .stage.big { height: 240px; }
    .stage.big .model { width: 260px; height: 260px; margin: -130px 0 0 -130px; }
    .seg button { padding: 8px 12px; font-size: 13px; }
  }

  /* ── Legacy components, brought in line with the tile system ── */
  .main *, .sheet * { text-shadow: none !important; }
  .year-btn, .filter-pill, .nav-btn {
    background: var(--tile); border: 1px solid var(--border); color: var(--text2);
    padding: 8px 16px; font-size: 14px; border-radius: 999px; box-shadow: none;
  }
  .year-btn:hover, .filter-pill:hover, .nav-btn:hover { color: var(--text); border-color: var(--border2); box-shadow: none; }
  .year-btn.active, .filter-pill.active, .nav-btn.active { background: var(--text); color: var(--bg); border-color: var(--text); box-shadow: none; }
  .new-badge { box-shadow: none; }
  .expand-btn { border-radius: 999px; font-size: 14px; padding: 10px 16px; background: var(--tile-2); border: 1px solid var(--border); color: var(--text2); }
  .search-input { background: var(--tile); border: 1px solid var(--border); height: 44px; font-size: 15px; font-family: 'Outfit', sans-serif; }
  .points-table th, .champ-table th, .compare-table th { background: transparent; color: var(--text3); font-weight: 500; font-size: 13px; font-family: 'Outfit', sans-serif; border-bottom: 1px solid var(--border); }
  .points-table td, .champ-table td, .compare-table td { border-bottom: 1px solid var(--border); font-size: 15px; }
  .points-wrap > div > table, .compare-table, .champ-table { background: var(--tile); border-radius: 20px; overflow: hidden; }
  .pos-badge { border-radius: 10px; font-family: 'Outfit', sans-serif; }
  .how-grid { gap: 16px; }
  .how-card { padding: 22px; border-radius: 22px; }
  .how-card h3 { font-family: 'Outfit', sans-serif; font-size: 19px; font-weight: 700; color: var(--text); margin-bottom: 8px; }
  .how-card p { font-size: 15px; line-height: 1.6; color: var(--text2); }
  .how-card::before, .how-card::after { display: none; }
  .glossary-card { padding: 18px 20px; border-radius: 20px; }
  .glossary-term { font-family: 'Outfit', sans-serif; font-size: 17px; font-weight: 700; color: var(--text); }
  .glossary-def { font-size: 15px; color: var(--text2); line-height: 1.6; }
  .glossary-cat { border-radius: 999px; font-size: 12px; }
  .rule-card { border-radius: 20px; }
  .rule-title { font-family: 'Outfit', sans-serif; font-size: 17px; font-weight: 600; }
  .rule-plain { font-size: 15px; }
  .rule-example { border-radius: 14px; background: var(--tile-2); border: none; }
  .record-card { border-radius: 22px; }
  .record-header { background: transparent !important; border-bottom: 1px solid var(--border); }
  .record-title { font-family: 'Outfit', sans-serif; font-size: 17px; font-weight: 700; }
  .record-value { color: var(--text); font-family: 'Outfit', sans-serif; }
  .quiz-option { border-radius: 16px; padding: 14px 18px; font-size: 15px; background: var(--tile); border: 1px solid var(--border); }
  .quiz-option:hover { border-color: var(--border2); }
  .quiz-progress-fill { box-shadow: none; }
  .session-card { border-radius: 18px; padding: 14px 16px; }
  .session-type { color: var(--text3); font-size: 13px; }
  .news-card { border-radius: 22px; padding: 16px; }
  .news-img { border-radius: 14px; }
  .news-source { color: var(--text3); font-size: 12px; }
  .news-title { font-size: 17px; }
  .timeline-dot { box-shadow: none; }
  .timeline-change { border-radius: 14px; background: var(--tile); border: 1px solid var(--border); }
  .change-tag { border-radius: 999px; }
  .driver-media, .section-intro { box-shadow: none; }
  .predictor-slot, .predictor-driver-btn { border-radius: 14px; }
  .graph-bar-track, .graph-bar-fill { border-radius: 999px; box-shadow: none; }
  .strategy-track { border-radius: 10px; }
  .toast { border-radius: 999px; background: var(--text); color: var(--bg); border: none; font-family: 'Outfit', sans-serif; box-shadow: 0 12px 32px rgba(0,0,0,0.35); }
  .onboarding-overlay { background: rgba(0,0,0,0.62); backdrop-filter: blur(6px); }
  .onboarding-modal { border-radius: 28px; padding: 28px; }
  .onboarding-option { border-radius: 18px; background: var(--tile-2); border: 1px solid var(--border); }
  .bookmark-card { border-radius: 20px; }
  .compare-driver-select { border-radius: 14px; background: var(--tile); border: 1px solid var(--border); font-family: 'Outfit', sans-serif; }
  .rookie-card, .preview-team-card, .preview-race-card { border-radius: 22px; }
  .power-rank-row { border-radius: 16px; }
  .skeleton-card { border-radius: 22px; }
  .bookmark-btn { width: 38px; height: 38px; border-radius: 50%; background: var(--glass); border: 1px solid var(--border); display: grid; place-items: center; }

  /* ── Pit Wall: same tiles and type as the rest of the site ── */
  .pitwall-root {
    --pw-paper: var(--tile); --pw-paper-2: var(--tile-2); --pw-paper-3: var(--border2);
    --pw-ink: var(--text); --pw-ink-2: var(--text2); --pw-ink-3: var(--text3);
    --pw-rule: var(--border); --pw-carbon: #111114; --pw-carbon-2: #18181c; --pw-carbon-3: #222227;
    --pw-gold: #f5a623;
    background: transparent; font-family: 'Outfit', sans-serif; border-radius: 0; overflow: visible;
  }
  .pitwall-root * { font-family: 'Outfit', sans-serif !important; font-style: normal !important; }

  /* Pit Wall (tile layout) */
  .pw-status { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; font-size: 14px; color: var(--text3); margin: -8px 0 20px; }
  .live-chip { display: inline-flex; align-items: center; gap: 8px; padding: 5px 12px; border-radius: 999px; background: rgba(0,220,120,0.12); color: #2ee08f; font-weight: 600; }
  .live-chip i { width: 7px; height: 7px; border-radius: 50%; background: currentColor; animation: skelPulse 1.6s ease-in-out infinite; }
  .big-num { font-size: 56px; font-weight: 800; line-height: 1; letter-spacing: -0.02em; }
  .big-num span { font-size: 18px; font-weight: 500; color: var(--text3); letter-spacing: 0; }
  .pulse { display: grid; gap: 10px; }
  .pulse > div { display: grid; grid-template-columns: 1fr auto; gap: 2px 12px; padding: 12px 14px; border-radius: 16px; background: var(--tile-2); border-left: 4px solid var(--team); }
  .pulse em { grid-column: 1 / -1; font-style: normal; font-size: 13px; color: var(--text3); }
  .pulse b { font-size: 17px; }
  .pulse span { font-size: 14px; color: var(--text2); align-self: end; }
  .pw-cal { scrollbar-width: thin; scrollbar-color: var(--border2) transparent; }
  .pw-cal { display: flex; gap: 10px; overflow-x: auto; padding-bottom: 6px; scroll-snap-type: x proximity; }
  .pw-cal-round { flex: 0 0 150px; scroll-snap-align: start; display: flex; flex-direction: column; gap: 3px; padding: 12px 14px; border-radius: 16px; background: var(--tile-2); font-size: 13px; color: var(--text3); }
  .pw-cal-round b { font-size: 16px; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .pw-cal-round .r { font-size: 12px; }
  .pw-cal-round.done { opacity: 0.6; }
  .pw-cal-round.cancelled b { text-decoration: line-through; }
  .pw-cal-round.next { background: linear-gradient(160deg, #3a2406, #1f1405); color: #f5b041; opacity: 1; }
  .pw-cal-round.next b { color: #fff; }
  .list-row .gap { width: 44px; text-align: right; font-size: 13px; color: var(--text3); }
  .pw-news { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr)); gap: 12px; }
  .pw-news-card { display: flex; flex-direction: column; gap: 8px; padding: 10px; border-radius: 18px; background: var(--tile-2); color: var(--text); text-decoration: none; }
  .pw-news-card img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 12px; }
  .pw-news-card b { font-size: 15px; line-height: 1.35; padding: 0 4px; }
  .pw-news-card span { font-size: 13px; color: var(--text3); padding: 0 4px 4px; }
  .pw-news-card:hover { background: var(--border2); }

  .main table { background: var(--tile); border: 1px solid var(--border); border-radius: 20px; border-collapse: separate; border-spacing: 0; overflow: hidden; }
  .main table tbody tr:last-child td { border-bottom: none; }
  .main table td { border-bottom: 1px solid var(--border); }
  .main table tr { border-bottom: none !important; }
  .race-tile .chip { background: rgba(255,255,255,0.08); }

  /* Season review */
  .review-list { display: grid; gap: 10px; }
  .review-row { display: grid; grid-template-columns: 56px 1fr auto auto; align-items: center; gap: 18px; padding: 16px 20px; border-left: 4px solid var(--team); }
  .rv-pos { font-size: 30px; font-weight: 800; color: var(--text3); text-align: center; }
  .rv-pos.small { font-size: 18px; }
  .rv-name { font-size: 19px; font-weight: 700; }
  .rv-drivers { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 14px; color: var(--text3); margin-top: 3px; }
  .rv-drivers b { color: var(--text2); font-weight: 600; }
  .rv-stats { display: flex; gap: 8px; }
  .rv-stats span { display: flex; flex-direction: column; min-width: 70px; padding: 8px 12px; border-radius: 14px; background: var(--tile-2); font-size: 12px; color: var(--text3); }
  .rv-stats b { font-size: 20px; color: var(--text); }
  .rv-podium { display: flex; gap: 8px; flex-wrap: wrap; }
  .rv-podium span { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 999px; background: var(--tile-2); font-size: 14px; font-weight: 600; }
  .rv-podium em { font-style: normal; font-weight: 400; color: var(--text3); }
  .rv-podium i { width: 8px; height: 8px; border-radius: 50%; }
  .rv-call { font-size: 13px; font-weight: 600; padding: 6px 12px; border-radius: 999px; white-space: nowrap; }
  .rv-call.up { background: rgba(46,224,143,0.14); color: #2ee08f; }
  .rv-call.down { background: rgba(255,90,110,0.14); color: #ff6b7d; }
  .rv-call.same { background: var(--tile-2); color: var(--text2); }
  @media (max-width: 860px) {
    .review-row { grid-template-columns: 40px 1fr; }
    .rv-stats, .rv-podium, .rv-call { grid-column: 2; justify-self: start; }
  }

  /* Flag emoji for Windows: a font that only covers regional-indicator flags,
     merged into the Outfit family by unicode-range, so every existing flag on
     the site renders as a flag instead of two letters. Twemoji (CC-BY 4.0)
     packaged by talkjs/country-flag-emoji-polyfill (MIT). */
  @font-face {
    font-family: 'Outfit';
    src: url('https://cdn.jsdelivr.net/npm/country-flag-emoji-polyfill@0.1/dist/TwemojiCountryFlags.woff2') format('woff2');
    unicode-range: U+1F1E6-1F1FF, U+1F3F4, U+E0062-E0063, U+E0065, U+E0067, U+E006C, U+E006E, U+E0073-E0074, U+E0077, U+E007F;
    font-weight: 100 900;
    font-display: swap;
  }

`;


const TEAMS_2025 = [
  { id: "redbull", name: "Oracle Red Bull Racing", base: "Milton Keynes, UK", color: "#3671C6", engine: "Honda RBPT", tp: "Christian Horner", founded: 2005, championships: "6 Constructors", drivers: ["Max Verstappen", "Liam Lawson"], desc: "Still the benchmark, built around Verstappen. Lawson replaces Perez for 2025 after Checo's poor end to 2024. The Horner controversies continue but results keep coming. Honda RBPT remains one of the best power units on the grid.", engineNote: "Honda RBPT – Honda's works-level unit built exclusively for Red Bull. Returned in 2019 and together they've dominated since 2022." },
  { id: "mercedes", name: "Mercedes-AMG Petronas", base: "Brackley, UK", color: "#27F4D2", engine: "Mercedes", tp: "Toto Wolff", founded: 2010, championships: "8 Constructors (2014–2021)", drivers: ["George Russell", "Kimi Antonelli"], desc: "The post-Hamilton era begins. 18-year-old Andrea Kimi Antonelli steps up from F2 — one of the youngest Mercedes debutants ever. Russell leads. Wolff is rebuilding for a new generation and the 2026 regulations.", engineNote: "Mercedes PU — Supplies McLaren, Williams and Aston Martin as customer teams. Expected to be strong for 2026." },
  { id: "ferrari", name: "Scuderia Ferrari", base: "Maranello, Italy", color: "#E8002D", engine: "Ferrari", tp: "Frédéric Vasseur", founded: 1950, championships: "16 Constructors (last: 2008)", drivers: ["Charles Leclerc", "Lewis Hamilton"], desc: "THE story of 2025. Hamilton joins Ferrari — the most iconic pairing in years. Leclerc is the established lead but Hamilton demands equal treatment. Vasseur has to manage two world champions. The Tifosi are electric.", engineNote: "Ferrari power unit — Works engine. Also supplied to Haas. Sauber drops Ferrari for Audi from 2026." },
  { id: "mclaren", name: "McLaren F1 Team", base: "Woking, UK", color: "#FF8000", engine: "Mercedes", tp: "Andrea Stella", founded: 1966, championships: "8 Constructors (last: 1998)", drivers: ["Lando Norris", "Oscar Piastri"], desc: "The hungriest team on the grid. Norris pushed Verstappen hard in 2024, Piastri won races too. McLaren enter 2025 as genuine title favourites. Stella is quietly one of the best team principals in the paddock.", engineNote: "Mercedes-supplied — Switched from Renault in 2021. This switch coincided directly with their resurgence to the front." },
  { id: "astonmartin", name: "Aston Martin Aramco", base: "Silverstone, UK", color: "#229971", engine: "Mercedes", tp: "Andy Cowell", founded: 2021, championships: "0", drivers: ["Fernando Alonso", "Lance Stroll"], desc: "Mike Krack replaced by Andy Cowell (ex-Mercedes HPP engine boss) — a massive appointment. Alonso stays, still hunting at 43. 2023 pace hasn't fully returned but the ambition with their new factory is enormous.", engineNote: "Mercedes-supplied customer team." },
  { id: "alpine", name: "BWT Alpine F1 Team", base: "Enstone, UK", color: "#0093CC", engine: "Renault (Alpine)", tp: "Oliver Oakes", founded: 2021, championships: "0", drivers: ["Pierre Gasly", "Jack Doohan"], desc: "Ocon exits, Australian rookie Jack Doohan joins. Alpine are in deep transition — the Renault engine is the weakest on the grid and switching to Mercedes from 2026. Gasly is the experienced anchor in a rebuild year.", engineNote: "Renault/Alpine — Sole works Renault unit. Consistently least powerful engine on the grid. Switching to Mercedes for 2026." },
  { id: "williams", name: "Williams Racing", base: "Grove, UK", color: "#64C4FF", engine: "Mercedes", tp: "James Vowles", founded: 1977, championships: "9 Constructors (last: 1997)", drivers: ["Alexander Albon", "Carlos Sainz"], desc: "Massive signing — Sainz joins Albon after being dropped by Ferrari. One of the most experienced midfield pairings on the grid. Vowles is doing an excellent rebuild. If the car takes a step forward, Williams could be surprise packages.", engineNote: "Mercedes-supplied — using Mercedes engines since 2014." },
  { id: "haas", name: "MoneyGram Haas F1 Team", base: "Kannapolis, USA", color: "#B6BABD", engine: "Ferrari", tp: "Ayao Komatsu", founded: 2016, championships: "0", drivers: ["Esteban Ocon", "Oliver Bearman"], desc: "Ocon arrives from Alpine. British teen Oliver Bearman gets his full-time seat after stunning stand-in appearances in 2024. Young, punchy lineup. Komatsu continuing the rebuild after Steiner's departure.", engineNote: "Ferrari-supplied — Full customer of Ferrari's power unit and many technical components." },
  { id: "rb", name: "Visa Cash App RB (VCARB)", base: "Faenza, Italy", color: "#6692FF", engine: "Honda RBPT", tp: "Laurent Mekies", founded: 2006, championships: "0", drivers: ["Yuki Tsunoda", "Isack Hadjar"], desc: "Ricciardo is out, Lawson promoted to Red Bull. French-Algerian rookie Isack Hadjar joins Tsunoda. Red Bull's traditional proving ground. Tsunoda finally gets recognition as the clear team leader after being overlooked for the senior seat.", engineNote: "Honda RBPT — Same power unit as Red Bull Racing." },
  { id: "sauber", name: "Stake F1 Kick Sauber", base: "Hinwil, Switzerland", color: "#52E252", engine: "Ferrari", tp: "Mattia Binotto", founded: 1993, championships: "0", drivers: ["Nico Hülkenberg", "Gabriel Bortoleto"], desc: "Full reset. Bottas and Zhou out. Hülkenberg leads alongside Brazilian rookie Bortoleto. Critically, ex-Ferrari TP Mattia Binotto takes over to prepare for the Audi era from 2026. A team in serious transformation.", engineNote: "Ferrari-supplied (final year 2025) — Switching to Audi's brand new F1 power unit in 2026." },
];

const TEAMS_2026 = [
  { id: "redbull", name: "Oracle Red Bull Racing", base: "Milton Keynes, UK", color: "#3671C6", engine: "Ford RBPT (NEW)", tp: "Laurent Mekies", founded: 2005, championships: "6 Constructors", drivers: ["Max Verstappen", "Isack Hadjar"], desc: "Red Bull parts ways with Honda and moves to a Ford partnership for 2026. The RBPT unit carries Ford branding. Verstappen stays on his mega contract. Hadjar earns his promotion after impressing at Racing Bulls — the seat Tsunoda was overlooked for.", engineNote: "Ford RBPT — Red Bull Powertrains builds the unit in-house with Ford as commercial partner. 2026 has entirely new engine regs (550kw, ~50% electrical power)." },
  { id: "mercedes", name: "Mercedes-AMG Petronas", base: "Brackley, UK", color: "#27F4D2", engine: "Mercedes (new regs)", tp: "Toto Wolff", founded: 2010, championships: "8 Constructors (2014–2021)", drivers: ["George Russell", "Kimi Antonelli"], desc: "Mercedes dominated the last major regulation change in 2014. Wolff is hoping history repeats in 2026. Russell and the rapidly-developing Antonelli carry their hopes into a new era.", engineNote: "Mercedes 2026 PU — Completely redesigned. ~50% electric power requirement. Mercedes expected to be very strong." },
  { id: "ferrari", name: "Scuderia Ferrari", base: "Maranello, Italy", color: "#E8002D", engine: "Ferrari (new regs)", tp: "Frédéric Vasseur", founded: 1950, championships: "16 Constructors (last: 2008)", drivers: ["Charles Leclerc", "Lewis Hamilton"], desc: "Hamilton and Leclerc continue into the new era. Ferrari's Maranello factory has invested massively in the 2026 power unit. The dream: Hamilton finally wins his 8th title in red.", engineNote: "Ferrari 2026 PU — Redesigned from ground up. Also supplied to Haas. Sauber switches to Audi." },
  { id: "mclaren", name: "McLaren F1 Team", base: "Woking, UK", color: "#FF8000", engine: "Mercedes (new regs)", tp: "Andrea Stella", founded: 1966, championships: "8 Constructors (last: 1998)", drivers: ["Lando Norris", "Oscar Piastri"], desc: "McLaren enter 2026 as title favourites. Their chassis expertise plus Mercedes' expected strong 2026 unit makes them dangerous. Norris and Piastri continue — the best young pairing in F1.", engineNote: "Mercedes-supplied 2026 unit." },
  { id: "astonmartin", name: "Aston Martin Aramco", base: "Silverstone, UK", color: "#229971", engine: "Honda (works)", tp: "Adrian Newey*", founded: 2021, championships: "0", drivers: ["Fernando Alonso", "Lance Stroll"], desc: "The biggest story of early 2026 — and not in a good way. Zero points from two races. Honda missed their power targets, and the car vibrates so severely that Newey himself warned of 'permanent nerve damage' for drivers. Newey is widely reported to be stepping down as TP to focus purely on redesigning the AMR26. Jonathan Wheatley — who recently moved from Red Bull to Audi — is reportedly set to replace him as TP. Everything is in flux. Alonso's last shot at glory is in serious jeopardy.", engineNote: "Honda works PU — Honda's exclusive works partner from 2026. However Honda reportedly missed their power targets for the season opener. * Newey stepping down as TP is widely reported but officially unconfirmed as of March 2026. Aston Martin's official line: 'Adrian Newey continues to lead the team.'" },
  { id: "alpine", name: "Alpine F1 Team", base: "Enstone, UK", color: "#0093CC", engine: "Mercedes (new regs)", tp: "Oliver Oakes", founded: 2021, championships: "0", drivers: ["Pierre Gasly", "Franco Colapinto"], desc: "Alpine ditches their own Renault engine and becomes a Mercedes customer — effectively admitting the Renault unit wasn't good enough. Doohan was dropped mid-2025; Colapinto, who impressed at Williams in 2024, takes the seat. A huge strategic shift for the French manufacturer.", engineNote: "Switches to Mercedes power in 2026 — the biggest change in the team's history." },
  { id: "williams", name: "Williams Racing", base: "Grove, UK", color: "#64C4FF", engine: "Mercedes (new regs)", tp: "James Vowles", founded: 1977, championships: "9 Constructors (last: 1997)", drivers: ["Alexander Albon", "Carlos Sainz"], desc: "The regulation reset gives Williams a clean slate. If Mercedes hit the ground running in 2026, Williams could genuinely challenge the top teams. Vowles' rebuild enters its most exciting chapter yet.", engineNote: "Mercedes-supplied — continuing relationship into new regulations." },
  { id: "haas", name: "MoneyGram Haas F1 Team", base: "Kannapolis, USA", color: "#B6BABD", engine: "Ferrari (new regs)", tp: "Ayao Komatsu", founded: 2016, championships: "0", drivers: ["Esteban Ocon", "Oliver Bearman"], desc: "Continue as Ferrari customers into 2026. Bearman is Ferrari-backed — keeping the pipeline intact. New regulations give everyone a chance to surprise.", engineNote: "Ferrari-supplied 2026 unit." },
  { id: "rb", name: "Racing Bulls (VCARB)", base: "Faenza, Italy", color: "#6692FF", engine: "Ford RBPT (NEW)", tp: "Alan Permane", founded: 2006, championships: "0", drivers: ["Liam Lawson", "Arvid Lindblad"], desc: "Switches to the Ford RBPT unit alongside Red Bull. Lawson returns to Racing Bulls after his difficult stint at Red Bull, and leads the team alongside 18-year-old rookie Arvid Lindblad. Mekies' promotion to Red Bull brings Alan Permane in as new TP.", engineNote: "Ford RBPT — same new unit as Red Bull Racing." },
  { id: "audi", name: "Audi F1 Team (née Sauber)", base: "Hinwil, Switzerland", color: "#BB0A21", engine: "Audi (works, BRAND NEW)", tp: "Mattia Binotto", founded: 1993, championships: "0", drivers: ["Nico Hülkenberg", "Gabriel Bortoleto"], desc: "THE story of 2026. Audi officially becomes an F1 constructor — the first new works manufacturer in over a decade. The Sauber team is rebranded as Audi F1. Binotto leads. Jonathan Wheatley — who joined from Red Bull last May as sporting director — is reportedly departing 'for personal reasons', with Aston Martin said to be his destination. Despite the early turbulence, the long-term Audi project remains enormous.", engineNote: "Audi works PU — built from scratch for 2026 regulations. Audi have huge resources but zero F1 engine experience. Unknown quantity, enormous potential." },
  { id: "cadillac", name: "Cadillac F1 Team", base: "Fishers, Indiana, USA / Silverstone, UK", color: "#CC0000", engine: "Ferrari (→ GM/Cadillac 2029)", tp: "Graeme Lowdon", founded: 2026, championships: "0", drivers: ["Valtteri Bottas", "Sergio Perez"], desc: "The American dream arrives. F1's 11th team — the first brand new constructor since Haas in 2016. Backed by General Motors and TWG Motorsports. Both drivers sat out 2025: Bottas after leaving Sauber, Perez after Red Bull. Combined experience of 500+ grands prix. Realistic goal for 2026 is simply reliability and staying inside the 107% rule. Zhou Guanyu is reserve driver, Colton Herta is test driver while racing in F2.", engineNote: "Ferrari-supplied until 2029, when GM begins manufacturing their own F1 power unit in Charlotte, North Carolina. Cadillac will then become a full works manufacturer — a huge long-term commitment from General Motors." },
];

const DRIVERS_2025 = [
  { id: "max", number: 1, name: "Max Verstappen", country: "🇳🇱 Netherlands", team: "Red Bull Racing", teamColor: "#3671C6", championships: 4, wins: "62+", poles: "42+", skill: 99, racecraft: 99, consistency: 97, media: 75, desc: "Four-time world champion. The benchmark of the current era. Even with McLaren pushing hard in 2024, Verstappen willed Red Bull to a fourth title. Blunt, no-nonsense, not interested in the celebrity side of F1.", mediaNote: "Polarising — dominant and direct. Purists' champion. Not a social media personality.", seasons: "2015–present" },
  { id: "hamilton", number: 44, name: "Lewis Hamilton", country: "🇬🇧 United Kingdom", team: "Ferrari", teamColor: "#E8002D", championships: 7, wins: "103", poles: "104", skill: 97, racecraft: 96, consistency: 95, media: 99, desc: "Most decorated driver in history joins Ferrari in 2025. Seeking an unprecedented 8th championship. Cultural icon beyond sport — fashion, music, activism. His presence electrifies Ferrari and the whole paddock.", mediaNote: "Global superstar. Fashion, music, activism. The most recognisable face in motorsport.", seasons: "2007–present" },
  { id: "leclerc", number: 16, name: "Charles Leclerc", country: "🇲🇨 Monaco", team: "Ferrari", teamColor: "#E8002D", championships: 0, wins: "8", poles: "24+", skill: 95, racecraft: 90, consistency: 86, media: 90, desc: "Ferrari's established lead driver now shares the spotlight with Hamilton. The fascinating intra-team dynamic will define 2025. Blindingly fast in qualifying — possibly the best single lap on the grid.", mediaNote: "Hugely popular — genuine, funny, plays piano, very fan-connected.", seasons: "2018–present" },
  { id: "norris", number: 4, name: "Lando Norris", country: "🇬🇧 United Kingdom", team: "McLaren", teamColor: "#FF8000", championships: 0, wins: "6+", poles: "8+", skill: 93, racecraft: 92, consistency: 90, media: 97, desc: "McLaren's title hope. Pushed Verstappen to the limit in 2024 and enters 2025 as a genuine favourite. Hilarious off-track, devastating on it. The most beloved driver by the new generation of fans.", mediaNote: "Social media king. Gaming streams, memes, every young fan's favourite.", seasons: "2019–present" },
  { id: "piastri", number: 81, name: "Oscar Piastri", country: "🇦🇺 Australia", team: "McLaren", teamColor: "#FF8000", championships: 0, wins: "4+", poles: "4+", skill: 92, racecraft: 90, consistency: 91, media: 73, desc: "Quiet, cold, devastatingly fast. Won grand prix in just his second season. The most mature young driver since Verstappen. McLaren have two legitimate title threats — a dream situation.", mediaNote: "Understated dry humour. Lets the driving do the talking.", seasons: "2023–present" },
  { id: "russell", number: 63, name: "George Russell", country: "🇬🇧 United Kingdom", team: "Mercedes", teamColor: "#27F4D2", championships: 0, wins: "3+", poles: "5+", skill: 91, racecraft: 88, consistency: 92, media: 82, desc: "'Mr Saturday' for his qualifying brilliance. Now leads Mercedes in the post-Hamilton era. Polished, professional, GPDA director. 2025 is his real chance to step out of Hamilton's shadow permanently.", mediaNote: "Professional, diplomatic. Deeply respected across the paddock.", seasons: "2019–present" },
  { id: "antonelli", number: 12, name: "Kimi Antonelli", country: "🇮🇹 Italy", team: "Mercedes", teamColor: "#27F4D2", championships: 0, wins: "0", poles: "0", skill: 84, racecraft: 82, consistency: 80, media: 78, desc: "18-year-old Italian prodigy. Mercedes' chosen one. Crashed on his FP1 debut in 2024 but the speed is undeniable. Carries enormous expectations as a potential next Schumacher for Italian fans.", mediaNote: "Huge hype in Italy. Very young but handles pressure with maturity.", seasons: "2025–present" },
  { id: "alonso", number: 14, name: "Fernando Alonso", country: "🇪🇸 Spain", team: "Aston Martin", teamColor: "#229971", championships: 2, wins: "32", poles: "22", skill: 94, racecraft: 97, consistency: 92, media: 85, desc: "Still here at 43. Refuses to retire. Aston Martin hasn't matched 2023 pace but Alonso extracts the maximum every single weekend. A legend who is physically still one of the best on the grid.", mediaNote: "'El Plan.' Enigmatic social presence. The internet loves his longevity.", seasons: "2001–2018, 2021–present" },
  { id: "sainz", number: 55, name: "Carlos Sainz", country: "🇪🇸 Spain", team: "Williams", teamColor: "#64C4FF", championships: 0, wins: "4+", poles: "6+", skill: 90, racecraft: 89, consistency: 93, media: 86, desc: "Dropped by Ferrari despite a brilliant 2024 — one of the most shocking decisions in recent memory. Joined Williams to lead their revival. Too good to be in the midfield for long.", mediaNote: "Cool, popular. Motivated and hungry to prove Ferrari made a mistake.", seasons: "2015–present" },
  { id: "albon", number: 23, name: "Alexander Albon", country: "🇹🇭 Thailand", team: "Williams", teamColor: "#64C4FF", championships: 0, wins: "0", poles: "0", skill: 86, racecraft: 85, consistency: 87, media: 83, desc: "Maximises every result in a slower car. With Sainz alongside, Williams could be genuine points scorers. A comeback story everyone in the paddock respects.", mediaNote: "Genuine, great content creator. Huge Southeast Asian fanbase.", seasons: "2019–2020, 2022–present" },
  { id: "lawson", number: 30, name: "Liam Lawson", country: "🇳🇿 New Zealand", team: "Racing Bulls", teamColor: "#6692FF", championships: 0, wins: "0", poles: "0", skill: 85, racecraft: 84, consistency: 83, media: 70, desc: "A whirlwind 2025 — promoted to Red Bull but demoted after just 2 races. Returned to Racing Bulls alongside Hadjar for the rest of the year. For 2026 he stays at Racing Bulls as team leader alongside rookie Lindblad — a chance to rebuild and prove himself.", mediaNote: "Calm, grounded. New Zealand fans very proud. Still building his profile.", seasons: "2024–present" },
  { id: "tsunoda", number: 22, name: "Yuki Tsunoda", country: "🇯🇵 Japan", team: "dropped (2026)", teamColor: "#555566", championships: 0, wins: "0", poles: "0", skill: 84, racecraft: 83, consistency: 81, media: 82, desc: "Finally got his Red Bull call-up mid-2025 after Lawson was demoted, but couldn't hold onto the seat. Hadjar earned the promotion for 2026, leaving Tsunoda without a drive after five years in the Red Bull system. An emotional end to a long chapter.", mediaNote: "Viral radio moments, loved in Japan, strong internet following.", seasons: "2021–2025" },
  { id: "gasly", number: 10, name: "Pierre Gasly", country: "🇫🇷 France", team: "Alpine", teamColor: "#0093CC", championships: 0, wins: "1", poles: "1", skill: 85, racecraft: 83, consistency: 84, media: 80, desc: "Senior head at Alpine through their engine transition. His Monza 2020 win remains one of the most emotional moments in recent F1 memory. A rollercoaster career that keeps delivering.", mediaNote: "Popular in France. His Monza 2020 celebration is legendary.", seasons: "2017–present" },
  { id: "ocon", number: 31, name: "Esteban Ocon", country: "🇫🇷 France", team: "Haas", teamColor: "#B6BABD", championships: 0, wins: "1", poles: "0", skill: 83, racecraft: 80, consistency: 83, media: 72, desc: "Left Alpine for Haas. Fresh environment might unlock him. Solid operator who perhaps never found the perfect team. His 2021 Hungarian win showed what he can do.", mediaNote: "Lower media profile. The Alonso feud era was very entertaining for fans.", seasons: "2016–present" },
  { id: "bearman", number: 87, name: "Oliver Bearman", country: "🇬🇧 United Kingdom", team: "Haas", teamColor: "#B6BABD", championships: 0, wins: "0", poles: "0", skill: 83, racecraft: 81, consistency: 80, media: 78, desc: "British teenager who stunned F1 with P7 on debut at Ferrari in 2024 as a last-minute stand-in. Ferrari-backed. Gets his full seat aged 19. One of the most hyped young talents in years.", mediaNote: "British media darling. Remarkably calm under pressure. Ferrari's future?", seasons: "2025–present" },
  { id: "doohan", number: 7, name: "Jack Doohan", country: "🇦🇺 Australia", team: "dropped (2026)", teamColor: "#555566", championships: 0, wins: "0", poles: "0", skill: 80, racecraft: 79, consistency: 79, media: 68, desc: "Son of motorcycle legend Mick Doohan. Dropped by Alpine mid-2025 after a difficult debut season — Colapinto took his seat. Has the pedigree but the opportunity came too soon in a team in deep transition.", mediaNote: "Famous surname. Australia is watching. Likely to return in future if a seat opens.", seasons: "2025" },
  { id: "hadjar", number: 6, name: "Isack Hadjar", country: "🇫🇷 France", team: "Red Bull Racing", teamColor: "#3671C6", championships: 0, wins: "0", poles: "0", skill: 82, racecraft: 81, consistency: 80, media: 67, desc: "Earned his Red Bull promotion after a strong debut season at Racing Bulls in 2025. The French-Algerian talent becomes Verstappen's new teammate — the most scrutinised seat in F1.", mediaNote: "Big in France and Algeria. Still establishing his F1 personality.", seasons: "2025–present" },
  { id: "lindblad", number: 8, name: "Arvid Lindblad", country: "🇬🇧 United Kingdom", team: "Racing Bulls", teamColor: "#6692FF", championships: 0, wins: "0", poles: "0", skill: 80, racecraft: 79, consistency: 78, media: 65, desc: "18-year-old British-Swedish Red Bull junior making his F1 debut after Hadjar's promotion to the senior team. Dominated the junior categories and is widely regarded as one of the most exciting young talents in the pipeline.", mediaNote: "Quietly confident. Growing profile in the UK and Sweden. One to watch.", seasons: "2026–present" },
  { id: "bortoleto", number: 5, name: "Gabriel Bortoleto", country: "🇧🇷 Brazil", team: "Audi F1", teamColor: "#BB0A21", championships: 0, wins: "0", poles: "0", skill: 82, racecraft: 81, consistency: 80, media: 74, desc: "Won F3 and F2 in consecutive seasons — a rare achievement. Brazil's first full-time F1 driver in years. Joins Sauber as they transform into Audi. McLaren junior released to make his debut.", mediaNote: "Brazil is excited. Carries the weight of a nation. Fresh, likeable personality.", seasons: "2025–present" },
  { id: "hulkenberg", number: 27, name: "Nico Hülkenberg", country: "🇩🇪 Germany", team: "Audi F1", teamColor: "#BB0A21", championships: 0, wins: "0", poles: "1", skill: 86, racecraft: 85, consistency: 87, media: 75, desc: "Out of F1 for 3 years, came back as a substitute, earned a full seat, now leads the team becoming Audi. The most important role of his career. One of the cleanest racers on the grid.", mediaNote: "Dry German wit. Respected everywhere. The Audi chapter is his biggest yet.", seasons: "2010–2019, 2023–present" },
  { id: "stroll", number: 18, name: "Lance Stroll", country: "🇨🇦 Canada", team: "Aston Martin", teamColor: "#229971", championships: 0, wins: "0", poles: "1", skill: 78, racecraft: 76, consistency: 78, media: 65, desc: "Son of team owner Lawrence Stroll, which guarantees his seat. More capable than his pay-driver tag suggests — 3 podiums and a pole. Often outpaced by teammates but capable in the wet.", mediaNote: "Criticism follows him because of his father's ownership. Occasionally brilliant, frequently below his teammate.", seasons: "2017–present" },
  { id: "colapinto", number: 43, name: "Franco Colapinto", country: "🇦🇷 Argentina", team: "Alpine", teamColor: "#0093CC", championships: 0, wins: "0", poles: "0", skill: 83, racecraft: 84, consistency: 80, media: 85, desc: "Burst onto the F1 scene in 8 substitute races at Williams in 2024, impressing everyone with raw speed and fearlessness. Argentina went wild. Alpine signed him for 2026 after Doohan was dropped mid-2025. A full season is the real test.", mediaNote: "Argentina's first F1 driver in years — national hero. Electric personality, massive Latin American fanbase.", seasons: "2024, 2026–present" },
  { id: "bottas_cadillac", number: 77, name: "Valtteri Bottas", country: "🇫🇮 Finland", team: "Cadillac (2026)", teamColor: "#CC0000", championships: 0, wins: "10", poles: "20", skill: 85, racecraft: 83, consistency: 85, media: 78, desc: "Sat out 2025 as Mercedes reserve after leaving Sauber. Returns to the grid with brand new team Cadillac for 2026. Brings 500+ race starts and invaluable experience to help build a team from scratch. Delighted to be racing again.", mediaNote: "Famous for witty, blunt social media. 'To whom it may concern' energy. Beloved for authenticity.", seasons: "2013–2024, 2026–present" },
  { id: "perez_cadillac", number: 11, name: "Sergio Perez", country: "🇲🇽 Mexico", team: "Cadillac (2026)", teamColor: "#CC0000", championships: 0, wins: "13", poles: "3", skill: 84, racecraft: 85, consistency: 78, media: 80, desc: "Released by Red Bull after 2024, sat out 2025, now returns with Cadillac. The 'Minister of Defence' brings 280+ race starts to a new team that desperately needs his experience. Mexico will be watching closely.", mediaNote: "National hero in Mexico. The Interlagos Checo chants are legendary. Huge Latin American fanbase.", seasons: "2011–2024, 2026–present" },
];

const DRIVER_HISTORY = [
  { year: "2018–2019", title: "The Vettel vs Hamilton Era", context: "Ferrari vs Mercedes battle. Vettel led 2018 before cracking under pressure.", changes: [
    { team: "Red Bull", out: "Daniel Ricciardo", in: "Pierre Gasly", reason: "Ricciardo shocked everyone by leaving for Renault — a massive pay deal and desire for change after years in Verstappen's shadow." },
    { team: "Red Bull (mid-2019)", out: "Pierre Gasly", in: "Alex Albon", reason: "Gasly catastrophically underperformed next to Verstappen. Demoted mid-season — one of F1's most brutal and sudden swaps." },
  ]},
  { year: "2020", title: "Hamilton's Record 7th Title", context: "COVID-shortened season. Hamilton equalled Schumacher's record. Red Bull began planning life after Albon.", changes: [
    { team: "Red Bull (end of season)", out: "Alex Albon", in: "Sergio Perez (2021)", reason: "Albon couldn't close the gap to Verstappen. Red Bull needed a race-winning #2. Albon rebuilt brilliantly at Williams." },
  ]},
  { year: "2021", title: "The Greatest Season Ever?", context: "Verstappen vs Hamilton went to the final lap of the final race. Controversial safety car call decided the title by one point.", changes: [
    { team: "Mercedes", out: "Valtteri Bottas", in: "George Russell (2022)", reason: "After 5 loyal seasons as Hamilton's wingman, Mercedes promoted Russell. Bottas moved to Alfa Romeo with dignity." },
    { team: "McLaren", out: "Carlos Sainz", in: "Daniel Ricciardo", reason: "Sainz went to Ferrari. Ricciardo came to McLaren hoping for a revival — the pace never came." },
  ]},
  { year: "2022", title: "New Era — Ground Effect Rules", context: "Biggest regulation change in decades. Red Bull and Ferrari surged. Mercedes was suddenly off the pace.", changes: [
    { team: "Ferrari", out: "Sebastian Vettel (retired)", in: "Carlos Sainz", reason: "Vettel retired citing environmental concerns and family time. A 4x champion bowing out gracefully." },
    { team: "Alpine", out: "Esteban Ocon (kept)", in: "Fernando Alonso", reason: "Alonso returned to the team he won both titles with. Aston Martin then lured him away for 2023." },
  ]},
  { year: "2023", title: "Verstappen Steamroller", context: "Red Bull won 21 of 22 races. Every record fell. McLaren emerged as the best of the rest by year's end.", changes: [
    { team: "Aston Martin", out: "(new signing)", in: "Fernando Alonso", reason: "Alonso left Alpine after they mishandled contract talks. Aston Martin swooped — he repaid them with 8 podiums." },
    { team: "AlphaTauri", out: "Nyck de Vries", in: "Daniel Ricciardo (mid-season)", reason: "De Vries was a disaster — dropped after 10 races. Ricciardo returned but couldn't match Tsunoda's pace." },
  ]},
  { year: "2024", title: "The Bombshells Drop", context: "McLaren pushed Verstappen to the limit. Then the off-season announcements sent shockwaves through the whole sport.", changes: [
    { team: "Ferrari", out: "Carlos Sainz", in: "Lewis Hamilton (2025)", reason: "THE biggest transfer in F1 history. Ferrari signed Hamilton despite Sainz having a brilliant season. Sainz was devastated." },
    { team: "Red Bull", out: "Sergio Perez", in: "Liam Lawson (2025)", reason: "Perez released after pace fell too far behind Verstappen. Controversial call to promote Lawson over Tsunoda." },
    { team: "Mercedes", out: "Lewis Hamilton", in: "Kimi Antonelli (2025)", reason: "After Hamilton's shock Ferrari move, Mercedes turned to 18-year-old Italian prodigy Antonelli. Enormous faith in the next generation." },
    { team: "Williams", out: "Logan Sargeant", in: "Franco Colapinto (mid-2024) → Carlos Sainz (2025)", reason: "Sargeant dropped mid-season. Colapinto impressed. Then Sainz chose Williams for 2025 — a transformative signing." },
  ]},
  { year: "2025", title: "New Faces, Pre-Audi Era", context: "Four rookies on the grid. Hamilton in red. Audi looming for 2026. The biggest driver shuffle in years.", changes: [
    { team: "Sauber", out: "Bottas & Zhou", in: "Hülkenberg & Bortoleto", reason: "Full reset as Sauber prepares to become Audi. Binotto brought in as TP to lead the transformation." },
    { team: "Haas", out: "Kevin Magnussen", in: "Oliver Bearman", reason: "Magnussen let go after years of solid service. Bearman, 19, earned his seat through stunning substitute performances in 2024." },
    { team: "Alpine", out: "Esteban Ocon", in: "Jack Doohan", reason: "Ocon moved to Haas. Doohan steps up from the Alpine junior programme for his debut year." },
    { team: "RB / VCARB", out: "Ricciardo / Lawson (promoted)", in: "Isack Hadjar", reason: "Lawson promoted to Red Bull. Hadjar, Red Bull's top junior, fills the seat alongside Tsunoda." },
  ]},
  { year: "2026", title: "The New Era — A Brand New Grid", context: "The biggest regulation reset in F1 history brings sweeping changes to the driver market too. Two entirely new teams join the grid, a legendary champion switches teams again, and several long-serving drivers lose their seats. F1 has 22 seats for the first time ever.", changes: [
    { team: "Cadillac F1 (NEW)", out: "N/A — brand new team", in: "Valtteri Bottas & Sergio Perez", reason: "F1's 11th team makes its debut. Both Bottas and Perez sat out 2025 after losing their seats. Cadillac signed them for their combined 530+ race starts of experience — exactly what a new team needs." },
    { team: "Audi F1 (née Sauber)", out: "Hülkenberg & Bortoleto (retained)", in: "Hülkenberg & Bortoleto (same drivers)", reason: "No change — Audi decided continuity was more valuable than disruption in their first year as a works constructor. The team simply rebrands from Sauber to Audi." },
    { team: "Alpine", out: "Jack Doohan", in: "Franco Colapinto", reason: "Doohan was dropped mid-2025 after struggling for results. Colapinto, who impressed as a Williams stand-in in 2024, takes the seat. A brutal but unsurprising call from Alpine." },
    { team: "Red Bull Racing", out: "Liam Lawson", in: "Isack Hadjar", reason: "Lawson was dropped after failing to match Verstappen's pace in 2025. Hadjar, who impressed at Racing Bulls alongside Tsunoda, earns the promotion — the seat Tsunoda was controversially overlooked for in 2024." },
    { team: "Aston Martin", out: "Lance Stroll & Fernando Alonso", in: "Lance Stroll & Fernando Alonso (retained)", reason: "Alonso, now 44, keeps racing — defying all expectations once again. Stroll stays by virtue of his father owning the team. Aston Martin continues with Honda power units into the 2026 era." },
    { team: "Racing Bulls", out: "Isack Hadjar (promoted) & Yuki Tsunoda (dropped)", in: "Liam Lawson & Arvid Lindblad", reason: "Hadjar's promotion to Red Bull and Tsunoda's exit from the Red Bull system clears both seats. Lawson returns to Racing Bulls as the experienced head alongside 18-year-old rookie Arvid Lindblad. Alan Permane takes over as TP after Mekies' promotion to Red Bull." },
    { team: "Haas", out: "Esteban Ocon", in: "Esteban Ocon & Oliver Bearman (retained)", reason: "No change to the Haas lineup. Ocon and Bearman continue into the new regulations. A stable environment heading into the 2026 reset." },
    { team: "Williams", out: "Alexander Albon & Carlos Sainz (retained)", in: "Alexander Albon & Carlos Sainz (retained)", reason: "Both drivers stay. Sainz remains at Williams to continue their rebuild into the new era. Albon, whose contract was extended, is a key part of the team's long-term culture." },
  ]},
];

const CHAMPIONSHIP_HISTORY = [
  { year: 2018, driver: "Lewis Hamilton 🇬🇧", team2: "Mercedes" },
  { year: 2019, driver: "Lewis Hamilton 🇬🇧", team2: "Mercedes" },
  { year: 2020, driver: "Lewis Hamilton 🇬🇧", team2: "Mercedes" },
  { year: 2021, driver: "Max Verstappen 🇳🇱", team2: "Mercedes" },
  { year: 2022, driver: "Max Verstappen 🇳🇱", team2: "Red Bull Racing" },
  { year: 2023, driver: "Max Verstappen 🇳🇱", team2: "Red Bull Racing" },
  { year: 2024, driver: "Max Verstappen 🇳🇱", team2: "McLaren" },
];

const POINTS_DATA = [
  { pos: 1, points: 25 }, { pos: 2, points: 18 }, { pos: 3, points: 15 },
  { pos: 4, points: 12 }, { pos: 5, points: 10 }, { pos: 6, points: 8 },
  { pos: 7, points: 6 },  { pos: 8, points: 4 },  { pos: 9, points: 2 },
  { pos: 10, points: 1 },
];

// ─── REUSABLE UI HELPERS ─────────────────────────────────────────────────────

function SectionHeader({ title, accent, group, intro, icon }) {
  return (
    <div>
      <div className="breadcrumb">
        <span>{group}</span>
        <span className="breadcrumb-sep">›</span>
        <span className="breadcrumb-current">{title.replace(/<[^>]+>/g, '')} {accent}</span>
      </div>
      <div className="section-title">{title} <span>{accent}</span></div>
      <div className="section-line" />
      {intro && <p className="section-intro">{intro}</p>}
    </div>
  );
}

function SkeletonCards({ count = 6, hasImage = false }) {
  return (
    <div className="card-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton-card" style={{ animationDelay: `${i * 0.05}s` }}>
          {hasImage && <div className="skeleton skel skel-img" />}
          <div className="skeleton skel skel-title" />
          <div className="skeleton skel skel-line w-80" />
          <div className="skeleton skel skel-line w-60" />
          <div className="skeleton skel skel-line w-40" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ icon = "🔍", title = "Nothing found", sub = "Try a different search or filter." }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <div className="empty-state-title">{title}</div>
      <div className="empty-state-sub">{sub}</div>
    </div>
  );
}

function FeaturedRaceCard() {
  const nextRace = findNextRace();
  // Off-season: nothing to count down to, so don't show a stale 00:00:00 card.
  return nextRace ? <FeaturedRaceCountdown nextRace={nextRace} /> : null;
}

function FeaturedRaceCountdown({ nextRace }) {
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });

  useEffect(() => {
    function tick() {
      const diff = new Date(nextRace.date) - new Date();
      if (diff <= 0) { setTimeLeft({ d:0, h:0, m:0, s:0 }); return; }
      setTimeLeft({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [nextRace.date]);

  const pad = n => String(n).padStart(2, "0");
  const raceDate = new Date(nextRace.date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long" });

  return (
    <div className="featured-race-card">
      <div className="featured-race-info">
        <div className="featured-race-label">Round {nextRace.round} · Next Race</div>
        <div className="featured-race-name">{nextRace.name}</div>
        <div className="featured-race-sub">{nextRace.circuit} · {raceDate}</div>
      </div>
      <div className="featured-race-countdown">
        {[["d","Days"], ["h","Hrs"], ["m","Min"], ["s","Sec"]].map(([k, l]) => (
          <div key={k} className="featured-tile">
            <div className="featured-tile-num">{pad(timeLeft[k])}</div>
            <div className="featured-tile-label">{l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RatingBar({ label, value }) {
  return (
    <div className="rating-bar-wrap">
      <div className="rating-label"><span>{label}</span><span style={{ color: "#e10600" }}>{value}/100</span></div>
      <div className="rating-bar">
        <div className="rating-fill" style={{ "--bar-w": `${value}%`, width: `${value}%` }} />
      </div>
    </div>
  );
}


function HowItWorks() {
  return (
    <div>
      <SectionHeader title="How" accent="F1 Works" group="Learn the Basics" icon="🏁"
        intro="New to Formula 1? Start here. This covers everything that happens across a race weekend — from practice to the podium — plus the rules, tyres, and tactics that make every race unpredictable." />
      <FeaturedRaceCard />

      <div className="how-grid">
        {[
          { title: "What is F1?", text: "Formula 1 is the pinnacle of motorsport — the fastest, most technologically advanced racing series on Earth. 11 teams, 22 drivers, 22 races in 2026 across the globe. Each team builds their own car around a common set of rules." },
          { title: "The Race Weekend", text: "Thursday: Media day. Friday: Two practice sessions (FP1 & FP2). Saturday: FP3 then Qualifying (Q1→Q2→Q3). Sunday: The Race. Sprint weekends add a mini-race on Saturday." },
          { title: "Qualifying", text: "Three knockout rounds. Q1 eliminates the 5 slowest. Q2 eliminates 5 more. Q3 (top 10) fights for pole position — the front of the grid. Single flying laps under enormous pressure." },
          { title: "The Race", text: "Typically 305km (190 miles). Cars must use at least 2 different tyre compounds. Strategy — when to pit, which tyres — is often as important as outright speed." },
          { title: "Tyres", text: "Pirelli supply all teams. Soft (red) = fastest but least durable. Medium (yellow). Hard (white) = lasts longest. Intermediate (green) and Full Wet (blue) for rain. Tyre strategy can completely change a race outcome." },
          { title: "DRS", text: "Drag Reduction System — opens the rear wing on straights for extra speed. Only usable within 1 second of the car ahead in designated zones. Replaced by active aerodynamics in 2026." },
          { title: "Two Championships", text: "The Drivers' Championship rewards the fastest individual. The Constructors' Championship rewards the team (both drivers' points combined). Teams fight for both simultaneously all season." },
          { title: "Safety Car & Red Flag", text: "Virtual Safety Car (VSC) slows everyone. Full Safety Car bunches the pack. Red Flag stops the race entirely. All three create drama and can completely flip race outcomes." },
          { title: "2026 New Rules", text: "The biggest regulation reset since 2014. New power units with ~50% electric power. Active aerodynamics replaces DRS. Audi joins as a works manufacturer. Red Bull switches to Ford. A brand new chapter." },
        ].map(item => (
          <div className="how-card" key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function PointsSystem() {
  return (
    <div>
      <SectionHeader title="Points" accent="System" group="Learn the Basics" icon="📊"
        intro="Points are awarded to the top 10 finishers in every race. The driver and constructor with the most points at the end of the season win the championship." />
      <div className="points-wrap">
        <div>
          <table className="points-table">
            <thead><tr><th>Position</th><th>Points</th><th>Note</th></tr></thead>
            <tbody>
              {POINTS_DATA.map(row => (
                <tr key={row.pos}>
                  <td><span className={`pos-badge${row.pos === 1 ? " p1" : row.pos === 2 ? " p2" : row.pos === 3 ? " p3" : ""}`}>{row.pos}</span></td>
                  <td style={{ fontFamily: "Outfit", fontWeight: 700, color: row.pos <= 3 ? "var(--text)" : "var(--text2)" }}>{row.points}</td>
                  <td style={{ fontSize: 12, color: "var(--text3)" }}>{row.pos === 1 ? "+1 fastest lap" : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="card" style={{ marginTop: 12 }}>
            <p style={{ fontSize: 12, color: "var(--text2)", lineHeight: 1.7 }}>
              <strong style={{ color: "#e10600" }}>Sprint races</strong> award half points — 8 down to 1 for the top 8 finishers. Sprint Qualifying sets the sprint grid separately from the main race.
            </p>
          </div>
        </div>
        <div>
          <div className="section-title" style={{ fontSize: "clamp(13px,3vw,18px)", marginBottom: 8 }}>Championship <span>Winners</span></div>
          <div className="section-line" />
          <table className="champ-table">
            <thead><tr><th>Year</th><th>Driver</th><th>Constructors'</th></tr></thead>
            <tbody>
              {CHAMPIONSHIP_HISTORY.map(row => (
                <tr key={row.year}>
                  <td style={{ fontFamily: "Outfit", fontWeight: 700, color: "#e10600", fontSize: 13 }}>{row.year}</td>
                  <td className={row.driver.includes("Verstappen") ? "gold" : "silver"}>{row.driver}</td>
                  <td style={{ fontSize: 12, color: "var(--text2)" }}>{row.team2}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function HistorySection() {
  return (
    <div>
      <div className="section-title">Driver <span>Changes</span> 2018–2026</div>
      <div className="section-line" />
      <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 10px", background: "rgba(0,220,120,0.08)", border: "1px solid rgba(0,220,120,0.25)", borderRadius: 8, marginBottom: 12 }}>
        <span style={{ fontSize: 12, color: "#00dc78", fontFamily: "Outfit" }}>NEW FOR 2026 — F1 now has 22 seats with the arrival of Cadillac</span>
      </div>
      <p style={{ marginBottom: 16, fontSize: 13, color: "var(--text3)", lineHeight: 1.7 }}>
        F1 has only 20 seats (22 from 2026). Drivers are dropped, promoted, and shuffled constantly. Here's every major move from 2018 to 2026 — and the real reason behind each one.
      </p>
      <div className="timeline">
        {DRIVER_HISTORY.map(era => (
          <div className="timeline-item" key={era.year}>
            <div className="timeline-dot" />
            <div className="timeline-year">{era.year}</div>
            <div className="timeline-content">
              <strong style={{ color: "var(--text)", fontSize: 14 }}>{era.title}</strong>
              <p style={{ marginTop: 6 }}>{era.context}</p>
              <div style={{ marginTop: 10 }}>
                {era.changes.map((c) => (
                  <div className="timeline-change" key={`${c.team}-${c.out}`}>
                    <div style={{ marginBottom: 5, fontWeight: 700, color: "var(--text)", fontSize: 12 }}>{c.team}</div>
                    <span className="change-tag tag-out">OUT: {c.out}</span>
                    <span className="change-tag tag-in">IN: {c.in}</span>
                    <br />
                    <span className="change-tag tag-reason">WHY</span>
                    <span style={{ fontSize: 12, color: "var(--text2)" }}>{c.reason}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Team colour map ────────────────────────────────────────────────────────
const TEAM_COLORS = {
  mercedes: "#27F4D2", ferrari: "#E8002D", "red bull racing": "#3671C6",
  mclaren: "#FF8000", "aston martin": "#229971", alpine: "#0093CC",
  williams: "#64C4FF", haas: "#B6BABD", "rb": "#6692FF",
  "racing bulls": "#6692FF", kick: "#52E252", sauber: "#52E252",
  "cadillac": "#CC0000", "audi": "#BB0A21",
};
function teamColor(name = "") {
  const k = name.toLowerCase();
  for (const [key, val] of Object.entries(TEAM_COLORS)) { if (k.includes(key)) return val; }
  return "#888";
}

const POINTS_MAP = [25,18,15,12,10,8,6,4,2,1];

// Country flags for circuits
const CIRCUIT_FLAGS = {
  "albert park": "🇦🇺", "shanghai": "🇨🇳", "bahrain": "🇧🇭", "jeddah": "🇸🇦",
  "miami": "🇺🇸", "imola": "🇮🇹", "monaco": "🇲🇨", "barcelona": "🇪🇸",
  "montreal": "🇨🇦", "spielberg": "🇦🇹", "silverstone": "🇬🇧", "budapest": "🇭🇺",
  "spa": "🇧🇪", "zandvoort": "🇳🇱", "monza": "🇮🇹", "baku": "🇦🇿",
  "singapore": "🇸🇬", "suzuka": "🇯🇵", "austin": "🇺🇸", "mexico": "🇲🇽",
  "são paulo": "🇧🇷", "las vegas": "🇺🇸", "lusail": "🇶🇦", "yas marina": "🇦🇪",
};
function circuitFlag(name = "") {
  const k = name.toLowerCase();
  for (const [key, val] of Object.entries(CIRCUIT_FLAGS)) { if (k.includes(key)) return val; }
  return "🏁";
}

function formatGap(ms) {
  if (!ms || ms === 0) return "Winner";
  const s = Math.abs(ms / 1000);
  if (s < 60) return `+${s.toFixed(3)}s`;
  const m = Math.floor(s / 60);
  return `+${m}:${(s % 60).toFixed(3).padStart(6,"0")}`;
}

// ─── Jolpica/Ergast helpers ──────────────────────────────────────────────────
// The season the bundled data describes. Pinned to the calendar we ship rather
// than the wall clock, so the site keeps showing the finished season (instead
// of an empty one) after 1 January until a new calendar is added.
const SEASON = 2026;

const JOLPICA = "https://api.jolpi.ca/ergast/f1";

async function jolpicaGet(path) {
  const res = await fetch(`${JOLPICA}${path}`);
  if (!res.ok) throw new Error(`Jolpica fetch failed: ${res.status}`);
  return res.json();
}

// Jolpica silently caps `limit` at 100 result rows per response, regardless of
// what the caller asks for. At ~22 rows per race that's only ~4.5 races per
// page — past about 5 completed races the most recent rounds silently fall
// off the first page. This helper paginates by offset until MRData.total is
// satisfied and merges races that span pages (the last race on a page often
// has its result rows split across two responses).
async function fetchAllSeasonResults(year) {
  const byRound = new Map();
  let offset = 0;
  const PAGE = 100;
  const MAX_PAGES = 8; // safety cap — 8 * 100 = 800 rows ≈ 36 races
  for (let page = 0; page < MAX_PAGES; page++) {
    let data;
    try {
      data = await jolpicaGet(`/${year}/results.json?limit=${PAGE}&offset=${offset}`);
    } catch {
      break; // graceful — return whatever we already merged
    }
    const mr = data?.MRData;
    const races = mr?.RaceTable?.Races || [];
    const total = parseInt(mr?.total || "0", 10);
    races.forEach(r => {
      const round = parseInt(r.round, 10);
      const existing = byRound.get(round);
      if (existing) {
        existing.Results = [...(existing.Results || []), ...(r.Results || [])];
      } else {
        byRound.set(round, { ...r, Results: [...(r.Results || [])] });
      }
    });
    offset += PAGE;
    if (offset >= total) break;
  }
  return Array.from(byRound.values()).sort((a, b) => parseInt(a.round, 10) - parseInt(b.round, 10));
}

function ergastColor(constructorId) {
  const MAP = {
    red_bull: "#3671C6", ferrari: "#E8002D", mercedes: "#27F4D2",
    mclaren: "#FF8000", aston_martin: "#229971", alpine: "#0093CC",
    williams: "#64C4FF", haas: "#B6BABD", kick_sauber: "#52E252",
    rb: "#6692FF", alphatauri: "#6692FF",
    sauber: "#52E252", audi: "#BB0A21", cadillac: "#AAB4BE",
  };
  return MAP[constructorId] || "#aaa";
}

const thStyleDark = { background: "transparent", color: "var(--text3)", padding: "12px", fontFamily: "Outfit", fontSize: 13, fontWeight: 500, textAlign: "left", borderBottom: "1px solid var(--border)" };

function ResultsSection() {
  const [races, setRaces] = useState([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [driverStandings, setDriverStandings] = useState([]);
  const [constructorStandings, setConstructorStandings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [standingsRound, setStandingsRound] = useState(null);

  const YEAR = SEASON;

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      // Use fetchAllSeasonResults to walk Jolpica's 100-row pagination cap.
      // Without it, /results.json silently drops the most recent races once the
      // season exceeds ~5 completed rounds.
      const [allRaces, drvData, ctorData] = await Promise.all([
        fetchAllSeasonResults(YEAR),
        jolpicaGet(`/${YEAR}/driverStandings.json`),
        jolpicaGet(`/${YEAR}/constructorStandings.json`),
      ]);

      const completed = allRaces.filter(r => r.Results && r.Results.length > 0);
      setRaces(completed);
      if (completed.length > 0) setSelectedIdx(completed.length - 1);

      // Driver standings
      const drvList = drvData?.MRData?.StandingsTable?.StandingsLists?.[0]?.DriverStandings || [];
      const round = drvData?.MRData?.StandingsTable?.StandingsLists?.[0]?.round;
      if (round) setStandingsRound(round);
      setDriverStandings(drvList.map((d, i) => ({
        pos: i + 1,
        name: `${d.Driver.givenName} ${d.Driver.familyName}`,
        code: d.Driver.code || d.Driver.familyName.slice(0, 3).toUpperCase(),
        team: d.Constructors?.[0]?.name || "—",
        constructorId: d.Constructors?.[0]?.constructorId || "",
        pts: parseFloat(d.points),
        wins: parseInt(d.wins),
      })));

      // Constructor standings
      const ctorList = ctorData?.MRData?.StandingsTable?.StandingsLists?.[0]?.ConstructorStandings || [];
      setConstructorStandings(ctorList.map((c, i) => ({
        pos: i + 1,
        name: c.Constructor.name,
        constructorId: c.Constructor.constructorId,
        pts: parseFloat(c.points),
        wins: parseInt(c.wins),
      })));

      setLastUpdated(new Date());
    } catch (e) {
      setError(e.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  }

  // Load on mount
  useEffect(() => { loadAll(); }, []);
  // Auto-refresh every 90s while tab is visible
  useAutoRefresh(loadAll, usePollingInterval(90_000, 30_000));

  const selectedRace = races[selectedIdx];
  const raceResults = selectedRace?.Results || [];
  const finishers = raceResults.filter(r => r.status === "Finished" || r.status?.startsWith("+"));
  const dnfs = raceResults.filter(r => r.status !== "Finished" && !r.status?.startsWith("+"));

  const maxDriverPts = driverStandings[0]?.pts || 1;
  const maxCtorPts = constructorStandings[0]?.pts || 1;

  return (
    <div>
      <SectionHeader title={`${YEAR}`} accent="Results" group="Race & Stats" icon="🏆"
        intro="Live race results, driver championship standings and constructor standings — powered by the Jolpica F1 API." />

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", background: "rgba(0,220,120,0.08)", border: "1px solid rgba(0,220,120,0.25)", borderRadius: 20 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: loading ? "#666" : "#00dc78", boxShadow: loading ? "none" : "0 0 6px #00dc78" }} />
          <span style={{ fontSize: 12, color: "#00dc78", fontFamily: "Outfit" }}>Live data</span>
        </div>
        <RaceWindowChip />
        {lastUpdated && <span style={{ fontSize: 12, color: "var(--text4)" }}>Updated {lastUpdated.toLocaleTimeString()}</span>}
        <button onClick={loadAll} disabled={loading} style={{ marginLeft: "auto", padding: "6px 14px", background: "transparent", border: "1px solid var(--border2)", color: "var(--text3)", fontFamily: "Outfit", fontSize: 12, cursor: loading ? "wait" : "pointer", borderRadius: 20, transition: "all 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor="#e10600"; e.currentTarget.style.color="var(--text)"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor=""; e.currentTarget.style.color=""; }}>
          <span className={loading ? "spin" : ""}>↻</span> Refresh
        </button>
      </div>

      {loading && (
        <div>
          <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
            {[1,2,3,4].map(i => <div key={i} className="skeleton skel" style={{ height: 36, width: 100, borderRadius: 6 }} />)}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {[1,2].map(i => (
              <div key={i} className="skeleton-card">
                <div className="skeleton skel skel-title" />
                {[1,2,3,4,5].map(j => <div key={j} className="skeleton skel skel-line w-80" style={{ marginBottom: 8 }} />)}
              </div>
            ))}
          </div>
        </div>
      )}

      {error && !loading && (
        <div className="card" style={{ padding: 24, textAlign: "center" }}>
          <div style={{ fontSize: 32, marginBottom: 10 }}>📡</div>
          <div style={{ fontFamily: "Outfit", fontSize: 13, color: "#e10600", marginBottom: 8 }}>Data unavailable</div>
          <p style={{ fontSize: 12, color: "var(--text3)", lineHeight: 1.7, marginBottom: 14 }}>
            {error} — please try again shortly.
          </p>
          <button onClick={loadAll} style={{ padding: "8px 18px", background: "#e10600", border: "none", color: "#fff", fontFamily: "Outfit", fontSize: 12, cursor: "pointer", borderRadius: 20 }}>Retry</button>
        </div>
      )}

      {!loading && !error && races.length === 0 && (
        <EmptyState icon="🏆" title={`No races yet in ${YEAR}`} sub="Race data will appear here once the season begins." />
      )}

      {!loading && races.length > 0 && (
        <>
          {/* Race selector */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, color: "var(--text3)", fontFamily: "Outfit", marginBottom: 10 }}>Select Race</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {races.map((r, i) => (
                <button key={r.round} onClick={() => setSelectedIdx(i)} className={`chip${selectedIdx === i ? " on" : ""}`}>
                  R{r.round} {r.raceName.replace(" Grand Prix","").replace(" Prix","")}
                </button>
              ))}
            </div>
          </div>

          {/* Selected race header */}
          {selectedRace && (
            <div className="tile race-tile" style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <div style={{ fontFamily: "Outfit", fontSize: 14, color: "#f5a623" }}>
                  Round {selectedRace.round}
                </div>
                <div style={{ fontFamily: "Outfit", fontSize: 24, fontWeight: 800, color: "#fff", width: "100%", order: 3 }}>
                  {selectedRace.raceName}
                </div>
                <div style={{ marginLeft: "auto", fontSize: 13, color: "var(--text3)" }}>
                  {selectedRace.Circuit?.circuitName} · {new Date(selectedRace.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                </div>
              </div>
            </div>
          )}

          {/* Results table */}
          {raceResults.length > 0 ? (
            <>
              <div style={{ overflowX: "auto", marginBottom: 24 }}>
                <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 480 }}>
                  <thead>
                    <tr>
                      {["Pos","Driver","Team","Pts","Laps","Status"].map(h => (
                        <th key={h} style={thStyleDark}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {finishers.map(row => {
                      const cId = row.Constructor?.constructorId || "";
                      const col = ergastColor(cId);
                      return (
                        <tr key={row.number} style={{ borderBottom: "1px solid var(--border)" }}>
                          <td style={{ padding: "10px 12px" }}>
                            <span className={`pos-badge${row.position === "1" ? " p1" : row.position === "2" ? " p2" : row.position === "3" ? " p3" : ""}`}>{row.position}</span>
                          </td>
                          <td style={{ padding: "10px 12px" }}>
                            <div style={{ fontWeight: 700, color: "var(--text)", fontSize: 13 }}>{row.Driver.givenName} {row.Driver.familyName}</div>
                            <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 1, fontFamily: "Outfit" }}>{row.Driver.code}</div>
                          </td>
                          <td style={{ padding: "10px 12px" }}>
                            <span style={{ background: col + "22", color: col, border: `1px solid ${col}44`, padding: "3px 8px", borderRadius: 8, fontSize: 12, fontWeight: 700, whiteSpace: "nowrap" }}>
                              {row.Constructor?.name}
                            </span>
                          </td>
                          <td style={{ padding: "10px 12px", fontFamily: "Outfit", fontWeight: 700, color: parseInt(row.position) <= 3 ? "var(--text)" : "var(--text2)", fontSize: 13 }}>
                            {row.points || "—"}
                          </td>
                          <td style={{ padding: "10px 12px", fontSize: 12, color: "var(--text3)" }}>{row.laps}</td>
                          <td style={{ padding: "10px 12px", fontSize: 13, color: row.status === "Finished" ? "#00dc78" : "var(--text3)" }}>{row.status}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {dnfs.length > 0 && (
                <>
                  <div className="section-title" style={{ fontSize: "clamp(13px,3vw,18px)", marginBottom: 8 }}>Did Not <span>Finish</span></div>
                  <div className="section-line" />
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%,260px),1fr))", gap: 10, marginBottom: 32 }}>
                    {dnfs.map(d => {
                      const col = ergastColor(d.Constructor?.constructorId || "");
                      return (
                        <div key={d.number} style={{ background: "var(--card-bg)", border: "1px solid var(--border)", borderLeft: `3px solid ${col}`, padding: "12px 14px", borderRadius: 8 }}>
                          <div style={{ fontWeight: 700, color: "var(--text)", fontSize: 13, marginBottom: 4 }}>{d.Driver.givenName} {d.Driver.familyName}</div>
                          <div style={{ fontSize: 12, color: "var(--text3)", marginBottom: 4 }}>{d.Constructor?.name}</div>
                          <div style={{ fontSize: 13, color: "var(--text3)" }}>{d.status} · {d.laps} laps</div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </>
          ) : (
            !loading && (
              <div className="card" style={{ textAlign: "center", padding: 32, marginBottom: 24 }}>
                <div style={{ fontFamily: "Outfit", fontSize: 12, color: "var(--text3)" }}>No results for this race yet</div>
              </div>
            )
          )}

          {/* Driver Championship Standings */}
          {driverStandings.length > 0 && (
            <>
              <div className="section-title" style={{ fontSize: "clamp(13px,3vw,18px)", marginBottom: 8 }}>Drivers' <span>Championship</span></div>
              <div className="section-line" />
              {standingsRound && (
                <div style={{ fontSize: 12, color: "var(--text4)", fontFamily: "Outfit", marginBottom: 10, display: "flex", flexDirection: "column", gap: 2 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    Standings after round {standingsRound}
                  </div>
                  {parseInt(standingsRound, 10) > getRacesActuallyRun() && (
                    <div style={{ color: "#FFD700", marginLeft: 16 }}>
                      ⚠ Jolpica may include rounds not yet run ({getRacesActuallyRun()} of {RACE_CALENDAR_2026.filter(r => !r.cancelled).length} actually completed)
                    </div>
                  )}
                </div>
              )}
              <div style={{ overflowX: "auto", marginBottom: 24 }}>
                <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 360 }}>
                  <thead>
                    <tr>
                      {["Pos","Driver","Team","Wins","Pts"].map(h => (
                        <th key={h} style={thStyleDark}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {driverStandings.map(row => {
                      const col = ergastColor(row.constructorId);
                      return (
                        <tr key={row.name} style={{ borderBottom: "1px solid var(--border)" }}>
                          <td style={{ padding: "8px 12px" }}>
                            <span className={`pos-badge${row.pos === 1 ? " p1" : row.pos === 2 ? " p2" : row.pos === 3 ? " p3" : ""}`}>{row.pos}</span>
                          </td>
                          <td style={{ padding: "8px 12px" }}>
                            <div style={{ fontSize: 13, color: row.pos <= 3 ? "#fff" : "#bbb", fontWeight: row.pos <= 3 ? 700 : 400 }}>{row.name}</div>
                            <div style={{ fontSize: 12, color: "var(--text4)", fontFamily: "Outfit" }}>{row.code}</div>
                          </td>
                          <td style={{ padding: "8px 12px" }}>
                            <span style={{ background: col + "22", color: col, border: `1px solid ${col}44`, padding: "2px 7px", borderRadius: 8, fontSize: 12, fontWeight: 700 }}>
                              {row.team}
                            </span>
                          </td>
                          <td style={{ padding: "8px 12px", fontFamily: "Outfit", fontSize: 12, color: "var(--text3)" }}>{row.wins}</td>
                          <td style={{ padding: "8px 12px", fontFamily: "Outfit", fontWeight: 700, fontSize: 13, color: row.pos <= 3 ? "var(--text)" : "var(--text2)" }}>{row.pts}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* Constructor Championship Standings */}
          {constructorStandings.length > 0 && (
            <>
              <div className="section-title" style={{ fontSize: "clamp(13px,3vw,18px)", marginBottom: 8 }}>Constructors' <span>Championship</span></div>
              <div className="section-line" />
              <div style={{ overflowX: "auto", marginBottom: 8 }}>
                <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 300 }}>
                  <thead>
                    <tr>
                      {["Pos","Constructor","Wins","Pts"].map(h => (
                        <th key={h} style={thStyleDark}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {constructorStandings.map(row => {
                      const col = ergastColor(row.constructorId);
                      return (
                        <tr key={row.name} style={{ borderBottom: "1px solid var(--border)" }}>
                          <td style={{ padding: "8px 12px" }}>
                            <span className={`pos-badge${row.pos === 1 ? " p1" : row.pos === 2 ? " p2" : row.pos === 3 ? " p3" : ""}`}>{row.pos}</span>
                          </td>
                          <td style={{ padding: "8px 12px" }}>
                            <span style={{ background: col + "22", color: col, border: `1px solid ${col}44`, padding: "2px 10px", borderRadius: 8, fontSize: 13, fontWeight: 700 }}>{row.name}</span>
                          </td>
                          <td style={{ padding: "8px 12px", fontFamily: "Outfit", fontSize: 12, color: "var(--text3)" }}>{row.wins}</td>
                          <td style={{ padding: "8px 12px", fontFamily: "Outfit", fontWeight: 700, fontSize: 13, color: row.pos <= 3 ? "var(--text)" : "var(--text2)" }}>{row.pts}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div style={{ fontSize: 12, color: "var(--text4)", textAlign: "center", marginBottom: 4 }}>
                After {races.length} of {RACE_CALENDAR_2026.filter(r => !r.cancelled).length} rounds · Data via Jolpica F1 API
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

// ─── LIVE STANDINGS SECTION ───────────────────────────────────────────────────
function LiveStandingsSection() {
  const [driverStandings, setDriverStandings] = useState([]);
  const [constructorStandings, setConstructorStandings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [standingsRound, setStandingsRound] = useState(null);
  const YEAR = SEASON;

  async function loadStandings() {
    setLoading(true);
    setError(null);
    try {
      const [drvData, ctorData] = await Promise.all([
        jolpicaGet(`/${YEAR}/driverStandings.json`),
        jolpicaGet(`/${YEAR}/constructorStandings.json`),
      ]);
      const drvList = drvData?.MRData?.StandingsTable?.StandingsLists?.[0]?.DriverStandings || [];
      const round = drvData?.MRData?.StandingsTable?.StandingsLists?.[0]?.round;
      if (round) setStandingsRound(round);
      setDriverStandings(drvList.map((d, i) => ({
        pos: i + 1,
        name: `${d.Driver.givenName} ${d.Driver.familyName}`,
        code: d.Driver.code || d.Driver.familyName.slice(0,3).toUpperCase(),
        team: d.Constructors?.[0]?.name || "—",
        constructorId: d.Constructors?.[0]?.constructorId || "",
        pts: parseFloat(d.points),
        wins: parseInt(d.wins),
      })));
      const ctorList = ctorData?.MRData?.StandingsTable?.StandingsLists?.[0]?.ConstructorStandings || [];
      setConstructorStandings(ctorList.map((c, i) => ({
        pos: i + 1,
        name: c.Constructor.name,
        constructorId: c.Constructor.constructorId,
        pts: parseFloat(c.points),
        wins: parseInt(c.wins),
      })));
      setLastUpdated(new Date());
    } catch(e) {
      setError(e.message || "Failed to load standings");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadStandings(); }, []);
  // Auto-refresh every 60s while tab is visible
  useAutoRefresh(loadStandings, usePollingInterval(60_000, 30_000));

  const [tab, setTab] = useState("drivers");

  const maxDriverPts = useMemo(() => driverStandings[0]?.pts || 1, [driverStandings]);
  const maxCtorPts = useMemo(() => constructorStandings[0]?.pts || 1, [constructorStandings]);

  // Constructor Points Split — group driver standings by constructorId
  const ctorSplit = useMemo(() => {
    const map = {};
    driverStandings.forEach(d => {
      if (!map[d.constructorId]) map[d.constructorId] = { name: d.team, constructorId: d.constructorId, drivers: [], total: 0 };
      map[d.constructorId].drivers.push({ name: d.name, code: d.code, pts: d.pts });
      map[d.constructorId].total += d.pts;
    });
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [driverStandings]);

  const podiumColors = ["#FFD700","#C0C0C0","#CD7F32"];

  return (
    <div>
      <SectionHeader title={`${YEAR}`} accent="Live Standings" group="Race & Stats" icon="📊"
        intro={`Current ${YEAR} World Drivers' and Constructors' Championship standings — always up to date.`} />

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", background: "rgba(0,220,120,0.08)", border: "1px solid rgba(0,220,120,0.25)", borderRadius: 20 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: loading ? "#666" : "#00dc78", boxShadow: loading ? "none" : "0 0 6px #00dc78", animation: loading ? "none" : "pulse 2s infinite" }} />
          <span style={{ fontSize: 12, color: "#00dc78", fontFamily: "Outfit" }}>Live data</span>
        </div>
        <RaceWindowChip />
        {lastUpdated && <span style={{ fontSize: 12, color: "var(--text4)" }}>Updated {lastUpdated.toLocaleTimeString()}</span>}
        <button onClick={loadStandings} disabled={loading} style={{ marginLeft: "auto", padding: "6px 14px", background: "transparent", border: "1px solid var(--border2)", color: "var(--text3)", fontFamily: "Outfit", fontSize: 12, cursor: loading ? "wait" : "pointer", borderRadius: 20 }}><span className={loading ? "spin" : ""}>↻</span> Refresh</button>
      </div>

      {/* ── Tabs ── */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        <Segmented value={tab} onChange={setTab} options={[["drivers", "Drivers"], ["constructors", "Constructors"], ["split", "Points split"]]} />
      </div>

      {loading && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {[1,2].map(i => (
            <div key={i} className="skeleton-card">
              <div className="skeleton skel skel-title" />
              {[1,2,3,4,5,6,7,8].map(j => <div key={j} className="skeleton skel skel-line w-80" style={{ marginBottom: 8 }} />)}
            </div>
          ))}
        </div>
      )}

      {error && !loading && (
        <div className="card" style={{ padding: 24, textAlign: "center" }}>
          <div style={{ fontSize: 32, marginBottom: 10 }}>📡</div>
          <div style={{ fontFamily: "Outfit", fontSize: 13, color: "#e10600", marginBottom: 8 }}>Standings unavailable</div>
          <p style={{ fontSize: 12, color: "var(--text3)", marginBottom: 14 }}>{error}</p>
          <button onClick={loadStandings} style={{ padding: "8px 18px", background: "#e10600", border: "none", color: "#fff", fontFamily: "Outfit", fontSize: 12, cursor: "pointer", borderRadius: 20 }}>Retry</button>
        </div>
      )}

      {!loading && !error && driverStandings.length === 0 && (
        <EmptyState icon="📊" title={`No standings yet for ${YEAR}`} sub="Standings will appear after the first race of the season." />
      )}

      {!loading && driverStandings.length > 0 && (
        <>
          {/* ── Drivers tab ── */}
          {tab === "drivers" && (
            <div style={{ maxWidth: 640 }}>
              <div className="section-title" style={{ fontSize: "clamp(13px,3vw,20px)", marginBottom: 8 }}>Drivers' <span>Championship</span></div>
              <div className="section-line" />
              {standingsRound && (
                <div style={{ fontSize: 12, color: "var(--text4)", fontFamily: "Outfit", marginBottom: 12, display: "flex", flexDirection: "column", gap: 2 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    Standings after round {standingsRound}
                  </div>
                  {parseInt(standingsRound, 10) > getRacesActuallyRun() && (
                    <div style={{ color: "#FFD700", marginLeft: 16 }}>
                      ⚠ Jolpica may include rounds not yet run ({getRacesActuallyRun()} of {RACE_CALENDAR_2026.filter(r => !r.cancelled).length} actually completed)
                    </div>
                  )}
                </div>
              )}
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {driverStandings.map(row => {
                  const col = ergastColor(row.constructorId);
                  const pct = ((row.pts / maxDriverPts) * 100).toFixed(1);
                  const isTop3 = row.pos <= 3;
                  return (
                    <div key={row.name} className="card" style={{ padding: "12px 16px", borderLeft: `3px solid ${isTop3 ? podiumColors[row.pos-1] : col}`, transition: "all 0.2s" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                        <span style={{ fontFamily: "Outfit", fontWeight: 900, fontSize: 18, color: isTop3 ? podiumColors[row.pos-1] : "var(--text3)", minWidth: 28, textAlign: "center" }}>{row.pos}</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: 14, color: "var(--text)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{row.name}</div>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
                            <span style={{ background: col + "22", color: col, border: `1px solid ${col}44`, padding: "1px 6px", borderRadius: 8, fontSize: 12, fontWeight: 700, fontFamily: "Outfit" }}>{row.team}</span>
                            {row.wins > 0 && <span style={{ fontSize: 12, color: "#FFD700", fontFamily: "Outfit" }}>🏆 {row.wins}W</span>}
                          </div>
                        </div>
                        <div style={{ fontFamily: "Outfit", fontWeight: 900, fontSize: 22, color: isTop3 ? "var(--text)" : "var(--text2)", minWidth: 48, textAlign: "right" }}>{row.pts}</div>
                      </div>
                      <div style={{ height: 4, background: "var(--border)", borderRadius: 8, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${pct}%`, background: isTop3 ? `linear-gradient(90deg, ${podiumColors[row.pos-1]}, ${col})` : col, borderRadius: 8, transition: "width 0.8s ease", boxShadow: isTop3 ? `0 0 8px ${col}` : "none" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── Constructors tab ── */}
          {tab === "constructors" && (
            <div style={{ maxWidth: 640 }}>
              <div className="section-title" style={{ fontSize: "clamp(13px,3vw,20px)", marginBottom: 8 }}>Constructors' <span>Championship</span></div>
              <div className="section-line" />
              {standingsRound && (
                <div style={{ fontSize: 12, color: "var(--text4)", fontFamily: "Outfit", marginBottom: 12, display: "flex", flexDirection: "column", gap: 2 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    Standings after round {standingsRound}
                  </div>
                  {parseInt(standingsRound, 10) > getRacesActuallyRun() && (
                    <div style={{ color: "#FFD700", marginLeft: 16 }}>
                      ⚠ Jolpica may include rounds not yet run ({getRacesActuallyRun()} of {RACE_CALENDAR_2026.filter(r => !r.cancelled).length} actually completed)
                    </div>
                  )}
                </div>
              )}
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {constructorStandings.map(row => {
                  const col = ergastColor(row.constructorId);
                  const pct = ((row.pts / maxCtorPts) * 100).toFixed(1);
                  const isTop3 = row.pos <= 3;
                  return (
                    <div key={row.name} className="card" style={{ padding: "14px 16px", borderLeft: `3px solid ${isTop3 ? podiumColors[row.pos-1] : col}`, transition: "all 0.2s" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                        <span style={{ fontFamily: "Outfit", fontWeight: 900, fontSize: 20, color: isTop3 ? podiumColors[row.pos-1] : "var(--text3)", minWidth: 28, textAlign: "center" }}>{row.pos}</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: 15, color: col, fontFamily: "Outfit", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{row.name}</div>
                          {row.wins > 0 && <div style={{ fontSize: 12, color: "#FFD700", fontFamily: "Outfit", marginTop: 2 }}>🏆 {row.wins} win{row.wins !== 1 ? "s" : ""}</div>}
                        </div>
                        <div style={{ fontFamily: "Outfit", fontWeight: 900, fontSize: 24, color: isTop3 ? "var(--text)" : "var(--text2)", minWidth: 52, textAlign: "right" }}>{row.pts}</div>
                      </div>
                      <div style={{ height: 5, background: "var(--border)", borderRadius: 8, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${pct}%`, background: `linear-gradient(90deg, ${col}, ${col}bb)`, borderRadius: 8, transition: "width 0.8s ease", boxShadow: `0 0 8px ${col}44` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={{ fontSize: 12, color: "var(--text4)", textAlign: "center", marginTop: 16 }}>
                Data via Jolpica F1 API · {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : ""}
              </div>
            </div>
          )}

          {/* ── Points Split tab ── */}
          {tab === "split" && (
            <div>
              <div className="section-title" style={{ fontSize: "clamp(13px,3vw,20px)", marginBottom: 8 }}>Constructor <span>Points Split</span></div>
              <div className="section-line" />
              <p style={{ fontSize: 12, color: "var(--text3)", marginBottom: 20 }}>Each constructor's total points broken down by their two drivers. Bar width is proportional to each driver's share of the team total.</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {ctorSplit.map((ctor, i) => {
                  const col = ergastColor(ctor.constructorId);
                  const total = ctor.total || 1;
                  const isTop3 = i < 3;
                  return (
                    <div key={ctor.constructorId} className="card" style={{ padding: "16px 20px", borderLeft: `3px solid ${isTop3 ? podiumColors[i] : col}` }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                        <span style={{ fontFamily: "Outfit", fontWeight: 900, fontSize: 18, color: isTop3 ? podiumColors[i] : "var(--text3)", minWidth: 24 }}>{i+1}</span>
                        <div style={{ fontFamily: "Outfit", fontWeight: 700, fontSize: 14, color: col, flex: 1 }}>{ctor.name}</div>
                        <div style={{ fontFamily: "Outfit", fontWeight: 900, fontSize: 20, color: "var(--text)" }}>{ctor.total} <span style={{ fontSize: 12, color: "var(--text4)", fontWeight: 400 }}>pts</span></div>
                      </div>
                      {/* Stacked bar */}
                      <div style={{ height: 28, borderRadius: 8, overflow: "hidden", display: "flex", background: "var(--border)", marginBottom: 10 }}>
                        {ctor.drivers.map((drv, di) => {
                          const pct = (drv.pts / total) * 100;
                          const shade = di === 0 ? col : col + "88";
                          return (
                            <div key={drv.name} style={{
                              width: `${pct}%`, background: shade, display: "flex",
                              alignItems: "center", justifyContent: "center", overflow: "hidden",
                              transition: "width 0.8s ease",
                              borderRight: di === 0 && ctor.drivers.length > 1 ? "2px solid rgba(0,0,0,0.3)" : "none",
                            }}>
                              {pct > 8 && <span style={{ fontFamily: "Outfit", fontSize: 12, fontWeight: 700, color: "#fff", textShadow: "0 1px 3px rgba(0,0,0,0.7)", whiteSpace: "nowrap", padding: "0 4px" }}>{drv.code || drv.name.split(" ").pop().slice(0,3).toUpperCase()}</span>}
                            </div>
                          );
                        })}
                      </div>
                      {/* Driver breakdown */}
                      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                        {ctor.drivers.map((drv, di) => (
                          <div key={drv.name} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <div style={{ width: 10, height: 10, borderRadius: 8, background: di === 0 ? col : col + "88", flexShrink: 0 }} />
                            <span style={{ fontSize: 13, color: "var(--text2)" }}>{drv.name}</span>
                            <span style={{ fontSize: 13, fontFamily: "Outfit", fontWeight: 700, color: col }}>{drv.pts}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
              {standingsRound && (
                <div style={{ fontSize: 12, color: "var(--text4)", fontFamily: "Outfit", marginTop: 16, display: "flex", flexDirection: "column", gap: 2, alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    Standings after round {standingsRound}
                  </div>
                  {parseInt(standingsRound, 10) > getRacesActuallyRun() && (
                    <div style={{ color: "#FFD700" }}>
                      ⚠ Jolpica may include rounds not yet run ({getRacesActuallyRun()} of {RACE_CALENDAR_2026.filter(r => !r.cancelled).length} actually completed)
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── GLOSSARY DATA ───────────────────────────────────────────────────────────
const GLOSSARY = [
  { term: "Undercut", cat: "Strategy", catColor: "#3671C6", def: "Pitting before your rival to fit fresh tyres, hoping the extra pace on new rubber lets you emerge ahead of them after they pit. One of F1's most common tactical weapons." },
  { term: "Overcut", cat: "Strategy", catColor: "#3671C6", def: "The opposite of an undercut — staying out longer than a rival on old tyres, hoping track position and their slower in-lap gives you the advantage when you finally pit." },
  { term: "VSC", cat: "Safety", catColor: "#ffc800", def: "Virtual Safety Car. All drivers must slow to a mandated speed. Used for minor incidents. Unlike a full Safety Car, the gaps between cars are frozen — making it less race-changing but still strategically important." },
  { term: "Safety Car", cat: "Safety", catColor: "#ffc800", def: "A physical car deployed on track after serious incidents. All cars bunch up behind it, gaps are erased, and the pit lane becomes a strategic battleground as teams time their stops." },
  { term: "Parc Fermé", cat: "Regulations", catColor: "#e10600", def: "French for 'closed park.' After qualifying, cars are placed in parc fermé where only limited work is allowed. Teams cannot make major setup changes. The car you qualify with is essentially the car you race." },
  { term: "DRS", cat: "Tech", catColor: "#00dc78", def: "Drag Reduction System. Drivers within 1 second of the car ahead could open a flap in the rear wing on designated straights, reducing drag and adding ~10-15 km/h. Replaced by active aero in 2026 — the rear wing now adjusts automatically." },
  { term: "Tyre Compound", cat: "Tyres", catColor: "#FF8000", def: "The type of Pirelli tyre. Soft (red) = fastest but wears quickest. Medium (yellow) = balanced. Hard (white) = lasts longest but slowest. Teams must use at least two different compounds per race." },
  { term: "Degradation", cat: "Tyres", catColor: "#FF8000", def: "How quickly a tyre's performance drops as it wears. High-deg circuits destroy tyres faster, forcing more pit stops and creating strategic variety. Low-deg races tend to be processional." },
  { term: "Graining", cat: "Tyres", catColor: "#FF8000", def: "A tyre condition where thin strips of rubber peel off and stick back to the surface, causing heavy vibration and slower lap times. Often temporary — drivers sometimes 'cure' it by pushing harder." },
  { term: "Pole Position", cat: "Qualifying", catColor: "#c0c0c0", def: "Starting first on the grid, earned by setting the fastest lap in Q3. Pole is hugely valuable — starting first, especially at narrow circuits like Monaco, often guarantees victory." },
  { term: "Q1 / Q2 / Q3", cat: "Qualifying", catColor: "#c0c0c0", def: "The three rounds of qualifying. Q1: all 20 drivers, slowest 5 eliminated. Q2: 15 drivers, slowest 5 eliminated. Q3: the top 10 fight for pole position on a single flying lap each." },
  { term: "Lap Delta", cat: "Racing", catColor: "#888", def: "The time difference between a driver's current lap and a reference lap (their best, or the VSC target). Displayed on timing screens as + (slower) or − (faster) than the benchmark." },
  { term: "Outlap", cat: "Strategy", catColor: "#3671C6", def: "The lap a driver does immediately after leaving the pits on cold tyres. Drivers heat their tyres carefully on an outlap before going fast. A slow outlap loses track position; too aggressive wrecks the tyres." },
  { term: "Purple / Green / Yellow Sector", cat: "Timing", catColor: "#888", def: "Sector colours on timing screens. Purple = fastest anyone has gone in that sector this session. Green = faster than your own previous best. Yellow = slower than your best." },
  { term: "ERS / MGU-K / MGU-H", cat: "Tech", catColor: "#00dc78", def: "Energy Recovery Systems. MGU-K harvests kinetic energy under braking (like KERS). MGU-H harvests heat from the turbo. Combined they produce up to 160bhp of extra power, deployable by drivers." },
  { term: "Fuel Load", cat: "Strategy", catColor: "#3671C6", def: "How much fuel a car carries at the start. More fuel = heavier car = slower, but you can run longer. Starting heavy means you're quicker at the end when the fuel burns off. Teams calculate the exact minimum fuel needed." },
  { term: "Pit Stop Window", cat: "Strategy", catColor: "#3671C6", def: "The range of laps within which a team plans to make their pit stop. Going too early or late hurts — teams watch tyre life, track position and rivals to find the optimal moment." },
  { term: "Formation Lap", cat: "Racing", catColor: "#888", def: "The warm-up lap before the race where drivers weave to heat their tyres and brakes. Drivers then form up on the grid in qualifying order before the race starts." },
  { term: "Podium", cat: "Racing", catColor: "#888", def: "The top three finishers in a race — 1st, 2nd and 3rd. The podium ceremony with national anthems and champagne is one of F1's iconic traditions." },
  { term: "Fastest Lap", cat: "Racing", catColor: "#888", def: "The quickest single lap set by any driver during the race. Awards 1 bonus championship point — but only if you finish in the top 10. Often attempted on the final lap on fresh soft tyres." },
  { term: "DNF", cat: "Racing", catColor: "#e10600", def: "Did Not Finish. A retirement from the race due to mechanical failure, accident or driver error. DNFs can be season-defining — a single retirement at the wrong moment can cost a championship." },
  { term: "Backmarker / Lapped Car", cat: "Racing", catColor: "#888", def: "A car that has been lapped (passed) by the race leader. Blue flags are waved to instruct backmarkers to let faster cars through. Failure to respond to blue flags results in penalties." },
  { term: "Blue Flag", cat: "Flags", catColor: "#3671C6", def: "Waved to tell a driver they are about to be lapped and must let the faster car through. Ignoring three blue flags earns a time penalty." },
  { term: "Red Flag", cat: "Flags", catColor: "#e10600", def: "Race stopped. Usually due to a serious accident or unsafe conditions. Cars return to the pit lane. The race restarts from a standing or rolling start, sometimes with a reduced number of laps." },
  { term: "SC Delta", cat: "Safety", catColor: "#ffc800", def: "Under a Virtual Safety Car, drivers must not exceed a target lap time (the VSC delta). Going faster results in a penalty. Teams watch the delta carefully to pit at the optimal moment during the VSC period." },
  { term: "Tow", cat: "Racing", catColor: "#888", def: "The aerodynamic slipstream effect of following closely behind another car. Reduces drag and increases top speed on straights. Used tactically in qualifying — teams sometimes sacrifice their own lap to give a teammate a tow." },
  { term: "Floor", cat: "Tech", catColor: "#00dc78", def: "The underside of the car, which generates the majority of downforce through ground effect in the current regulations. The floor is one of the most sensitive and complex parts of a modern F1 car." },
  { term: "Porpoising", cat: "Tech", catColor: "#00dc78", def: "A bouncing phenomenon experienced by ground-effect cars. When the floor generates too much downforce and stalls aerodynamically, the car bounces violently — a major issue in 2022 when the current regs were introduced." },
  { term: "Budget Cap", cat: "Regulations", catColor: "#e10600", def: "Introduced in 2021, limits each team's annual spending (currently ~$135M). Designed to stop big teams spending their way to dominance. Applies to most operational costs but excludes driver salaries and marketing." },
  { term: "Constructors' Championship", cat: "Championship", catColor: "#cd7f32", def: "The team prize — awarded to the team (constructor) whose two drivers score the most combined points. Arguably more valuable than the drivers' title as it determines prize money and prestige." },
];

const GLOSSARY_CATS = ["All", "Strategy", "Safety", "Regulations", "Tech", "Tyres", "Qualifying", "Racing", "Flags", "Championship", "Timing"];

// ─── RULES DATA ───────────────────────────────────────────────────────────────
const F1_RULES = [
  {
    icon: "🏎️", title: "The 107% Rule",
    plain: "In Q1, every driver must set a lap time within 107% of the fastest time. If they don't, they're not allowed to start the race — unless the stewards make an exception (e.g. a mechanical problem prevented a proper lap).",
    example: "Example: If the fastest Q1 lap is 1:30.000, every driver must go faster than 1:36.300. Anyone slower doesn't start Sunday."
  },
  {
    icon: "🔄", title: "The Two-Compound Rule",
    plain: "Every driver must use at least two different tyre compounds during a dry race (e.g. Soft + Medium). If the race starts behind the Safety Car, or there is a red flag, this rule may be waived depending on circumstances.",
    example: "Example: If you start on Mediums, you must pit at some point and switch to either Softs or Hards — you cannot run Mediums all race."
  },
  {
    icon: "🚫", title: "Track Limits",
    plain: "Drivers must keep at least two wheels inside the white lines that define the track. Going all four wheels outside — even if it's faster — results in that lap time being deleted. In races, repeat violations earn time penalties.",
    example: "Example: Verstappen had his fastest lap deleted at Silverstone 2024 for running wide at Turn 9 with all four wheels outside the white lines."
  },
  {
    icon: "⚖️", title: "Parc Fermé Rules",
    plain: "After Q1 begins, teams can only make limited changes to the car until the race ends. No setup changes allowed — only fixing genuine damage or safety issues. This means the car you qualify in is the car you race in.",
    example: "Example: If it's dry in qualifying but wet race day, teams cannot change their suspension setup. They must race with a dry-weather setup in the wet."
  },
  {
    icon: "🔋", title: "Power Unit Allocation",
    plain: "Each driver gets a limited number of power unit components per season. In 2026, drivers get 4 internal combustion engines, 4 MGU-Ks and other components. Exceeding the allocation triggers automatic grid penalties (5 or 10 places back, or a pit lane start).",
    example: "Example: Verstappen used his 5th ICE at Monza 2023, earning an automatic 10-place grid penalty."
  },
  {
    icon: "🏁", title: "Sprint Weekends",
    plain: "Around 6 races per year use a Sprint format. There is no FP2 or FP3 — instead, Sprint Qualifying sets the grid for a mini race (roughly 1/3 of grand prix distance). Sprint results award half-points (8 down to 1) separately from the main race.",
    example: "Example: At the Bahrain Sprint, Verstappen winning earns 8 points. He then qualifies normally on Saturday evening for Sunday's full grand prix."
  },
  {
    icon: "🔵", title: "Blue Flag Rules",
    plain: "When a driver is about to be lapped by a car more than one lap ahead, marshals wave blue flags. The slower driver must let the faster car past within three flag signals. Ignoring blue flags earns a 5-second time penalty.",
    example: "Example: If the race leader is about to lap Bottas, blue flags appear. Bottas must move aside at the next corner or DRS zone."
  },
  {
    icon: "⏱️", title: "Time Penalties",
    plain: "Stewards issue time penalties (5s, 10s) for infringements like unsafe releases, ignoring blue flags, or causing collisions. The time is added to your final race time. A drive-through or stop-go penalty must be served physically in the pits.",
    example: "Example: Hamilton gets a 5-second penalty for forcing a rival off track. If he finishes 3 seconds ahead of the car behind, that car is promoted above him."
  },
  {
    icon: "🌧️", title: "Wet Weather Rules",
    plain: "In wet conditions, only Intermediates or Full Wet tyres can be used (slick tyres are too dangerous). The race director decides when conditions are safe to run slicks again. A Safety Car start may be used if it's too wet to race at full speed.",
    example: "Example: At Spa 2021, the race was started behind the Safety Car due to heavy rain, completed only 2 laps, and counted as a half-points race."
  },
  {
    icon: "🏆", title: "The Concorde Agreement",
    plain: "The commercial contract between F1, the FIA and all teams that governs how prize money is split, how teams vote on rule changes, and the overall structure of the sport. Teams must sign it to compete. Its details are kept confidential.",
    example: "Example: When Andretti tried to enter F1 in 2024, existing teams had influence over the process partly because of commercial rights protections in the Concorde Agreement."
  },
];

// ─── CAR COMPARISON DATA ─────────────────────────────────────────────────────
const CAR_COMPARE = [
  { aspect: "Power Unit", icon: "⚡", col2025: "1.6L V6 Turbo Hybrid\n~1,000 bhp total\n~80% ICE / ~20% electric", col2026: "1.6L V6 Turbo Hybrid\n~1,200 bhp total\n~50% ICE / ~50% electric", winner: 2026, note: "Massive increase in electrical power — completely changes engine architecture." },
  { aspect: "ERS Output", icon: "🔋", col2025: "MGU-K: 120 kW\nMGU-H: yes\n~160 bhp electric boost", col2026: "MGU-K: 350 kW\nMGU-H: removed\n~470 bhp electric boost", winner: 2026, note: "The MGU-H (complex, expensive) is removed. MGU-K power nearly triples." },
  { aspect: "Aerodynamics", icon: "💨", col2025: "Fixed wings\nDRS opens rear wing\nGround effect floor", col2026: "Active aero — moveable front & rear wings\nNo DRS\nGround effect retained", winner: 2026, note: "DRS is gone. Cars automatically adjust their aerodynamics for straight-line speed." },
  { aspect: "Weight", icon: "⚖️", col2025: "~798 kg minimum\nHeavier due to complex MGU-H", col2026: "~720 kg target\n~80 kg lighter than 2025", winner: 2026, note: "Removing MGU-H and simplifying components brings weight down significantly." },
  { aspect: "Fuel Type", icon: "⛽", col2025: "E10 fuel (10% bio)\n~110 kg per race", col2026: "E20 fuel (20% bio) minimum\nLess fuel needed due to electrification", winner: 2026, note: "More sustainable fuel — part of F1's path to carbon neutrality by 2030." },
  { aspect: "Overtaking", icon: "🏁", col2025: "DRS-dependent on straights\nDirty air still an issue", col2026: "Active aero replaces DRS\nDesigned for closer racing without artificial aids", winner: 2026, note: "Goal is to make overtaking feel more natural and less dependent on DRS highway passes." },
  { aspect: "Cost", icon: "💰", col2025: "PU development frozen\nStabilised costs", col2026: "Brand new PU from scratch\nHuge development costs for new entrants like Audi, Ford/Red Bull", winner: 2025, note: "2026 is extremely expensive for engine manufacturers — a major investment cycle." },
  { aspect: "Tyre Size", icon: "🔴", col2025: "18-inch Pirelli\n(introduced 2022)", col2026: "18-inch Pirelli retained\nSimilar compound range expected", winner: null, note: "No change to tyre specification — continuity across the regulation shift." },
  { aspect: "New Manufacturers", icon: "🏭", col2025: "Mercedes, Ferrari, Renault, Honda, Audi (prep)", col2026: "Mercedes, Ferrari, Audi (works), Ford RBPT, Mercedes (Alpine)\nRenault exit", winner: 2026, note: "Audi enters as a full works constructor. Ford returns to F1. Renault exits as PU supplier." },
  { aspect: "Max Speed", icon: "🚀", col2025: "~360 km/h top speed\nMonza, Baku, Las Vegas", col2026: "Expected ~355–365 km/h\nMore electric torque, less drag with active aero", winner: null, note: "Top speeds likely similar — extra electric power balanced by different aero philosophy." },
];

// ─── ALL-TIME RECORDS DATA ────────────────────────────────────────────────────
const ALL_TIME_RECORDS = [
  {
    icon: "🏆", title: "Most Race Wins",
    rows: [
      { rank: 1, name: "Lewis Hamilton 🇬🇧", value: "103", note: "2007–present" },
      { rank: 2, name: "Michael Schumacher 🇩🇪", value: "91", note: "1991–2012" },
      { rank: 3, name: "Max Verstappen 🇳🇱", value: "62+", note: "2015–present" },
      { rank: 4, name: "Sebastian Vettel 🇩🇪", value: "53", note: "2007–2022" },
      { rank: 5, name: "Alain Prost 🇫🇷", value: "51", note: "1980–1993" },
    ]
  },
  {
    icon: "⭐", title: "Most Championships",
    rows: [
      { rank: 1, name: "Lewis Hamilton 🇬🇧", value: "7", note: "2008, 2014–2015, 2017–2020" },
      { rank: 1, name: "Michael Schumacher 🇩🇪", value: "7", note: "1994–1995, 2000–2004" },
      { rank: 3, name: "Max Verstappen 🇳🇱", value: "4", note: "2021–2024" },
      { rank: 3, name: "Alain Prost 🇫🇷", value: "4", note: "1985–1986, 1989, 1993" },
      { rank: 3, name: "Ayrton Senna 🇧🇷", value: "3", note: "1988, 1990–1991" },
    ]
  },
  {
    icon: "🎯", title: "Most Pole Positions",
    rows: [
      { rank: 1, name: "Lewis Hamilton 🇬🇧", value: "104", note: "2007–present" },
      { rank: 2, name: "Michael Schumacher 🇩🇪", value: "68", note: "1991–2012" },
      { rank: 3, name: "Ayrton Senna 🇧🇷", value: "65", note: "1984–1994" },
      { rank: 4, name: "Sebastian Vettel 🇩🇪", value: "57", note: "2007–2022" },
      { rank: 5, name: "Max Verstappen 🇳🇱", value: "42+", note: "2015–present" },
    ]
  },
  {
    icon: "⚡", title: "Most Fastest Laps",
    rows: [
      { rank: 1, name: "Michael Schumacher 🇩🇪", value: "77", note: "1991–2012" },
      { rank: 2, name: "Lewis Hamilton 🇬🇧", value: "67", note: "2007–present" },
      { rank: 3, name: "Kimi Räikkönen 🇫🇮", value: "46", note: "2001–2021" },
      { rank: 4, name: "Alain Prost 🇫🇷", value: "41", note: "1980–1993" },
      { rank: 5, name: "Max Verstappen 🇳🇱", value: "33+", note: "2015–present" },
    ]
  },
  {
    icon: "🏁", title: "Most Race Starts",
    rows: [
      { rank: 1, name: "Fernando Alonso 🇪🇸", value: "400+", note: "2001–present" },
      { rank: 2, name: "Lewis Hamilton 🇬🇧", value: "350+", note: "2007–present" },
      { rank: 3, name: "Kimi Räikkönen 🇫🇮", value: "349", note: "2001–2021" },
      { rank: 4, name: "Rubens Barrichello 🇧🇷", value: "326", note: "1993–2011" },
      { rank: 5, name: "Michael Schumacher 🇩🇪", value: "308", note: "1991–2012" },
    ]
  },
  {
    icon: "🏅", title: "Most Podiums",
    rows: [
      { rank: 1, name: "Lewis Hamilton 🇬🇧", value: "201", note: "2007–present" },
      { rank: 2, name: "Michael Schumacher 🇩🇪", value: "155", note: "1991–2012" },
      { rank: 3, name: "Sebastian Vettel 🇩🇪", value: "122", note: "2007–2022" },
      { rank: 4, name: "Max Verstappen 🇳🇱", value: "112+", note: "2015–present" },
      { rank: 5, name: "Alain Prost 🇫🇷", value: "106", note: "1980–1993" },
    ]
  },
];

// ─── GLOSSARY SECTION ─────────────────────────────────────────────────────────
function GlossarySection() {
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All");
  const [expanded, setExpanded] = useState({});

  const filtered = GLOSSARY.filter(g => {
    const q = search.toLowerCase();
    const matchSearch = g.term.toLowerCase().includes(q) || g.def.toLowerCase().includes(q);
    const matchCat = cat === "All" || g.cat === cat;
    return matchSearch && matchCat;
  });

  return (
    <div>
      <SectionHeader title="F1" accent="Glossary" group="Learn the Basics" icon="📖"
        intro="Every piece of jargon you'll hear during a race weekend — explained clearly. Tap any term to expand the full definition." />
      <div className="search-wrap">
        <span className="search-icon">🔍</span>
        <input className="search-input" placeholder="Search terms..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <div className="filter-row">
        {GLOSSARY_CATS.map(c => (
          <button key={c} className={`filter-pill${cat === c ? " active" : ""}`} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      <div className="glossary-grid">
        {filtered.map(g => (
          <div key={g.term} className="glossary-card" onClick={() => setExpanded(e => ({ ...e, [g.term]: !e[g.term] }))}>
            <div className="glossary-term">
              <span>{g.term}</span>
              <span>
                <span className="glossary-cat" style={{ background: g.catColor + "22", color: g.catColor, border: `1px solid ${g.catColor}44` }}>{g.cat}</span>
                <span style={{ color: "var(--text3)", marginLeft: 8, fontSize: 12, transition: "transform 0.2s", display: "inline-block", transform: expanded[g.term] ? "rotate(180deg)" : "none" }}>▼</span>
              </span>
            </div>
            {expanded[g.term] && <div className="glossary-def">{g.def}</div>}
            {!expanded[g.term] && <div className="glossary-def" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{g.def}</div>}
          </div>
        ))}
      </div>
      {filtered.length === 0 && <EmptyState icon="📖" title="No terms found" sub={`Nothing matches "${search}" — try a different search.`} />}
    </div>
  );
}

// ─── RULES SECTION ────────────────────────────────────────────────────────────
function RulesSection() {
  const [open, setOpen] = useState(null);
  return (
    <div>
      <SectionHeader title="Explain" accent="The Rules" group="Learn the Basics" icon="📋"
        intro="F1's rulebook is enormous. Here are the most confusing rules explained the way a knowledgeable friend would — with real examples from actual races." />
      {F1_RULES.map((rule, i) => (
        <div key={rule.title} className="rule-card">
          <div className="rule-header" onClick={() => setOpen(open === i ? null : i)}>
            <span className="rule-icon">{rule.icon}</span>
            <span className="rule-title">{rule.title}</span>
            <span className={`rule-chevron${open === i ? " open" : ""}`}>▼</span>
          </div>
          {open === i && (
            <div className="rule-body">
              <p className="rule-plain">{rule.plain}</p>
              <div className="rule-example">📌 {rule.example}</div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── CAR COMPARISON SECTION ───────────────────────────────────────────────────
function CarCompareSection() {
  return (
    <div>
      <div className="section-title">2025 vs <span>2026 Cars</span></div>
      <div className="section-line" />
      <p style={{ fontSize: 13, color: "var(--text3)", lineHeight: 1.7, marginBottom: 20 }}>
        2026 is the biggest regulation reset since 2014. Here's exactly what's changed between the two eras, side by side.
      </p>
      <div style={{ overflowX: "auto" }}>
        <table className="compare-table" style={{ minWidth: 600 }}>
          <thead>
            <tr>
              <th style={{ background: "var(--card-bg)", color: "var(--text3)", width: 120 }}>Aspect</th>
              <th style={{ background: "var(--bg3)", color: "var(--text2)", width: "38%" }}>2025 Car</th>
              <th style={{ background: "#1a0505", color: "#e10600", width: "38%" }}>2026 Car</th>
            </tr>
          </thead>
          <tbody>
            {CAR_COMPARE.map(row => (
              <tr key={row.aspect}>
                <td>
                  <div style={{ fontSize: 16, marginBottom: 3 }}>{row.icon}</div>
                  <div className="compare-aspect">{row.aspect}</div>
                </td>
                <td style={{ borderLeft: "1px solid var(--border)", background: row.winner === 2025 ? "rgba(0,220,120,0.04)" : "transparent" }}>
                  {row.winner === 2025 && <span className="compare-badge" style={{ background: "rgba(0,220,120,0.15)", color: "#00dc78", border: "1px solid rgba(0,220,120,0.3)" }}>Better</span>}
                  <div style={{ whiteSpace: "pre-line", color: "var(--text2)", fontSize: 12, lineHeight: 1.7 }}>{row.col2025}</div>
                </td>
                <td style={{ borderLeft: "1px solid var(--border)", background: row.winner === 2026 ? "rgba(225,6,0,0.04)" : "transparent" }}>
                  {row.winner === 2026 && <span className="compare-badge" style={{ background: "rgba(225,6,0,0.12)", color: "#e10600", border: "1px solid rgba(225,6,0,0.3)" }}>New era</span>}
                  <div style={{ whiteSpace: "pre-line", color: row.winner === 2026 ? "#fff" : "#aaa", fontSize: 12, lineHeight: 1.7 }}>{row.col2026}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card" style={{ marginTop: 20 }}>
        <div style={{ fontFamily: "Outfit", fontSize: 12, color: "#e10600", marginBottom: 8 }}>The big picture</div>
        <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.8 }}>
          The 2026 regulations represent the most ambitious overhaul in F1 history. The shift to 50/50 electric/combustion power, the removal of DRS, active aerodynamics, and the arrival of Audi and Ford all happen simultaneously. Every team starts from scratch. History shows that regulation resets create new winners — 2026 could change everything.
        </p>
      </div>
    </div>
  );
}

// ─── RECORDS SECTION ──────────────────────────────────────────────────────────
function RecordsSection() {
  return (
    <div>
      <div className="section-title">All-Time <span>Records</span></div>
      <div className="section-line" />
      <p style={{ fontSize: 13, color: "var(--text3)", lineHeight: 1.7, marginBottom: 20 }}>
        F1 spans 75+ years and hundreds of drivers. Here are the records that define greatness.
      </p>
      <div className="records-grid">
        {ALL_TIME_RECORDS.map(cat => (
          <div key={cat.title} className="record-card">
            <div className="record-header">
              <span className="record-icon">{cat.icon}</span>
              <span className="record-title">{cat.title}</span>
            </div>
            <div className="record-body">
              {cat.rows.map((row) => (
                <div key={row.rank} className="record-row">
                  <span className="record-rank" style={{ color: row.rank === 1 ? "#ffd700" : row.rank === 2 ? "#c0c0c0" : row.rank === 3 ? "#cd7f32" : "#444" }}>
                    {row.rank === 1 ? "🥇" : row.rank === 2 ? "🥈" : row.rank === 3 ? "🥉" : `#${row.rank}`}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="record-driver-name">{row.name}</div>
                    <div style={{ fontSize: 12, color: "var(--text4)", marginTop: 1 }}>{row.note}</div>
                  </div>
                  <span className="record-value">{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 20, padding: 14, background: "var(--card-bg)", border: "1px solid var(--border)", borderRadius: 8, textAlign: "center" }}>
        <div style={{ fontSize: 13, color: "var(--text4)" }}>Records current as of 2026 season start · Active drivers' stats marked with +</div>
      </div>
    </div>
  );
}

// ─── 2026 Race Calendar ──────────────────────────────────────────────────────
// `let` — entries are mutated in place by `syncRaceCalendarFromAPI()` on app
// mount so dates / cancellations / new rounds reflect the current Jolpica feed
// while preserving the rich static metadata (circuit info, lap records, desc).
let RACE_CALENDAR_2026 = [
  { round: 1,  flag: "🇦🇺", name: "Australian GP",       circuit: "Albert Park", date: "2026-03-08T05:00:00Z",  laps: 58, length: "5.278 km", lapRecord: "1:20.235 (Bottas, 2023)",          drs: 3, tags: ["Street-adjacent","Fast","Overtaking"],          desc: "The season opener in Melbourne. A fast, flowing street-adjacent circuit that rewards car balance. The Albert Park lake provides a stunning backdrop." },
  { round: 2,  flag: "🇨🇳", name: "Chinese GP",           circuit: "Shanghai", date: "2026-03-15T07:00:00Z",  laps: 56, length: "5.451 km", lapRecord: "1:32.238 (M.Schumacher, 2004)",    drs: 2, tags: ["High-deg","Technical","Sprint"],                  desc: "Shanghai's long back straight rewards straight-line speed with 2026's active aero. Tyres take a heavy hit through the sweeping final sector. A Sprint weekend." },
  { round: 3,  flag: "🇯🇵", name: "Japanese GP",          circuit: "Suzuka", date: "2026-03-29T05:00:00Z",  laps: 53, length: "5.807 km", lapRecord: "1:30.983 (Verstappen, 2023)",      drs: 2, tags: ["Driver Favourite","Figure-8","High Speed"],       desc: "One of the most beloved circuits in the world. Suzuka's figure-of-eight layout and legendary corners like 130R and the Esses make it a true driver's circuit." },
  { round: 4,  flag: "🇧🇭", name: "Bahrain GP",           circuit: "Bahrain International", date: "2026-04-12T15:00:00Z",  laps: 57, length: "5.412 km", lapRecord: "1:31.447 (De La Rosa, 2005)",      drs: 3, tags: ["Night Race","High Deg","Dusty","CANCELLED"],      cancelled: true, desc: "CANCELLED — Bahrain GP has been dropped from the 2026 calendar due to ongoing regional conflict. The race will not be rescheduled." },
  { round: 5,  flag: "🇸🇦", name: "Saudi Arabian GP",     circuit: "Jeddah Corniche", date: "2026-04-19T17:00:00Z",  laps: 50, length: "6.174 km", lapRecord: "1:30.734 (Verstappen, 2021)",      drs: 3, tags: ["Fastest Street","Night Race","Walls","CANCELLED"],  cancelled: true, desc: "CANCELLED — Saudi Arabian GP has been dropped from the 2026 calendar due to ongoing regional conflict. The 2026 season runs 22 races." },
  { round: 6,  flag: "🇺🇸", name: "Miami GP",             circuit: "Miami International", date: "2026-05-03T19:00:00Z",  laps: 57, length: "5.412 km", lapRecord: "1:29.708 (Verstappen, 2023)",      drs: 3, tags: ["Street","Spectacle","Sprint"],                   desc: "F1's glamorous American showcase. Built around the Hard Rock Stadium. The fake marina is iconic. A Sprint weekend." },
  { round: 7,  flag: "🇨🇦", name: "Canadian GP",          circuit: "Gilles Villeneuve", date: "2026-05-24T18:00:00Z",  laps: 70, length: "4.361 km", lapRecord: "1:13.078 (Bottas, 2019)",          drs: 3, tags: ["Wall of Champions","Braking","Sprint"],            desc: "The legendary Wall of Champions has claimed countless cars. Heavy braking zones and long straights create genuine overtaking. A Sprint weekend." },
  { round: 8,  flag: "🇲🇨", name: "Monaco GP",            circuit: "Circuit de Monaco", date: "2026-06-07T13:00:00Z",  laps: 78, length: "3.337 km", lapRecord: "1:12.909 (Leclerc, 2024)",         drs: 1, tags: ["Iconic","No Overtaking","Prestige"],               desc: "The jewel of the F1 calendar. Impossibly narrow streets, yachts in the harbour, zero overtaking. Monaco is about qualifying — P1 Saturday usually means P1 Sunday." },
  { round: 9,  flag: "🇪🇸", name: "Barcelona-Catalunya GP",circuit: "Circuit de Barcelona-Catalunya", date: "2026-06-14T13:00:00Z", laps: 66, length: "4.657 km", lapRecord: "1:16.330 (Verstappen, 2023)", drs: 2, tags: ["Benchmark","High Deg","Testing Venue"],           desc: "Teams know this circuit better than any other — F1's main winter testing venue. A true benchmark for car performance. The Spanish GP name moves to Madrid in 2026." },
  { round: 10, flag: "🇦🇹", name: "Austrian GP",          circuit: "Red Bull Ring", date: "2026-06-28T13:00:00Z",  laps: 71, length: "4.318 km", lapRecord: "1:05.619 (Leclerc, 2020)",         drs: 3, tags: ["Short Lap","High Speed","Spectacle"],             desc: "One of F1's shortest laps but packed with high-speed corners. Tifosi and Orange Army fans make the grandstands a cauldron." },
  { round: 11, flag: "🇬🇧", name: "British GP",           circuit: "Silverstone", date: "2026-07-05T14:00:00Z",  laps: 52, length: "5.891 km", lapRecord: "1:27.097 (Hamilton, 2020)",        drs: 2, tags: ["High Speed","Home Race","Sprint"],                desc: "Home of British motorsport. Maggotts-Becketts-Chapel is arguably the most spectacular sequence in F1. A Sprint weekend." },
  { round: 12, flag: "🇧🇪", name: "Belgian GP",           circuit: "Spa-Francorchamps", date: "2026-07-19T13:00:00Z",  laps: 44, length: "7.004 km", lapRecord: "1:46.286 (Bottas, 2018)",          drs: 2, tags: ["Longest Circuit","Eau Rouge","Weather"],           desc: "The greatest circuit in the world according to many drivers. Eau Rouge/Raidillon is breathtaking. Weather can change lap by lap — dry, wet, and back again." },
  { round: 13, flag: "🇭🇺", name: "Hungarian GP",         circuit: "Hungaroring", date: "2026-07-26T13:00:00Z",  laps: 70, length: "4.381 km", lapRecord: "1:16.627 (Hamilton, 2020)",        drs: 2, tags: ["Monaco of non-streets","Hot","Tactical"],          desc: "Often called the Monaco of non-street circuits for its lack of overtaking. Extremely hot and physically demanding. Strategy and qualifying are everything." },
  { round: 14, flag: "🇳🇱", name: "Dutch GP",             circuit: "Zandvoort", date: "2026-08-23T13:00:00Z",  laps: 72, length: "4.259 km", lapRecord: "1:11.097 (Verstappen, 2023)",      drs: 2, tags: ["Banked Corners","Orange Army","Sprint"],            desc: "The final Dutch GP on the calendar — Zandvoort drops off after 2026. Unique banked corners. A Sprint weekend. The Orange Army goes all out for one last home race." },
  { round: 15, flag: "🇮🇹", name: "Italian GP",           circuit: "Monza", date: "2026-09-06T13:00:00Z",  laps: 53, length: "5.793 km", lapRecord: "1:21.046 (Barrichello, 2004)",     drs: 3, tags: ["Temple of Speed","Slipstream","Tifosi"],           desc: "The Temple of Speed. Monza is all about raw horsepower and slipstreaming battles. The Tifosi are some of sport's most passionate fans. Engine manufacturers' playground." },
  { round: 16, flag: "🇪🇸", name: "Spanish GP",           circuit: "Madrid Street Circuit", date: "2026-09-13T13:00:00Z",  laps: 0,  length: "TBC",       lapRecord: "N/A — debut race",                drs: 0, tags: ["NEW VENUE","Street","Madrid Debut"],                 desc: "Madrid makes its F1 debut in 2026. The Spanish GP moves from Barcelona to a brand new street circuit built around the IFEMA convention centre in the Spanish capital." },
  { round: 17, flag: "🇦🇿", name: "Azerbaijan GP",        circuit: "Baku City Circuit", date: "2026-09-26T11:00:00Z",  laps: 51, length: "6.003 km", lapRecord: "1:43.009 (Leclerc, 2019)",         drs: 2, tags: ["Street","Chaos","Saturday Race"],                  desc: "Baku is F1's chaos capital — and in 2026 it's a Saturday race. The longest straight on the calendar leads into an incredibly tight castle section. Drama guaranteed." },
  { round: 18, flag: "🇸🇬", name: "Singapore GP",         circuit: "Marina Bay", date: "2026-10-11T12:00:00Z",  laps: 62, length: "4.940 km", lapRecord: "1:35.867 (Russell, 2023)",         drs: 3, tags: ["Night Race","Street","Sprint"],                    desc: "The original night race. Stifling humidity and heat make it the most physically demanding event of the year. A Sprint weekend." },
  { round: 19, flag: "🇺🇸", name: "US GP",                circuit: "Circuit of the Americas", date: "2026-10-25T19:00:00Z",  laps: 56, length: "5.513 km", lapRecord: "1:36.169 (Hamilton, 2019)",        drs: 2, tags: ["Undulation","Turn 1","Fan Favourite"],              desc: "COTA's dramatic uphill Turn 1 is one of the most iconic starts in F1. Huge elevation changes throughout the lap. Austin fans bring serious American energy." },
  { round: 20, flag: "🇲🇽", name: "Mexican GP",           circuit: "Hermanos Rodríguez", date: "2026-11-01T20:00:00Z",  laps: 71, length: "4.304 km", lapRecord: "1:17.774 (Bottas, 2021)",          drs: 3, tags: ["High Altitude","Low Downforce","Party"],            desc: "High altitude (2,240m) means thin air — engine power is reduced, and downforce behaves differently. Mexico City fans are the most passionate on the calendar." },
  { round: 21, flag: "🇧🇷", name: "Brazilian GP",         circuit: "Interlagos", date: "2026-11-08T17:00:00Z",  laps: 71, length: "4.309 km", lapRecord: "1:10.540 (Barrichello, 2004)",     drs: 2, tags: ["Sprint","Anticlockwise","Dramatic"],              desc: "Interlagos runs anticlockwise. The atmosphere is electric — Brazilian fans are legendary. The circuit has produced some of the greatest moments in F1 history." },
  { round: 22, flag: "🇺🇸", name: "Las Vegas GP",         circuit: "Las Vegas Strip", date: "2026-11-21T06:00:00Z",  laps: 50, length: "6.201 km", lapRecord: "1:35.490 (Leclerc, 2023)",         drs: 2, tags: ["Night Race","Saturday Race","Spectacle"],           desc: "F1 on the Strip — a Saturday night race. The longest night race on the calendar through the neon heart of Las Vegas. Bitterly cold conditions create tyre drama." },
  { round: 23, flag: "🇶🇦", name: "Qatar GP",             circuit: "Lusail", date: "2026-11-29T15:00:00Z",  laps: 57, length: "5.380 km", lapRecord: "1:24.319 (Russell, 2023)",         drs: 2, tags: ["Sprint","High Speed","Night"],                    desc: "Lusail is a flowing, high-speed circuit under lights. Heavy tyre degradation and physically demanding corners. A Sprint weekend." },
  { round: 24, flag: "🇦🇪", name: "Abu Dhabi GP",         circuit: "Yas Marina", date: "2026-12-06T13:00:00Z",  laps: 58, length: "5.281 km", lapRecord: "1:26.103 (Leclerc, 2023)",         drs: 3, tags: ["Season Finale","Twilight","Championships"],        desc: "The season finale. Yas Marina runs from sunset into night — stunning visually. Championships are won and lost here, and it's where the paddock says goodbye for another year." },
];

// Flag fallback for any rounds the API surfaces that aren't in the static seed.
// Maps Jolpica `Circuit.Location.country` (and a few historical names) → emoji flag.
const COUNTRY_FLAGS = {
  Australia: "🇦🇺", China: "🇨🇳", Japan: "🇯🇵", Bahrain: "🇧🇭",
  "Saudi Arabia": "🇸🇦", USA: "🇺🇸", "United States": "🇺🇸", Canada: "🇨🇦",
  Monaco: "🇲🇨", Spain: "🇪🇸", Austria: "🇦🇹", UK: "🇬🇧",
  "United Kingdom": "🇬🇧", Belgium: "🇧🇪", Hungary: "🇭🇺", Netherlands: "🇳🇱",
  Italy: "🇮🇹", Azerbaijan: "🇦🇿", Singapore: "🇸🇬", Mexico: "🇲🇽",
  Brazil: "🇧🇷", Qatar: "🇶🇦", UAE: "🇦🇪", "United Arab Emirates": "🇦🇪",
  Germany: "🇩🇪", France: "🇫🇷", Portugal: "🇵🇹", Russia: "🇷🇺",
  Turkey: "🇹🇷", Korea: "🇰🇷", Malaysia: "🇲🇾", India: "🇮🇳",
};

/**
 * Fetch the current season schedule from Jolpica and merge live updates
 * (dates, race-name tweaks, added rounds, cancellation inference) into the
 * static `RACE_CALENDAR_2026` array in place. Static metadata (circuit length,
 * lap record, tags, desc) is preserved — only the volatile fields are touched.
 * Returns `true` if anything actually changed so callers can trigger a re-render.
 */
// Normalize circuit names so "Albert Park Grand Prix Circuit" matches "Albert Park".
function normalizeCircuit(name) {
  return (name || "")
    .toLowerCase()
    .replace(/grand prix circuit|street circuit|international circuit|autodrome|autódromo|autodromo nazionale di|circuit de|circuit park|city circuit|circuit/gi, "")
    .replace(/[^a-z0-9]/g, "")
    .trim();
}

// Reverse-lookup country from a static row's flag emoji.
const FLAG_TO_COUNTRY = Object.fromEntries(
  Object.entries(COUNTRY_FLAGS).map(([country, flag]) => [flag, country])
);

async function syncRaceCalendarFromAPI() {
  const year = SEASON;
  try {
    const data = await jolpicaGet(`/${year}.json`);
    const races = data?.MRData?.RaceTable?.Races || [];
    if (races.length === 0) return false;

    // Index API races by normalized circuit name AND by country, so we can
    // match static rows regardless of round-number drift caused by mid-season
    // cancellations being renumbered out of the live feed.
    const apiByCircuit = new Map();
    const apiByCountry = new Map();
    races.forEach(r => {
      const ck = normalizeCircuit(r.Circuit?.circuitName);
      if (ck) apiByCircuit.set(ck, r);
      const country = r.Circuit?.Location?.country;
      if (country) apiByCountry.set(country, [...(apiByCountry.get(country) || []), r]);
    });

    const matchedApiRounds = new Set();
    const now = new Date();
    let changed = false;

    // 1. Match each static row to an API row by circuit (primary) or country
    //    (fallback). Update date, name, AND round number from the API.
    // Circuit matches are claimed first so a country fallback can never steal
    // a race another row matches exactly (e.g. Spain hosts both Barcelona and
    // Madrid: the Madrid row must not fall back onto the Barcelona round).
    const circuitMatch = new Map();
    RACE_CALENDAR_2026.forEach(race => {
      const hit = apiByCircuit.get(normalizeCircuit(race.circuit));
      if (hit && ![...circuitMatch.values()].includes(hit)) circuitMatch.set(race, hit);
    });
    const claimed = new Set(circuitMatch.values());
    RACE_CALENDAR_2026.forEach(race => {
      const country = FLAG_TO_COUNTRY[race.flag];
      let apiRace = circuitMatch.get(race);
      if (!apiRace && country) {
        apiRace = (apiByCountry.get(country) || []).find(r => !claimed.has(r)) || null;
        if (apiRace) claimed.add(apiRace);
      }

      if (apiRace) {
        matchedApiRounds.add(parseInt(apiRace.round, 10));
        race.circuitId = apiRace.Circuit?.circuitId; // for circuit artwork lookup
        const apiDate = apiRace.time
          ? `${apiRace.date}T${apiRace.time.replace(/Z?$/, "Z")}`
          : `${apiRace.date}T00:00:00Z`;
        if (apiDate !== race.date) { race.date = apiDate; changed = true; }
        const apiRound = parseInt(apiRace.round, 10);
        if (apiRound && apiRound !== race.round) { race.round = apiRound; changed = true; }
        if (apiRace.raceName && apiRace.raceName !== race.name && !race.cancelled) {
          if (!/TBD|TBC/i.test(apiRace.raceName)) { race.name = apiRace.raceName; changed = true; }
        }
        // API has this row → cancellation (if any) was reversed
        if (race.cancelled) {
          race.cancelled = false;
          race.tags = (race.tags || []).filter(t => t !== "CANCELLED");
          changed = true;
        }
      } else if (!race.cancelled && new Date(race.date) < now) {
        // Past-dated static row that the API has no record of → it was
        // dropped before running. Mark cancelled.
        race.cancelled = true;
        if (!race.tags?.includes("CANCELLED")) {
          race.tags = [...(race.tags || []), "CANCELLED"];
        }
        changed = true;
      }
    });

    // 2. Append any rounds the API has that no static row matched.
    races.forEach(apiRace => {
      const round = parseInt(apiRace.round, 10);
      if (matchedApiRounds.has(round)) return;
      const country = apiRace.Circuit?.Location?.country;
      const apiDate = apiRace.time
        ? `${apiRace.date}T${apiRace.time.replace(/Z?$/, "Z")}`
        : `${apiRace.date}T00:00:00Z`;
      RACE_CALENDAR_2026.push({
        round,
        flag: COUNTRY_FLAGS[country] || "🏁",
        name: apiRace.raceName,
        circuit: apiRace.Circuit?.circuitName || "—",
        circuitId: apiRace.Circuit?.circuitId,
        date: apiDate,
        laps: 0,
        length: "—",
        lapRecord: "—",
        drs: 0,
        tags: ["Live from API"],
        desc: `${apiRace.raceName} at ${apiRace.Circuit?.circuitName || "—"}${country ? ", " + country : ""}. Schedule data sourced live from the Jolpica F1 API.`,
      });
      changed = true;
    });

    if (changed) {
      RACE_CALENDAR_2026.sort((a, b) => a.round - b.round);
    }
    return changed;
  } catch {
    return false;
  }
}

// Count rounds whose date is in the past — used by freshness badges to detect
// when Jolpica reports more "completed" rounds than have actually been run.
function getRacesActuallyRun() {
  const now = Date.now();
  return RACE_CALENDAR_2026.filter(r => !r.cancelled && new Date(r.date).getTime() < now).length;
}

// ─── QUIZ DATA ────────────────────────────────────────────────────────────────
const QUIZ_QUESTIONS = [
  { q: "How many points does the race winner receive?", options: ["10", "25", "18", "30"], answer: 1, exp: "The winner gets 25 points. The system was introduced in 2010, replacing the old 10-point maximum." },
  { q: "What does DRS stand for?", options: ["Drag Reduction System", "Dynamic Racing Speed", "Direct Response Steering", "Dual Rotation System"], answer: 0, exp: "Drag Reduction System — a moveable rear wing flap that reduces aerodynamic drag on straights, giving a speed boost of ~10-15 km/h." },
  { q: "Which circuit is known as the 'Temple of Speed'?", options: ["Silverstone", "Spa-Francorchamps", "Monza", "Suzuka"], answer: 2, exp: "Monza in Italy earns the title thanks to its long straights, high average speeds, and passionate Tifosi crowd." },
  { q: "How many constructors' championships has Red Bull won?", options: ["3", "4", "5", "6"], answer: 3, exp: "Red Bull won 6 constructors' titles: 2010, 2011, 2012, 2013, 2022, and 2023." },
  { q: "What is the minimum number of tyre compounds a driver must use in a race?", options: ["1", "2", "3", "4"], answer: 1, exp: "Drivers must use at least two different compounds during a dry race — typically a mix of soft, medium, or hard tyres." },
  { q: "Which driver holds the record for most F1 race wins?", options: ["Michael Schumacher", "Ayrton Senna", "Max Verstappen", "Lewis Hamilton"], answer: 3, exp: "Lewis Hamilton holds the record with 103 wins, ahead of Michael Schumacher's 91." },
  { q: "What does VSC stand for?", options: ["Variable Speed Circuit", "Virtual Safety Car", "Vehicle Speed Control", "Visibility Safety Check"], answer: 1, exp: "Virtual Safety Car — introduced in 2015. All drivers must slow to a delta time. Unlike a real Safety Car, gaps between cars are frozen." },
  { q: "How many teams competed in the 2026 F1 season?", options: ["9", "10", "11", "12"], answer: 2, exp: "11 teams raced in 2026 — the 10 existing constructors plus Cadillac, who joined as F1's first new team since Haas in 2016." },
  { q: "What is 'parc fermé'?", options: ["A French race circuit", "The area where cars are impounded after qualifying", "The pit lane entry zone", "The drivers' briefing room"], answer: 1, exp: "Parc fermé means 'closed park' in French. After qualifying, cars are sealed — teams cannot make significant changes before the race." },
  { q: "What new power unit rule arrives in 2026?", options: ["All-electric engines", "50/50 split between electric and combustion power", "Hydrogen fuel cells", "Elimination of turbochargers"], answer: 1, exp: "2026 introduces a power unit with roughly equal split between the combustion engine and the Motor Generator Unit-Heat (MGU-H removed), delivering approximately 50% of power electrically." },
  { q: "What is the 'undercut' strategy?", options: ["Driving under the safety car line", "Pitting before your rival to gain track position with fresh tyres", "Cutting chicanes to gain time", "Using soft tyres at the start"], answer: 1, exp: "The undercut means pitting before your rival. Fresh tyres give you a pace advantage, so when they pit, you can emerge ahead of them." },
  { q: "Which country hosts the Monaco Grand Prix?", options: ["France", "Italy", "Monaco", "Switzerland"], answer: 2, exp: "Monaco is an independent city-state on the French Riviera. The Monaco GP is the most glamorous and prestigious race on the calendar." },
  { q: "What does 'DNF' mean in F1?", options: ["Did Not Finish", "Did Not Fuel", "Driver Not Fast", "Denied No Fault"], answer: 0, exp: "DNF stands for Did Not Finish — awarded when a driver retires from the race due to mechanical failure, accident, or other issues." },
  { q: "How many laps is the Monaco Grand Prix?", options: ["56", "63", "78", "70"], answer: 2, exp: "Monaco runs 78 laps of its 3.337 km circuit — one of the shortest on the calendar but requiring enormous concentration." },
  { q: "Which manufacturer makes its F1 works debut in 2026?", options: ["Ford", "Audi", "BMW", "Porsche"], answer: 1, exp: "Audi officially enters F1 as a works constructor in 2026, rebranding the former Sauber/Kick team. They bring their own power unit, making them the first new manufacturer since Renault returned in 2016." },
];

function QuizSection() {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [answers, setAnswers] = useState([]);

  const q = QUIZ_QUESTIONS[current];

  function pick(idx) {
    if (selected !== null) return;
    setSelected(idx);
    const correct = idx === q.answer;
    if (correct) setScore(s => s + 1);
    setAnswers(a => [...a, { correct, selected: idx }]);
  }

  function next() {
    if (current + 1 >= QUIZ_QUESTIONS.length) {
      setFinished(true);
    } else {
      setCurrent(c => c + 1);
      setSelected(null);
    }
  }

  function restart() {
    setCurrent(0); setSelected(null); setScore(0); setFinished(false); setAnswers([]);
  }

  const pct = Math.round((score / QUIZ_QUESTIONS.length) * 100);
  const grade = pct >= 90 ? "🏆 F1 Expert" : pct >= 70 ? "🥈 Solid Fan" : pct >= 50 ? "🥉 Getting There" : "📚 Keep Learning";

  if (finished) return (
    <div>
      <div className="section-title">F1 <span>Quiz</span></div>
      <div className="section-line" />
      <div className="card" style={{ textAlign: "center", padding: "40px 20px", marginBottom: 24 }}>
        <div style={{ fontFamily: "Outfit", fontSize: 40, marginBottom: 12 }}>{grade.split(" ")[0]}</div>
        <div style={{ fontFamily: "Outfit", fontSize: 18, fontWeight: 900, color: "#e10600", marginBottom: 8 }}>{grade.split(" ").slice(1).join(" ")}</div>
        <div style={{ fontSize: 32, fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>{score} / {QUIZ_QUESTIONS.length}</div>
        <div style={{ fontSize: 14, color: "var(--text3)", marginBottom: 24 }}>{pct}% correct</div>
        <button onClick={restart} style={{ padding: "10px 28px", background: "#e10600", border: "none", color: "var(--text)", fontFamily: "Outfit", fontSize: 13, cursor: "pointer", borderRadius: 8 }}>Try again</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%,280px),1fr))", gap: 10 }}>
        {QUIZ_QUESTIONS.map((q, i) => (
          <div key={i} style={{ background: "var(--card-bg)", border: `1px solid ${answers[i]?.correct ? "rgba(0,220,120,0.3)" : "rgba(225,6,0,0.3)"}`, borderRadius: 8, padding: 12 }}>
            <div style={{ fontSize: 13, color: answers[i]?.correct ? "#00dc78" : "#e10600", fontFamily: "Outfit", marginBottom: 6 }}>{answers[i]?.correct ? "✓ CORRECT" : "✗ WRONG"}</div>
            <div style={{ fontSize: 12, color: "var(--text)", marginBottom: 6 }}>{q.q}</div>
            {!answers[i]?.correct && <div style={{ fontSize: 13, color: "#00dc78" }}>✓ {q.options[q.answer]}</div>}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      <div className="section-title">F1 <span>Quiz</span></div>
      <div className="section-line" />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <span style={{ fontSize: 12, color: "var(--text3)" }}>Question {current + 1} of {QUIZ_QUESTIONS.length}</span>
        <span style={{ fontFamily: "Outfit", fontSize: 13, color: "#e10600" }}>{score} pts</span>
      </div>
      <div className="quiz-progress"><div className="quiz-progress-fill" style={{ width: `${((current) / QUIZ_QUESTIONS.length) * 100}%` }} /></div>
      <div className="card" style={{ marginBottom: 20, padding: "24px 20px" }}>
        <div style={{ fontFamily: "Outfit", fontSize: 12, color: "#e10600", marginBottom: 12 }}>QUESTION {current + 1}</div>
        <div style={{ fontSize: 16, fontWeight: 700, color: "var(--text)", lineHeight: 1.5, marginBottom: 24 }}>{q.q}</div>
        {q.options.map((opt, i) => (
          <button key={opt} disabled={selected !== null} onClick={() => pick(i)}
            className={`quiz-option${selected !== null ? (i === q.answer ? " correct" : i === selected ? " wrong" : "") : ""}`}>
            <span style={{ fontFamily: "Outfit", fontSize: 12, minWidth: 20, color: "inherit" }}>{String.fromCharCode(65 + i)}</span>
            {opt}
          </button>
        ))}
        {selected !== null && (
          <div style={{ marginTop: 16, padding: "12px 14px", background: "rgba(225,6,0,0.04)", border: "1px solid rgba(225,6,0,0.15)", borderRadius: 8 }}>
            <div style={{ fontSize: 13, color: "#e10600", fontFamily: "Outfit", marginBottom: 6 }}>Explanation</div>
            <p style={{ fontSize: 12, color: "var(--text2)", lineHeight: 1.7 }}>{q.exp}</p>
            <button onClick={next} style={{ marginTop: 12, padding: "8px 20px", background: "#e10600", border: "none", color: "var(--text)", fontFamily: "Outfit", fontSize: 12, cursor: "pointer", borderRadius: 8 }}>
              {current + 1 >= QUIZ_QUESTIONS.length ? "See results" : "NEXT →"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── RACE PREDICTOR ───────────────────────────────────────────────────────────
const ACTIVE_DRIVERS_2026 = [
  { name: "Max Verstappen", team: "Red Bull", color: "#3671C6", short: "VER" },
  { name: "Isack Hadjar", team: "Red Bull", color: "#3671C6", short: "HAD" },
  { name: "Lewis Hamilton", team: "Ferrari", color: "#E8002D", short: "HAM" },
  { name: "Charles Leclerc", team: "Ferrari", color: "#E8002D", short: "LEC" },
  { name: "Lando Norris", team: "McLaren", color: "#FF8000", short: "NOR" },
  { name: "Oscar Piastri", team: "McLaren", color: "#FF8000", short: "PIA" },
  { name: "George Russell", team: "Mercedes", color: "#27F4D2", short: "RUS" },
  { name: "Kimi Antonelli", team: "Mercedes", color: "#27F4D2", short: "ANT" },
  { name: "Fernando Alonso", team: "Aston Martin", color: "#229971", short: "ALO" },
  { name: "Lance Stroll", team: "Aston Martin", color: "#229971", short: "STR" },
  { name: "Pierre Gasly", team: "Alpine", color: "#0093CC", short: "GAS" },
  { name: "Franco Colapinto", team: "Alpine", color: "#0093CC", short: "COL" },
  { name: "Esteban Ocon", team: "Haas", color: "#B6BABD", short: "OCO" },
  { name: "Oliver Bearman", team: "Haas", color: "#B6BABD", short: "BEA" },
  { name: "Carlos Sainz", team: "Williams", color: "#64C4FF", short: "SAI" },
  { name: "Alexander Albon", team: "Williams", color: "#64C4FF", short: "ALB" },
  { name: "Liam Lawson", team: "Racing Bulls", color: "#6692FF", short: "LAW" },
  { name: "Arvid Lindblad", team: "Racing Bulls", color: "#6692FF", short: "LIN" },
  { name: "Nico Hülkenberg", team: "Audi", color: "#BB0A21", short: "HUL" },
  { name: "Gabriel Bortoleto", team: "Audi", color: "#BB0A21", short: "BOR" },
  { name: "Valtteri Bottas", team: "Cadillac", color: "#CC0000", short: "BOT" },
  { name: "Sergio Perez", team: "Cadillac", color: "#CC0000", short: "PER" },
];

function RacePredictorSection() {
  const [picks, setPicks] = useState(Array(10).fill(null));
  const [submitted, setSubmitted] = useState(false);

  const nextRace = RACE_CALENDAR_2026.find(r => !r.cancelled && new Date(r.date) > new Date()) || RACE_CALENDAR_2026[RACE_CALENDAR_2026.length - 1];
  const selectedIds = picks.filter(Boolean).map(d => d.name);
  const downloadShareCard = useShareCard(picks, nextRace);

  function pick(driver) {
    if (selectedIds.includes(driver.name)) return;
    const firstEmpty = picks.findIndex(p => p === null);
    if (firstEmpty === -1) return;
    const newPicks = [...picks];
    newPicks[firstEmpty] = driver;
    setPicks(newPicks);
  }

  function removeSlot(i) {
    const newPicks = [...picks];
    newPicks[i] = null;
    const compacted = newPicks.filter(Boolean);
    while (compacted.length < 10) compacted.push(null);
    setPicks(compacted);
  }

  function reset() { setPicks(Array(10).fill(null)); setSubmitted(false); }

  const complete = picks.every(Boolean);

  return (
    <div>
      <div className="section-title">Race <span>Predictor</span></div>
      <div className="section-line" />
      <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 14px", background: "rgba(225,6,0,0.08)", border: "1px solid rgba(225,6,0,0.2)", borderRadius: 20, marginBottom: 20 }}>
        <span style={{ fontSize: 14 }}>{nextRace.flag}</span>
        <span style={{ fontFamily: "Outfit", fontSize: 13, color: "#e10600" }}>NEXT RACE: {nextRace.name} · Round {nextRace.round}</span>
      </div>
      <p style={{ fontSize: 13, color: "var(--text3)", lineHeight: 1.7, marginBottom: 20 }}>Pick your predicted top 10 finishers in order. Tap a driver to add them — tap a slot to remove. Then share your grid as a shareable image!</p>

      {submitted ? (
        <div>
          <div className="card" style={{ textAlign: "center", padding: "32px 20px", marginBottom: 20, borderColor: "#00dc78" }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🏁</div>
            <div style={{ fontFamily: "Outfit", fontSize: 14, color: "#00dc78", marginBottom: 8 }}>Prediction locked in!</div>
            <p style={{ fontSize: 12, color: "var(--text3)", marginBottom: 16 }}>Come back after the race to see how you did.</p>
            <button className="share-btn" onClick={downloadShareCard} style={{ margin: "0 auto" }}>
              📸 DOWNLOAD SHARE CARD
            </button>
          </div>
          <div style={{ marginBottom: 20 }}>
            {picks.map((d, i) => (
              <div key={i} className="predictor-slot" style={{ borderLeft: `3px solid ${d.color}` }}>
                <span className="predictor-slot-num">P{i + 1}</span>
                <span style={{ fontSize: 12, color: d.color, fontWeight: 700, fontFamily: "Outfit" }}>{d.short}</span>
                <span style={{ fontSize: 13, color: "var(--text)" }}>{d.name}</span>
                <span style={{ fontSize: 12, color: "var(--text3)", marginLeft: "auto" }}>{d.team}</span>
              </div>
            ))}
          </div>
          <button onClick={reset} style={{ padding: "8px 20px", background: "transparent", border: "1px solid var(--border2)", color: "var(--text2)", fontFamily: "Outfit", fontSize: 12, cursor: "pointer", borderRadius: 6 }}>Reset</button>
        </div>
      ) : (
        <div className="predictor-grid">
          <div>
            <div style={{ fontFamily: "Outfit", fontSize: 12, color: "#e10600", marginBottom: 12 }}>Your top 10</div>
            {picks.map((d, i) => (
              <div key={i} className="predictor-slot" style={{ borderLeft: `3px solid ${d ? d.color : "var(--border)"}`, cursor: d ? "pointer" : "default" }} onClick={() => d && removeSlot(i)}>
                <span className="predictor-slot-num">P{i + 1}</span>
                {d ? (
                  <>
                    <span style={{ fontSize: 13, color: d.color, fontWeight: 700, fontFamily: "Outfit" }}>{d.short}</span>
                    <span style={{ fontSize: 12, color: "var(--text)" }}>{d.name}</span>
                    <span style={{ fontSize: 12, color: "var(--text3)", marginLeft: "auto" }}>✕</span>
                  </>
                ) : (
                  <span style={{ fontSize: 13, color: "var(--text4)" }}>— tap a driver —</span>
                )}
              </div>
            ))}
            {complete && (
              <button onClick={() => setSubmitted(true)} style={{ marginTop: 12, width: "100%", padding: "12px", background: "linear-gradient(135deg, #e10600, #ff4020)", border: "none", color: "#fff", fontFamily: "Outfit", fontSize: 13, cursor: "pointer", borderRadius: 8, boxShadow: "0 4px 20px rgba(225,6,0,0.3)" }}>
                LOCK IN PREDICTION 🏁
              </button>
            )}
          </div>
          <div>
            <div style={{ fontFamily: "Outfit", fontSize: 12, color: "#e10600", marginBottom: 12 }}>Select drivers</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4, maxHeight: 440, overflowY: "auto" }}>
              {ACTIVE_DRIVERS_2026.map(d => {
                const isSelected = selectedIds.includes(d.name);
                return (
                  <button key={d.name} className={`predictor-driver-btn${isSelected ? " selected" : ""}`} onClick={() => pick(d)} disabled={isSelected} style={{ borderLeft: `3px solid ${d.color}` }}>
                    <span style={{ fontFamily: "Outfit", fontSize: 12, color: d.color, minWidth: 28 }}>{d.short}</span>
                    <span style={{ flex: 1 }}>{d.name}</span>
                    <span style={{ fontSize: 12, color: "var(--text3)" }}>{d.team}</span>
                    {isSelected && <span style={{ fontSize: 12, color: "#00dc78" }}>✓</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── NEWS SECTION ─────────────────────────────────────────────────────────────
function NewsSection() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadNews = useCallback(() => {
    fetch("/api/news")
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(data => { setNews(data.items || []); setLoading(false); setError(null); })
      .catch(err => { console.error("News fetch failed:", err); setError("Could not load news — please try again later."); setLoading(false); });
  }, []);

  useEffect(() => { loadNews(); }, [loadNews]);
  // Auto-refresh news every 5 minutes
  useAutoRefresh(loadNews, 5 * 60_000);

  function timeAgo(dateStr) {
    const diff = (Date.now() - new Date(dateStr)) / 1000;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  }

  return (
    <div>
      <SectionHeader title="F1" accent="News" group="Race & Stats" icon="📰"
        intro="The latest F1 headlines pulled live from Motorsport.com. Updated automatically." />
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", background: "rgba(0,220,120,0.08)", border: "1px solid rgba(0,220,120,0.25)", borderRadius: 20 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#00dc78", boxShadow: "0 0 6px #00dc78", animation: "pulse 2s infinite" }} />
          <span style={{ fontSize: 12, color: "#00dc78", fontFamily: "Outfit" }}>LIVE · Motorsport.com</span>
        </div>
      </div>
      {loading && (
        <div className="news-grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton-card">
              <div className="skeleton skel skel-img" />
              <div className="skeleton skel skel-title" />
              <div className="skeleton skel skel-line w-80" />
              <div className="skeleton skel skel-line w-40" />
            </div>
          ))}
        </div>
      )}
      {error && (
        <div className="card" style={{ borderColor: "#e10600", padding: 28, textAlign: "center" }}>
          <div style={{ fontSize: 32, marginBottom: 10 }}>📡</div>
          <div style={{ fontFamily: "Outfit", fontSize: 13, color: "#e10600", marginBottom: 6 }}>Connection error</div>
          <p style={{ color: "var(--text3)", fontSize: 13 }}>{error}</p>
        </div>
      )}
      {!loading && !error && news.length === 0 && <EmptyState icon="📰" title="No news found" sub="Could not load articles. Check back later." />}
      {!loading && !error && news.length > 0 && (
        <div className="news-grid">
          {news.map((item) => (
            <a key={item.link} href={item.link} target="_blank" rel="noopener noreferrer" className="news-card" style={{ textDecoration: "none" }}>
              {item.image && <img src={item.image} alt={item.title ? `Thumbnail for: ${item.title}` : "F1 news thumbnail"} className="news-img" onError={e => e.target.style.display = "none"} />}
              <div className="news-source">Motorsport.com</div>
              <div className="news-title">{item.title}</div>
              <div className="news-date">{timeAgo(item.pubDate)}</div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── SESSION TIMES SECTION ────────────────────────────────────────────────────
function SessionTimesSection() {
  const now = new Date();
  const nextRace = RACE_CALENDAR_2026.find(r => !r.cancelled && new Date(r.date) > now);
  if (!nextRace) return null;

  const raceDate = new Date(nextRace.date);
  // Build session schedule relative to race date
  const isSprint = nextRace.tags?.includes("Sprint");
  const sessions = isSprint ? [
    { label: "FP1", offset: -2 * 86400000 - 3 * 3600000 },
    { label: "Sprint Qualifying", offset: -2 * 86400000 },
    { label: "Sprint Race", offset: -86400000 - 3 * 3600000 },
    { label: "Qualifying", offset: -86400000 },
    { label: "Race", offset: 0 },
  ] : [
    { label: "FP1", offset: -2 * 86400000 - 5 * 3600000 },
    { label: "FP2", offset: -2 * 86400000 - 2 * 3600000 },
    { label: "FP3", offset: -86400000 - 4 * 3600000 },
    { label: "Qualifying", offset: -86400000 - 1 * 3600000 },
    { label: "Race", offset: 0 },
  ];

  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const fmtTime = d => d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const fmtDate = d => d.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });

  return (
    <div style={{ marginBottom: 32 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ fontFamily: "Outfit", fontSize: 13, color: "#e10600" }}>Next race weekend</div>
        <div style={{ fontFamily: "Outfit", fontSize: 14, fontWeight: 700, color: "var(--text)" }}>{nextRace.flag} {nextRace.name}</div>
        <div style={{ fontSize: 13, color: "var(--text3)", marginLeft: "auto" }}>Times in your timezone · {tz}</div>
      </div>
      <div className="session-grid">
        {sessions.map(s => {
          const d = new Date(raceDate.getTime() + s.offset);
          const isPast = d < now;
          const isNext = !isPast && sessions.findIndex(x => new Date(raceDate.getTime() + x.offset) > now) === sessions.indexOf(s);
          return (
            <div key={s.label} className="session-card" style={{ borderColor: isNext ? "#e10600" : isPast ? "var(--border)" : "var(--border)", opacity: isPast ? 0.5 : 1, position: "relative", overflow: "hidden" }}>
              {isNext && <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "#e10600" }} />}
              <div className="session-type">{s.label}</div>
              <div className="session-time">{fmtTime(d)}</div>
              <div className="session-date">{fmtDate(d)}</div>
              {isPast && <div style={{ fontSize: 12, color: "#00dc78", fontFamily: "Outfit", marginTop: 4 }}>Done</div>}
              {isNext && <div style={{ fontSize: 12, color: "#e10600", fontFamily: "Outfit", marginTop: 4 }}>Next ▲</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── CONSTRUCTOR STANDINGS (derived from driver standings) ────────────────────
function buildConstructorStandings(standings) {
  const teamMap = {};
  const TEAM_COLOURS = {
    "red bull": "#3671C6", "ferrari": "#E8002D", "mclaren": "#FF8000",
    "mercedes": "#27F4D2", "aston martin": "#229971", "alpine": "#0093CC",
    "williams": "#64C4FF", "racing bulls": "#6692FF", "haas": "#B6BABD",
    "audi": "#52E252", "cadillac": "#CC0000", "sauber": "#52E252",
  };
  standings.forEach(row => {
    const key = row.team.toLowerCase();
    if (!teamMap[key]) teamMap[key] = { team: row.team, pts: 0, colour: row.teamColour || TEAM_COLOURS[key] || "#888" };
    teamMap[key].pts += row.pts;
  });
  return Object.values(teamMap).sort((a, b) => b.pts - a.pts).map((t, i) => ({ ...t, pos: i + 1 }));
}

// ─── POINTS GRAPH SECTION ─────────────────────────────────────────────────────
function PointsGraph({ standings }) {
  if (!standings || standings.length === 0) return null;
  const top10 = standings.slice(0, 10);
  const max = top10[0]?.pts || 1;

  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ fontFamily: "Outfit", fontSize: 13, color: "#e10600", marginBottom: 14 }}>Points distribution</div>
      {top10.map(row => (
        <div key={row.name} className="graph-bar-row">
          <div className="graph-bar-name" style={{ color: "var(--text2)" }}>{row.name.split(" ").slice(-1)[0]}</div>
          <div className="graph-bar-track">
            <div className="graph-bar-fill" style={{ width: `${(row.pts / max) * 100}%`, background: row.teamColour || "#e10600" }}>
              {row.pts > 0 && <span className="graph-bar-val">{row.pts}</span>}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── GLOBAL SEARCH ────────────────────────────────────────────────────────────
const SEARCH_INDEX = [
  // Drivers — full name, team, bio keywords
  ...DRIVERS_2025.map(d => ({
    type: "Driver", title: d.name, sub: `${d.team} · ${d.championships ? d.championships + "× Champion · " : ""}${d.wins} wins`,
    section: "drivers", icon: "🏎️", color: d.teamColor, extra: `#${d.number}`
  })),
  // Glossary — full definition searchable
  ...GLOSSARY.map(g => ({
    type: "Term", title: g.term, sub: g.def.slice(0, 80) + "…",
    section: "glossary", icon: "📖", color: g.catColor || "#e10600",
    keywords: g.def.toLowerCase()
  })),
  // Circuits — name, circuit, description, tags all searchable
  ...RACE_CALENDAR_2026.map(r => ({
    type: "Circuit", title: r.name, sub: `${r.circuit} · Round ${r.round} · ${r.length}`,
    section: "circuits", icon: "🗺️", color: "#00dc78", extra: r.flag,
    keywords: (r.desc + " " + r.tags.join(" ")).toLowerCase()
  })),
  // Rules — title and plain text searchable
  ...F1_RULES.map(rule => ({
    type: "Rule", title: rule.title, sub: rule.plain.slice(0, 80) + "…",
    section: "rules", icon: rule.icon, color: "#FFD700",
    keywords: (rule.plain + " " + rule.example).toLowerCase()
  })),
  // Teams
  ...TEAMS_2026.map(t => ({
    type: "Team", title: t.name, sub: `${t.engine} · ${t.drivers.join(" & ")}`,
    section: "teams", icon: "🔧", color: t.color,
    keywords: (t.desc + " " + t.engineNote).toLowerCase()
  })),
  // Sections
  { type: "Section", title: "How F1 Works", sub: "Race weekends, qualifying, tyres & strategy", section: "how", icon: "🏁", color: "#e10600" },
  { type: "Section", title: "Points System", sub: "How points are scored & championships decided", section: "points", icon: "📊", color: "#e10600" },
  { type: "Section", title: "Driver Compare", sub: "Radar chart — pick any two drivers head-to-head", section: "drivercompare", icon: "🆚", color: "#FF8000" },
  { type: "Section", title: "Championship Tracker", sub: "Round-by-round WDC battle 2021–2024", section: "championship", icon: "📈", color: "#3671C6" },
  { type: "Section", title: "Tyre Strategy", sub: "Pit stop strategies from iconic races visualised", section: "tyrestrategy", icon: "🏎", color: "#FFD700" },
  { type: "Section", title: "Which Team Are You?", sub: "8 personality questions to find your F1 team", section: "teamquiz", icon: "🎯", color: "#229971" },
  { type: "Section", title: "Teammate H2H", sub: "2024 qualifying & race head-to-head records", section: "h2h", icon: "⚔️", color: "#9966FF" },
  { type: "Section", title: "Race Predictor", sub: "Build & share your predicted top 10 grid", section: "predictor", icon: "🔮", color: "#e10600" },
  { type: "Section", title: "F1 Quiz", sub: "15 questions to test your knowledge", section: "quiz", icon: "🧠", color: "#27F4D2" },
  { type: "Section", title: "Live Results", sub: "Race results, driver & constructor standings", section: "results", icon: "🏆", color: "#FFD700" },
  { type: "Section", title: "Live Standings", sub: "Current 2026 driver & constructor championship standings", section: "standings", icon: "📊", color: "#e10600" },
  { type: "Section", title: "All-Time Records", sub: "Most wins, poles, titles & fastest laps in history", section: "records", icon: "🎖️", color: "#cd7f32" },
  { type: "Section", title: "2026 Season Review", sub: "Team by team, race by race, and the young drivers", section: "preview", icon: "🔭", color: "#e10600" },
  { type: "Section", title: "F1 News", sub: "Latest headlines from Motorsport.com", section: "news", icon: "📰", color: "#00dc78" },
  { type: "Section", title: "Pit Wall", sub: "Live driver & constructor standings, calendar & paddock news", section: "pitwall", icon: "📡", color: "#d4a017" },
  { type: "Section", title: "Driver Changes", sub: "Every major move 2018–2026 explained", section: "history", icon: "📅", color: "#606080" },
  { type: "Section", title: "Car Compare 2025 vs 2026", sub: "Technical regulation changes side by side", section: "compare", icon: "⚡", color: "#e10600" },
  { type: "Section", title: "Race Weekend Schedule", sub: "Full session timetable in your local timezone with live countdown", section: "schedule", icon: "📅", color: "#00dc78" },
  { type: "Section", title: "Reliability Tracker", sub: "DNFs and retirements leaderboard for the 2026 season", section: "reliability", icon: "🔧", color: "#FF8000" },
  { type: "Section", title: "Watch Your First Race", sub: "Step-by-step interactive guide for complete newcomers", section: "firstrace", icon: "🎬", color: "#27F4D2" },
  { type: "Section", title: "Flag Guide", sub: "Every F1 flag explained — green, yellow, red, blue, black & more", section: "flags", icon: "🏴", color: "#FFD700" },
];

// Deep search — also match keywords field
function searchIndex(query) {
  const q = query.toLowerCase();
  return SEARCH_INDEX.filter(item =>
    item.title.toLowerCase().includes(q) ||
    (item.sub || "").toLowerCase().includes(q) ||
    (item.keywords || "").includes(q)
  ).slice(0, 8);
}

const TYPE_COLORS = {
  Driver: "#e10600", Term: "#9966FF", Circuit: "#00dc78", Section: "#606080"
};

function GlobalSearch({ onNavigate }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(-1);
  const ref = useRef();
  const inputRef = useRef();

  useEffect(() => {
    function handle(e) { if (!ref.current?.contains(e.target)) setOpen(false); }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  const results = query.length > 1 ? searchIndex(query) : [];

  function handleKey(e) {
    if (!open) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setFocused(f => Math.min(f + 1, results.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setFocused(f => Math.max(f - 1, 0)); }
    if (e.key === "Enter" && focused >= 0 && results[focused]) {
      onNavigate(results[focused].section); setQuery(""); setOpen(false); setFocused(-1);
    }
    if (e.key === "Escape") { setOpen(false); setFocused(-1); }
  }

  // Highlight matched text
  function highlight(text, q) {
    if (!q || q.length < 2) return text;
    const idx = text.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return text;
    return <>{text.slice(0, idx)}<mark style={{ background: "rgba(225,6,0,0.25)", color: "var(--text)", borderRadius: 8, padding: "0 1px" }}>{text.slice(idx, idx + q.length)}</mark>{text.slice(idx + q.length)}</>;
  }

  return (
    <div ref={ref} style={{ position: "relative", width: "100%", maxWidth: 480 }}>
      <div style={{
        display: "flex", alignItems: "center", gap: 10, padding: "9px 14px",
        background: "var(--card-bg)", border: `1px solid ${open ? "rgba(225,6,0,0.4)" : "var(--glass-border)"}`,
        borderRadius: 10, transition: "border-color 0.2s, box-shadow 0.2s",
        boxShadow: open ? "0 0 0 3px rgba(225,6,0,0.08)" : "var(--shadow)",
        backdropFilter: "blur(12px)",
      }}>
        <span style={{ fontSize: 14, color: "var(--text3)", flexShrink: 0 }}>🔍</span>
        <label htmlFor="global-search" style={{ display: "none" }}>Search sections</label>
        <input ref={inputRef}
          id="global-search"
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true); setFocused(-1); }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKey}
          placeholder="Search drivers, circuits, features..."
          style={{ flex: 1, background: "none", border: "none", outline: "none", color: "var(--text)", fontSize: 13, fontFamily: "Outfit, sans-serif" }}
        />
        {query && (
          <button onClick={() => { setQuery(""); setOpen(false); inputRef.current?.focus(); }}
            style={{ background: "none", border: "none", color: "var(--text4)", cursor: "pointer", fontSize: 13, lineHeight: 1, padding: "2px 4px", borderRadius: 8, transition: "color 0.15s" }}
            onMouseEnter={e => e.target.style.color = "var(--text)"}
            onMouseLeave={e => e.target.style.color = "var(--text4)"}>✕</button>
        )}
        {!query && <span style={{ fontSize: 12, color: "var(--text4)", fontFamily: "Outfit", flexShrink: 0 }}>⌘K</span>}
      </div>

      {open && query.length > 1 && (
        <div style={{
          position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0,
          background: "rgba(10,10,20,0.95)", backdropFilter: "blur(24px)",
          border: "1px solid var(--glass-border)", borderTop: "2px solid #e10600",
          borderRadius: "0 0 12px 12px", zIndex: 500,
          boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
          overflow: "hidden",
        }}>
          {results.length > 0 ? (
            <>
              {results.map((r, i) => (
                <button key={r.section}
                  onClick={() => { onNavigate(r.section); setQuery(""); setOpen(false); setFocused(-1); }}
                  style={{
                    display: "flex", alignItems: "center", gap: 12, width: "100%",
                    padding: "11px 16px", background: focused === i ? "rgba(225,6,0,0.08)" : "none",
                    border: "none", borderBottom: "1px solid var(--border)", cursor: "pointer",
                    textAlign: "left", transition: "background 0.1s",
                  }}
                  onMouseEnter={() => setFocused(i)}
                  onMouseLeave={() => setFocused(-1)}>
                  {/* Icon with team/type colour background */}
                  <div style={{
                    width: 36, height: 36, borderRadius: 8, flexShrink: 0,
                    background: `${r.color || "#e10600"}18`,
                    border: `1px solid ${r.color || "#e10600"}33`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 16,
                  }}>
                    {r.extra || r.icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text)", marginBottom: 2 }}>
                      {highlight(r.title, query)}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {r.sub}
                    </div>
                  </div>
                  {/* Type badge */}
                  <div style={{
                    fontSize: 12, fontFamily: "Outfit",
                    padding: "2px 7px", borderRadius: 20, flexShrink: 0,
                    background: `${TYPE_COLORS[r.type] || "#606080"}18`,
                    color: TYPE_COLORS[r.type] || "#606080",
                    border: `1px solid ${TYPE_COLORS[r.type] || "#606080"}33`,
                  }}>{r.type}</div>
                </button>
              ))}
              <div style={{ padding: "8px 16px", fontSize: 12, color: "var(--text4)", fontFamily: "Outfit" }}>
                {results.length} RESULT{results.length !== 1 ? "S" : ""} · ↑↓ NAVIGATE · ↵ SELECT
              </div>
            </>
          ) : (
            <div style={{ padding: "24px 16px", textAlign: "center" }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>🔎</div>
              <div style={{ fontFamily: "Outfit", fontSize: 12, color: "var(--text3)" }}>No results for "{query.toUpperCase()}"</div>
              <div style={{ fontSize: 13, color: "var(--text4)", marginTop: 4 }}>Try a driver name, circuit, or F1 term</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}


// ─── Countdown Component ─────────────────────────────────────────────────────
function RaceCountdown() {
  const [timeLeft, setTimeLeft] = useState(null);
  const [nextRace, setNextRace] = useState(null);

  useEffect(() => {
    const upcoming = RACE_CALENDAR_2026
      .filter(r => !r.cancelled && new Date(r.date) > new Date())
      .sort((a, b) => new Date(a.date) - new Date(b.date));
    if (!upcoming.length) return;
    setNextRace(upcoming[0]);

    function tick() {
      const diff = new Date(upcoming[0].date) - new Date();
      if (diff <= 0) { setTimeLeft({ d:0,h:0,m:0,s:0 }); return; }
      setTimeLeft({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  if (!nextRace || !timeLeft) return null;
  const pad = n => String(n).padStart(2, "0");

  return (
    <div className="countdown-wrap">
      <div className="countdown-label">Next Race</div>
      <div className="countdown-race">{nextRace.flag} {nextRace.name} · Round {nextRace.round}</div>
      <div className="countdown-tiles">
        {[["d","Days"],["h","Hours"],["m","Mins"],["s","Secs"]].map(([k, label]) => (
          <div className="countdown-tile" key={k}>
            <div className="countdown-num">{pad(timeLeft[k])}</div>
            <div className="countdown-unit">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Circuits Section ────────────────────────────────────────────────────────

// ─── CHAMPIONSHIP BATTLE DATA ────────────────────────────────────────────────
const CHAMPIONSHIP_SEASONS = {
  2021: {
    title: "The Greatest Season Ever?",
    drama: "Decided on final lap, final race",
    note: "Verstappen & Hamilton were tied going into Abu Dhabi. A controversial late safety car restart handed Verstappen the title on the last lap.",
    drivers: [
      { name: "Verstappen", short: "VER", color: "#3671C6", team: "Red Bull" },
      { name: "Hamilton", short: "HAM", color: "#27F4D2", team: "Mercedes" },
      { name: "Bottas", short: "BOT", color: "#00A6B4", team: "Mercedes" },
      { name: "Pérez", short: "PER", color: "#2060C0", team: "Red Bull" },
    ],
    rounds: [
      { label: "R1", points: [18, 25, 15, 0] },
      { label: "R5", points: [105, 94, 67, 40] },
      { label: "R10", points: [156, 177, 108, 90] },
      { label: "R15", points: [226, 221, 133, 120] },
      { label: "R18", points: [293, 287, 155, 149] },
      { label: "R21", points: [369, 369, 192, 183] },
      { label: "Final", points: [395, 387, 226, 190] },
    ],
  },
  2022: {
    title: "Ground Effect Revolution",
    drama: "Leclerc led, then Red Bull took over",
    note: "Ferrari started brilliantly but reliability failures gifted Verstappen the title. He won 15 of 22 races and broke the single-season wins record.",
    drivers: [
      { name: "Verstappen", short: "VER", color: "#3671C6", team: "Red Bull" },
      { name: "Leclerc", short: "LEC", color: "#E8002D", team: "Ferrari" },
      { name: "Pérez", short: "PER", color: "#2060C0", team: "Red Bull" },
      { name: "Russell", short: "RUS", color: "#27F4D2", team: "Mercedes" },
    ],
    rounds: [
      { label: "R1", points: [0, 26, 0, 4] },
      { label: "R5", points: [59, 104, 54, 28] },
      { label: "R10", points: [175, 138, 129, 84] },
      { label: "R14", points: [258, 178, 173, 111] },
      { label: "R18", points: [341, 235, 222, 158] },
      { label: "Final", points: [454, 308, 305, 275] },
    ],
  },
  2023: {
    title: "Verstappen Steamroller",
    drama: "Record 19 wins in a single season",
    note: "Red Bull won 21 of 22 races. Verstappen was in a class of his own — he even took pole and won at tracks Red Bull historically struggled at.",
    drivers: [
      { name: "Verstappen", short: "VER", color: "#3671C6", team: "Red Bull" },
      { name: "Pérez", short: "PER", color: "#2060C0", team: "Red Bull" },
      { name: "Alonso", short: "ALO", color: "#229971", team: "Aston Martin" },
      { name: "Hamilton", short: "HAM", color: "#27F4D2", team: "Mercedes" },
    ],
    rounds: [
      { label: "R1", points: [25, 16, 15, 18] },
      { label: "R5", points: [119, 84, 75, 44] },
      { label: "R10", points: [229, 150, 131, 111] },
      { label: "R15", points: [331, 189, 174, 158] },
      { label: "R20", points: [514, 240, 206, 194] },
      { label: "Final", points: [575, 285, 234, 234] },
    ],
  },
  2024: {
    title: "McLaren vs Red Bull",
    drama: "Norris pushed Verstappen to the limit",
    note: "Verstappen took his 4th title despite McLaren running the fastest car in the second half of the season. Norris cut a 119-point deficit to just 47 at one stage.",
    drivers: [
      { name: "Verstappen", short: "VER", color: "#3671C6", team: "Red Bull" },
      { name: "Norris", short: "NOR", color: "#FF8000", team: "McLaren" },
      { name: "Leclerc", short: "LEC", color: "#E8002D", team: "Ferrari" },
      { name: "Piastri", short: "PIA", color: "#FF6600", team: "McLaren" },
    ],
    rounds: [
      { label: "R1", points: [25, 2, 15, 8] },
      { label: "R5", points: [136, 62, 56, 39] },
      { label: "R10", points: [194, 131, 113, 81] },
      { label: "R15", points: [303, 241, 217, 179] },
      { label: "R20", points: [362, 331, 272, 222] },
      { label: "Final", points: [437, 374, 356, 292] },
    ],
  },
};

// ─── H2H TEAMMATE DATA ────────────────────────────────────────────────────────
const H2H_DATA_2024 = [
  { team: "Red Bull", color: "#3671C6", d1: "Verstappen", d2: "Pérez", qualiD1: 19, qualiD2: 5, raceD1: 20, raceD2: 4, note: "Verstappen dominated every metric." },
  { team: "Ferrari", color: "#E8002D", d1: "Leclerc", d2: "Sainz", qualiD1: 16, qualiD2: 8, raceD1: 13, raceD2: 11, note: "Sainz was closer in races than qualifying." },
  { team: "McLaren", color: "#FF8000", d1: "Norris", d2: "Piastri", qualiD1: 13, qualiD2: 11, raceD1: 12, raceD2: 12, note: "Remarkably even — the best team pairing of 2024." },
  { team: "Mercedes", color: "#27F4D2", d1: "Hamilton", d2: "Russell", qualiD1: 9, qualiD2: 15, raceD1: 9, raceD2: 15, note: "Russell outperformed Hamilton in his final Mercedes season." },
  { team: "Aston Martin", color: "#229971", d1: "Alonso", d2: "Stroll", qualiD1: 19, qualiD2: 5, raceD1: 17, raceD2: 7, note: "Alonso comprehensively outpaced his teammate." },
  { team: "Alpine", color: "#0093CC", d1: "Gasly", d2: "Ocon", qualiD1: 12, qualiD2: 12, raceD1: 11, raceD2: 13, note: "Closest qualifying battle of any team in 2024." },
  { team: "Williams", color: "#64C4FF", d1: "Albon", d2: "Sargeant/Colapinto", qualiD1: 20, qualiD2: 4, raceD1: 19, raceD2: 5, note: "Albon dominated — another case for 'team's best driver'." },
  { team: "Haas", color: "#B6BABD", d1: "Hülkenberg", d2: "Magnussen", qualiD1: 17, qualiD2: 7, raceD1: 15, raceD2: 9, note: "Hülkenberg's best season in years." },
];

// ─── TYRE STRATEGY DATA ───────────────────────────────────────────────────────
const TYRE_STRATEGIES = [
  {
    race: "2023 Bahrain GP", laps: 57,
    desc: "Classic two-stopper on a circuit that's hard on tyres. Medium-Hard-Hard was the dominant strategy.",
    compounds: { S: { color: "#e10600", label: "SOFT" }, M: { color: "#FFD700", label: "MEDIUM" }, H: { color: "#f0f0f0", label: "HARD" }, I: { color: "#4CAF50", label: "INTER" } },
    strategies: [
      { driver: "Verstappen (P1)", stints: [{ c:"M", laps:14 }, { c:"H", laps:22 }, { c:"H", laps:21 }] },
      { driver: "Pérez (P2)", stints: [{ c:"M", laps:16 }, { c:"H", laps:19 }, { c:"H", laps:22 }] },
      { driver: "Alonso (P3)", stints: [{ c:"M", laps:13 }, { c:"H", laps:24 }, { c:"H", laps:20 }] },
      { driver: "Sainz (P4)", stints: [{ c:"M", laps:13 }, { c:"H", laps:20 }, { c:"H", laps:24 }] },
    ],
  },
  {
    race: "2021 Abu Dhabi GP", laps: 58,
    desc: "The race that decided the championship on the final lap. Verstappen switched to Softs late — Hamilton stayed out. The late safety car changed everything.",
    compounds: { S: { color: "#e10600", label: "SOFT" }, M: { color: "#FFD700", label: "MEDIUM" }, H: { color: "#f0f0f0", label: "HARD" } },
    strategies: [
      { driver: "Verstappen (P1)", stints: [{ c:"M", laps:14 }, { c:"H", laps:26 }, { c:"S", laps:18 }] },
      { driver: "Hamilton (P2)", stints: [{ c:"M", laps:14 }, { c:"H", laps:44 }] },
      { driver: "Leclerc (P3)", stints: [{ c:"H", laps:25 }, { c:"M", laps:33 }] },
      { driver: "Sainz (P5)", stints: [{ c:"M", laps:14 }, { c:"H", laps:27 }, { c:"S", laps:17 }] },
    ],
  },
  {
    race: "2022 Monaco GP", laps: 78,
    desc: "Monaco almost always produces a one-stop race — overtaking is nearly impossible so track position is everything. Tyre choice at the start defines your race.",
    compounds: { S: { color: "#e10600", label: "SOFT" }, M: { color: "#FFD700", label: "MEDIUM" }, H: { color: "#f0f0f0", label: "HARD" }, I: { color: "#4CAF50", label: "INTER" }, W: { color: "#3399ff", label: "WET" } },
    strategies: [
      { driver: "Pérez (P1)", stints: [{ c:"I", laps:8 }, { c:"M", laps:40 }, { c:"H", laps:30 }] },
      { driver: "Alonso (P2)", stints: [{ c:"I", laps:8 }, { c:"M", laps:42 }, { c:"H", laps:28 }] },
      { driver: "Leclerc (DNS)", stints: [{ c:"I", laps:1 }] },
      { driver: "Sainz (P3)", stints: [{ c:"I", laps:8 }, { c:"M", laps:39 }, { c:"H", laps:31 }] },
    ],
  },
  {
    race: "2024 British GP", laps: 52,
    desc: "Silverstone's weather unpredictability made this a strategic masterclass. Teams juggled between inters and slicks as the track dried.",
    compounds: { S: { color: "#e10600", label: "SOFT" }, M: { color: "#FFD700", label: "MEDIUM" }, H: { color: "#f0f0f0", label: "HARD" }, I: { color: "#4CAF50", label: "INTER" } },
    strategies: [
      { driver: "Hamilton (P1)", stints: [{ c:"I", laps:5 }, { c:"M", laps:15 }, { c:"H", laps:12 }, { c:"S", laps:20 }] },
      { driver: "Verstappen (P5)", stints: [{ c:"I", laps:6 }, { c:"H", laps:18 }, { c:"M", laps:28 }] },
      { driver: "Norris (P2)", stints: [{ c:"I", laps:5 }, { c:"M", laps:17 }, { c:"S", laps:30 }] },
      { driver: "Piastri (P3)", stints: [{ c:"I", laps:5 }, { c:"M", laps:16 }, { c:"H", laps:31 }] },
    ],
  },
];

// ─── TEAM PERSONALITY QUIZ DATA ──────────────────────────────────────────────
const TEAM_QUIZ_QUESTIONS = [
  {
    q: "It's Saturday night before a big event. You're:",
    options: [
      { text: "Asleep by 10pm. Preparation is everything.", scores: { redbull: 2, mercedes: 3, ferrari: 0, mclaren: 1 } },
      { text: "Out at a rooftop bar. Life's too short.", scores: { ferrari: 3, alpine: 2, haas: 1, williams: 1 } },
      { text: "Watching rival footage and taking notes.", scores: { mercedes: 2, mclaren: 3, rb: 2, aston: 1 } },
      { text: "Still working. Sleep is for the off-season.", scores: { redbull: 3, ferrari: 1, audi: 2, cadillac: 1 } },
    ],
  },
  {
    q: "When things go wrong, your instinct is to:",
    options: [
      { text: "Stay calm. Panic costs you more time than the problem.", scores: { mercedes: 3, mclaren: 2, aston: 2, williams: 1 } },
      { text: "Find someone to blame immediately.", scores: { ferrari: 3, redbull: 1, haas: 1, alpine: 1 } },
      { text: "Double down — you'll outwork the problem.", scores: { redbull: 3, rb: 2, cadillac: 2, audi: 1 } },
      { text: "Go back to first principles and innovate.", scores: { mclaren: 3, mercedes: 2, audi: 3, williams: 2 } },
    ],
  },
  {
    q: "Your leadership style is:",
    options: [
      { text: "Brilliant but demanding — excellence or nothing.", scores: { redbull: 3, ferrari: 2, mercedes: 1, mclaren: 1 } },
      { text: "Collaborative. Everyone's voice matters.", scores: { williams: 3, mclaren: 2, aston: 2, rb: 1 } },
      { text: "Charismatic. You lead through personality.", scores: { ferrari: 3, alpine: 2, cadillac: 2, haas: 1 } },
      { text: "Data-driven. Feelings are a distraction.", scores: { mercedes: 3, redbull: 2, rb: 2, audi: 2 } },
    ],
  },
  {
    q: "In competition, you most want to:",
    options: [
      { text: "Win every single thing. Second is the first loser.", scores: { redbull: 3, ferrari: 2, mercedes: 2, mclaren: 1 } },
      { text: "Surprise everyone with an unexpected result.", scores: { williams: 3, haas: 3, rb: 2, cadillac: 2 } },
      { text: "Build something sustainable for the long term.", scores: { mercedes: 3, mclaren: 3, aston: 2, audi: 2 } },
      { text: "Put on a show — the spectacle matters.", scores: { ferrari: 3, alpine: 2, cadillac: 1, williams: 1 } },
    ],
  },
  {
    q: "Your relationship with tradition is:",
    options: [
      { text: "Tradition is everything. History defines you.", scores: { ferrari: 3, williams: 2, mercedes: 1, mclaren: 1 } },
      { text: "Respect it, but you're building your own legacy.", scores: { redbull: 2, mclaren: 3, aston: 2, rb: 2 } },
      { text: "Burn it down. New eras need new thinking.", scores: { audi: 3, cadillac: 3, alpine: 2, haas: 1 } },
      { text: "What tradition? You're only focused on next weekend.", scores: { haas: 3, rb: 2, redbull: 1, cadillac: 1 } },
    ],
  },
  {
    q: "How do you handle the media?",
    options: [
      { text: "Every word is measured and strategic.", scores: { mercedes: 3, mclaren: 2, audi: 2, aston: 1 } },
      { text: "Passionately. You wear your heart on your sleeve.", scores: { ferrari: 3, alpine: 2, haas: 1, williams: 1 } },
      { text: "Directly. You say exactly what you think.", scores: { redbull: 3, rb: 2, haas: 2, cadillac: 2 } },
      { text: "You're building a brand, not just answering questions.", scores: { cadillac: 3, williams: 2, alpine: 2, aston: 2 } },
    ],
  },
  {
    q: "Your preferred car is:",
    options: [
      { text: "A German precision machine. Engineered to perfection.", scores: { mercedes: 3, audi: 3, aston: 1, rb: 1 } },
      { text: "A beautiful Italian masterpiece — even if unreliable.", scores: { ferrari: 3, alpine: 1, mclaren: 1, haas: 1 } },
      { text: "An understated British supercar. No fuss, just fast.", scores: { mclaren: 3, williams: 3, aston: 2, redbull: 1 } },
      { text: "An American muscle car. Loud, proud, here to prove something.", scores: { cadillac: 3, haas: 2, redbull: 1, rb: 1 } },
    ],
  },
  {
    q: "On your day off, you're:",
    options: [
      { text: "At the simulator. You don't really take days off.", scores: { redbull: 3, mercedes: 2, ferrari: 1, rb: 2 } },
      { text: "Hiking, cycling, or doing something active outdoors.", scores: { mclaren: 2, williams: 2, alpine: 3, aston: 2 } },
      { text: "At a glamorous event — seen and noticed.", scores: { ferrari: 3, cadillac: 2, alpine: 1, haas: 1 } },
      { text: "Quietly at home. Fame isn't really your thing.", scores: { audi: 3, rb: 2, williams: 2, haas: 2 } },
    ],
  },
];

const TEAM_QUIZ_RESULTS = {
  redbull: { name: "Oracle Red Bull Racing", emoji: "🔵", color: "#3671C6", desc: "You're a winner. Period. You expect excellence from yourself and everyone around you, you work obsessively hard, and second place makes you physically uncomfortable. You've probably already thought about tomorrow's schedule. Verstappen would approve." },
  mercedes: { name: "Mercedes-AMG Petronas", emoji: "🩵", color: "#27F4D2", desc: "Strategic, disciplined, and always thinking three moves ahead. You built something dominant through engineering genius and systematic thinking. You handle pressure like a professional and never let emotions override logic. Hamilton's kind of person." },
  ferrari: { name: "Scuderia Ferrari", emoji: "🔴", color: "#E8002D", desc: "Passionate, dramatic, and deeply tied to history. You feel everything intensely, you want to put on a show, and you'd rather lose brilliantly than win boringly. The Tifosi would love you — even if you occasionally forget to put the tyres on." },
  mclaren: { name: "McLaren F1 Team", emoji: "🧡", color: "#FF8000", desc: "Methodical, innovative, and quietly building something special. You learn from every mistake, you surround yourself with great people, and your patience eventually pays off. The comeback story. Norris and Piastri's team all the way." },
  astonmartin: { name: "Aston Martin Aramco", emoji: "💚", color: "#229971", desc: "Ambitious and refined. You have huge dreams, the resources to back them up, and a flair for doing things in style. You're playing the long game — and you've got Fernando Alonso on side, which means you're definitely not giving up." },
  alpine: { name: "Alpine F1 Team", emoji: "💙", color: "#0093CC", desc: "Creative, passionate, and a little chaotic — but lovably so. You approach problems differently, you're not afraid to change direction, and you believe deeply in the underdog story. Also: you definitely have strong opinions about cheese." },
  williams: { name: "Williams Racing", emoji: "🩵", color: "#64C4FF", desc: "A genuine soul with a great story to tell. You've been through tough times but you never lost your identity, and you're building back with real purpose. You don't need to shout about it — your results will do the talking." },
  haas: { name: "MoneyGram Haas F1 Team", emoji: "⚪", color: "#B6BABD", desc: "Pragmatic, direct, and quietly competitive. You don't have the biggest budget or the fanciest factory, but you maximise what you've got. You speak your mind, you don't do politics, and you occasionally produce a massive upset result." },
  rb: { name: "Racing Bulls", emoji: "💙", color: "#6692FF", desc: "You're the next generation energy. Young, hungry, and not intimidated by anyone. You love developing talent, you move fast, and you don't mind being overlooked — because you're about to prove everyone wrong." },
  audi: { name: "Audi F1 Team", emoji: "🔴", color: "#BB0A21", desc: "You're here to build something historic from the ground up. You've got the resources, the engineering mindset, and the patience for a long project. The first year might be bumpy, but you're thinking decade-long. German engineering, F1 scale." },
  cadillac: { name: "Cadillac F1 Team", emoji: "🇺🇸", color: "#CC0000", desc: "The American dream. You're bold, you back yourself against the establishment, and you're not afraid to be the newcomer in a room full of history. Everyone said it couldn't be done. You're proving them wrong, one lap at a time." },
};

// ─── DRIVER COMPARE SECTION ──────────────────────────────────────────────────
function RadarChart({ d1, d2, color1, color2 }) {
  const axes = [
    { label: "Speed", key: "skill" },
    { label: "Racecraft", key: "racecraft" },
    { label: "Consistency", key: "consistency" },
    { label: "Media", key: "media" },
  ];
  const cx = 130, cy = 130, r = 95;
  const n = axes.length;
  const toXY = (val, i) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    const ratio = val / 100;
    return { x: cx + r * ratio * Math.cos(angle), y: cy + r * ratio * Math.sin(angle) };
  };
  const labelXY = (i) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    return { x: cx + (r + 22) * Math.cos(angle), y: cy + (r + 22) * Math.sin(angle) };
  };
  const polygon = (driver) => axes.map((a, i) => {
    const pt = toXY(driver[a.key], i);
    return `${pt.x},${pt.y}`;
  }).join(" ");

  return (
    <svg width="260" height="260" style={{ overflow: "visible" }}>
      {/* Grid rings */}
      {[0.25, 0.5, 0.75, 1].map(frac => (
        <polygon key={frac}
          points={axes.map((_, i) => { const p = toXY(100 * frac, i); return `${p.x},${p.y}`; }).join(" ")}
          fill="none" stroke="var(--border)" strokeWidth="1" />
      ))}
      {/* Axes */}
      {axes.map((_, i) => {
        const p = toXY(100, i);
        return <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="var(--border)" strokeWidth="1" />;
      })}
      {/* D2 polygon */}
      {d2 && <polygon points={polygon(d2)} fill={color2 + "30"} stroke={color2} strokeWidth="2" strokeLinejoin="round" />}
      {/* D1 polygon */}
      {d1 && <polygon points={polygon(d1)} fill={color1 + "30"} stroke={color1} strokeWidth="2.5" strokeLinejoin="round" />}
      {/* Axis labels */}
      {axes.map((a, i) => {
        const lp = labelXY(i);
        return (
          <text key={i} x={lp.x} y={lp.y} textAnchor="middle" dominantBaseline="middle"
            style={{ fontSize: 12, fontFamily: "Outfit, sans-serif", fill: "var(--text3)" }}>
            {a.label.toUpperCase()}
          </text>
        );
      })}
    </svg>
  );
}

function DriverCompareSection() {
  const allDrivers = [...DRIVERS_2025];
  const [id1, setId1] = useState("max");
  const [id2, setId2] = useState("norris");
  const d1 = DRIVERS_2025.find(d => d.id === id1) || DRIVERS_2025[0];
  const d2 = DRIVERS_2025.find(d => d.id === id2) || DRIVERS_2025[1];

  const axes = [
    { label: "Raw Speed", key: "skill" },
    { label: "Racecraft", key: "racecraft" },
    { label: "Consistency", key: "consistency" },
    { label: "Media Appeal", key: "media" },
  ];

  return (
    <div>
      <div className="section-title">Driver <span>Compare</span></div>
      <div className="section-line" />
      <p style={{ fontSize: 13, color: "var(--text3)", lineHeight: 1.7, marginBottom: 20 }}>
        Pick any two drivers to compare their ratings head-to-head on the radar chart.
      </p>

      <div className="compare-select-row">
        {[{ id: id1, setId: setId1, which: 1 }, { id: id2, setId: setId2, which: 2 }].map(({ id, setId, which }) => {
          const d = DRIVERS_2025.find(dr => dr.id === id) || DRIVERS_2025[0];
          return (
            <div key={which}>
              <div style={{ fontSize: 12, color: "#e10600", fontFamily: "Outfit", marginBottom: 6 }}>DRIVER {which}</div>
              <select className="compare-driver-select" value={id} onChange={e => setId(e.target.value)}>
                {DRIVERS_2025.map(dr => <option key={dr.id} value={dr.id}>{dr.name} — {dr.team}</option>)}
              </select>
              {d && (
                <div style={{ marginTop: 10, background: "var(--card-bg)", border: `1px solid ${d.teamColor}44`, borderRadius: 8, padding: "12px 14px", backdropFilter: "blur(8px)" }}>
                  <div style={{ fontFamily: "Outfit", fontSize: 12, color: d.teamColor, fontWeight: 900 }}>#{d.number} {d.name}</div>
                  <div style={{ fontSize: 13, color: "var(--text3)", marginTop: 2 }}>{d.country} · {d.team}</div>
                  <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                    {[["⭐", d.championships, "Titles"], [d.wins, null, "Wins"], [d.poles, null, "Poles"]].map(([v, v2, l]) => (
                      <div key={l} style={{ textAlign: "center" }}>
                        <div style={{ fontFamily: "Outfit", fontSize: 14, fontWeight: 900, color: d.teamColor }}>{v2 !== null ? `${v}${v2}` : v}</div>
                        <div style={{ fontSize: 12, color: "var(--text4)" }}>{l}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {d1 && d2 && (
        <>
          {/* Radar */}
          <div className="card" style={{ marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "center", gap: 20, marginBottom: 14 }}>
              <span style={{ fontSize: 12, color: d1.teamColor, fontWeight: 700 }}>● {d1.name}</span>
              <span style={{ fontSize: 12, color: d2.teamColor, fontWeight: 700 }}>● {d2.name}</span>
            </div>
            <div className="radar-wrap">
              <RadarChart d1={d1} d2={d2} color1={d1.teamColor} color2={d2.teamColor} />
            </div>
          </div>

          {/* Bar comparison */}
          <div className="card">
            <div style={{ fontFamily: "Outfit", fontSize: 12, color: "#e10600", marginBottom: 14 }}>Stat breakdown</div>
            {axes.map(({ label, key }) => {
              const total = d1[key] + d2[key];
              const pct1 = (d1[key] / total * 100).toFixed(0);
              const pct2 = (d2[key] / total * 100).toFixed(0);
              return (
                <div key={key} style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: d1.teamColor }}>{d1[key]}</span>
                    <span style={{ fontSize: 12, color: "var(--text3)", fontFamily: "Outfit" }}>{label.toUpperCase()}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: d2.teamColor }}>{d2[key]}</span>
                  </div>
                  <div style={{ height: 8, background: "var(--bg3)", borderRadius: 8, overflow: "hidden", display: "flex" }}>
                    <div style={{ width: `${pct1}%`, background: d1.teamColor, boxShadow: `0 0 6px ${d1.teamColor}80`, transition: "width 0.7s" }} />
                    <div style={{ width: `${pct2}%`, background: d2.teamColor, boxShadow: `0 0 6px ${d2.teamColor}80`, transition: "width 0.7s" }} />
                  </div>
                </div>
              );
            })}
            {/* Overall winner */}
            {(() => {
              const t1 = d1.skill + d1.racecraft + d1.consistency + d1.media;
              const t2 = d2.skill + d2.racecraft + d2.consistency + d2.media;
              const winner = t1 > t2 ? d1 : t2 > t1 ? d2 : null;
              return (
                <div style={{ marginTop: 14, padding: "12px 16px", background: winner ? `${winner.teamColor}12` : "var(--bg3)", border: `1px solid ${winner ? winner.teamColor + "44" : "var(--border)"}`, borderRadius: 8, textAlign: "center" }}>
                  {winner ? (
                    <>
                      <div style={{ fontSize: 12, color: "var(--text3)", fontFamily: "Outfit", marginBottom: 4 }}>Overall edge</div>
                      <div style={{ fontSize: 14, fontWeight: 900, color: winner.teamColor, fontFamily: "Outfit" }}>{winner.name} +{Math.abs(t1 - t2)} pts</div>
                    </>
                  ) : (
                    <div style={{ fontSize: 12, color: "var(--text3)" }}>Perfect tie — these two are identical on paper.</div>
                  )}
                </div>
              );
            })()}
          </div>
        </>
      )}
    </div>
  );
}

// ─── CHAMPIONSHIP TRACKER ────────────────────────────────────────────────────
function ChampionshipTrackerSection() {
  const [year, setYear] = useState(2024);
  const season = CHAMPIONSHIP_SEASONS[year];

  const maxPts = Math.max(...season.rounds.flatMap(r => r.points));
  const svgW = 560, svgH = 280, padL = 46, padR = 20, padT = 20, padB = 30;
  const chartW = svgW - padL - padR;
  const chartH = svgH - padT - padB;
  const rounds = season.rounds;
  const nRounds = rounds.length;

  const ptToX = i => padL + (i / (nRounds - 1)) * chartW;
  const ptToY = v => padT + chartH - (v / (maxPts * 1.05)) * chartH;

  return (
    <div>
      <div className="section-title">Championship <span>Battle</span></div>
      <div className="section-line" />
      <p style={{ fontSize: 13, color: "var(--text3)", lineHeight: 1.7, marginBottom: 16 }}>
        See how the World Drivers' Championship unfolded round by round. Select a season to relive the battle.
      </p>

      <div className="tracker-year-tabs">
        {[2021, 2022, 2023, 2024].map(y => (
          <button key={y} className={`year-btn${year === y ? " active" : ""}`} onClick={() => setYear(y)}>{y}</button>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          <span style={{ fontFamily: "Outfit", fontSize: 13, fontWeight: 900, color: "var(--text)" }}>{year}: {season.title}</span>
          <span className="drama-badge">{season.drama}</span>
        </div>
        <p style={{ fontSize: 12, color: "var(--text3)", lineHeight: 1.7 }}>{season.note}</p>
      </div>

      <div className="tracker-legend">
        {season.drivers.map(d => (
          <div key={d.short} className="tracker-legend-item">
            <div className="tracker-dot" style={{ background: d.color, boxShadow: `0 0 6px ${d.color}` }} />
            <span>{d.name}</span>
            <span style={{ fontSize: 12, color: "var(--text4)" }}>({d.team})</span>
          </div>
        ))}
      </div>

      <div className="tracker-chart">
        <svg viewBox={`0 0 ${svgW} ${svgH}`} style={{ width: "100%", maxWidth: svgW }}>
          {/* Horizontal grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map(frac => {
            const y = ptToY(maxPts * 1.05 * frac);
            const val = Math.round(maxPts * 1.05 * frac);
            return (
              <g key={frac}>
                <line x1={padL} y1={y} x2={svgW - padR} y2={y} stroke="var(--border)" strokeWidth="1" strokeDasharray="4,4" />
                <text x={padL - 6} y={y} textAnchor="end" dominantBaseline="middle" style={{ fontSize: 12, fill: "var(--text4)", fontFamily: "Outfit" }}>{val}</text>
              </g>
            );
          })}
          {/* Round labels */}
          {rounds.map((r, i) => (
            <text key={r.label} x={ptToX(i)} y={svgH - 8} textAnchor="middle" style={{ fontSize: 12, fill: "var(--text4)", fontFamily: "Outfit" }}>{r.label}</text>
          ))}
          {/* Lines per driver */}
          {season.drivers.map((d, di) => {
            const pts = rounds.map(r => ({ x: ptToX(rounds.indexOf(r)), y: ptToY(r.points[di]) }));
            const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
            return (
              <g key={d.short}>
                <path d={pathD} fill="none" stroke={d.color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"
                  style={{ filter: `drop-shadow(0 0 4px ${d.color})` }} />
                {pts.map((p, i) => (
                  <circle key={i} cx={p.x} cy={p.y} r="4" fill={d.color} stroke="var(--bg2)" strokeWidth="2" />
                ))}
                {/* Final point label */}
                <text x={pts[pts.length - 1].x + 6} y={pts[pts.length - 1].y + 1} dominantBaseline="middle"
                  style={{ fontSize: 12, fontWeight: 700, fill: d.color, fontFamily: "Outfit" }}>{d.short}</text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Season summary cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 10, marginTop: 16 }}>
        {season.drivers.map((d, di) => (
          <div key={d.short} className="card" style={{ textAlign: "center", borderTop: `2px solid ${d.color}`, padding: "12px 8px" }}>
            <div style={{ fontFamily: "Outfit", fontSize: 12, color: d.color, fontWeight: 700, marginBottom: 4 }}>{d.name}</div>
            <div style={{ fontFamily: "Outfit", fontSize: 20, fontWeight: 900, color: "var(--text)" }}>{season.rounds[season.rounds.length - 1].points[di]}</div>
            <div style={{ fontSize: 12, color: "var(--text4)" }}>Points</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── TEAM QUIZ SECTION ───────────────────────────────────────────────────────
function TeamQuizSection() {
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState({});
  const [result, setResult] = useState(null);

  function answer(scoreMap) {
    const newScores = { ...scores };
    Object.entries(scoreMap).forEach(([team, pts]) => {
      newScores[team] = (newScores[team] || 0) + pts;
    });
    setScores(newScores);
    if (step + 1 >= TEAM_QUIZ_QUESTIONS.length) {
      const winner = Object.entries(newScores).sort((a, b) => b[1] - a[1])[0][0];
      setResult(winner);
    } else {
      setStep(s => s + 1);
    }
  }

  function reset() { setStep(0); setScores({}); setResult(null); }

  const q = TEAM_QUIZ_QUESTIONS[step];

  return (
    <div>
      <div className="section-title">Which <span>Team</span> Are You?</div>
      <div className="section-line" />
      {result ? (
        <div>
          <div className="team-quiz-result" style={{ borderColor: TEAM_QUIZ_RESULTS[result]?.color + "44" }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>🏎️</div>
            <div style={{ fontSize: 12, color: "var(--text3)", fontFamily: "Outfit", marginBottom: 8 }}>You are...</div>
            <div className="team-result-name" style={{ color: TEAM_QUIZ_RESULTS[result]?.color, textShadow: `0 0 20px ${TEAM_QUIZ_RESULTS[result]?.color}60` }}>
              {TEAM_QUIZ_RESULTS[result]?.name || result}
            </div>
            <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.8, maxWidth: 480, margin: "12px auto 20px" }}>
              {TEAM_QUIZ_RESULTS[result]?.desc}
            </p>
            <button className="expand-btn" onClick={reset} style={{ padding: "10px 24px", fontSize: 13, fontFamily: "Outfit" }}>
              🔄 RETAKE QUIZ
            </button>
          </div>
        </div>
      ) : (
        <div style={{ maxWidth: 600 }}>
          <div style={{ marginBottom: 16 }}>
            <div className="quiz-progress"><div className="quiz-progress-fill" style={{ width: `${(step / TEAM_QUIZ_QUESTIONS.length) * 100}%` }} /></div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--text4)", fontFamily: "Outfit" }}>
              <span>QUESTION {step + 1} / {TEAM_QUIZ_QUESTIONS.length}</span>
              <span>{Math.round((step / TEAM_QUIZ_QUESTIONS.length) * 100)}% COMPLETE</span>
            </div>
          </div>
          <div className="card" style={{ marginBottom: 20 }}>
            <p style={{ fontSize: 16, fontWeight: 700, color: "var(--text)", lineHeight: 1.5 }}>{q.q}</p>
          </div>
          {q.options.map((opt, i) => (
            <button key={opt.text} className="quiz-option" onClick={() => answer(opt.scores)}>
              <span style={{ fontFamily: "Outfit", fontSize: 12, color: "#e10600", minWidth: 20 }}>{String.fromCharCode(65 + i)}</span>
              {opt.text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── TYRE STRATEGY SECTION ───────────────────────────────────────────────────
function TyreStrategySection() {
  const [raceIdx, setRaceIdx] = useState(0);
  const [hovered, setHovered] = useState(null);
  const race = TYRE_STRATEGIES[raceIdx];

  return (
    <div>
      <div className="section-title">Tyre <span>Strategy</span></div>
      <div className="section-line" />
      <p style={{ fontSize: 13, color: "var(--text3)", lineHeight: 1.7, marginBottom: 20 }}>
        Tyre strategy is one of the most complex parts of F1. Teams choose when to pit and which compounds to use to gain time over rivals. Each horizontal bar shows a driver's stint — the length represents laps on that tyre.
      </p>

      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {TYRE_STRATEGIES.map((r, i) => (
          <button key={r.race} className={`year-btn${raceIdx === i ? " active" : ""}`} onClick={() => setRaceIdx(i)} style={{ fontSize: 12 }}>
            {r.race}
          </button>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ fontFamily: "Outfit", fontSize: 13, fontWeight: 900, color: "var(--text)", marginBottom: 6 }}>{race.race}</div>
        <p style={{ fontSize: 12, color: "var(--text3)", lineHeight: 1.7 }}>{race.desc}</p>
      </div>

      {/* Tyre legend */}
      <div className="tyre-legend">
        {Object.entries(race.compounds).map(([key, val]) => (
          <div key={key} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text2)" }}>
            <div className="tyre-dot" style={{ background: val.color, border: key === "H" ? "1px solid #aaa" : "none" }} />
            {val.label}
          </div>
        ))}
      </div>

      {/* Lap numbers header */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <div style={{ width: 140, fontSize: 12, color: "var(--text4)", fontFamily: "Outfit", textAlign: "right" }}>Driver</div>
        <div style={{ flex: 1, position: "relative", height: 14 }}>
          {[0, 0.25, 0.5, 0.75, 1].map(f => (
            <div key={f} style={{ position: "absolute", left: `${f * 100}%`, fontSize: 12, color: "var(--text4)", fontFamily: "Outfit", transform: "translateX(-50%)" }}>
              {Math.round(f * race.laps)}
            </div>
          ))}
        </div>
      </div>

      {race.strategies.map((strat, si) => (
        <div key={si} className="strategy-row">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 140, fontSize: 13, color: "var(--text2)", textAlign: "right", flexShrink: 0, paddingRight: 8 }}>{strat.driver}</div>
            <div className="strategy-track" style={{ flex: 1 }}>
              {strat.stints.map((stint, stintIdx) => {
                const comp = race.compounds[stint.c];
                const pct = (stint.laps / race.laps) * 100;
                const isHovered = hovered === `${si}-${stintIdx}`;
                return (
                  <div key={stintIdx} className="strategy-seg"
                    style={{ width: `${pct}%`, background: comp.color, minWidth: 24, color: comp.color === "#f0f0f0" ? "#333" : "#000", boxShadow: isHovered ? `0 0 12px ${comp.color}` : "none" }}
                    onMouseEnter={() => setHovered(`${si}-${stintIdx}`)}
                    onMouseLeave={() => setHovered(null)}
                    title={`${comp.label} — ${stint.laps} laps`}>
                    {stint.laps >= 8 ? stint.c : ""}
                    {isHovered && (
                      <div style={{ position: "absolute", bottom: "110%", left: "50%", transform: "translateX(-50%)", background: "var(--bg2)", border: `1px solid ${comp.color}`, borderRadius: 8, padding: "4px 8px", zIndex: 10, whiteSpace: "nowrap", fontSize: 12, color: "var(--text)" }}>
                        {comp.label} · {stint.laps} laps
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ))}

      <div className="card" style={{ marginTop: 20 }}>
        <div style={{ fontFamily: "Outfit", fontSize: 12, color: "#e10600", marginBottom: 10 }}>Key concepts</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}>
          {[
            ["Undercut", "Pitting before your rival to gain track position with fresh tyres"],
            ["Overcut", "Staying out longer on old tyres while rivals pit, then pitting yourself"],
            ["Tyre Cliff", "When a tyre suddenly loses grip rapidly after extended use"],
            ["Free Stop", "Pitting under a safety car without losing track position vs rivals"],
          ].map(([term, def]) => (
            <div key={term} style={{ borderLeft: "2px solid #e10600", paddingLeft: 10 }}>
              <div style={{ fontFamily: "Outfit", fontSize: 12, color: "#e10600", marginBottom: 3 }}>{term}</div>
              <div style={{ fontSize: 13, color: "var(--text3)", lineHeight: 1.6 }}>{def}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── H2H TEAMMATE SECTION ────────────────────────────────────────────────────
function HeadToHeadSection() {
  const [metric, setMetric] = useState("quali");

  return (
    <div>
      <div className="section-title">Teammate <span>H2H</span></div>
      <div className="section-line" />
      <p style={{ fontSize: 13, color: "var(--text3)", lineHeight: 1.7, marginBottom: 20 }}>
        Your teammate is your most controlled benchmark in F1 — same car, same conditions. These are the 2024 qualifying and race head-to-head records across all teams. <span style={{ color: "#FFD700" }}>2025 & 2026 data will be added as the seasons complete.</span>
      </p>

      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {[["quali", "Qualifying"], ["race", "Race Results"]].map(([k, l]) => (
          <button key={k} className={`year-btn${metric === k ? " active" : ""}`} onClick={() => setMetric(k)}>{l}</button>
        ))}
      </div>

      {H2H_DATA_2024.map((row) => {
        const d1Count = metric === "quali" ? row.qualiD1 : row.raceD1;
        const d2Count = metric === "quali" ? row.qualiD2 : row.raceD2;
        const total = d1Count + d2Count;
        const p1 = (d1Count / total * 100).toFixed(0);
        const p2 = (d2Count / total * 100).toFixed(0);
        const winner = d1Count > d2Count ? row.d1 : d2Count > d1Count ? row.d2 : null;

        return (
          <div key={row.team} className="h2h-card" style={{ borderTop: `2px solid ${row.color}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, flexWrap: "wrap", gap: 8 }}>
              <div style={{ fontFamily: "Outfit", fontSize: 12, color: row.color, textShadow: `0 0 8px ${row.color}60` }}>{row.team}</div>
              {winner && (
                <div style={{ fontSize: 12, color: "var(--text3)" }}>
                  <span style={{ color: row.color, fontWeight: 700 }}>{winner}</span> leads {metric === "quali" ? "qualifying" : "races"} {Math.max(d1Count, d2Count)}–{Math.min(d1Count, d2Count)}
                </div>
              )}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, marginBottom: 6 }}>
              {[{ name: row.d1, count: d1Count, pct: p1 }, { name: row.d2, count: d2Count, pct: p2 }].map((driver, di) => (
                <div key={di} style={{ fontSize: 13, fontWeight: 700, color: di === 0 ? row.color : "var(--text2)", textAlign: di === 0 ? "left" : "right" }}>
                  {driver.name} <span style={{ fontFamily: "Outfit", fontSize: 16, color: "var(--text)" }}>{driver.count}</span>
                </div>
              ))}
            </div>
            <div className="h2h-bar-wrap">
              <div className="h2h-bar-left" style={{ width: `${p1}%`, background: row.color, boxShadow: `0 0 6px ${row.color}80` }} />
              <div className="h2h-bar-right" style={{ width: `${p2}%`, background: "var(--border2)" }} />
            </div>
            <div style={{ fontSize: 13, color: "var(--text4)", marginTop: 6, fontStyle: "italic" }}>{row.note}</div>
          </div>
        );
      })}
    </div>
  );
}

// ─── ONBOARDING MODAL ────────────────────────────────────────────────────────
function OnboardingModal({ onClose, onSelect }) {
  return (
    <div className="onboarding-overlay" onClick={onClose}>
      <div className="onboarding-modal" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={{ position: "absolute", top: 14, right: 16, background: "none", border: "none", color: "var(--text3)", fontSize: 20, cursor: "pointer" }}>✕</button>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontFamily: "Outfit", fontSize: 22, fontWeight: 900, color: "var(--text)" }}>Welcome to <span style={{ color: "#e10600" }}>F1</span></div>
          <p style={{ fontSize: 13, color: "var(--text3)", marginTop: 8, lineHeight: 1.6 }}>Where would you like to start? We'll take you straight there.</p>
        </div>
        {[
          { icon: "🏁", title: "I'm completely new", sub: "Start with the basics — what F1 is and how a race weekend works", section: "how" },
          { icon: "📺", title: "I watch sometimes", sub: "Know the basics, want to understand the strategy and politics", section: "glossary" },
          { icon: "🏆", title: "I know the game", sub: "I want the deep data — driver stats, team breakdowns, live results", section: "drivers" },
        ].map(opt => (
          <button key={opt.section} className="onboarding-option" onClick={() => { onSelect(opt.section); onClose(); }}>
            <span style={{ fontSize: 28 }}>{opt.icon}</span>
            <div>
              <div style={{ fontFamily: "Outfit", fontSize: 12, fontWeight: 700, color: "var(--text)", marginBottom: 3 }}>{opt.title}</div>
              <div style={{ fontSize: 13, color: "var(--text3)", lineHeight: 1.5 }}>{opt.sub}</div>
            </div>
          </button>
        ))}
        <button onClick={onClose} style={{ width: "100%", marginTop: 6, padding: "10px", background: "transparent", border: "1px solid var(--border2)", color: "var(--text4)", fontFamily: "Outfit", fontSize: 12, cursor: "pointer", borderRadius: 6 }}>
          BROWSE ON MY OWN
        </button>
      </div>
    </div>
  );
}

// ─── BOOKMARKS SECTION ───────────────────────────────────────────────────────
function BookmarksSection({ bookmarks, onNavigate, onRemove }) {
  const allSections = [
    { id: "how", icon: "🏁", label: "How It Works" }, { id: "points", icon: "📊", label: "Points System" },
    { id: "drivers", icon: "🏎️", label: "Drivers" }, { id: "teams", icon: "🔧", label: "Teams" },
    { id: "history", icon: "📅", label: "Driver Changes" }, { id: "circuits", icon: "🗺️", label: "Circuits" },
    { id: "results", icon: "🏆", label: "Live Results" }, { id: "standings", icon: "📊", label: "Live Standings" }, { id: "glossary", icon: "📖", label: "Glossary" },
    { id: "rules", icon: "📋", label: "Rules" }, { id: "compare", icon: "⚡", label: "Car Compare" },
    { id: "records", icon: "🎖️", label: "Records" }, { id: "quiz", icon: "🧠", label: "F1 Quiz" },
    { id: "predictor", icon: "🔮", label: "Race Predictor" }, { id: "news", icon: "📰", label: "F1 News" },
    { id: "drivercompare", icon: "🆚", label: "Driver Compare" }, { id: "championship", icon: "📈", label: "Championship Tracker" },
    { id: "teamquiz", icon: "🎯", label: "Team Quiz" }, { id: "tyrestrategy", icon: "🏎", label: "Tyre Strategy" },
    { id: "h2h", icon: "⚔️", label: "H2H Stats" },
  ];

  return (
    <div>
      <div className="section-title">My <span>Bookmarks</span></div>
      <div className="section-line" />
      {bookmarks.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "48px 20px" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🔖</div>
          <div style={{ fontFamily: "Outfit", fontSize: 12, color: "var(--text3)" }}>No bookmarks yet</div>
          <p style={{ fontSize: 12, color: "var(--text4)", marginTop: 8 }}>Click the 🔖 button on any section header to save it here.</p>
        </div>
      ) : (
        <div className="bookmarks-grid">
          {bookmarks.map(id => {
            const s = allSections.find(s => s.id === id);
            if (!s) return null;
            return (
              <div key={id} className="bookmark-card" onClick={() => onNavigate(id)}>
                <span style={{ fontSize: 20 }}>{s.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text)" }}>{s.label}</div>
                </div>
                <button className="bookmark-btn" onClick={e => { e.stopPropagation(); onRemove(id); }}
                  style={{ color: "#e10600", fontSize: 14 }}>✕</button>
              </div>
            );
          })}
        </div>
      )}
      <div style={{ marginTop: 28 }}>
        <div style={{ fontFamily: "Outfit", fontSize: 12, color: "#e10600", marginBottom: 14 }}>All sections</div>
        <div className="bookmarks-grid">
          {allSections.map(s => {
            const isBookmarked = bookmarks.includes(s.id);
            return (
              <div key={s.id} className="bookmark-card" onClick={() => onNavigate(s.id)}>
                <span style={{ fontSize: 20 }}>{s.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text)" }}>{s.label}</div>
                </div>
                <button className="bookmark-btn" onClick={e => { e.stopPropagation(); if (isBookmarked) onRemove(s.id); }}
                  style={{ color: isBookmarked ? "#FFD700" : "var(--text4)" }}>
                  {isBookmarked ? "★" : "☆"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── SHARE CARD (canvas-based predictor export) ───────────────────────────────
function useShareCard(picks, race) {
  function downloadShareCard() {
    const canvas = document.createElement("canvas");
    canvas.width = 600; canvas.height = 640;
    const ctx = canvas.getContext("2d");

    // Background
    ctx.fillStyle = "#0a0a12";
    ctx.fillRect(0, 0, 600, 640);

    // Red top bar
    ctx.fillStyle = "#e10600";
    ctx.fillRect(0, 0, 600, 5);

    // Grid lines
    ctx.strokeStyle = "rgba(225,6,0,0.05)";
    ctx.lineWidth = 1;
    for (let x = 0; x < 600; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 640); ctx.stroke(); }
    for (let y = 0; y < 640; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(600, y); ctx.stroke(); }

    // Header
    ctx.fillStyle = "#e10600";
    ctx.font = "bold 13px monospace";
    ctx.fillText("My race prediction", 24, 42);
    ctx.fillStyle = "#f0f0fa";
    ctx.font = "bold 22px monospace";
    ctx.fillText(`${race?.flag || "🏁"} ${race?.name || "F1 Race"}`, 24, 72);
    ctx.fillStyle = "#606080";
    ctx.font = "11px monospace";
    ctx.fillText(`Round ${race?.round || "—"} · Built with f1guide.vercel.app`, 24, 92);

    // Divider
    ctx.strokeStyle = "rgba(225,6,0,0.3)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(24, 104); ctx.lineTo(576, 104); ctx.stroke();

    // Picks
    picks.forEach((d, i) => {
      const y = 120 + i * 50;
      const posColors = ["#e10600", "#c0c0c0", "#cd7f32"];
      const posColor = posColors[i] || "#404060";

      // Row background
      ctx.fillStyle = "rgba(255,255,255,0.02)";
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(20, y - 14, 560, 40, 6) : ctx.rect(20, y - 14, 560, 40);
      ctx.fill();

      // Position
      ctx.fillStyle = posColor;
      ctx.font = "bold 11px monospace";
      ctx.fillText(`P${i + 1}`, 30, y + 8);

      // Team color strip
      ctx.fillStyle = d.color || "#e10600";
      ctx.fillRect(60, y - 14, 3, 40);

      // Driver number
      ctx.fillStyle = d.color || "#e10600";
      ctx.font = "bold 16px monospace";
      ctx.fillText(d.short || "---", 72, y + 8);

      // Driver name
      ctx.fillStyle = "#f0f0fa";
      ctx.font = "bold 13px monospace";
      ctx.fillText(d.name, 120, y + 8);

      // Team
      ctx.fillStyle = "#606080";
      ctx.font = "10px monospace";
      ctx.fillText(d.team || "", 400, y + 8);
    });

    // Footer
    ctx.fillStyle = "rgba(225,6,0,0.4)";
    ctx.fillRect(0, 615, 600, 1);
    ctx.fillStyle = "#404060";
    ctx.font = "10px monospace";
    ctx.fillText("f1guide.vercel.app · The Complete F1 Beginner's Guide", 24, 632);

    const link = document.createElement("a");
    link.download = `F1_Prediction_${race?.name?.replace(/\s/g, "_") || "Race"}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }
  return downloadShareCard;
}

// ─── 2026 SEASON PREVIEW DATA ────────────────────────────────────────────────
const POWER_RANKINGS_2026 = [
  { pos: 1, team: "Mercedes", color: "#27F4D2", drivers: "Russell / Antonelli", power: 98, verdict: "Utterly dominant. Won all 3 races — Russell in Australia, Antonelli in China and Japan. Antonelli is the youngest championship leader in F1 history. Their own-engine advantage is real, massive, and showing no signs of fading.", tag: "🏆 DOMINANT" },
  { pos: 2, team: "Ferrari", color: "#E8002D", drivers: "Hamilton / Leclerc", power: 87, verdict: "Consistent and on the podium every race. Leclerc P3 in Japan, Hamilton P4 in China. They're the closest thing to a threat to Mercedes but are 45 points behind in the constructors' already. Power deficit vs Mercedes is the main concern.", tag: "🔥 CONTENDERS" },
  { pos: 3, team: "McLaren", color: "#FF8000", drivers: "Norris / Piastri", power: 84, verdict: "The bounce-back is real. Piastri nearly won in Japan on his first race start of 2026! He's now P6 in the championship. Norris P5. The pace is clearly there — they just need both cars running reliably. Huge recovery incoming.", tag: "📈 RECOVERING" },
  { pos: 4, team: "Red Bull", color: "#3671C6", drivers: "Verstappen / Hadjar", power: 80, verdict: "Verstappen P8 in Japan — four-time champion sitting 9th in the standings. Ford RBPT unit is a clear step behind. He's vocal about his frustration with 2026's regulations. Hadjar is showing flashes but Red Bull need a serious upgrade.", tag: "⚠️ STRUGGLING" },
  { pos: 5, team: "Alpine", color: "#0093CC", drivers: "Gasly / Colapinto", power: 67, verdict: "Quietly picking up points. Gasly P7 in Japan — he's been one of the more consistent midfielders. Mercedes power is clearly a step up from Renault. Colapinto is growing into the car. Best of the non-top-3 manufacturers.", tag: "On the rise" },
  { pos: 6, team: "Williams", color: "#64C4FF", drivers: "Sainz / Albon", power: 65, verdict: "Mercedes customer with real pace. Sainz is too good for midfield forever. Early season points have been limited but the car looks more competitive every race. Watch for big results at power-sensitive tracks.", tag: "⏳ PATIENT" },
  { pos: 7, team: "Haas", color: "#B6BABD", drivers: "Ocon / Bearman", power: 63, verdict: "Bearman crashed heavily in Japan — a Safety Car-inducing 50g impact — but has been cleared medically. Despite the DNF he's still P7 in the championship. He was the best of the rest in Australia and China. Massive talent. Ocon is solid.", tag: "🎯 SOLID" },
  { pos: 8, team: "Racing Bulls", color: "#6692FF", drivers: "Lawson / Lindblad", power: 60, verdict: "Lawson scored points in Japan — a good result for the team. Lindblad is adapting fast for an 18-year-old. Ford RBPT customer inherits Red Bull tech but lags the works car. Building momentum.", tag: "🌱 GROWING" },
  { pos: 9, team: "Audi F1", color: "#BB0A21", drivers: "Hülkenberg / Bortoleto", power: 53, verdict: "Year 1 teething pains. The new Audi PU is showing unreliability issues. Both drivers are doing a solid job extracting what's there. Jonathan Wheatley's reported departure to Aston Martin adds leadership uncertainty.", tag: "❓ DEVELOPING" },
  { pos: 10, team: "Cadillac", color: "#CC0000", drivers: "Bottas / Pérez", power: 44, verdict: "The rookie team is learning race by race. Finishing races is priority one and they're getting better at it. Ferrari customer engine gives them a foundation. Baku could be the chaos result they need to announce themselves.", tag: "New entrant" },
  { pos: 11, team: "Aston Martin", color: "#229971", drivers: "Alonso / Stroll", power: 36, verdict: "Finally finished a race! Alonso P18, a lap down in Japan — Stroll retired again. Zero points from 3 races. Honda PU missed its power targets. Newey reportedly stepping down as TP, with Jonathan Wheatley (ex-Audi) set to replace him. A full team reset is underway.", tag: "🔴 REBUILDING" },
];

const RACE_PREVIEWS_2026 = [
  { round: 1, flag: "🇦🇺", name: "Australian GP", circuit: "Albert Park", date: "Mar 8", pick: "Russell ✓", pickColor: "#27F4D2", prediction: "RESULT: Mercedes 1-2. Russell led from start to finish, Antonelli 2nd, Leclerc 3rd, Hamilton 4th. Piastri crashed before the formation lap — McLaren's nightmare began immediately. Mercedes announced themselves as the dominant force.", rating: "⭐⭐⭐⭐", watchFor: "Mercedes power unit dominance confirmed immediately", result: true },
  { round: 2, flag: "🇨🇳", name: "Chinese GP", circuit: "Shanghai", date: "Mar 15", pick: "Antonelli ✓", pickColor: "#27F4D2", prediction: "RESULT: Antonelli won his maiden F1 race from pole — one of the youngest winners ever. Russell 2nd, Hamilton 3rd, Leclerc 4th, Bearman P5. Both McLarens retired with electrical failures. Verstappen, Alonso and Stroll all also retired.", rating: "⭐⭐⭐⭐⭐", watchFor: "Antonelli's maiden win — a superstar is born", result: true },
  { round: 3, flag: "🇯🇵", name: "Japanese GP", circuit: "Suzuka", date: "Mar 29", pick: "Antonelli ✓", pickColor: "#27F4D2", prediction: "RESULT: Antonelli won his 2nd race in a row from pole — despite dropping to P6 off the start! A Bearman crash brought the Safety Car on lap 22, gifting Antonelli a free pit stop and the lead. He pulled 13s clear of Piastri (McLaren's first podium of 2026) and Leclerc P3. Russell P4. Antonelli is now the youngest championship leader in F1 history at 19.", rating: "⭐⭐⭐⭐⭐", watchFor: "Antonelli: the youngest ever F1 championship leader", result: true },
  { round: 8, flag: "🇲🇨", name: "Monaco GP", circuit: "Monte Carlo", date: "Jun 7", pick: "Leclerc", pickColor: "#E8002D", prediction: "Leclerc dominated Monaco qualifying in 2024 and 2022. His local circuit mastery is unreal. Hamilton is hunting his first Monaco win — the one gap in his record. Ferrari infight incoming.", rating: "⭐⭐⭐⭐⭐", watchFor: "Hamilton's one missing trophy. Leclerc defending his home turf." },
  { round: 12, flag: "🇧🇪", name: "Belgian GP", circuit: "Spa-Francorchamps", date: "Jul 19", pick: "Alonso", pickColor: "#229971", prediction: "If the Honda PU can be rescued, Spa's Kemmel Straight is where it would show. But after a nightmare start to 2026, Aston Martin need a fundamental fix first. Watch for Mercedes to continue their dominance.", rating: "⭐⭐⭐⭐⭐", watchFor: "Honda vs Mercedes vs Ferrari power — will Aston Martin have turned it around?" },
  { round: 17, flag: "🇦🇿", name: "Azerbaijan GP", circuit: "Baku", date: "Sep 26", pick: "Safety Car", pickColor: "#ffc800", prediction: "Baku produces carnage every single year. The longest straight + tightest walls + battle-hungry midfield = guaranteed drama. Winner could be anyone. Cadillac's best shot at a shock result.", rating: "⭐⭐⭐⭐⭐", watchFor: "Pure anarchy. Cadillac's debut upset potential." },
];

const ROOKIES_2026 = [
  { name: "Isack Hadjar", flag: "🇫🇷🇩🇿", team: "Red Bull Racing", color: "#3671C6", number: 6, age: 20, background: "French-Algerian. Red Bull junior. Won F2 2024. Promoted to Red Bull after impressing at Racing Bulls in 2025. The seat Tsunoda was controversially overlooked for.", potential: 95, watchFor: "Being Verstappen's teammate is the hardest job in F1. How close can he get?" },
  { name: "Arvid Lindblad", flag: "🇬🇧🇸🇪", team: "Racing Bulls", color: "#6692FF", number: 8, age: 18, background: "British-Swedish. Red Bull junior. Youngest on the 2026 grid. Won Formula 3 at 17. Skipped most of F2 — Red Bull believe he's ready now. Born in 2007.", potential: 90, watchFor: "The youngest driver since Max Verstappen in 2015. Raw talent vs steep learning curve." },
  { name: "Gabriel Bortoleto", flag: "🇧🇷", team: "Audi F1", color: "#BB0A21", number: 5, age: 21, background: "Brazilian. McLaren junior before Audi. Won F2 and F3 consecutively. Compelling personality. Stepping into the hardest team situation on the grid — brand new manufacturer.", potential: 88, watchFor: "How does he handle a brand new car, brand new manufacturer, and massive expectations?" },
  { name: "Oliver Bearman", flag: "🇬🇧", team: "Haas", color: "#B6BABD", number: 87, age: 20, background: "British. Ferrari junior. Scored points on two F1 substitute appearances in 2024. Full debut in 2025 with Haas. In 2026 he's been one of the best midfield drivers — P5 in China, P7 in Australia. Crashed heavily in Japan (50g impact, Safety Car triggered) but cleared medically.", potential: 85, watchFor: "Already proven his pace. Staying healthy and consistent is now the mission." },
  { name: "Franco Colapinto", flag: "🇦🇷", team: "Alpine", color: "#0093CC", number: 43, age: 22, background: "Argentine. Burst onto the scene in 8 races at Williams in 2024 after Sargeant dropped. Argentina went wild. Alpine signed him for 2026 after Doohan was dropped mid-2025.", potential: 83, watchFor: "Wild card. Proved himself in 8 races. Now gets a full season to show it wasn't a fluke." },
];

// ─── HOMEPAGE SECTION ────────────────────────────────────────────────────────
// ─── ICONS ───────────────────────────────────────────────────────────────────
// Small stroke icons used by the top bar, mobile bar and home tiles.
const ICON_PATHS = {
  logo: <path d="M3 17 L9 7 H21 L19.5 10 H11 L10 11.5 H17.5 L16 14 H8.5 L6.8 17 Z" fill="#fff" stroke="none" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  moon: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />,
  bookmark: <path d="M6 3h12v18l-6-4-6 4Z" />,
  home: <path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z" />,
  helmet: <path d="M3 15a9 9 0 0 1 18-2v4H9l-2 3H4a1 1 0 0 1-1-1Zm10-2h8" />,
  track: <path d="M5 19c-2 0-2-3 0-4l3-1c2-1 1-4-1-4H6C4 10 4 6 7 6h9c3 0 4 3 2 5l-3 3c-1 1 0 3 2 3h1c2 0 2 2 0 2Z" />,
  trophy: <path d="M8 4h8v5a4 4 0 0 1-8 0Zm0 2H4a3 3 0 0 0 4 4m8-4h4a3 3 0 0 1-4 4m-4 3v4m-4 3h8" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  flag: <path d="M5 21V4m0 0h11l-2 4 2 4H5" />,
  compare: <path d="M7 4v16M17 4v16M3 9h8M13 15h8" />,
  quiz: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01" /></>,
  start: <path d="M8 5v14l11-7Z" />,
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
};
function Icon({ name, size = 18, color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICON_PATHS[name]}
    </svg>
  );
}

// ─── CIRCUIT ARTWORK ─────────────────────────────────────────────────────────
// Jolpica circuitId lookup for calendar rows that predate the API sync.
const CIRCUIT_NAME_KEYS = [
  ["albert park", "albert_park"], ["shanghai", "shanghai"], ["suzuka", "suzuka"], ["bahrain", "bahrain"],
  ["jeddah", "jeddah"], ["miami", "miami"], ["imola", "imola"], ["villeneuve", "villeneuve"], ["montreal", "villeneuve"],
  ["monaco", "monaco"], ["catalunya", "catalunya"], ["barcelona", "catalunya"], ["red bull ring", "red_bull_ring"],
  ["silverstone", "silverstone"], ["spa", "spa"], ["hungaroring", "hungaroring"], ["zandvoort", "zandvoort"],
  ["monza", "monza"], ["madr", "madring"], ["baku", "baku"], ["sepang", "sepang"], ["marina bay", "marina_bay"],
  ["americas", "americas"], ["rodr", "rodriguez"], ["interlagos", "interlagos"], ["vegas", "vegas"],
  ["lusail", "losail"], ["losail", "losail"], ["yas marina", "yas_marina"],
];
function circuitIdFor(race) {
  if (!race) return null;
  if (race.circuitId && CIRCUIT_PATHS[race.circuitId]) return race.circuitId;
  const id = race.Circuit?.circuitId;
  if (id && CIRCUIT_PATHS[id]) return id;
  const name = (race.circuit || race.Circuit?.circuitName || "").toLowerCase();
  const hit = CIRCUIT_NAME_KEYS.find(([k]) => name.includes(k));
  return hit ? hit[1] : null;
}

// Extruded 3D circuit: a stack of identical outlines lifted along Z inside a
// tilted, perspective container, darkest at the bottom, brightest on top.
function CircuitModel({ circuitId, hue = 36, layers = 16, muted = false }) {
  const c = CIRCUIT_PATHS[circuitId];
  if (!c) return null;
  const [w, h, d] = c;
  const vb = `0 0 ${w} ${h}`;
  const LAYERS = layers;
  const step = 24 / layers; // keep total height constant whatever the layer count
  const sat = muted ? 42 : 80;
  return (
    <div className="model" aria-hidden="true">
      <svg className="shadow" viewBox={vb} style={{ transform: "translateZ(-8px)" }}>
        <path d={d} fill="none" stroke="#000" strokeWidth="46" strokeLinejoin="round" />
      </svg>
      {Array.from({ length: LAYERS }, (_, i) => (
        <svg key={i} viewBox={vb} style={{ transform: `translateZ(${i * step}px)` }}>
          <path d={d} fill="none" stroke={`hsl(${hue} ${sat}% ${16 + i * (26 / layers)}%)`} strokeWidth="28" strokeLinejoin="round" />
        </svg>
      ))}
      <svg viewBox={vb} style={{ transform: `translateZ(${LAYERS * step}px)` }}>
        <path d={d} fill="none" stroke={`hsl(${hue} ${muted ? 55 : 95}% ${muted ? 62 : 56}%)`} strokeWidth="28" strokeLinejoin="round" />
        <path d={d} fill="none" stroke={`hsl(${hue} ${muted ? 70 : 100}% 84%)`} strokeWidth="4" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function FlatTrack({ circuitId }) {
  const c = CIRCUIT_PATHS[circuitId];
  if (!c) return null;
  const [w, h, d] = c;
  const [sx, sy] = d.slice(1).split("L")[0].split(",").map(Number);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <path d={d} fill="none" stroke="var(--text3)" strokeWidth="16" strokeLinejoin="round" />
      <circle cx={sx} cy={sy} r="26" fill="#e10600" />
    </svg>
  );
}

function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

// A race counts as "next" until ~3h after lights out, so the tile doesn't jump
// ahead while the race is still running.
const RACE_DURATION_MS = 3 * 60 * 60 * 1000;
function findNextRace(now = Date.now()) {
  return RACE_CALENDAR_2026
    .filter(r => !r.cancelled)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .find(r => new Date(r.date).getTime() + RACE_DURATION_MS > now) || null;
}

const tileGradient = (c) =>
  `linear-gradient(150deg, color-mix(in srgb, ${c} 50%, #0b0b0d) 0%, color-mix(in srgb, ${c} 24%, #0b0b0d) 48%, #0d0d10 100%)`;

// ─── HOME ────────────────────────────────────────────────────────────────────
function useHomeData(seasonOver) {
  const [data, setData] = useState({ loading: true });
  useEffect(() => {
    let alive = true;
    (async () => {
      const [drv, ctor, winners, nextSeason] = await Promise.allSettled([
        jolpicaGet(`/${SEASON}/driverStandings.json`),
        jolpicaGet(`/${SEASON}/constructorStandings.json`),
        jolpicaGet(`/${SEASON}/results/1.json?limit=40`),
        seasonOver ? jolpicaGet(`/${SEASON + 1}.json`) : Promise.resolve(null),
      ]);
      const val = (r) => (r.status === "fulfilled" ? r.value : null);
      const drivers = val(drv)?.MRData?.StandingsTable?.StandingsLists?.[0]?.DriverStandings || [];
      const standingsRound = parseInt(val(drv)?.MRData?.StandingsTable?.StandingsLists?.[0]?.round || "0", 10);
      const constructors = val(ctor)?.MRData?.StandingsTable?.StandingsLists?.[0]?.ConstructorStandings || [];
      const raced = val(winners)?.MRData?.RaceTable?.Races || [];
      const last = raced.length ? raced.reduce((a, b) => (+b.round > +a.round ? b : a)) : null;
      let podium = null;
      if (last) {
        try {
          const res = await jolpicaGet(`/${SEASON}/${last.round}/results.json?limit=3`);
          podium = res?.MRData?.RaceTable?.Races?.[0] || null;
        } catch { podium = null; }
      }
      const upcoming = val(nextSeason)?.MRData?.RaceTable?.Races || [];
      if (alive) setData({
        loading: false,
        failed: drv.status === "rejected" && ctor.status === "rejected",
        drivers, constructors, standingsRound,
        lastRace: podium || last,
        racesRun: raced.length,
        winnerCount: new Set(raced.map(r => r.Results?.[0]?.Driver?.driverId).filter(Boolean)).size,
        nextSeasonOpener: upcoming[0] || null,
      });
    })();
    return () => { alive = false; };
  }, [seasonOver]);
  return data;
}

function HomeSection({ onNavigate }) {
  const now = useNow(1000);
  const nextRace = findNextRace(now);
  const seasonOver = !nextRace;
  const { loading, failed, drivers = [], constructors = [], standingsRound, lastRace, racesRun, winnerCount, nextSeasonOpener } = useHomeData(seasonOver);

  const leader = drivers[0];
  const second = drivers[1];
  const leaderTeam = leader?.Constructors?.[leader.Constructors.length - 1];
  const leaderColor = leaderTeam ? ergastColor(leaderTeam.constructorId) : "#e10600";
  const racesLeft = RACE_CALENDAR_2026.filter(r => !r.cancelled && new Date(r.date).getTime() + RACE_DURATION_MS > now).length;

  // Next-race tile: this season's next round, next season's opener, or a
  // placeholder when the new calendar isn't published yet.
  const opener = nextSeasonOpener && {
    name: nextSeasonOpener.raceName,
    circuit: nextSeasonOpener.Circuit?.circuitName,
    locality: nextSeasonOpener.Circuit?.Location?.locality,
    date: nextSeasonOpener.time ? `${nextSeasonOpener.date}T${nextSeasonOpener.time.replace(/Z?$/, "Z")}` : `${nextSeasonOpener.date}T00:00:00Z`,
    round: 1,
    circuitId: nextSeasonOpener.Circuit?.circuitId,
  };
  const target = nextRace || opener;
  const firstOfSeason = RACE_CALENDAR_2026.filter(r => !r.cancelled).sort((a, b) => new Date(a.date) - new Date(b.date))[0];
  const modelId = circuitIdFor(target || firstOfSeason);
  const ms = target ? new Date(target.date).getTime() - now : 0;
  const live = target && ms <= 0;
  const left = {
    d: Math.max(0, Math.floor(ms / 86400000)),
    h: Math.max(0, Math.floor(ms / 3600000) % 24),
    m: Math.max(0, Math.floor(ms / 60000) % 60),
    s: Math.max(0, Math.floor(ms / 1000) % 60),
  };
  const fmtDate = (iso, opts) => new Date(iso).toLocaleDateString("en-GB", opts);

  const lastId = circuitIdFor(lastRace);
  const ctorMax = Math.max(1, ...constructors.slice(0, 5).map(c => +c.points));

  const SHORTCUTS = [
    { id: "how", icon: "start", color: "#e10600", t1: "New to F1?", t2: "Start with how a race weekend works" },
    { id: "flags", icon: "flag", color: "#f5a623", t1: "Flag guide", t2: "Every flag and what it means" },
    { id: "drivercompare", icon: "compare", color: "#3671c6", t1: "Compare drivers", t2: "Any two drivers, side by side" },
    { id: "quiz", icon: "quiz", color: "#27f4d2", t1: "F1 quiz", t2: "15 questions to test yourself" },
  ];

  return (
    <div className="board">
      {/* Champion / championship leader */}
      <div className="tile hero-tile span-7 link" style={{ background: tileGradient(leaderColor) }}
        onClick={() => onNavigate("standings")}>
        {leader ? (
          <>
            {leader.Driver?.permanentNumber && <div className="car-no" aria-hidden="true">{leader.Driver.permanentNumber}</div>}
            <div style={{ position: "relative" }}>
              <div className="eyebrow" style={{ color: leaderColor }}>
                <i /><span style={{ color: "rgba(255,255,255,0.85)" }}>
                  {seasonOver ? `${SEASON} World Champion` : `Championship leader · after round ${standingsRound}`}
                </span>
              </div>
              <div className="first">{leader.Driver.givenName}</div>
              <div className="last">{leader.Driver.familyName}</div>
              <div className="team-line"><b style={{ background: leaderColor }} />{leaderTeam?.name}</div>
            </div>
            <div className="glass-row">
              <div className="glass"><b>{leader.points}</b><span>Points</span></div>
              <div className="glass"><b>{leader.wins}</b><span>Wins</span></div>
              {second && <div className="glass"><b>+{+leader.points - +second.points}</b><span>Ahead of {second.Driver.familyName}</span></div>}
              {!seasonOver && <div className="glass"><b>{racesLeft}</b><span>Races left</span></div>}
            </div>
          </>
        ) : (
          <div style={{ position: "relative" }}>
            <div className="eyebrow" style={{ color: "#e10600" }}><i /><span style={{ color: "rgba(255,255,255,0.85)" }}>{SEASON} season</span></div>
            {loading ? (
              <>
                <div className="skel-block" style={{ width: 120, height: 28, marginTop: 40 }} />
                <div className="skel-block" style={{ width: 300, height: 64, marginTop: 10 }} />
              </>
            ) : (
              <>
                <div className="last" style={{ marginTop: 40 }}>{failed ? "Standings offline" : "Season starts soon"}</div>
                <div className="team-line">{failed ? "Live data couldn't be loaded. Try again in a minute." : "Standings appear after the first race."}</div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Next race */}
      <div className="tile race-tile span-5 link" onClick={() => onNavigate(nextRace ? "schedule" : "circuits")}>
        <div className="eyebrow"><i /><span>
          {live ? "Racing now" : nextRace ? `Next race · Round ${nextRace.round}` : opener ? `${SEASON + 1} season opener` : "Off-season"}
        </span></div>
        <div className="race-name">{target ? target.name : `${SEASON + 1} calendar coming soon`}</div>
        <div className="race-sub">
          {target
            ? `${target.circuit}${target.locality ? `, ${target.locality}` : ""} · ${fmtDate(target.date, { day: "numeric", month: "long", year: target === opener ? "numeric" : undefined })}`
            : firstOfSeason ? `The ${SEASON} season opened at ${firstOfSeason.circuit}` : ""}
        </div>
        <div className="stage">{modelId && <CircuitModel circuitId={modelId} />}</div>
        {target && !live && (
          <div className="countdown-row">
            {[["d", "Days"], ["h", "Hours"], ["m", "Mins"], ["s", "Secs"]].map(([k, l]) => (
              <div className="glass" key={k}><b>{String(left[k]).padStart(2, "0")}</b><span>{l}</span></div>
            ))}
          </div>
        )}
        {!target && (
          <div className="countdown-row">
            <div className="glass"><b>{racesRun || "—"}</b><span>Races in {SEASON}</span></div>
            <div className="glass"><b>{winnerCount || "—"}</b><span>Different winners</span></div>
          </div>
        )}
      </div>

      {/* Driver standings */}
      <div className="tile span-4">
        <div className="tile-head">
          <span className="tile-title">Drivers</span>
          <button className="tile-more" onClick={() => onNavigate("standings")}>All standings</button>
        </div>
        {loading && Array.from({ length: 5 }, (_, i) => <div key={i} className="skel-block" style={{ height: 18, margin: "14px 0" }} />)}
        {drivers.slice(0, 5).map(d => {
          const team = d.Constructors?.[d.Constructors.length - 1];
          return (
            <div className="list-row" key={d.Driver.driverId}>
              <span className="pos">{d.position}</span>
              <span className="bar" style={{ background: ergastColor(team?.constructorId) }} />
              <span className="who">{d.Driver.familyName}<span>{team?.name}</span></span>
              <span className="val">{d.points}</span>
            </div>
          );
        })}
        {!loading && !drivers.length && <div className="tile-title" style={{ color: "var(--text3)" }}>No standings yet.</div>}
      </div>

      {/* Last race */}
      <div className="tile span-4 link" onClick={() => onNavigate("results")}>
        <div className="tile-head">
          <span className="tile-title">{lastRace ? `Last race · Round ${lastRace.round}` : "Last race"}</span>
          <button className="tile-more">Results</button>
        </div>
        {lastRace ? (
          <>
            <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.15 }}>{lastRace.raceName}</div>
            <div className="flat-track" style={{ marginTop: 10 }}>{lastId && <FlatTrack circuitId={lastId} />}</div>
            <div className="podium">
              {(lastRace.Results || []).slice(0, 3).map((r, i) => (
                <div className="pod" key={r.Driver.driverId} style={{ boxShadow: `inset 0 3px 0 ${ergastColor(r.Constructor?.constructorId)}` }}>
                  <div className="p">P{i + 1}</div>
                  <div className="who">{r.Driver.code || r.Driver.familyName}<span>{r.Constructor?.name}</span></div>
                  <div className="t">{r.Time?.time || r.status}</div>
                </div>
              ))}
            </div>
          </>
        ) : loading ? (
          <div className="skel-block" style={{ height: 200 }} />
        ) : (
          <div className="tile-title" style={{ color: "var(--text3)" }}>No races run yet this season.</div>
        )}
      </div>

      {/* Constructors */}
      <div className="tile span-4">
        <div className="tile-head">
          <span className="tile-title">Constructors</span>
          <button className="tile-more" onClick={() => onNavigate("standings")}>All teams</button>
        </div>
        {loading && Array.from({ length: 5 }, (_, i) => <div key={i} className="skel-block" style={{ height: 26, margin: "14px 0" }} />)}
        {constructors.slice(0, 5).map(c => {
          const col = ergastColor(c.Constructor.constructorId);
          return (
            <div className="cbar" key={c.Constructor.constructorId}>
              <div className="top"><span>{c.Constructor.name}</span><b>{c.points}</b></div>
              <div className="track"><div className="fill" style={{ width: `${(+c.points / ctorMax) * 100}%`, background: col }} /></div>
            </div>
          );
        })}
      </div>

      {/* Shortcuts */}
      {SHORTCUTS.map(s => (
        <div key={s.id} className="tile mini-tile span-3 link" onClick={() => onNavigate(s.id)}>
          <div className="ic" style={{ background: `color-mix(in srgb, ${s.color} 18%, transparent)`, color: s.color }}>
            <Icon name={s.icon} size={20} />
          </div>
          <div>
            <div className="t1">{s.t1}</div>
            <div className="t2">{s.t2}</div>
          </div>
        </div>
      ))}

      <div className="home-credit">
        Live data from the <a href="https://github.com/jolpica/jolpica-f1" target="_blank" rel="noreferrer">Jolpica F1 API</a>.
        Circuit outlines from <a href="https://github.com/bacinger/f1-circuits" target="_blank" rel="noreferrer">bacinger/f1-circuits</a> (MIT).
      </div>
    </div>
  );
}

// ─── SHARED UI ───────────────────────────────────────────────────────────────
// Regional-indicator flag emoji render as two letters on Windows ("NL"), so
// strip them from display strings and keep the country name.
function splitName(full = "") {
  const parts = full.trim().split(/\s+/);
  return parts.length > 1 ? [parts.slice(0, -1).join(" "), parts[parts.length - 1]] : ["", full];
}

// Full-screen dialog rendered into <body> through a portal, so a transformed or
// animated ancestor can't trap its `position: fixed` inside the page.
function Sheet({ onClose, children, label, wide = false }) {
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") onCloseRef.current(); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, []);
  return createPortal(
    <div className="sheet-backdrop" onClick={onClose}>
      <div className={`sheet${wide ? " wide" : ""}`} role="dialog" aria-modal="true" aria-label={label} onClick={e => e.stopPropagation()}>
        <button className="icon-btn sheet-close" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        {children}
      </div>
    </div>,
    document.body
  );
}

function Segmented({ options, value, onChange }) {
  return (
    <div className="seg" role="tablist">
      {options.map(([v, label]) => (
        <button key={v} role="tab" aria-selected={value === v} className={value === v ? "on" : ""} onClick={() => onChange(v)}>{label}</button>
      ))}
    </div>
  );
}

function SearchField({ value, onChange, placeholder }) {
  return (
    <label className="search-field">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </label>
  );
}

// Lazily mounts children once the placeholder scrolls near the viewport, so a
// page of 3D circuit models doesn't build hundreds of SVG layers up front.
function InView({ children, height = 180 }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || shown) return;
    if (!("IntersectionObserver" in window)) { const t = setTimeout(() => setShown(true)); return () => clearTimeout(t); }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, [shown]);
  return <div ref={ref} style={{ minHeight: height }}>{shown ? children : null}</div>;
}

// ─── DRIVERS ─────────────────────────────────────────────────────────────────
const DriverCard = memo(function DriverCard({ driver: d, onProfile }) {
  const [first, last] = splitName(d.name);
  const dropped = d.team.toLowerCase().includes("dropped");
  return (
    <button className="tile team-tile link" style={{ "--team": d.teamColor }} onClick={() => onProfile?.(d)}
      aria-label={`${d.name} profile`}>
      <span className="car-no" aria-hidden="true">{d.number}</span>
      <span className="tt-meta"><i />{dropped ? "No 2026 seat" : d.team}</span>
      <span className="tt-first">{first}</span>
      <span className="tt-last">{last}</span>
      <span className="tt-sub">{d.country}</span>
      <span className="glass-row compact">
        <span className="glass"><b>{d.championships}</b><span>Titles</span></span>
        <span className="glass"><b>{d.wins}</b><span>Wins</span></span>
        <span className="glass"><b>{d.poles}</b><span>Poles</span></span>
      </span>
      <span className="tt-desc">{d.desc}</span>
      <span className="tt-cta">View profile <Icon name="arrow" size={16} /></span>
    </button>
  );
});

const DRIVER_TEAM_FILTERS = [
  ["All", null], ["Red Bull", "#3671C6"], ["Mercedes", "#27F4D2"], ["Ferrari", "#E8002D"], ["McLaren", "#FF8000"],
  ["Aston", "#229971"], ["Alpine", "#0093CC"], ["Williams", "#64C4FF"], ["Haas", "#B6BABD"],
  ["Racing Bulls", "#6692FF"], ["Audi", "#BB0A21"], ["Cadillac", "#CC0000"],
];

function DriversSection({ onProfile }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showDropped, setShowDropped] = useState(false);
  const active = DRIVERS_2025.filter(d => !d.team.toLowerCase().includes("dropped"));
  const dropped = DRIVERS_2025.filter(d => d.team.toLowerCase().includes("dropped"));
  const source = showDropped ? dropped : active;
  const filtered = source.filter(d => {
    const q = search.toLowerCase();
    const matchSearch = d.name.toLowerCase().includes(q) || d.team.toLowerCase().includes(q);
    const matchFilter = filter === "All" || d.team.toLowerCase().includes(filter.toLowerCase());
    return matchSearch && matchFilter;
  });
  return (
    <div>
      <SectionHeader title="2026" accent="Drivers" group="2026 Season"
        intro="Everyone on the 2026 grid: career numbers, ratings and the story behind each driver. Open a card for the full profile." />
      <div className="toolbar">
        <Segmented value={showDropped ? "out" : "in"} onChange={v => setShowDropped(v === "out")}
          options={[["in", `On the grid (${active.length})`], ["out", `No 2026 seat (${dropped.length})`]]} />
        <SearchField value={search} onChange={setSearch} placeholder="Search drivers or teams" />
      </div>
      {!showDropped && (
        <div className="chip-row">
          {DRIVER_TEAM_FILTERS.map(([f, col]) => (
            <button key={f} className={`chip${filter === f ? " on" : ""}`} onClick={() => setFilter(f)}>
              {col && <i style={{ background: col }} />}{f}
            </button>
          ))}
        </div>
      )}
      <div className="tile-grid">
        {filtered.map(d => <DriverCard key={d.id} driver={d} onProfile={onProfile} />)}
      </div>
      {filtered.length === 0 && <EmptyState title="No drivers found" sub={`Nothing matches "${search || filter}". Try clearing the search or filter.`} />}
    </div>
  );
}

function DriverProfileModal({ driver: d, onClose, onCompare }) {
  const [first, last] = splitName(d.name);
  const avg = { skill: 75, racecraft: 75, consistency: 75, media: 75 };
  const axes = [["Raw speed", "skill"], ["Racecraft", "racecraft"], ["Consistency", "consistency"], ["Media appeal", "media"]];
  return (
    <Sheet onClose={onClose} label={`${d.name} profile`}>
      <div className="sheet-hero" style={{ "--team": d.teamColor }}>
        <span className="car-no" aria-hidden="true">{d.number}</span>
        <div className="tt-meta"><i />{d.team}</div>
        <div className="tt-first">{first}</div>
        <div className="tt-last">{last}</div>
        <div className="tt-sub">{d.country}{d.seasons ? ` · ${d.seasons}` : ""}</div>
        <div className="glass-row">
          <div className="glass"><b>{d.championships}</b><span>Titles</span></div>
          <div className="glass"><b>{d.wins}</b><span>Wins</span></div>
          <div className="glass"><b>{d.poles}</b><span>Poles</span></div>
        </div>
      </div>
      <div className="sheet-body">
        <div className="sheet-cols">
          <div>
            <h3 className="sheet-h">Ratings</h3>
            {axes.map(([label, key]) => (
              <div className="cbar" key={key}>
                <div className="top"><span>{label}</span><b>{d[key]}</b></div>
                <div className="track"><div className="fill" style={{ width: `${d[key]}%`, background: d.teamColor }} /></div>
              </div>
            ))}
          </div>
          <div>
            <h3 className="sheet-h">Compared with an average driver (75)</h3>
            <div className="radar-wrap" style={{ maxWidth: 240, margin: "0 auto" }}>
              <RadarChart d1={d} d2={avg} color1={d.teamColor} color2="rgba(255,255,255,0.25)" />
            </div>
          </div>
        </div>
        <h3 className="sheet-h">Profile</h3>
        <p className="sheet-p">{d.desc}</p>
        {d.mediaNote && (<><h3 className="sheet-h">Media and personality</h3><p className="sheet-p">{d.mediaNote}</p></>)}
        <button className="btn-primary" onClick={() => { onCompare(d.id); onClose(); }}>
          Compare with another driver <Icon name="arrow" size={16} />
        </button>
      </div>
    </Sheet>
  );
}

// ─── TEAMS ───────────────────────────────────────────────────────────────────
const TeamCard = memo(function TeamCard({ team: t, onOpen }) {
  return (
    <button className="tile team-tile link" style={{ "--team": t.color }} onClick={() => onOpen(t)} aria-label={`${t.name} details`}>
      <span className="tt-meta"><i />{t.base}</span>
      <span className="tt-team">{t.name}</span>
      <span className="kv">
        <span><em>Engine</em>{t.engine}</span>
        <span><em>Team principal</em>{t.tp}</span>
        <span><em>Titles</em>{t.championships}</span>
      </span>
      <span className="chip-row tight">
        {t.drivers.map(dr => <span key={dr} className="chip static"><i style={{ background: t.color }} />{dr}</span>)}
      </span>
      <span className="tt-desc">{t.desc}</span>
      <span className="tt-cta">Team details <Icon name="arrow" size={16} /></span>
    </button>
  );
});

function TeamsSection() {
  const [year, setYear] = useState("2026");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(null);
  const source = year === "2026" ? TEAMS_2026 : TEAMS_2025;
  const filtered = source.filter(t => {
    const q = search.toLowerCase();
    return t.name.toLowerCase().includes(q) || t.engine.toLowerCase().includes(q) ||
      t.tp.toLowerCase().includes(q) || t.drivers.some(d => d.toLowerCase().includes(q));
  });
  return (
    <div>
      <SectionHeader title="The" accent="Teams" group="2026 Season"
        intro="All the constructors: engines, drivers, team principals, and what the 2026 rule reset means for each." />
      <div className="toolbar">
        <Segmented value={year} onChange={setYear} options={[["2025", "2025"], ["2026", "2026"]]} />
        <SearchField value={search} onChange={setSearch} placeholder="Search team, engine, principal or driver" />
      </div>
      {year === "2026" && (
        <div className="note-tile">
          <b>2026 is a complete reset.</b> New power units get about half their power from electricity. Red Bull switches from Honda to Ford, Alpine drops Renault for Mercedes, and Sauber becomes the Audi works team.
        </div>
      )}
      <div className="tile-grid">
        {filtered.map(t => <TeamCard key={t.id + year} team={t} onOpen={setOpen} />)}
      </div>
      {filtered.length === 0 && <EmptyState title="No teams found" sub="Try a different search." />}
      {open && (
        <Sheet onClose={() => setOpen(null)} label={open.name}>
          <div className="sheet-hero" style={{ "--team": open.color }}>
            <div className="tt-meta"><i />{open.base} · founded {open.founded}</div>
            <div className="tt-last" style={{ fontSize: "clamp(32px, 5vw, 48px)", marginTop: 28 }}>{open.name}</div>
            <div className="glass-row">
              <div className="glass"><b>{open.championships.split(" ")[0]}</b><span>Constructors' titles</span></div>
              <div className="glass"><b>{open.drivers.length}</b><span>Race drivers</span></div>
            </div>
          </div>
          <div className="sheet-body">
            <div className="kv big">
              <span><em>Engine</em>{open.engine}</span>
              <span><em>Team principal</em>{open.tp}</span>
              <span><em>Championships</em>{open.championships}</span>
            </div>
            <h3 className="sheet-h">Drivers</h3>
            <div className="chip-row tight">{open.drivers.map(dr => <span key={dr} className="chip static"><i style={{ background: open.color }} />{dr}</span>)}</div>
            <h3 className="sheet-h">The story</h3>
            <p className="sheet-p">{open.desc}</p>
            {open.engineNote && (<><h3 className="sheet-h">Engine notes</h3><p className="sheet-p">{open.engineNote}</p></>)}
          </div>
        </Sheet>
      )}
    </div>
  );
}

// ─── CIRCUITS ────────────────────────────────────────────────────────────────
function downloadIcs(c) {
  const start = new Date(c.date);
  const end = new Date(start.getTime() + 2 * 3600000);
  const fmt = d => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//F1Guide//EN",
    "BEGIN:VEVENT", `DTSTART:${fmt(start)}`, `DTEND:${fmt(end)}`,
    `SUMMARY:F1 ${c.name}`, `DESCRIPTION:Round ${c.round} · ${c.circuit}`, `LOCATION:${c.circuit}`,
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const a = document.createElement("a"); a.href = url; a.download = `F1_${c.name.replace(/\s/g, "_")}.ics`; a.click();
  URL.revokeObjectURL(url);
}

const SESSION_KEYS = [
  ["FirstPractice", "Practice 1"], ["SecondPractice", "Practice 2"], ["ThirdPractice", "Practice 3"],
  ["SprintQualifying", "Sprint qualifying"], ["Sprint", "Sprint"], ["Qualifying", "Qualifying"],
];

function circuitStatus(c, now, nextRound) {
  if (c.cancelled) return "cancelled";
  if (nextRound === c) return new Date(c.date).getTime() <= now ? "live" : "next";
  return new Date(c.date).getTime() + RACE_DURATION_MS < now ? "done" : "upcoming";
}
const STATUS_LABEL = { cancelled: "Cancelled", live: "Racing now", next: "Next race", done: "Finished", upcoming: "Upcoming" };
const STATUS_HUE = { cancelled: 0, live: 36, next: 36, done: 210, upcoming: 28 };

function CircuitsSection() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [api, setApi] = useState({ winners: {}, sessions: {} });
  const now = useNow(60000);
  const nextRace = findNextRace(now);

  useEffect(() => {
    let alive = true;
    Promise.allSettled([
      jolpicaGet(`/${SEASON}/results/1.json?limit=40`),
      jolpicaGet(`/${SEASON}.json?limit=40`),
    ]).then(([w, s]) => {
      if (!alive) return;
      const winners = {}, sessions = {};
      (w.value?.MRData?.RaceTable?.Races || []).forEach(r => { winners[r.Circuit.circuitId] = r.Results?.[0]; });
      (s.value?.MRData?.RaceTable?.Races || []).forEach(r => { sessions[r.Circuit.circuitId] = r; });
      setApi({ winners, sessions });
    });
    return () => { alive = false; };
  }, []);

  const races = [...RACE_CALENDAR_2026].sort((a, b) => new Date(a.date) - new Date(b.date));
  const filtered = races.filter(c => {
    const q = search.toLowerCase();
    return c.name.toLowerCase().includes(q) || c.circuit.toLowerCase().includes(q) || c.tags.some(t => t.toLowerCase().includes(q));
  });
  const fmtDay = (iso, o = { day: "numeric", month: "short" }) => new Date(iso).toLocaleDateString("en-GB", o);
  const fmtTime = (iso) => new Date(iso).toLocaleString([], { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  const sel = selected;
  const selId = sel && circuitIdFor(sel);
  const selStatus = sel && circuitStatus(sel, now, nextRace);
  const selWinner = selId && api.winners[selId];
  const selApi = selId && api.sessions[selId];
  const selSessions = selApi
    ? [...SESSION_KEYS.filter(([k]) => selApi[k]).map(([k, l]) => [l, `${selApi[k].date}T${(selApi[k].time || "00:00:00Z").replace(/Z?$/, "Z")}`]),
       ["Race", sel.date]].sort((a, b) => new Date(a[1]) - new Date(b[1]))
    : [];

  return (
    <div>
      <SectionHeader title={`${SEASON}`} accent="Circuit Guide" group="Race & Stats"
        intro="Every round on the calendar with its track layout, key numbers and what makes it different. Open a circuit for the full weekend schedule." />
      <div className="toolbar">
        <SearchField value={search} onChange={setSearch} placeholder="Search circuit, country or tag" />
      </div>
      <div className="tile-grid">
        {filtered.map(c => {
          const id = circuitIdFor(c);
          const st = circuitStatus(c, now, nextRace);
          const win = id && api.winners[id];
          return (
            <button key={`${c.round}-${c.circuit}`} className={`tile circuit-tile link st-${st}`} onClick={() => setSelected(c)}>
              <span className="ct-top">
                <span>{c.cancelled ? "Not run" : `Round ${c.round}`} · {fmtDay(c.date)}</span>
                <span className={`status st-${st}`}>{STATUS_LABEL[st]}</span>
              </span>
              <span className="ct-name">{c.name.replace(/\bGP\b/, "Grand Prix")}</span>
              <span className="ct-sub">{c.circuit}</span>
              <span className="stage small">
                {id && <InView height={170}><CircuitModel circuitId={id} hue={STATUS_HUE[st]} layers={9} muted={st === "done" || st === "cancelled"} /></InView>}
              </span>
              <span className="ct-foot">
                {st === "done" && win
                  ? <span><em>Winner</em>{win.Driver.givenName} {win.Driver.familyName}</span>
                  : <span><em>Length</em>{c.length}</span>}
                <span><em>Laps</em>{c.cancelled || !c.laps ? "—" : c.laps}</span>
              </span>
            </button>
          );
        })}
      </div>
      {filtered.length === 0 && <EmptyState title="No circuits found" sub="Try a different search." />}

      {sel && (
        <Sheet onClose={() => setSelected(null)} label={sel.name} wide>
          <div className={`sheet-hero circuit-hero st-${selStatus}`}>
            <div className="tt-meta"><i />Round {sel.round} · {STATUS_LABEL[selStatus]}</div>
            <div className="tt-last" style={{ fontSize: "clamp(30px, 5vw, 46px)", marginTop: 18 }}>{sel.name.replace(/\bGP\b/, "Grand Prix")}</div>
            <div className="tt-sub">{sel.circuit} · {fmtDay(sel.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div>
            <div className="stage big">{selId && <CircuitModel circuitId={selId} hue={STATUS_HUE[selStatus]} muted={selStatus === "cancelled"} />}</div>
            <div className="glass-row">
              <div className="glass"><b>{sel.length}</b><span>Lap length</span></div>
              <div className="glass"><b>{sel.laps || "—"}</b><span>Race laps</span></div>
              <div className="glass"><b>{sel.drs || "—"}</b><span>Active aero zones</span></div>
            </div>
          </div>
          <div className="sheet-body">
            {selWinner && selStatus === "done" && (
              <div className="note-tile" style={{ "--team": ergastColor(selWinner.Constructor?.constructorId) }}>
                <b>Won by {selWinner.Driver.givenName} {selWinner.Driver.familyName}</b> for {selWinner.Constructor?.name}{selWinner.Time?.time ? ` in ${selWinner.Time.time}` : ""}.
              </div>
            )}
            <p className="sheet-p">{sel.desc}</p>
            <div className="kv big">
              <span><em>Lap record</em>{sel.lapRecord}</span>
              <span><em>Race start</em>{fmtTime(sel.date)}</span>
            </div>
            {selSessions.length > 1 && (
              <>
                <h3 className="sheet-h">Weekend schedule <small>in your time zone</small></h3>
                <div className="sched">
                  {selSessions.map(([l, iso]) => (
                    <div key={l} className={new Date(iso).getTime() < now ? "past" : ""}><span>{l}</span><b>{fmtTime(iso)}</b></div>
                  ))}
                </div>
              </>
            )}
            <div className="chip-row tight" style={{ marginTop: 18 }}>{sel.tags.map(t => <span key={t} className="chip static">{t}</span>)}</div>
            {!sel.cancelled && selStatus !== "done" && (
              <button className="btn-primary" onClick={() => downloadIcs(sel)}>Add race to my calendar <Icon name="arrow" size={16} /></button>
            )}
          </div>
        </Sheet>
      )}
    </div>
  );
}

// ─── 2026 SEASON PREVIEW SECTION ─────────────────────────────────────────────
// ─── SEASON REVIEW ───────────────────────────────────────────────────────────
// Built from live Jolpica data so the copy can't go stale. The hand-written
// POWER_RANKINGS_2026 / RACE_PREVIEWS_2026 / ROOKIES_2026 are kept only as the
// "what we called early on" side of the comparison.
const EARLY_RANK_TEAM_IDS = {
  "Mercedes": "mercedes", "Ferrari": "ferrari", "McLaren": "mclaren", "Red Bull": "red_bull",
  "Alpine": "alpine", "Williams": "williams", "Haas": "haas", "Racing Bulls": "rb",
  "Audi F1": "audi", "Cadillac": "cadillac", "Aston Martin": "aston_martin",
};
const raceKey = (name = "") => name.toLowerCase().replace(/grand prix|gp/g, "").trim().split(/\s+/)[0];

function SeasonPreviewSection({ onNavigate }) {
  const [tab, setTab] = useState("teams");
  const [data, setData] = useState({ loading: true });

  useEffect(() => {
    let alive = true;
    Promise.allSettled([
      jolpicaGet(`/${SEASON}/driverStandings.json`),
      jolpicaGet(`/${SEASON}/constructorStandings.json`),
      fetchAllSeasonResults(SEASON),
    ]).then(([d, c, r]) => {
      if (!alive) return;
      const dl = d.value?.MRData?.StandingsTable?.StandingsLists?.[0];
      setData({
        loading: false,
        failed: d.status === "rejected",
        drivers: dl?.DriverStandings || [],
        round: parseInt(dl?.round || "0", 10),
        ctors: c.value?.MRData?.StandingsTable?.StandingsLists?.[0]?.ConstructorStandings || [],
        races: (r.value || []).filter(x => x.Results?.length),
      });
    });
    return () => { alive = false; };
  }, []);

  const { loading, failed, drivers = [], ctors = [], races = [], round } = data;
  const seasonOver = !findNextRace();
  const total = RACE_CALENDAR_2026.filter(r => !r.cancelled).length;

  // Per-driver and per-team tallies from every classified result.
  const stats = useMemo(() => {
    const drv = {}, team = {};
    races.forEach(race => race.Results.forEach(res => {
      const id = res.Driver.driverId, tid = res.Constructor?.constructorId;
      const pos = parseInt(res.position, 10);
      const finished = /^\d+$/.test(res.positionText || "");
      const d = (drv[id] ||= { best: 99, podiums: 0, points: 0, dnf: 0 });
      const t = (team[tid] ||= { podiums: 0 });
      if (finished) d.best = Math.min(d.best, pos); else d.dnf += 1;
      if (finished && pos <= 3) { d.podiums += 1; t.podiums += 1; }
      if (+res.points > 0) d.points += 1;
    }));
    return { drv, team };
  }, [races]);
  const winners = new Set(races.map(r => r.Results[0]?.Driver.driverId));
  const champ = drivers[0];
  const ctorChamp = ctors[0];

  const intro = loading ? "Loading the season so far…"
    : failed || !champ ? "Live season data couldn't be loaded right now. Try again in a minute."
    : seasonOver
      ? `The ${SEASON} season is done. ${champ.Driver.givenName} ${champ.Driver.familyName} won the title with ${champ.points} points and ${champ.wins} wins, ${ctorChamp?.Constructor.name} took the constructors' crown, and ${winners.size} different drivers won races. Here's how it played out, and how our early calls held up.`
      : `After ${round} of ${total} rounds, ${champ.Driver.givenName} ${champ.Driver.familyName} leads on ${champ.points} points and ${ctorChamp?.Constructor.name} lead the constructors. ${winners.size} different drivers have won so far.`;

  return (
    <div>
      <SectionHeader title={`${SEASON}`} accent={seasonOver ? "Season Review" : "Season So Far"} group="2026 Season" intro={intro} />
      <div className="toolbar">
        <Segmented value={tab} onChange={setTab} options={[["teams", "Team by team"], ["races", "Race by race"], ["rookies", "Young drivers"]]} />
      </div>

      {loading && <div className="tile-grid">{[1, 2, 3].map(i => <div key={i} className="skel-block" style={{ height: 180, borderRadius: 22 }} />)}</div>}

      {!loading && tab === "teams" && (
        <>
          <div className="note-tile">
            We ranked the teams after round 3. The tag on each card shows where we had them then, next to where they {seasonOver ? "finished" : "are now"}.
          </div>
          <div className="review-list">
            {ctors.map(c => {
              const id = c.Constructor.constructorId;
              const col = ergastColor(id);
              const early = POWER_RANKINGS_2026.find(r => EARLY_RANK_TEAM_IDS[r.team] === id);
              const pos = +c.position;
              const delta = early ? early.pos - pos : 0;
              const teamDrivers = drivers.filter(d => d.Constructors?.[d.Constructors.length - 1]?.constructorId === id);
              return (
                <div key={id} className="tile review-row" style={{ "--team": col }}>
                  <div className="rv-pos">{pos}</div>
                  <div className="rv-main">
                    <div className="rv-name">{c.Constructor.name}</div>
                    <div className="rv-drivers">
                      {teamDrivers.map(d => <span key={d.Driver.driverId}>{d.Driver.familyName} <b>{d.points}</b></span>)}
                    </div>
                  </div>
                  <div className="rv-stats">
                    <span><b>{c.points}</b>Points</span>
                    <span><b>{c.wins}</b>Wins</span>
                    <span><b>{stats.team[id]?.podiums || 0}</b>Podiums</span>
                  </div>
                  {early && (
                    <span className={`rv-call ${delta > 0 ? "up" : delta < 0 ? "down" : "same"}`}>
                      {delta === 0 ? `Called it: P${early.pos}` : delta > 0 ? `Beat our P${early.pos} call` : `We had them P${early.pos}`}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {!loading && tab === "races" && (
        <div className="review-list">
          {races.slice().reverse().map(race => {
            const podium = race.Results.slice(0, 3);
            const win = podium[0];
            const pick = RACE_PREVIEWS_2026.find(p => raceKey(p.name) === raceKey(race.raceName));
            const pickName = pick?.pick.replace(/[✓✗]/g, "").trim();
            const knownDriver = pickName && DRIVERS_2025.some(d => d.name.endsWith(pickName));
            const right = knownDriver && win.Driver.familyName === pickName;
            return (
              <div key={race.round} className="tile review-row race" style={{ "--team": ergastColor(win.Constructor?.constructorId) }}>
                <div className="rv-pos small">R{race.round}</div>
                <div className="rv-main">
                  <div className="rv-name">{race.raceName}</div>
                  <div className="rv-drivers">{race.Circuit?.circuitName} · {new Date(race.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</div>
                </div>
                <div className="rv-podium">
                  {podium.map((r, i) => (
                    <span key={r.Driver.driverId}><em>P{i + 1}</em><i style={{ background: ergastColor(r.Constructor?.constructorId) }} />{r.Driver.familyName}</span>
                  ))}
                </div>
                {knownDriver && <span className={`rv-call ${right ? "up" : "down"}`}>{right ? `Called it: ${pickName}` : `Our pick was ${pickName}`}</span>}
              </div>
            );
          })}
          {races.length === 0 && <EmptyState title="No races yet" sub="Results appear here after the first race." />}
        </div>
      )}

      {!loading && tab === "rookies" && (
        <div className="tile-grid">
          {ROOKIES_2026.map(r => {
            const last = r.name.split(" ").slice(-1)[0];
            const st = drivers.find(d => d.Driver.familyName === last);
            const s = st && stats.drv[st.Driver.driverId];
            const [first, lastName] = splitName(r.name);
            return (
              <div key={r.name} className="tile team-tile" style={{ "--team": r.color }}>
                <span className="car-no" aria-hidden="true">{r.number}</span>
                <span className="tt-meta"><i />{r.team} · age {r.age}</span>
                <span className="tt-first">{r.flag} {first}</span>
                <span className="tt-last">{lastName}</span>
                <span className="glass-row compact">
                  <span className="glass"><b>{st ? `P${st.position}` : "—"}</b><span>Championship</span></span>
                  <span className="glass"><b>{st ? st.points : "—"}</b><span>Points</span></span>
                  <span className="glass"><b>{s && s.best < 99 ? `P${s.best}` : "—"}</b><span>Best finish</span></span>
                </span>
                <span className="tt-desc" style={{ WebkitLineClamp: 4 }}>{r.background}</span>
              </div>
            );
          })}
        </div>
      )}

      <div className="home-credit" style={{ marginTop: 24 }}>
        Results from the Jolpica F1 API, updated after every race. <button className="tile-more" onClick={() => onNavigate("results")}>See full results</button>
      </div>
    </div>
  );
}

const NAV_GROUPS = [
  {
    label: "Learn the Basics",
    short: "Learn",
    sections: [
      { id: "how",          icon: "🏁", label: "How It Works",     desc: "Race weekends, qualifying, tyres & strategy" },
      { id: "points",       icon: "📊", label: "Points System",    desc: "How points are scored and championships decided" },
      { id: "rules",        icon: "📋", label: "Rules Explained",  desc: "Plain-English breakdowns of F1's confusing rules" },
      { id: "glossary",     icon: "📖", label: "Glossary",         desc: "Every F1 term defined — undercut, VSC, DRS & more" },
      { id: "tyrestrategy", icon: "🏎", label: "Tyre Strategy",    desc: "Interactive pit stop strategies from iconic races" },
      { id: "quiz",         icon: "🧠", label: "F1 Quiz",          desc: "Test your knowledge with 15 questions" },
      { id: "teamquiz",     icon: "🎯", label: "Which Team Are You?", desc: "8 personality questions to find your F1 team" },
      { id: "firstrace",    icon: "🎬", label: "Watch Your First Race", desc: "Step-by-step guide for complete newcomers" },
      { id: "flags",        icon: "🏴", label: "Flag Guide",         desc: "Every F1 flag explained — yellow, red, blue & more" },
    ]
  },
  {
    label: "2026 Season",
    short: "Season",
    sections: [
      { id: "preview",      icon: "🔭", label: "Season Review",    desc: "How 2026 played out, team by team and race by race" },
      { id: "drivers",      icon: "🏎️", label: "Drivers",          desc: "All 22 drivers with ratings, stats & profiles" },
      { id: "teams",        icon: "🔧", label: "Teams",             desc: "All 11 constructors across 2025 & 2026" },
      { id: "history",      icon: "📅", label: "Driver Changes",    desc: "Every major move 2018–2026 and the reason why" },
      { id: "compare",      icon: "⚡", label: "Car Compare",       desc: "2025 vs 2026 regulations side by side" },
      { id: "drivercompare",icon: "🆚", label: "Driver Compare",    desc: "Pick two drivers — radar chart & stat breakdown" },
      { id: "predictor",    icon: "🔮", label: "Race Predictor",    desc: "Predict the top 10 & share your grid as an image" },
    ]
  },
  {
    label: "Race & Stats",
    short: "Stats",
    sections: [
      { id: "circuits",     icon: "🗺️", label: "Circuit Guide",    desc: "All 22 circuits with maps, session times & calendar" },
      { id: "results",      icon: "🏆", label: "Live Results",      desc: "Race results, driver & constructor standings" },
      { id: "standings",    icon: "📊", label: "Live Standings",     desc: "Current 2026 driver & constructor championship standings" },
      { id: "championship", icon: "📈", label: "Championship Tracker", desc: "Round-by-round WDC battle for 2021–2024" },
      { id: "h2h",          icon: "⚔️", label: "Teammate H2H",      desc: "2024 qualifying & race head-to-head records" },
      { id: "records",      icon: "🎖️", label: "All-Time Records",  desc: "Most wins, poles, titles & fastest laps in history" },
      { id: "news",         icon: "📰", label: "F1 News",           desc: "Latest headlines from Motorsport.com" },
      { id: "pitwall",      icon: "📡", label: "Pit Wall",           desc: "Live standings, calendar & paddock intel" },
      { id: "schedule",     icon: "📅", label: "Race Weekend",       desc: "Full session timetable in your local time" },
      { id: "reliability",  icon: "🔧", label: "Reliability Tracker", desc: "DNFs and retirements for the 2026 season" },
    ]
  },
];

const SECTIONS = NAV_GROUPS.flatMap(g => g.sections);

// ─── MOBILE BOTTOM NAV ───────────────────────────────────────────────────────
const MOBILE_QUICK_TABS = [
  { id: "home",      icon: "home",   label: "Home" },
  { id: "standings", icon: "trophy", label: "Standings" },
  { id: "circuits",  icon: "track",  label: "Circuits" },
  { id: "drivers",   icon: "helmet", label: "Drivers" },
  { id: "__more__",  icon: "menu",   label: "More" },
];

function MobileNav({ active, onSelect }) {
  const [showSheet, setShowSheet] = useState(false);
  const [sheetSearch, setSheetSearch] = useState("");

  const ALL_MOBILE_SECTIONS = NAV_GROUPS.flatMap(g =>
    g.sections.map(s => ({ ...s, group: g.label }))
  ).concat([{ id: "bookmarks", icon: "🔖", label: "Bookmarks", group: "Me" }]);

  const filtered = sheetSearch
    ? ALL_MOBILE_SECTIONS.filter(s =>
        s.label.toLowerCase().includes(sheetSearch.toLowerCase()) ||
        (s.desc || "").toLowerCase().includes(sheetSearch.toLowerCase())
      )
    : ALL_MOBILE_SECTIONS;

  const grouped = filtered.reduce((acc, s) => {
    if (!acc[s.group]) acc[s.group] = [];
    acc[s.group].push(s);
    return acc;
  }, {});

  function go(id) { onSelect(id); setShowSheet(false); setSheetSearch(""); }

  return (
    <>
      <div className="mobile-nav">
        <div className="mobile-nav-inner">
          {MOBILE_QUICK_TABS.map(tab => {
            const isMore = tab.id === "__more__";
            const isActive = !isMore && active === tab.id;
            return (
              <button key={tab.id} className={`mobile-nav-btn${isActive ? " active" : ""}`}
                onClick={() => isMore ? setShowSheet(s => !s) : go(tab.id)}>
                <span className="mobile-nav-icon"><Icon name={tab.icon} size={20} /></span>
                <span className="mobile-nav-label" style={{ color: isMore && showSheet ? "#e10600" : undefined }}>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {showSheet && (
        <div className="mobile-nav-more-sheet" onClick={() => setShowSheet(false)}>
          <div className="mobile-nav-sheet-inner" onClick={e => e.stopPropagation()}>
            <div style={{ width: 36, height: 4, background: "var(--border2)", borderRadius: 8, margin: "0 auto 16px" }} />
            <div style={{ fontFamily: "Outfit", fontSize: 13, color: "#e10600", marginBottom: 12 }}>All sections</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--bg3)", borderRadius: 8, padding: "8px 12px", marginBottom: 14, border: "1px solid var(--border)" }}>
              <span style={{ fontSize: 13, opacity: 0.5 }}>🔍</span>
              <input value={sheetSearch} onChange={e => setSheetSearch(e.target.value)}
                placeholder="Search sections…"
                style={{ background: "none", border: "none", outline: "none", fontSize: 13, color: "var(--text)", flex: 1, fontFamily: "'Outfit', sans-serif" }} />
            </div>
            {Object.entries(grouped).map(([group, sections]) => (
              <div key={group} style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 12, color: "var(--text4)", fontFamily: "Outfit", marginBottom: 6, paddingLeft: 14 }}>{group.toUpperCase()}</div>
                {sections.map(s => (
                  <button key={s.id} className={`mobile-sheet-item${active === s.id ? " active" : ""}`} onClick={() => go(s.id)}>
                    <span style={{ fontSize: 20 }}>{s.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: active === s.id ? "#e10600" : "var(--text)" }}>{s.label}</div>
                      {s.desc && <div style={{ fontSize: 12, color: "var(--text4)", marginTop: 1, lineHeight: 1.4 }}>{s.desc}</div>}
                    </div>
                    {active === s.id && <span style={{ color: "#e10600", fontSize: 14 }}>●</span>}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

// ─── TOAST HOOK ──────────────────────────────────────────────────────────────
function useToast() {
  const [toast, setToast] = useState(null);
  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }
  return [toast, showToast];
}

// ─── AUTO-REFRESH HOOK ───────────────────────────────────────────────────────
// Calls `fn` on an interval, but pauses when the tab is hidden so we don't
// hammer APIs in background tabs. Uses a ref so callers can pass an inline
// function without resetting the interval on every render.
function useAutoRefresh(fn, intervalMs, enabled = true) {
  const fnRef = useRef(fn);
  useEffect(() => { fnRef.current = fn; }, [fn]);

  useEffect(() => {
    if (!enabled) return;
    let id = null;
    const start = () => {
      if (id == null) id = setInterval(() => fnRef.current?.(), intervalMs);
    };
    const stop = () => {
      if (id != null) { clearInterval(id); id = null; }
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    if (!document.hidden) start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => { stop(); document.removeEventListener("visibilitychange", onVisibility); };
  }, [intervalMs, enabled]);
}

// True if `now` falls within `windowHours` after any non-cancelled race's
// start time. The window covers the ~2 h race plus Jolpica's typical 3–6 h
// ingestion delay so live data sections can poll faster while results are
// actively being published.
function isInPostRaceWindow(windowHours = 12) {
  const now = Date.now();
  const windowMs = windowHours * 3600 * 1000;
  return RACE_CALENDAR_2026.some(r => {
    if (r.cancelled) return false;
    const t = new Date(r.date).getTime();
    return now >= t && now <= t + windowMs;
  });
}

// Small chip rendered next to LIVE pills during post-race windows so users
// know the app is polling more aggressively. Re-evaluates with the polling
// interval so it disappears when the window closes.
function RaceWindowChip() {
  const [show, setShow] = useState(() => isInPostRaceWindow());
  useEffect(() => {
    const tick = setInterval(() => setShow(isInPostRaceWindow()), 5 * 60 * 1000);
    return () => clearInterval(tick);
  }, []);
  if (!show) return null;
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", background: "rgba(225,6,0,0.10)", border: "1px solid rgba(225,6,0,0.35)", borderRadius: 20 }}>
      <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#e10600", boxShadow: "0 0 6px #e10600", animation: "pulse 1.5s infinite" }} />
      <span style={{ fontSize: 12, color: "#e10600", fontFamily: "Outfit" }}>RACE WINDOW · 30s POLLING</span>
    </div>
  );
}

// Returns `fastMs` while inside a post-race window, otherwise `normalMs`.
// Re-evaluates every 5 min so a session left open during a race weekend
// automatically picks up the faster cadence without a reload.
function usePollingInterval(normalMs, fastMs) {
  const [intervalMs, setIntervalMs] = useState(
    () => (isInPostRaceWindow() ? fastMs : normalMs)
  );
  useEffect(() => {
    const tick = setInterval(() => {
      setIntervalMs(isInPostRaceWindow() ? fastMs : normalMs);
    }, 5 * 60 * 1000);
    return () => clearInterval(tick);
  }, [normalMs, fastMs]);
  return intervalMs;
}

// ─── FLAG GUIDE SECTION ──────────────────────────────────────────────────────
const F1_FLAGS = [
  { color: "#00C851", name: "Green Flag", symbol: "🟢", when: "Session starts or restarts after interruption", meaning: "Track is clear — push flat out", tip: "After a safety car, the restart zone is where the racing begins again. Watch for drivers jostling for position on the way to it." },
  { color: "#FFD700", name: "Yellow Flag", symbol: "🟡", when: "Hazard on or near the track", meaning: "Slow down — overtaking is forbidden in the yellow zone", tip: "Single yellow means be ready to slow. Double yellow (both flags waving) means be prepared to stop. Drivers who ignore yellows face drive-through penalties." },
  { color: "#FFD700", name: "Double Yellow", symbol: "🟡🟡", when: "Major hazard blocking part of the track, or marshals on track", meaning: "Significantly reduce speed, no overtaking, be ready to stop", tip: "This is serious. A marshal or car is on the racing line. Drivers who don't visibly slow down face a black & white flag or time penalty." },
  { color: "#e10600", name: "Red Flag", symbol: "🔴", when: "Serious accident, debris blocking track, or dangerous conditions", meaning: "Session stopped immediately — return to pit lane at reduced speed", tip: "Positions are usually taken at the previous lap or safety car line. Red flags reset the clock in qualifying — teams rush back to improve before time expires." },
  { color: "#3399ff", name: "Blue Flag", symbol: "🔵", when: "Shown to a slower car being lapped by a leader", meaning: "The lead cars are coming — move out of the way within 3 blue flags or you'll be penalised", tip: "Being 'blue-flagged' by your teammate in a team battle is one of the most controversial moments in F1. Teams have to let the leader past, even if it costs a teammate a position." },
  { color: "#fff", name: "White Flag", symbol: "⬜", when: "A slow-moving vehicle (e.g. safety car or recovery vehicle) is on track ahead", meaning: "Caution — slow vehicle ahead, be prepared", tip: "Rare in modern F1. You're more likely to see the SC board or VSC board for slow conditions today." },
  { color: "#111", name: "Chequered Flag", symbol: "🏁", when: "Leader crosses the finish line at the end of the race or session", meaning: "Session over — race won!", tip: "Every driver sees the chequered flag at their finish, even if they're a lap down. The race isn't over for them until they take the flag." },
  { color: "#111", name: "Black Flag", symbol: "⬛", when: "Shown with a driver's car number", meaning: "That driver is disqualified and must return to the pits immediately", tip: "The nuclear option. Extremely rare in races — usually applied for serious rule violations. More common in junior series." },
  { color: "var(--text3)", name: "Black & White Flag", symbol: "🏳️", when: "Shown with a driver's car number — first warning", meaning: "Warning for unsportsmanlike conduct (e.g. blocking, cutting a corner repeatedly)", tip: "Think of it as a yellow card. A second infringement usually results in a time penalty. Two black & whites in a session = possible black flag." },
  { color: "#f90", name: "Black & Orange Flag", symbol: "🟠", when: "Shown with a car number — mechanical damage observed", meaning: "That car has a mechanical issue dangerous to others — return to the pits to fix it", tip: "Also called the 'meatball flag'. Drivers sometimes argue the damage isn't dangerous enough to warrant it — teams can appeal to race control." },
  { color: "#FFD700", name: "SC Board", symbol: "🛡️", when: "Safety Car is deployed on track", meaning: "Follow the safety car in queue — no overtaking, stay within 10 car lengths of the car ahead", tip: "The safety car bunches up the field. Teams use this window to make 'free' pit stops — positions can change dramatically without passing on track." },
  { color: "#3399ff", name: "VSC Board", symbol: "🔷", when: "Virtual Safety Car — electronic speed limits enforced through delta time", meaning: "Maintain a specific delta time shown on steering wheel — no sudden braking or acceleration", tip: "Introduced in 2015 to avoid deploying the full SC for minor incidents. Teams still use it for pit stops, but the time advantage is smaller than a real SC." },
];

function FlagGuideSection() {
  const [selected, setSelected] = useState(null);
  return (
    <div>
      <SectionHeader title="F1 Flag" accent="Guide" group="Learn the Basics" icon="🏁"
        intro="Every flag in Formula 1 explained — what it means, when you'll see it, and what drivers must do." />
      <div className="card" style={{ marginBottom: 20, borderLeft: "3px solid #FFD700" }}>
        <p style={{ fontSize: 12, color: "var(--text2)", lineHeight: 1.75 }}>
          <strong style={{ color: "#FFD700" }}>Pro tip:</strong> Flag signals come from marshals stationed around the circuit. In modern F1, electronic panels supplement physical flags so drivers see warnings on their steering wheels too — but the physical flags remain the official signal.
        </p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 300px), 1fr))", gap: 12 }}>
        {F1_FLAGS.map(flag => (
          <div key={flag.name} className="card" onClick={() => setSelected(selected?.name === flag.name ? null : flag)}
            style={{ cursor: "pointer", borderLeft: `4px solid ${flag.color}`, transition: "all 0.2s",
              background: selected?.name === flag.name ? `${flag.color}10` : undefined }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
              <div style={{ width: 40, height: 28, background: flag.color, borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>
                {flag.color === "#111" ? (flag.name.includes("Chequered") ? "🏁" : "⬛") : ""}
              </div>
              <div>
                <div style={{ fontFamily: "Outfit", fontSize: 13, fontWeight: 700, color: "var(--text)" }}>{flag.name}</div>
                <div style={{ fontSize: 12, color: flag.color, marginTop: 2 }}>{flag.symbol}</div>
              </div>
            </div>
            <div style={{ fontSize: 13, color: "var(--text3)", lineHeight: 1.6, marginBottom: 6 }}>
              <strong style={{ color: "var(--text2)" }}>When:</strong> {flag.when}
            </div>
            <div style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6, fontWeight: 600 }}>{flag.meaning}</div>
            {selected?.name === flag.name && (
              <div style={{ marginTop: 10, padding: "10px 12px", background: "var(--bg3)", borderRadius: 6, fontSize: 13, color: "#00dc78", lineHeight: 1.7 }}>
                💡 {flag.tip}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── WATCH YOUR FIRST RACE GUIDE ─────────────────────────────────────────────
const FIRST_RACE_PHASES = [
  {
    icon: "🏁", phase: "Before the Race", time: "Formation lap",
    tips: [
      "The grid is set by qualifying — P1 starts at the front. Watch for drivers weaving to warm their tyres on the formation lap.",
      "Check each driver's starting tyre choice (shown on-screen as C1–C5 or S/M/H). Softs are fastest but wear quickly — harder tyres go longer.",
      "Teams broadcast their strategy on the timing screen. A driver starting on softs will almost certainly pit earlier than one on mediums.",
    ],
    radio: "\"Box, box, box\" — your first team radio call. But that comes later. Right now listen for tyre temperature updates.",
  },
  {
    icon: "🚦", phase: "Lap 1", time: "The most important 90 seconds",
    tips: [
      "Turn 1 is chaos — drivers arrive 5 wide at 200mph. Someone almost always gets squeezed wide, spins, or makes contact. Don't blink.",
      "Watch the cars at the back of the grid — they have the cleanest run and often make huge gains in the first few corners.",
      "The starting grid order can become completely different by lap 2. If there's a Safety Car on lap 1, positions are taken at the previous lap.",
    ],
    radio: "\"Stay wide, stay wide\" — driver to engineer when fighting for position. \"P__ in sector 1\" — their position after the first split.",
  },
  {
    icon: "🏎", phase: "Early Race (Laps 2–15)", time: "Tyre management",
    tips: [
      "Drivers are managing tyre wear, not just racing. A driver going slowly may be 'nursing' their tyres to go longer before pitting.",
      "DRS (Drag Reduction System) opens the rear wing on straights when a driver is within 1 second of the car ahead — you'll see them fly past.",
      "Watch the gap between P1 and P2 on the timing screen. If it's growing, the leader has pace. If it's shrinking, P2 is pushing.",
    ],
    radio: "\"The rears are going\" — driver warning the team the rear tyres are degrading. This triggers a pit stop conversation.",
  },
  {
    icon: "🔧", phase: "Pit Window (Laps 15–40)", time: "Where races are won and lost",
    tips: [
      "The 'undercut' — pit before your rival, put on fresh tyres, go fast, and come out ahead of them thanks to tyre advantage. Teams plot this on their timing screens.",
      "The 'overcut' — stay out while rivals pit, use the clear track to go faster, then pit and come out ahead. Works on long straights where track position matters.",
      "A pit stop takes ~2.5 seconds for a tyre change. Add in the pit lane speed limit and entry/exit, and a stop costs around 20–25 seconds.",
    ],
    radio: "\"We think you should box this lap\" — team telling the driver to pit. Driver might push back if they feel the tyres have more life.",
  },
  {
    icon: "⚠️", phase: "Late Race Drama", time: "Safety cars, rain & decisions",
    tips: [
      "A Safety Car (SC) bunches up the whole field — teams frantically decide whether to pit for free (giving up track position) or stay out (keeping position but on old tyres).",
      "If it starts raining, the call to switch to intermediate or wet tyres is one of the hardest decisions in F1. Go too early, waste time. Go too late, spin off.",
      "Watch for drivers pitting for the fastest lap point — P1 might pit with 2 laps left just to set a fast time and gain a bonus championship point.",
    ],
    radio: "\"Safety car, safety car\" — massive radio traffic starts immediately. Teams yelling pit or stay decisions in real time.",
  },
  {
    icon: "🏆", phase: "The Final Lap", time: "Everything on the line",
    tips: [
      "The chequered flag is shown to the race winner and then to every car after. All cars must take the flag — even if they're 3 laps down.",
      "Parc fermé begins after the chequered flag — cars can't be touched by mechanics until post-race scrutineering. No last-minute repairs.",
      "The podium ceremony: P3 walks first, P1 walks last. National anthems play. Watch for the team principals joining on the stage — often more drama there.",
    ],
    radio: "\"Brilliant job, brilliant job\" — engineer to driver on the cool-down lap. Or \"we'll talk when you're in the garage\" if it went badly.",
  },
];

function FirstRaceSection() {
  const [openPhase, setOpenPhase] = useState(0);
  return (
    <div>
      <SectionHeader title="Watch Your" accent="First Race" group="Learn the Basics" icon="🎬"
        intro="A step-by-step guide to watching a Formula 1 race for the very first time — what to look for, when to pay attention, and what all those radio calls mean." />

      <div className="card" style={{ marginBottom: 20 }}>
        <p style={{ fontSize: 12, color: "var(--text2)", lineHeight: 1.75 }}>
          <strong style={{ color: "#e10600" }}>New to F1?</strong> A race is typically 60–70 laps over 90 minutes. Loads happen simultaneously — use this guide phase by phase as the race unfolds. Click each phase to expand it.
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {FIRST_RACE_PHASES.map((phase, i) => {
          const isOpen = openPhase === i;
          return (
            <div key={phase.phase} className="card" style={{ padding: 0, overflow: "hidden", borderLeft: isOpen ? "3px solid #e10600" : "3px solid var(--border2)", transition: "all 0.2s" }}>
              <button onClick={() => setOpenPhase(isOpen ? null : i)}
                style={{ width: "100%", padding: "14px 18px", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, textAlign: "left" }}>
                <span style={{ fontSize: 22, flexShrink: 0 }}>{phase.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: "Outfit", fontSize: 13, fontWeight: 700, color: isOpen ? "#e10600" : "var(--text)" }}>{phase.phase}</div>
                  <div style={{ fontSize: 12, color: "var(--text4)", marginTop: 2 }}>{phase.time}</div>
                </div>
                <span style={{ fontSize: 14, color: "var(--text4)", transform: isOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>▼</span>
              </button>
              {isOpen && (
                <div style={{ padding: "0 18px 18px" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
                    {phase.tips.map((tip, j) => (
                      <div key={j} style={{ display: "flex", gap: 10, fontSize: 12, color: "var(--text2)", lineHeight: 1.7 }}>
                        <span style={{ color: "#e10600", fontWeight: 700, flexShrink: 0 }}>{j + 1}.</span>
                        <span>{tip}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ padding: "10px 14px", background: "rgba(39,244,210,0.06)", border: "1px solid rgba(39,244,210,0.2)", borderRadius: 6 }}>
                    <div style={{ fontSize: 12, color: "#27F4D2", fontFamily: "Outfit", marginBottom: 4 }}>📻 Team radio</div>
                    <div style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6, fontStyle: "italic" }}>{phase.radio}</div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── RELIABILITY / DNF TRACKER ───────────────────────────────────────────────
function ReliabilitySection() {
  const [races, setRaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const YEAR = SEASON;

  async function loadData() {
    setLoading(true); setError(null);
    try {
      // Paginated full-season fetch — Jolpica caps each response at 100 rows.
      setRaces(await fetchAllSeasonResults(YEAR));
      setLastUpdated(new Date());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { loadData(); }, []);
  useAutoRefresh(loadData, usePollingInterval(120_000, 30_000));

  const { dnfsByDriver, dnfsByTeam, raceCount } = useMemo(() => {
    const dnfsByDriver = {};
    const dnfsByTeam = {};
    races.forEach(race => {
      (race.Results || []).forEach(r => {
        const isDNF = r.status !== "Finished" && !r.status?.startsWith("+");
        if (!isDNF) return;
        const dId = r.Driver.driverId;
        const dName = `${r.Driver.givenName} ${r.Driver.familyName}`;
        const cId = r.Constructor.constructorId;
        const cName = r.Constructor.name;
        if (!dnfsByDriver[dId]) dnfsByDriver[dId] = { name: dName, constructorId: cId, team: cName, count: 0, reasons: {} };
        dnfsByDriver[dId].count++;
        dnfsByDriver[dId].reasons[r.status] = (dnfsByDriver[dId].reasons[r.status] || 0) + 1;
        if (!dnfsByTeam[cId]) dnfsByTeam[cId] = { name: cName, constructorId: cId, count: 0, reasons: {} };
        dnfsByTeam[cId].count++;
        dnfsByTeam[cId].reasons[r.status] = (dnfsByTeam[cId].reasons[r.status] || 0) + 1;
      });
    });
    return { dnfsByDriver, dnfsByTeam, raceCount: races.length };
  }, [races]);

  const driverList = Object.values(dnfsByDriver).sort((a, b) => b.count - a.count);
  const teamList = Object.values(dnfsByTeam).sort((a, b) => b.count - a.count);

  function reasonStr(reasons) {
    return Object.entries(reasons).sort((a, b) => b[1] - a[1]).slice(0, 3)
      .map(([s, n]) => `${n}× ${s}`).join(", ");
  }

  return (
    <div>
      <SectionHeader title={`${YEAR}`} accent="Reliability Tracker" group="Race & Stats" icon="🔧"
        intro={`Every DNF and retirement from the ${YEAR} season. Who's been most reliable — and which teams are struggling?`} />

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", background: "rgba(0,220,120,0.08)", border: "1px solid rgba(0,220,120,0.25)", borderRadius: 20 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: loading ? "#666" : "#00dc78", boxShadow: loading ? "none" : "0 0 6px #00dc78" }} />
          <span style={{ fontSize: 12, color: "#00dc78", fontFamily: "Outfit" }}>LIVE · {raceCount} races analysed</span>
        </div>
        {lastUpdated && <span style={{ fontSize: 12, color: "var(--text4)" }}>Updated {lastUpdated.toLocaleTimeString()}</span>}
        <button onClick={loadData} disabled={loading} style={{ marginLeft: "auto", padding: "6px 14px", background: "transparent", border: "1px solid var(--border2)", color: "var(--text3)", fontFamily: "Outfit", fontSize: 12, cursor: loading ? "wait" : "pointer", borderRadius: 20 }}>
          <span className={loading ? "spin" : ""}>↻</span> Refresh
        </button>
      </div>

      {loading && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {[1, 2].map(i => <div key={i} className="skeleton-card"><div className="skeleton skel skel-title" />{[1,2,3,4,5].map(j => <div key={j} className="skeleton skel skel-line w-80" style={{ marginBottom: 8 }} />)}</div>)}
        </div>
      )}
      {error && !loading && <div className="card" style={{ textAlign: "center", padding: 24 }}><div style={{ fontSize: 12, color: "#e10600", fontFamily: "Outfit" }}>Data unavailable</div><p style={{ fontSize: 12, color: "var(--text3)", marginTop: 8 }}>{error}</p></div>}

      {!loading && !error && raceCount === 0 && <EmptyState icon="🔧" title="No data yet" sub="Reliability data will appear once race results are available." />}

      {!loading && !error && raceCount > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 420px), 1fr))", gap: 20 }}>
          {/* Driver DNF leaderboard */}
          <div>
            <div className="section-title" style={{ fontSize: "clamp(13px,3vw,18px)", marginBottom: 8 }}>Driver <span>Retirements</span></div>
            <div className="section-line" />
            {driverList.length === 0
              ? <div style={{ padding: 20, color: "var(--text3)", fontSize: 12 }}>✅ No retirements recorded yet!</div>
              : driverList.map(d => {
                const col = ergastColor(d.constructorId);
                return (
                  <div key={d.name} className="card" style={{ padding: "12px 16px", marginBottom: 8, borderLeft: `3px solid ${col}` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontFamily: "Outfit", fontWeight: 900, fontSize: 22, color: "#e10600", minWidth: 32 }}>{d.count}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 13, color: "var(--text)" }}>{d.name}</div>
                        <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 2 }}>{d.team}</div>
                      </div>
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text4)", marginTop: 6, fontFamily: "Outfit" }}>{reasonStr(d.reasons)}</div>
                  </div>
                );
              })
            }
          </div>

          {/* Constructor DNF leaderboard */}
          <div>
            <div className="section-title" style={{ fontSize: "clamp(13px,3vw,18px)", marginBottom: 8 }}>Constructor <span>Retirements</span></div>
            <div className="section-line" />
            {teamList.length === 0
              ? <div style={{ padding: 20, color: "var(--text3)", fontSize: 12 }}>✅ No retirements recorded yet!</div>
              : teamList.map(t => {
                const col = ergastColor(t.constructorId);
                return (
                  <div key={t.name} className="card" style={{ padding: "12px 16px", marginBottom: 8, borderLeft: `3px solid ${col}` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontFamily: "Outfit", fontWeight: 900, fontSize: 22, color: "#e10600", minWidth: 32 }}>{t.count}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 13, color: "var(--text)" }}>{t.name}</div>
                        <div style={{ fontSize: 12, color: "var(--text4)", marginTop: 6, fontFamily: "Outfit" }}>{reasonStr(t.reasons)}</div>
                      </div>
                    </div>
                  </div>
                );
              })
            }
          </div>
        </div>
      )}
    </div>
  );
}

// ─── RACE WEEKEND SCHEDULE ────────────────────────────────────────────────────
// Sessions data for remaining 2026 rounds (UTC times)
const SESSION_DATA = {
  // Round 7 — Emilia Romagna GP (Imola) — standard weekend
  7:  { fp1: "2026-05-22T11:30:00Z", fp2: "2026-05-22T15:00:00Z", fp3: "2026-05-23T10:30:00Z", quali: "2026-05-23T14:00:00Z", race: "2026-05-24T13:00:00Z" },
  // Round 8 — Monaco GP — standard weekend
  8:  { fp1: "2026-06-05T11:30:00Z", fp2: "2026-06-05T15:00:00Z", fp3: "2026-06-06T10:30:00Z", quali: "2026-06-06T14:00:00Z", race: "2026-06-07T13:00:00Z" },
  // Round 9 — Canadian GP (Montreal) — standard weekend
  9:  { fp1: "2026-06-12T17:30:00Z", fp2: "2026-06-12T21:00:00Z", fp3: "2026-06-13T16:30:00Z", quali: "2026-06-13T20:00:00Z", race: "2026-06-14T18:00:00Z" },
  // Round 10 — Spanish GP (Barcelona) — standard weekend
  10: { fp1: "2026-06-26T11:30:00Z", fp2: "2026-06-26T15:00:00Z", fp3: "2026-06-27T10:30:00Z", quali: "2026-06-27T14:00:00Z", race: "2026-06-28T13:00:00Z" },
  // Round 11 — Austrian GP (sprint)
  11: { fp1: "2026-07-03T11:30:00Z", sprintQual: "2026-07-03T15:30:00Z", sprint: "2026-07-04T11:00:00Z", quali: "2026-07-04T15:00:00Z", race: "2026-07-05T13:00:00Z" },
  // Round 12 — British GP (Silverstone) — standard weekend
  12: { fp1: "2026-07-10T11:30:00Z", fp2: "2026-07-10T15:00:00Z", fp3: "2026-07-11T10:30:00Z", quali: "2026-07-11T14:00:00Z", race: "2026-07-12T14:00:00Z" },
  // Round 13 — Belgian GP (Spa) — standard weekend
  13: { fp1: "2026-07-17T11:30:00Z", fp2: "2026-07-17T15:00:00Z", fp3: "2026-07-18T10:30:00Z", quali: "2026-07-18T14:00:00Z", race: "2026-07-19T13:00:00Z" },
  // Round 14 — Hungarian GP — standard weekend
  14: { fp1: "2026-07-31T11:30:00Z", fp2: "2026-07-31T15:00:00Z", fp3: "2026-08-01T10:30:00Z", quali: "2026-08-01T14:00:00Z", race: "2026-08-02T13:00:00Z" },
  // Round 15 — Dutch GP (Zandvoort) — standard weekend
  15: { fp1: "2026-08-28T10:30:00Z", fp2: "2026-08-28T14:00:00Z", fp3: "2026-08-29T09:30:00Z", quali: "2026-08-29T13:00:00Z", race: "2026-08-30T13:00:00Z" },
  // Round 16 — Italian GP (Monza) — standard weekend
  16: { fp1: "2026-09-04T11:30:00Z", fp2: "2026-09-04T15:00:00Z", fp3: "2026-09-05T10:30:00Z", quali: "2026-09-05T14:00:00Z", race: "2026-09-06T13:00:00Z" },
  // Round 17 — Azerbaijan GP (Baku) — standard weekend
  17: { fp1: "2026-09-18T09:30:00Z", fp2: "2026-09-18T13:00:00Z", fp3: "2026-09-19T08:30:00Z", quali: "2026-09-19T12:00:00Z", race: "2026-09-20T11:00:00Z" },
  // Round 18 — Singapore GP — standard weekend
  18: { fp1: "2026-10-02T09:30:00Z", fp2: "2026-10-02T13:00:00Z", fp3: "2026-10-03T09:30:00Z", quali: "2026-10-03T13:00:00Z", race: "2026-10-04T12:00:00Z" },
  // Round 19 — United States GP (Austin, sprint)
  19: { fp1: "2026-10-16T16:30:00Z", sprintQual: "2026-10-16T20:30:00Z", sprint: "2026-10-17T16:00:00Z", quali: "2026-10-17T20:00:00Z", race: "2026-10-18T19:00:00Z" },
  // Round 20 — Mexico City GP — standard weekend
  20: { fp1: "2026-10-23T18:30:00Z", fp2: "2026-10-23T22:00:00Z", fp3: "2026-10-24T17:30:00Z", quali: "2026-10-24T21:00:00Z", race: "2026-10-25T20:00:00Z" },
  // Round 21 — São Paulo GP (sprint)
  21: { fp1: "2026-11-06T14:30:00Z", sprintQual: "2026-11-06T18:30:00Z", sprint: "2026-11-07T14:00:00Z", quali: "2026-11-07T18:00:00Z", race: "2026-11-08T17:00:00Z" },
  // Round 22 — Las Vegas GP — standard weekend
  22: { fp1: "2026-11-19T21:30:00Z", fp2: "2026-11-20T01:00:00Z", fp3: "2026-11-20T21:30:00Z", quali: "2026-11-21T01:00:00Z", race: "2026-11-21T22:00:00Z" },
  // Round 23 — Qatar GP (sprint)
  23: { fp1: "2026-11-27T12:30:00Z", sprintQual: "2026-11-27T16:30:00Z", sprint: "2026-11-28T13:00:00Z", quali: "2026-11-28T17:00:00Z", race: "2026-11-29T15:00:00Z" },
  // Round 24 — Abu Dhabi GP — standard weekend
  24: { fp1: "2026-12-04T09:30:00Z", fp2: "2026-12-04T13:00:00Z", fp3: "2026-12-05T09:30:00Z", quali: "2026-12-05T13:00:00Z", race: "2026-12-06T13:00:00Z" },
};

const SESSION_LABELS = {
  fp1: "Free Practice 1", fp2: "Free Practice 2", fp3: "Free Practice 3",
  sprintQual: "Sprint Qualifying", sprint: "Sprint Race",
  quali: "Qualifying", race: "Race",
};
const SESSION_ICONS = {
  fp1: "🔍", fp2: "🔍", fp3: "🔍", sprintQual: "⚡", sprint: "⚡", quali: "⏱", race: "🏁",
};

function RaceScheduleSection() {
  const now = new Date();
  const nextRace = RACE_CALENDAR_2026.find(r => !r.cancelled && new Date(r.date) > now)
    || RACE_CALENDAR_2026[RACE_CALENDAR_2026.length - 1];
  const sessions = nextRace ? SESSION_DATA[nextRace.round] : null;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  // Find current/next session
  const sessionEntries = sessions
    ? Object.entries(sessions).map(([key, iso]) => ({ key, iso, date: new Date(iso) })).sort((a, b) => a.date - b.date)
    : [];

  const nextSession = sessionEntries.find(s => s.date > now);
  const currentSession = sessionEntries.slice().reverse().find(s => s.date <= now && now < new Date(s.date.getTime() + 90 * 60000));

  function fmtDate(d) {
    return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: tz });
  }
  function fmtTime(d) {
    return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz });
  }
  function countdown(target) {
    const diff = target - now;
    if (diff <= 0) return "Now";
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    if (h > 48) return `${Math.floor(h / 24)}d ${h % 24}h`;
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m ${s}s`;
  }

  if (!nextRace) return <EmptyState icon="📅" title="Season complete" sub="All 2026 races finished." />;

  return (
    <div>
      <SectionHeader title="Race Weekend" accent="Schedule" group="Race & Stats" icon="📅"
        intro={`All session times for the next race — shown in your local timezone (${tz.replace(/_/g, " ")}).`} />

      {/* Race header */}
      <div className="card" style={{ marginBottom: 20, borderLeft: "4px solid #e10600" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ fontSize: 40 }}>{nextRace.flag}</span>
          <div>
            <div style={{ fontFamily: "Outfit", fontSize: "clamp(14px,3vw,20px)", fontWeight: 900, color: "var(--text)" }}>{nextRace.name}</div>
            <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 2 }}>{nextRace.circuit} · Round {nextRace.round}</div>
          </div>
          {nextSession && (
            <div style={{ marginLeft: "auto", textAlign: "right" }}>
              <div style={{ fontSize: 12, color: "#e10600", fontFamily: "Outfit" }}>Next session in</div>
              <div style={{ fontFamily: "Outfit", fontSize: "clamp(14px,3vw,20px)", fontWeight: 900, color: "#e10600" }}>{countdown(nextSession.date)}</div>
            </div>
          )}
        </div>
      </div>

      {/* Session timetable */}
      {sessions ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {sessionEntries.map(({ key, date }) => {
            const isPast = date < now;
            const isNext = nextSession?.key === key;
            const isCurrent = currentSession?.key === key;
            return (
              <div key={key} className="card" style={{
                padding: "14px 18px",
                borderLeft: isCurrent ? "4px solid #00dc78" : isNext ? "4px solid #e10600" : isPast ? "4px solid var(--border2)" : "4px solid var(--border)",
                opacity: isPast ? 0.55 : 1,
                display: "flex", alignItems: "center", gap: 14,
              }}>
                <span style={{ fontSize: 22, flexShrink: 0 }}>{SESSION_ICONS[key]}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span style={{ fontFamily: "Outfit", fontSize: 12, fontWeight: 700, color: isCurrent ? "#00dc78" : isNext ? "#e10600" : "var(--text)" }}>
                      {SESSION_LABELS[key]}
                    </span>
                    {isCurrent && <span style={{ fontSize: 12, background: "#00dc7820", color: "#00dc78", border: "1px solid #00dc7840", borderRadius: 10, padding: "1px 7px", fontFamily: "Outfit" }}>Live</span>}
                    {isPast && !isCurrent && <span style={{ fontSize: 12, color: "var(--text4)", fontFamily: "Outfit" }}>Done</span>}
                  </div>
                  <div style={{ fontSize: 13, color: "var(--text3)", marginTop: 3 }}>{fmtDate(date)} · {fmtTime(date)}</div>
                </div>
                {isNext && !isCurrent && (
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontFamily: "Outfit", fontWeight: 700, fontSize: 13, color: "#e10600" }}>{countdown(date)}</div>
                    <div style={{ fontSize: 12, color: "var(--text4)", fontFamily: "Outfit" }}>Away</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card" style={{ textAlign: "center", padding: 32 }}>
          <div style={{ fontSize: 32, marginBottom: 10 }}>📅</div>
          <div style={{ fontFamily: "Outfit", fontSize: 12, color: "var(--text3)" }}>Session times coming soon</div>
          <p style={{ fontSize: 12, color: "var(--text4)", marginTop: 8 }}>Exact session times for Round {nextRace.round} will be added closer to the race weekend.</p>
        </div>
      )}

      <div style={{ marginTop: 12, fontSize: 12, color: "var(--text4)", textAlign: "center" }}>
        All times shown in your local timezone · {tz.replace(/_/g, " ")}
      </div>
    </div>
  );
}

// ─── DRIVER PROFILE MODAL ────────────────────────────────────────────────────

// ─── PIT WALL SECTION ────────────────────────────────────────────────────────
const PW_TEAM_COLORS = {
  mercedes: "var(--pw-mercedes)", ferrari: "var(--pw-ferrari)",
  mclaren: "var(--pw-mclaren)", red_bull: "var(--pw-redbull)",
  williams: "var(--pw-williams)", haas: "var(--pw-haas)",
  alpine: "var(--pw-alpine)", sauber: "var(--pw-audi)",
  rb: "var(--pw-racingbulls)", aston_martin: "var(--pw-aston)",
  cadillac: "var(--pw-cadillac)",
};

function PitWallSection() {
  const YEAR = SEASON;

  const [driverStandings, setDriverStandings] = useState([]);
  const [ctorStandings, setCtorStandings] = useState([]);
  const [lastRace, setLastRace] = useState(null);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [standingsRound, setStandingsRound] = useState(null);
  const [countdown, setCountdown] = useState({ d: "00", h: "00", m: "00", s: "00" });
  const [greeting, setGreeting] = useState("");
  const [dateline, setDateline] = useState("");
  const calRef = useRef(null);

  const nextRace = findNextRace();

  const loadData = useCallback(async () => {
    try {
      // /last/results.json returns the latest *scheduled* round even when it
      // hasn't been run yet (Jolpica sometimes pre-stamps future races as
      // "Finished"). Use paginated full-season results instead and pick the
      // most recent race whose date is in the past — avoids showing a future
      // podium and avoids Jolpica's silent 100-row pagination cap.
      const [drvData, ctorData, allRacesArr] = await Promise.all([
        jolpicaGet(`/${YEAR}/driverStandings.json`),
        jolpicaGet(`/${YEAR}/constructorStandings.json`),
        fetchAllSeasonResults(YEAR),
      ]);
      const drvList = drvData?.MRData?.StandingsTable?.StandingsLists?.[0]?.DriverStandings || [];
      const ctorList = ctorData?.MRData?.StandingsTable?.StandingsLists?.[0]?.ConstructorStandings || [];
      const round = drvData?.MRData?.StandingsTable?.StandingsLists?.[0]?.round;
      if (round) setStandingsRound(round);

      setDriverStandings(drvList.map((d, i) => ({
        pos: i + 1,
        name: `${d.Driver.givenName} ${d.Driver.familyName}`,
        code: d.Driver.code || d.Driver.familyName.slice(0, 3).toUpperCase(),
        team: d.Constructors?.[0]?.name || "—",
        constructorId: d.Constructors?.[0]?.constructorId || "",
        pts: parseFloat(d.points),
        wins: parseInt(d.wins),
        gap: i === 0 ? null : parseFloat(drvList[0].points) - parseFloat(d.points),
      })));

      setCtorStandings(ctorList.map((c, i) => ({
        pos: i + 1,
        name: c.Constructor.name,
        constructorId: c.Constructor.constructorId,
        pts: parseFloat(c.points),
        wins: parseInt(c.wins),
      })));

      // Pick the most recent race that has actually happened (date in the past)
      // AND has result rows. Defends against Jolpica pre-stamping future races
      // with status="Finished".
      const nowTs = Date.now();
      const completed = (allRacesArr || []).filter(r => r.Results?.length > 0 && new Date(r.date).getTime() < nowTs);
      const latestRace = completed.length ? completed[completed.length - 1] : null;
      if (latestRace) setLastRace(latestRace);
      setLastUpdated(new Date());
    } catch { /* keep existing state */ }
    finally { setLoading(false); }
  }, [YEAR]);

  useEffect(() => { loadData(); }, [loadData]);
  useAutoRefresh(loadData, usePollingInterval(60_000, 30_000));

  const loadNews = useCallback(() => {
    fetch("/api/news")
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(data => setNews(data.items?.slice(0, 4) || []))
      .catch(() => {});
  }, []);
  useEffect(() => { loadNews(); }, [loadNews]);
  useAutoRefresh(loadNews, 5 * 60_000);

  useEffect(() => {
    const now = new Date();
    const h = now.getHours();
    setGreeting(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
    const D = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
    const M = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    setDateline(`${D[now.getDay()]} · ${String(now.getDate()).padStart(2, "0")} ${M[now.getMonth()]} · ${now.getFullYear()}`);
  }, []);

  useEffect(() => {
    if (!nextRace) return;
    const target = new Date(nextRace.date).getTime();
    const pad = n => String(n).padStart(2, "0");
    function tick() {
      const diff = target - Date.now();
      if (diff <= 0) { setCountdown({ d: "00", h: "00", m: "00", s: "00" }); return; }
      setCountdown({
        d: pad(Math.floor(diff / 86400000)),
        h: pad(Math.floor((diff % 86400000) / 3600000)),
        m: pad(Math.floor((diff % 3600000) / 60000)),
        s: pad(Math.floor((diff % 60000) / 1000)),
      });
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [nextRace?.date]);

  useEffect(() => {
    const t = setTimeout(() => {
      const next = calRef.current?.querySelector(".pw-cal-round.next");
      if (next) calRef.current.scrollTo({ left: next.offsetLeft - 60, behavior: "smooth" });
    }, 1200);
    return () => clearTimeout(t);
  }, []);

  const tickerItems = useMemo(() => {
    const leader = driverStandings[0];
    const second = driverStandings[1];
    const ctorLeader = ctorStandings[0];
    return [
      leader ? { sym: "WDC", val: leader.code, pts: `${leader.pts} pts` } : null,
      ctorLeader ? { sym: "WCC", val: ctorLeader.name.toUpperCase(), pts: `${ctorLeader.pts} pts` } : null,
      nextRace ? { sym: "NEXT", val: nextRace.name.toUpperCase(), pts: new Date(nextRace.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) } : null,
      leader && second ? { sym: "LEAD", val: `+${(leader.pts - second.pts).toFixed(1)}`, pts: "Points gap" } : null,
    ].filter(Boolean);
  }, [driverStandings, ctorStandings, nextRace]);

  const racesTotal = RACE_CALENDAR_2026.filter(r => !r.cancelled).length;
  const racesCompleted = RACE_CALENDAR_2026.filter(r => !r.cancelled && new Date(r.date).getTime() + RACE_DURATION_MS < Date.now()).length;
  const podium = lastRace?.Results?.slice(0, 3) || [];

  const calendar = [...RACE_CALENDAR_2026].sort((a, b) => new Date(a.date) - new Date(b.date));
  const nextId = circuitIdFor(nextRace);
  const lastId = circuitIdFor(lastRace);
  const leader = driverStandings[0];
  const leaderColor = leader ? ergastColor(leader.constructorId) : "#e10600";
  const pct = racesTotal ? Math.round((racesCompleted / racesTotal) * 100) : 0;
  const fmtDay = (iso, o = { day: "numeric", month: "short" }) => new Date(iso).toLocaleDateString("en-GB", o);

  return (
    <div className="pitwall-root">
      <SectionHeader title="The" accent="Pit Wall" group="Race & Stats"
        intro={`${greeting || "Hello"}. Here's everything happening in Formula 1 right now.`} />
      <div className="pw-status">
        <span className="live-chip"><i />Live data</span>
        {lastUpdated && <span>Updated {lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>}
        {standingsRound && <span>Standings after round {standingsRound}</span>}
        <span>{dateline}</span>
      </div>

      <div className="board">
        {/* Next race, or the season wrap when it's over */}
        <div className="tile race-tile span-7">
          <div className="eyebrow"><i /><span>{nextRace ? `Next race · Round ${nextRace.round}` : "Season complete"}</span></div>
          <div className="race-name">{nextRace ? nextRace.name.replace(/\bGP\b/, "Grand Prix") : `${YEAR} is in the books`}</div>
          <div className="race-sub">
            {nextRace
              ? `${nextRace.circuit} · ${fmtDay(nextRace.date, { weekday: "long", day: "numeric", month: "long" })}`
              : leader ? `${leader.name} is the ${YEAR} world champion` : "Final standings below"}
          </div>
          <div className="stage">{(nextId || lastId) && <CircuitModel circuitId={nextId || lastId} />}</div>
          {nextRace ? (
            <div className="countdown-row">
              {[["d", "Days"], ["h", "Hours"], ["m", "Mins"], ["s", "Secs"]].map(([k, l]) => (
                <div className="glass" key={k}><b>{countdown[k]}</b><span>{l}</span></div>
              ))}
            </div>
          ) : (
            <div className="countdown-row">
              <div className="glass"><b>{racesCompleted}</b><span>Races run</span></div>
              {leader && <div className="glass"><b>{leader.pts}</b><span>Champion's points</span></div>}
              {ctorStandings[0] && <div className="glass"><b>{ctorStandings[0].name}</b><span>Constructors' champions</span></div>}
            </div>
          )}
        </div>

        {/* Season pulse */}
        <div className="tile span-5" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="tile-head" style={{ marginBottom: 0 }}><span className="tile-title">Season progress</span><span className="tile-more">{YEAR}</span></div>
          <div>
            <div className="big-num">{racesCompleted}<span> / {racesTotal} races</span></div>
            <div className="cbar" style={{ marginTop: 10 }}><div className="track"><div className="fill" style={{ width: `${pct}%`, background: "#e10600" }} /></div></div>
          </div>
          <div className="pulse">
            {leader && (
              <div style={{ "--team": leaderColor }}>
                <em>Drivers' leader</em><b>{leader.name}</b><span>{leader.pts} pts · {leader.wins} wins</span>
              </div>
            )}
            {ctorStandings[0] && (
              <div style={{ "--team": ergastColor(ctorStandings[0].constructorId) }}>
                <em>Constructors' leader</em><b>{ctorStandings[0].name}</b><span>{ctorStandings[0].pts} pts</span>
              </div>
            )}
            {driverStandings[1] && (
              <div style={{ "--team": ergastColor(driverStandings[1].constructorId) }}>
                <em>Gap to second</em><b>+{(leader.pts - driverStandings[1].pts).toFixed(0)} pts</b><span>over {driverStandings[1].name}</span>
              </div>
            )}
          </div>
        </div>

        {/* Calendar strip */}
        <div className="tile span-12">
          <div className="tile-head"><span className="tile-title">Season calendar</span><span className="tile-more">Scroll for every round</span></div>
          <div className="pw-cal" ref={calRef}>
            {calendar.map(r => {
              const done = !r.cancelled && new Date(r.date).getTime() + RACE_DURATION_MS < Date.now();
              const isNext = nextRace === r;
              return (
                <div key={`${r.round}-${r.circuit}`} className={`pw-cal-round${isNext ? " next" : ""}${done ? " done" : ""}${r.cancelled ? " cancelled" : ""}`}>
                  <span className="r">{r.cancelled ? "Not run" : `Round ${r.round}`}</span>
                  <b>{r.name.replace(/\s*(GP|Grand Prix)$/, "")}</b>
                  <span>{r.cancelled ? "Cancelled" : fmtDay(r.date)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Last race podium */}
        <div className="tile span-4">
          <div className="tile-head"><span className="tile-title">{lastRace ? `Last race · Round ${lastRace.round}` : "Last race"}</span></div>
          {loading && !lastRace && <div className="skel-block" style={{ height: 220 }} />}
          {lastRace && (
            <>
              <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.15 }}>{lastRace.raceName}</div>
              <div style={{ fontSize: 14, color: "var(--text3)", marginTop: 4 }}>{fmtDay(lastRace.date, { day: "numeric", month: "long", year: "numeric" })}</div>
              <div className="flat-track" style={{ marginTop: 10 }}>{lastId && <FlatTrack circuitId={lastId} />}</div>
              {podium.map((r, i) => (
                <div className="list-row" key={r.Driver.driverId}>
                  <span className="pos">P{i + 1}</span>
                  <span className="bar" style={{ background: ergastColor(r.Constructor?.constructorId) }} />
                  <span className="who">{r.Driver.givenName} {r.Driver.familyName}<span>{r.Constructor?.name}</span></span>
                  <span className="val" style={{ fontWeight: 500, color: "var(--text2)" }}>{r.Time?.time || r.status}</span>
                </div>
              ))}
            </>
          )}
          {!loading && !lastRace && <div className="tile-title" style={{ color: "var(--text3)" }}>No races run yet.</div>}
        </div>

        {/* Driver standings */}
        <div className="tile span-4">
          <div className="tile-head"><span className="tile-title">Drivers' championship</span></div>
          {loading && !driverStandings.length && Array.from({ length: 8 }, (_, i) => <div key={i} className="skel-block" style={{ height: 18, margin: "14px 0" }} />)}
          {driverStandings.slice(0, 10).map(d => (
            <div className="list-row" key={d.code + d.pos}>
              <span className="pos">{d.pos}</span>
              <span className="bar" style={{ background: ergastColor(d.constructorId) }} />
              <span className="who">{splitName(d.name)[1]}<span>{d.team}</span></span>
              <span className="val">{d.pts}</span>
              <span className="gap">{d.gap ? `−${d.gap}` : ""}</span>
            </div>
          ))}
        </div>

        {/* Constructor standings */}
        <div className="tile span-4">
          <div className="tile-head"><span className="tile-title">Constructors' championship</span></div>
          {loading && !ctorStandings.length && Array.from({ length: 6 }, (_, i) => <div key={i} className="skel-block" style={{ height: 26, margin: "14px 0" }} />)}
          {ctorStandings.map(c => (
            <div className="cbar" key={c.constructorId}>
              <div className="top"><span>{c.pos}. {c.name}</span><b>{c.pts}</b></div>
              <div className="track"><div className="fill" style={{ width: `${(c.pts / Math.max(1, ctorStandings[0].pts)) * 100}%`, background: ergastColor(c.constructorId) }} /></div>
            </div>
          ))}
        </div>

        {/* Paddock news */}
        {news.length > 0 && (
          <div className="tile span-12">
            <div className="tile-head"><span className="tile-title">Paddock news</span></div>
            <div className="pw-news">
              {news.map(n => (
                <a key={n.link} href={n.link} target="_blank" rel="noreferrer" className="pw-news-card">
                  {n.image && <img src={n.image} alt="" loading="lazy" />}
                  <b>{n.title}</b>
                  {n.pubDate && <span>{new Date(n.pubDate).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(e) { return { error: e }; }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 40, textAlign: "center", fontFamily: "Outfit, sans-serif" }}>
          <div style={{ fontSize: 32, marginBottom: 16 }}>⚠️</div>
          <div style={{ color: "#e10600", fontSize: 14, marginBottom: 12 }}>Something went wrong</div>
          <button onClick={() => this.setState({ error: null })}
            style={{ padding: "8px 20px", background: "#e10600", border: "none", color: "#fff", cursor: "pointer", borderRadius: 8, fontFamily: "Outfit", fontSize: 13 }}>
            RETRY
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function F1Guide() {
  const [active, setActive] = useState("home");
  const [openGroup, setOpenGroup] = useState(null);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("f1guide_darkmode");
    return saved !== null ? saved === "true" : true;
  });
  const [showOnboarding, setShowOnboarding] = useState(() => !localStorage.getItem("f1guide_visited"));
  const [bookmarks, setBookmarks] = useState(() => {
    try { return JSON.parse(localStorage.getItem("f1guide_bookmarks") || "[]"); } catch { return []; }
  });

  // Persist bookmarks + dark mode preference
  useEffect(() => { localStorage.setItem("f1guide_bookmarks", JSON.stringify(bookmarks)); }, [bookmarks]);
  useEffect(() => { localStorage.setItem("f1guide_darkmode", darkMode); }, [darkMode]);
  // Sheets render into <body> via a portal, outside .f1-app, so mirror the theme class there too.
  useEffect(() => { document.body.classList.toggle("light-mode", !darkMode); }, [darkMode]);

  const [toastMsg, showToast] = useToast();
  const [profileDriver, setProfileDriver] = useState(null);
  // Bump on calendar sync so every child re-renders against the mutated
  // RACE_CALENDAR_2026 (dates, cancellations, late-added rounds).
  const [, setCalendarVersion] = useState(0);

  // Sync the race calendar with Jolpica on mount — preserves static metadata
  // but overrides volatile fields (date, cancellations, added rounds).
  useEffect(() => {
    let cancelled = false;
    syncRaceCalendarFromAPI().then(changed => {
      if (changed && !cancelled) setCalendarVersion(v => v + 1);
    });
    return () => { cancelled = true; };
  }, []);

  function toggleBookmark(id) {
    setBookmarks(bms => {
      const isAdding = !bms.includes(id);
      showToast(isAdding ? "⭐ Bookmarked!" : "Removed bookmark");
      return isAdding ? [...bms, id] : bms.filter(b => b !== id);
    });
  }

  useEffect(() => {
    function handleClick(e) {
      if (!e.target.closest(".nav-group")) setOpenGroup(null);
    }
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  function toggleGroup(label) { setOpenGroup(g => g === label ? null : label); }
  function handleOnboardingClose() {
    setShowOnboarding(false);
    localStorage.setItem("f1guide_visited", "1");
  }

  // Deep-link: read hash on mount and navigate to it
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    const valid = NAV_GROUPS.flatMap(g => g.sections.map(s => s.id))
      .concat(["home", "bookmarks"]);
    if (hash && valid.includes(hash)) setActive(hash);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function selectSection(id) {
    setActive(id);
    setOpenGroup(null);
    window.scrollTo(0, 0);
    window.location.hash = id; // update URL for shareability
    // If the onboarding modal is open, close it and mark as visited —
    // navigating away is an implicit dismissal. Don't stamp localStorage
    // on every nav click, or the modal never shows again after the first click.
    if (showOnboarding) handleOnboardingClose();
  }

  return (
    <>
      <style>{styles}</style>
      <div className={`f1-app${darkMode ? "" : " light-mode"}`}>
        {showOnboarding && <OnboardingModal onClose={handleOnboardingClose} onSelect={id => { selectSection(id); handleOnboardingClose(); }} />}
        {toastMsg && <div className="toast">{toastMsg}</div>}

        <div className="content">
          <header className="topbar">
            <div className="topbar-inner">
              <button className="brand" onClick={() => selectSection("home")} aria-label="F1 Guide home">
                <span className="brand-mark"><Icon name="logo" size={18} /></span>
                F1 Guide
              </button>
              <nav className="nav-inner" aria-label="Sections">
                <button className={`pill${active === "home" ? " active" : ""}`} onClick={() => selectSection("home")}>Home</button>
                {NAV_GROUPS.map(group => {
                  const isOpen = openGroup === group.label;
                  const hasActive = group.sections.some(s => s.id === active);
                  return (
                    <div key={group.label} className={`nav-group${isOpen ? " open" : ""}${hasActive ? " has-active" : ""}`}>
                      <button className="nav-group-label" onClick={() => toggleGroup(group.label)} aria-expanded={isOpen}>
                        {group.short || group.label}
                        <span className="nav-chevron" aria-hidden="true" />
                      </button>
                      <div className="nav-dropdown">
                        {group.sections.map(s => (
                          <button key={s.id} className={`nav-dropdown-item${active === s.id ? " active" : ""}`} onClick={() => selectSection(s.id)}>
                            <span className="nav-dropdown-text">
                              <div className="nav-dropdown-title">{s.label}</div>
                              <div className="nav-dropdown-desc">{s.desc}</div>
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </nav>
              <div className="topbar-actions">
                <div className="topbar-search"><GlobalSearch onNavigate={selectSection} /></div>
                <button className="icon-btn desk" onClick={() => selectSection("bookmarks")} title="My bookmarks" aria-label="My bookmarks">
                  <Icon name="bookmark" />
                </button>
                <button className="icon-btn" onClick={() => setDarkMode(d => !d)} title="Toggle light/dark mode" aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}>
                  <Icon name={darkMode ? "sun" : "moon"} />
                </button>
              </div>
            </div>
          </header>

          <main className="main">
            <div key={active} className="section-enter">
              {/* Bookmark button in section header */}
              {active !== "bookmarks" && active !== "home" && (
                <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: -8 }}>
                  <button className="bookmark-btn" onClick={() => toggleBookmark(active)}
                    title={bookmarks.includes(active) ? "Remove bookmark" : "Bookmark this section"}
                    aria-label={bookmarks.includes(active) ? "Remove bookmark" : "Bookmark this section"}
                    style={{ fontSize: 18, color: bookmarks.includes(active) ? "#FFD700" : "var(--text4)" }}>
                    {bookmarks.includes(active) ? "★" : "☆"}
                  </button>
                </div>
              )}
              {active === "home"         && <HomeSection onNavigate={selectSection} />}
              {active === "how"          && <HowItWorks />}
              {active === "points"       && <PointsSystem />}
              {active === "drivers"      && <DriversSection onProfile={setProfileDriver} />}
              {active === "teams"        && <TeamsSection />}
              {active === "history"      && <HistorySection />}
              {active === "circuits"     && <CircuitsSection />}
              {active === "results"      && <ResultsSection />}
              {active === "standings"    && <LiveStandingsSection />}
              {active === "glossary"     && <GlossarySection />}
              {active === "rules"        && <RulesSection />}
              {active === "compare"      && <CarCompareSection />}
              {active === "records"      && <RecordsSection />}
              {active === "quiz"         && <QuizSection />}
              {active === "predictor"    && <RacePredictorSection />}
              {active === "news"         && <NewsSection />}
              {active === "drivercompare"&& <DriverCompareSection />}
              {active === "championship" && <ChampionshipTrackerSection />}
              {active === "teamquiz"     && <TeamQuizSection />}
              {active === "tyrestrategy" && <TyreStrategySection />}
              {active === "h2h"          && <HeadToHeadSection />}
              {active === "preview"      && <SeasonPreviewSection onNavigate={selectSection} />}
              {active === "bookmarks"    && <BookmarksSection bookmarks={bookmarks} onNavigate={selectSection} onRemove={id => toggleBookmark(id)} />}
              {active === "pitwall"      && <PitWallSection />}
              {active === "schedule"     && <RaceScheduleSection />}
              {active === "flags"        && <FlagGuideSection />}
              {active === "firstrace"    && <FirstRaceSection />}
              {active === "reliability"  && <ReliabilitySection />}
            </div>
          </main>
          <MobileNav active={active} onSelect={selectSection} />
        </div>
      </div>
      {profileDriver && (
        <DriverProfileModal
          driver={profileDriver}
          onClose={() => setProfileDriver(null)}
          onCompare={(id) => { setProfileDriver(null); selectSection("drivercompare"); }}
        />
      )}
    </>
  );
}