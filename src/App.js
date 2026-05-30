import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';

import { getFirestore, doc, setDoc, onSnapshot, collection, addDoc, query, deleteDoc, updateDoc, setLogLevel } from 'firebase/firestore';
import { getAuth, onAuthStateChanged, signOut, signInAnonymously, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { ChevronDown, PlusCircle, Trash2, UserPlus, BookOpen, Hash, BarChart, Edit, Save, XCircle, LogOut, User,Copy } from 'lucide-react';
import './App.css'; // This line links your new CSS file

// --- Firebase Configuration ---

const firebaseConfig = {
  apiKey: "AIzaSyDHmGbEmCtYDNQtcRmf0okswMBRiKm6bKE",
  authDomain: "cgpa-calculator-4b5c2.firebaseapp.com",
  projectId: "cgpa-calculator-4b5c2",
  storageBucket: "cgpa-calculator-4b5c2.firebasestorage.app",
  messagingSenderId: "507082158718",
  appId: "1:507082158718:web:207b7ce1fcc1c3d78f5e2f",
  measurementId: "G-8Z0H45RPDS"
};
const appId = 'cgpa-calculator';


// --- Firebase Initialization ---
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
setLogLevel('debug');


// --- Constants ---
const COURSES_LIST = [
    // Existing Courses
    {name: "BITS PS1 - Practice School 1", credits: 5},
    {name: "BITS PS2 - Practice School 1", credits: 20},
    { name: "BITS F110 - Engineering Graphics", credits: 2 },
    { name: "BITS F112 - Technical Report Writing", credits: 2 },
    { name: "MATH F111 - Mathematics I", credits: 3 },
    { name: "MATH F113 - Probability and Statistics", credits: 3 },
    { name: "BIO F111 - General Biology", credits: 3 },
    { name: "PHY F110 - Physics Lab", credits: 1 },
    { name: "CHEM F110 - Chemistry Lab", credits: 1 },
    { name: "CHEM F111 - General Chemistry", credits: 3 },
    { name: "PHY F111 - Mechanics, Waves & Oscillations", credits: 3 },
    { name: "ES F111 - Electrical Science", credits: 3 },
    { name: "MATH F112 - Mathematics II", credits: 3 },
    { name: "CS F111 - Computer Programming", credits: 4 },
    { name: "BITS F111 - Thermodynamics", credits: 3 },
    { name: "BIO F110 - Biology Lab", credits: 1 },
    { name: "ME F112 - Workshop Practice", credits: 2 },
    { name: "BITS F225 - Environmental Studies", credits: 3 },
    { name: "MAC F211 - Linear Algebra and its App", credits: 3 },
    { name: "MAC F212 - Object Oriented Programming", credits: 4 },
    { name: "MAC F213 - Discrete Mathematics", credits: 3 },
    { name: "MAC F214 - Elementary Real Analysis", credits: 3 },
    { name: "MATH F211 - Mathematics III", credits: 3 },
    { name: "ECON F211 - Principles of Economics", credits: 3 },
    { name: "MAC F241 - Numerical Analysis", credits: 3 },
    { name: "MAC F242 - Data Structures & Algorithms", credits: 4 },
    { name: "MAC F243 - Numerical Optimization", credits: 3 },
    { name: "MAC F244 - Stochastic Calculus & App to Fin", credits: 3 },
    { name: "MAC F245 - Scientific Computing Lab", credits: 1 },
    { name: "BITS F386 - Quantum Info & Computing", credits: 3 },
    { name: "CS F422 - Parallel Computing", credits: 3 },
    { name: "MAC F311 - Algebra I", credits: 3 },
    { name: "MAC F312 - Foundations of Data Science", credits: 3 },
    { name: "MAC F313 - Statistical Data Analysis", credits: 4 },
    { name: "MAC F314 - Mathematical Modelling", credits: 4 },
    { name: "CS F415 - Data Mining", credits: 3 },
    { name: "MATH F315 - Intro to Statistical Inference", credits: 3 },
    { name: "MAC F341 - Design & Analysis of Algorithm", credits: 3 },
    { name: "MAC F342 - Computation Partial Diff Equat", credits: 4 },
    { name: "CS F407 - Artificial Intelligence", credits: 3 },
    { name: "BITS F464 - Machine Learning", credits: 3 },
    { name: "CS F425 - Deep Learning", credits: 3 },
    { name: "ECON F354 - Derivatives & Risk Mgmt", credits: 3 },
    { name: "MAC F411 - Comput of Option Pricing Model", credits: 4 },
    { name: "HSS F236 - Symbolic Logic", credits: 3 },
    { name: "HSS F375 - Business and Politics in Colonial and Postcolonial India", credits: 3 },
    { name: "HSS F233 - Main Trends in Indian History", credits: 3 },
    { name: "GS F231 - Dyn of Social Change", credits: 3 },
    { name: "HSS F232 - Intro to Dev Studies", credits: 3 },
    { name: "HSS F371 - Cities-Life Issues & Conflicts", credits: 3 },
    { name: "GS F211 - Mod Political Concepts", credits: 3 },
    { name: "GS F326 - Creative Thinking", credits: 3 },
    { name: "HSS F369 - Caste and Gender in India", credits: 3 },
    { name: "HSS F365 - Science of Sustainable Happiness", credits: 3 },
    { name: "GS F245 - Effective Public Speaking", credits: 3 },
    { name: "GS F242 - Cultural Studies", credits: 3 },
    { name: "HSS F314 - Maritime Studies & Blue Econ", credits: 3 },

    // New Courses from PDFs
    { name: "BIO F211 - Biological Chemistry", credits: 3 },
    { name: "BIO F212 - Microbiology", credits: 4 },
    { name: "BIO F213 - Cell Biology", credits: 3 },
    { name: "BIO F214 - Integrated Biology", credits: 3 },
    { name: "BIO F215 - Biophysics", credits: 3 },
    { name: "BIO F216 - Water, Sanitation & Solid Waste Mgmt", credits: 3 },
    { name: "BIO F241 - Ecology & Environ Sci", credits: 3 },
    { name: "BIO F242 - Intro to Bioinformatics", credits: 3 },
    { name: "BIO F243 - Genetics", credits: 3 },
    { name: "BIO F244 - Instru Methods of Anal", credits: 4 },
    { name: "BIO F311 - Recombinant DNA Tech", credits: 3 },
    { name: "BIO F312 - Plant Physiology", credits: 3 },
    { name: "BIO F313 - Animal Physiology", credits: 3 },
    { name: "BIO F341 - Developmental Biology", credits: 3 },
    { name: "BIO F342 - Immunology", credits: 3 },
    { name: "BIO F413 - Molecular Biology of Cell", credits: 3 },
    { name: "BIO F417 - Biomolecular Modeling", credits: 3 },
    { name: "BIO F418 - Genetic Engineering Tech", credits: 4 },
    { name: "BIO F419 - Molecular Evolution", credits: 3 },
    { name: "BIO F421 - Enzymology", credits: 3 },
    { name: "BIO F422 - Fundamental of Tissue Engg", credits: 3 },
    { name: "BIO F441 - Biochemical Engineering", credits: 3 },
    { name: "BIO F451 - Bioprocess Technology", credits: 3 },
    { name: "BIOT F345 - Proteomics", credits: 3 },
    { name: "BIOT F422 - Nanobiotechnology", credits: 3 },
    { name: "BIOT F424 - Food Biotechnology", credits: 3 },
    { name: "BITS F232 - Found of Data Struc & Algo", credits: 4 },
    { name: "BITS F234 - Intro to Engg Design", credits: 4 },
    { name: "BITS F314 - Game Theory & Its Application", credits: 3 },
    { name: "BITS F315 - Introduction to Cognitive Neuroscience", credits: 3 },
    { name: "BITS F316 - Nonlinear Dynamics and Chaos", credits: 3 },
    { name: "BITS F317 - Theoretical Neuroscience", credits: 3 },
    { name: "BITS F327 - Artificial Intelligence for Robotics", credits: 3 },
    { name: "BITS F364 - Human Comp Interaction", credits: 3 },
    { name: "BITS F415 - Introduction to MEMS", credits: 4 },
    { name: "BITS F417 - Micro-Fluidics & Its App", credits: 4 },
    { name: "BITS F418 - Intro to Biomed Eng", credits: 4 },
    { name: "BITS F419 - Mgmt of Cross Cultural Engineering Teams", credits: 3 },
    { name: "BITS F437 - Technical Communication", credits: 3 },
    { name: "BITS F441 - Robotics", credits: 3 },
    { name: "BITS F455 - Analytics for Supply Chain", credits: 3 },
    { name: "BITS F462 - Renewable Energy", credits: 3 },
    { name: "BITS F463 - Cryptography", credits: 3 },
    { name: "CHE F211 - Chemical Process Calcula", credits: 3 },
    { name: "CHE F212 - Fluid Mechanics", credits: 3 },
    { name: "CHE F213 - Chem Engg Thermodynamics", credits: 3 },
    { name: "CHE F214 - Engineering Chemistry", credits: 3 },
    { name: "CHE F241 - Heat Transfer", credits: 3 },
    { name: "CHE F242 - Numerical Methods for Chemical Engineers", credits: 3 },
    { name: "CHE F243 - Material Science & Engineering", credits: 3 },
    { name: "CHE F244 - Separation Processes I", credits: 3 },
    { name: "CHE F311 - Kinetics & Reactor Desig", credits: 3 },
    { name: "CHE F312 - Chemical Engg Lab I", credits: 3 },
    { name: "CHE F313 - Separation Processes II", credits: 3 },
    { name: "CHE F314 - Process Des Principles I", credits: 3 },
    { name: "CHE F341 - Chemical Engg Lab II", credits: 3 },
    { name: "CHE F342 - Process Dyn & Control", credits: 3 },
    { name: "CHE F343 - Process Des Principle II", credits: 3 },
    { name: "CHE F411 - Envir Pollution Control", credits: 3 },
    { name: "CHE F412 - Process Equipment Design", credits: 3 },
    { name: "CHE F413 - Process Plant Safety", credits: 3 },
    { name: "CHE F414 - Transport Phenomena", credits: 3 },
    { name: "CHE F415 - Molecular and Statistical Thermodynamics", credits: 3 },
    { name: "CHE F419 - Chemical Process Technology", credits: 3 },
    { name: "CHE F421 - Biochemical Engineering", credits: 3 },
    { name: "CHE F422 - Petroleum Refining Technology", credits: 3 },
    { name: "CHE F433 - Corrosion Engineering", credits: 3 },
    { name: "CHEM F211 - Physical Chemistry I", credits: 3 },
    { name: "CHEM F212 - Organic Chemistry I", credits: 3 },
    { name: "CHEM F213 - Physical Chemistry II", credits: 3 },
    { name: "CHEM F214 - Inorganic Chemistry I", credits: 3 },
    { name: "CHEM F241 - Inorganic Chemistry II", credits: 3 },
    { name: "CHEM F242 - Chemical Exper I", credits: 3 },
    { name: "CHEM F243 - Organic Chemistry II", credits: 3 },
    { name: "CHEM F244 - Physical Chemistry III", credits: 3 },
    { name: "CHEM F311 - Organic Chemistry III", credits: 3 },
    { name: "CHEM F312 - Physical Chemistry IV", credits: 3 },
    { name: "CHEM F313 - Instru Methods of Anal", credits: 4 },
    { name: "CHEM F323 - Biophysical Chemistry", credits: 3 },
    { name: "CHEM F325 - Polymer Chemistry", credits: 3 },
    { name: "CHEM F326 - Solid State Chemistry", credits: 3 },
    { name: "CHEM F327 - Electrochemistry: Fundamentals and Applications", credits: 3 },
    { name: "CHEM F328 - Supramolecular Chemistry", credits: 3 },
    { name: "CHEM F333 - Chemistry of Materials", credits: 3 },
    { name: "CHEM F335 - Organic Chem & Drug Des", credits: 3 },
    { name: "CHEM F341 - Chemical Experimentation II", credits: 4 },
    { name: "CHEM F342 - Organic Chemistry IV", credits: 3 },
    { name: "CHEM F343 - Inorganic Chemistry III", credits: 3 },
    { name: "CHEM F414 - Bio & Chemical Sensors", credits: 3 },
    { name: "CHEM F431 - Sustainable Chemistry Using Renewables", credits: 3 },
    { name: "CS F211 - Data Structures & Algorithms", credits: 4 },
    { name: "CS F212 - Database Systems", credits: 4 },
    { name: "CS F213 - Object Oriented Prog", credits: 4 },
    { name: "CS F214 - Logic in Computer Sc", credits: 3 },
    { name: "CS F215 - Digital Design", credits: 4 },
    { name: "CS F222 - Discr Struc for Comp Sci", credits: 3 },
    { name: "CS F241 - Microprocessors & Interfacing", credits: 4 },
    { name: "CS F301 - Principles of Progg Lang", credits: 2 },
    { name: "CS F303 - Computer Networks", credits: 4 },
    { name: "CS F314 - Soft Dev for Port Device", credits: 3 },
    { name: "CS F316 - Quantum Arch & Programming", credits: 3 },
    { name: "CS F320 - Foundations of Data Science", credits: 3 },
    { name: "CS F321 - System Security", credits: 3 },
    { name: "CS F342 - Computer Architecture", credits: 4 },
    { name: "CS F351 - Theory of Computation", credits: 3 },
    { name: "CS F363 - Compiler Construction", credits: 3 },
    { name: "CS F364 - Design & Anal of Algo", credits: 3 },
    { name: "CS F372 - Operating Systems", credits: 3 },
    { name: "CS F402 - Computational Geometry", credits: 3 },
    { name: "CS F429 - Natural Lang Process", credits: 3 },
    { name: "CS F430 - Approximation Algorithms", credits: 3 },
    { name: "CS F431 - Combinatorial Optimization", credits: 3 },
    { name: "CS F433 - Computational Neuroscience", credits: 3 },
    { name: "CS F434 - Data Science for Healthcare", credits: 3 },
    { name: "CS F437 - Generative AI", credits: 3 },
    { name: "CS F446 - Data Storage Tech & Netw", credits: 3 },
    { name: "DE G531 - Product Design", credits: 5 },
    { name: "DE G611 - Dynamics & Vibration", credits: 5 },
    { name: "DE G631 - Materials Tech & Testing", credits: 5 },
    { name: "ECE F211 - Electrical Machines", credits: 4 },
    { name: "ECE F212 - Electromagnetic Theo I", credits: 3 },
    { name: "ECE F214 - Electronic Devices", credits: 3 },
    { name: "ECE F215 - Digital Design", credits: 4 },
    { name: "ECE F241 - Microprocessors & Interfacing", credits: 4 },
    { name: "ECE F242 - Control Systems", credits: 3 },
    { name: "ECE F243 - Signals & Systems", credits: 3 },
    { name: "ECE F244 - Microelectronic Circuits", credits: 3 },
    { name: "ECE F311 - Communication Systems", credits: 4 },
    { name: "ECE F314 - EM Fields & Micro Engg", credits: 3 },
    { name: "ECE F341 - Analog Electronics", credits: 4 },
    { name: "ECE F343 - Communication Networks", credits: 3 },
    { name: "ECE F344 - Information Theory & Coding", credits: 3 },
    { name: "ECE F416 - Digital Communication", credits: 3 },
    { name: "ECE F431 - Mobile Telecom Networks", credits: 3 },
    { name: "ECE F434 - Digital Signal Process", credits: 4 },
    { name: "ECON F212 - Funda of Fin and Account", credits: 3 },
    { name: "ECON F213 - Mathematic & Stat Method", credits: 3 },
    { name: "ECON F214 - Economic Env of Business", credits: 3 },
    { name: "ECON F215 - Computational Methods for Economics", credits: 3 },
    { name: "ECON F241 - Econometric Methods", credits: 3 },
    { name: "ECON F242 - Microeconomics", credits: 3 },
    { name: "ECON F243 - Macroeconomics", credits: 3 },
    { name: "ECON F244 - Economic of Growth & Dev", credits: 3 },
    { name: "ECON F311 - International Economics", credits: 3 },
    { name: "ECON F312 - Money Bank & Fin Markets", credits: 3 },
    { name: "ECON F313 - Issues in Economic Dev", credits: 3 },
    { name: "ECON F315 - Financial Management", credits: 3 },
    { name: "ECON F341 - Public Finance Theory & Policy", credits: 3 },
    { name: "ECON F342 - Applied Econometrics", credits: 3 },
    { name: "ECON F343 - Economic Anal of Pub Pol", credits: 3 },
    { name: "ECON F355 - Buss Anal & Valuation", credits: 3 },
    { name: "ECON F412 - Secur Anal & Portfol Mgt", credits: 3 },
    { name: "ECON F415 - New Venture Creation", credits: 3 },
    { name: "EEE F111 - Electrical Sciences", credits: 3 },
    { name: "EEE F211 - Electrical Machines", credits: 4 },
    { name: "EEE F212 - Electromagnetic Theo I", credits: 3 },
    { name: "EEE F214 - Electronic Devices", credits: 3 },
    { name: "EEE F215 - Digital Design", credits: 4 },
    { name: "EEE F216 - Electronic Devices Simulation", credits: 2 },
    { name: "EEE F241 - Microprocessors & Interfacing", credits: 4 },
    { name: "EEE F242 - Control Systems", credits: 3 },
    { name: "EEE F243 - Signals & Systems", credits: 3 },
    { name: "EEE F244 - Microelectronic Circuits", credits: 3 },
    { name: "EEE F311 - Communication Systems", credits: 4 },
    { name: "EEE F312 - Power Systems", credits: 3 },
    { name: "EEE F313 - Analog & Digit VLSI Des", credits: 3 },
    { name: "EEE F341 - Analog Electronics", credits: 4 },
    { name: "EEE F342 - Power Electronics", credits: 4 },
    { name: "EEE F348 - FPGA Based System Design Labor", credits: 2 },
    { name: "EEE F411 - Internet of Things", credits: 4 },
    { name: "EEE F416 - Digital Communication", credits: 3 },
    { name: "EEE F422 - Modern Control Systems", credits: 3 },
    { name: "EEE F428 - Energy Storage Systems", credits: 3 },
    { name: "EEE F431 - Mobile Telecom Networks", credits: 3 },
    { name: "EEE F432 - Medical Instrumentation", credits: 3 },
    { name: "EEE F434 - Digital Signal Process", credits: 4 },
    { name: "EEE F435 - Digital Image Processing", credits: 3 },
    { name: "EEE F473 - Wind Electrical System", credits: 3 },
    { name: "EEE F474 - Antenna Theory and Design", credits: 4 },
    { name: "FIN F311 - Derivatives & Risk Mgmt", credits: 3 },
    { name: "FIN F313 - Secur Anal & Portfol Mgt", credits: 3 },
    { name: "FIN F315 - Financial Management", credits: 3 },
    { name: "FIN F414 - Financial Risk Analy & Manag", credits: 3 },
    { name: "GS F212 - Environ Dev & Climate Ch", credits: 3 },
    { name: "GS F221 - Business Communication", credits: 3 },
    { name: "GS F232 - Introductory Psychology", credits: 3 },
    { name: "GS F233 - Public Policy", credits: 3 },
    { name: "GS F234 - Development Economics", credits: 3 },
    { name: "GS F241 - Creative Writing", credits: 3 },
    { name: "GS F311 - Intro to Conflict Mgmt", credits: 3 },
    { name: "GS F322 - Criti Anal of Lit & Cine", credits: 3 },
    { name: "GS F331 - Tech in Social Research", credits: 3 },
    { name: "HSS F235 - Introductory Philosophy", credits: 3 },
    { name: "HSS F237 - Contemporary Indian English Fi", credits: 3 },
    { name: "HSS F313 - Intro to Contemprory Arts", credits: 3 },
    { name: "HSS F317 - Introduction to Globalization", credits: 3 },
    { name: "HSS F318 - Introduction to Anthropology", credits: 3 },
    { name: "HSS F330 - Appreciation of Art", credits: 3 },
    { name: "HSS F332 - Cinematic Art", credits: 3 },
    { name: "HSS F334 - Srimad Bhagavad Gita", credits: 3 },
    { name: "HSS F337 - English Literary Forms and Movements", credits: 3 },
    { name: "HSS F338 - Comparative Indian Literature", credits: 3 },
    { name: "HSS F339 - Theater Act and Prod", credits: 3 },
    { name: "HSS F343 - Professional Ethics", credits: 3 },
    { name: "HSS F346 - International Relations", credits: 3 },
    { name: "HSS F347 - Intro to Carnatic Music", credits: 3 },
    { name: "HSS F349 - Ecocriticism", credits: 3 },
    { name: "HSS F362 - Local Govern & Participation", credits: 3 },
    { name: "HSS F363 - Disaster and Development", credits: 3 },
    { name: "HSS F372 - Introduction to Social Psycho", credits: 3 },
    { name: "HSS F373 - Shakespeare and Popular Culture", credits: 3 },
    { name: "HSS F379 - Introduction to Philosophy of Science", credits: 3 },
    { name: "HSS F381 - Environmental Sustainability Ventures", credits: 3 },
    { name: "HSS F383 - Intro to Museum Studies", credits: 3 },
    { name: "HSS F390 - Science and the Humanities: The Two Culture Debate", credits: 3 },
    { name: "INSTR F211 - Electrical Machines", credits: 4 },
    { name: "INSTR F212 - Electromagnetic Theo I", credits: 3 },
    { name: "INSTR F214 - Electronic Devices", credits: 3 },
    { name: "INSTR F215 - Digital Design", credits: 4 },
    { name: "INSTR F241 - Microprocessors & Interfacing", credits: 4 },
    { name: "INSTR F242 - Control Systems", credits: 3 },
    { name: "INSTR F243 - Signals & Systems", credits: 3 },
    { name: "INSTR F244 - Microelectronic Circuits", credits: 3 },
    { name: "INSTR F311 - Electro Inst & Inst Tech", credits: 4 },
    { name: "INSTR F312 - Transd & Measurement Sys", credits: 3 },
    { name: "INSTR F313 - Analog & Digit VLSI Des", credits: 3 },
    { name: "INSTR F341 - Analog Electronics", credits: 4 },
    { name: "INSTR F342 - Power Electronics", credits: 4 },
    { name: "INSTR F343 - Indus Instrument & Cont", credits: 3 },
    { name: "INSTR F432 - Medical Instrumentation", credits: 3 },
    { name: "INSTR F473 - Wind Electrical System", credits: 3 },
    { name: "IS F462 - Network Programming", credits: 3 },
    { name: "MATH F212 - Optimization", credits: 3 },
    { name: "MATH F213 - Discrete Mathematics", credits: 3 },
    { name: "MATH F214 - Elementary Real Analysis", credits: 3 },
    { name: "MATH F215 - Algebra I", credits: 3 },
    { name: "MATH F231 - Number Theory", credits: 3 },
    { name: "MATH F241 - Mathematical Methods", credits: 3 },
    { name: "MATH F242 - Operations Research", credits: 3 },
    { name: "MATH F243 - Graphs and Networks", credits: 3 },
    { name: "MATH F244 - Measure & Integration", credits: 3 },
    { name: "MATH F311 - Introduction to Topology", credits: 3 },
    { name: "MATH F312 - Ordinary Diff Equations", credits: 3 },
    { name: "MATH F313 - Numerical Analysis", credits: 3 },
    { name: "MATH F341 - Intro to Functional Anal", credits: 3 },
    { name: "MATH F342 - Differential Geometry", credits: 3 },
    { name: "MATH F343 - Partial Diff Equations", credits: 3 },
    { name: "MATH F353 - Statistical Infer & App", credits: 3 },
    { name: "MATH F420 - Mathematical Modeling", credits: 4 },
    { name: "MATH F421 - Combinatorial Maths", credits: 3 },
    { name: "MATH F424 - Applied Stochastic Process", credits: 4 },
    { name: "MATH F428 - Time Series Analysis and Forecasting", credits: 4 },
    { name: "MATH F432 - Applied Statistical Methods", credits: 3 },
    { name: "MATH F444 - Numerical Sol of ODE", credits: 3 },
    { name: "MATH F471 - Nonlinear Optimization", credits: 3 },
    { name: "ME F211 - Mechanics of Solids", credits: 3 },
    { name: "ME F212 - Fluid Mechanics", credits: 3 },
    { name: "ME F216 - Material Sci and Engineerin", credits: 3 },
    { name: "ME F217 - Applied Thermodynamics", credits: 4 },
    { name: "ME F218 - Advanced Mechanics of Solids", credits: 2 },
    { name: "ME F219 - Manufacturing Processes", credits: 4 },
    { name: "ME F220 - Heat Transfer", credits: 4 },
    { name: "ME F221 - Mechanisms and Machines", credits: 3 },
    { name: "ME F314 - Design of Machine Elements", credits: 3 },
    { name: "ME F315 - Advanced Manufacturing Process", credits: 3 },
    { name: "ME F316 - Manufacturing Management", credits: 2 },
    { name: "ME F317 - Engines, Motors, and Mobility", credits: 2 },
    { name: "ME F318 - Computer-Aided Design", credits: 3 },
    { name: "ME F319 - Vibrations and Control", credits: 3 },
    { name: "ME F320 - Engineering Optimization", credits: 3 },
    { name: "ME F341 - Primemovers & Fluid Mach", credits: 3 },
    { name: "ME F415 - Gas Dynamics", credits: 3 },
    { name: "ME F420 - Power Plant Engineering", credits: 3 },
    { name: "ME F423 - Micro-Fluidics & Its App", credits: 4 },
    { name: "ME F428 - Smart Materials", credits: 4 },
    { name: "ME F443 - Quali Contro Assur & Rel", credits: 3 },
    { name: "ME F451 - Mechanical Equipment Des", credits: 3 },
    { name: "ME F452 - Composite Materials & Design", credits: 3 },
    { name: "ME F461 - Refrigeration and Air Conditioning", credits: 3 },
    { name: "ME F483 - Wind Energy", credits: 3 },
    { name: "ME F485 - Num Tech Fl Flow & Heat Trans", credits: 3 },
    { name: "MF F319 - Supply Chain Management", credits: 3 },
    { name: "MF F422 - Supply Chain Model & Emp Analy", credits: 4 },
    { name: "MGTS F211 - Principles of Management", credits: 3 },
    { name: "PHY F211 - Classical Mechanics", credits: 4 },
    { name: "PHY F212 - Electromagnetic Theo I", credits: 3 },
    { name: "PHY F213 - Optics", credits: 3 },
    { name: "PHY F214 - Elec Magnet & Optics Lab", credits: 2 },
    { name: "PHY F215 - Intro to Astro & Astroph", credits: 3 },
    { name: "PHY F241 - Electromagnetic Theo", credits: 4 },
    { name: "PHY F242 - Quantum Mechanics I", credits: 3 },
    { name: "PHY F243 - Mathe Methods of Phy", credits: 3 },
    { name: "PHY F244 - Modern Phy Lab", credits: 2 },
    { name: "PHY F311 - Quantum Mechanics II", credits: 3 },
    { name: "PHY F312 - Statistical Mechanics", credits: 3 },
    { name: "PHY F313 - Computational Physics", credits: 3 },
    { name: "PHY F315 - Theory of Relativity", credits: 3 },
    { name: "PHY F318 - Atoms and Photons", credits: 3 },
    { name: "PHY F341 - Solid State Physics", credits: 3 },
    { name: "PHY F342 - Atomic & Molecular Physics", credits: 3 },
    { name: "PHY F343 - Nuclear & Particle Phy", credits: 3 },
    { name: "PHY F344 - Advanced Physics Lab", credits: 3 },
    { name: "PHY F345 - Quantum Mechanics for Engineer", credits: 3 },
    { name: "PHY F346 - Laser Science and Technology", credits: 3 },
    { name: "PHY F412 - Intro to Quan Field Theo", credits: 4 },
    { name: "PHY F413 - Particle Physics", credits: 4 },
    { name: "PHY F415 - General Theory of Relativity and Cosmology", credits: 4 },
    { name: "PHY F416 - Soft Conden Matter Phy", credits: 4 },
    { name: "PHY F419 - Advanced Solid State Physics", credits: 4 },
    { name: "PHY F423 - Special Topics in Statistical Mechanics", credits: 4 },
    { name: "PHY F426 - Phy of Semiconductor Dev", credits: 4 },
    { name: "PHY F428 - Quantum Information Theory", credits: 3 },
    { name: "PHY F433 - Topics in Nonlinear Optics", credits: 3 },
    { name: "PHY F438 - Fundamentals of Quantum Field Theory", credits: 3 }
];

const GRADES = {
    'A': 10, 'A-': 9, 'B': 8, 'B-': 7, 'C': 6, 'C-': 5, 'D': 4, 'E': 2, 'F': 0
};

const GROUPED_COURSES = COURSES_LIST.reduce((acc, course) => {
    const dept = course.name.split(' ')[0];
    if (!acc[dept]) {
        acc[dept] = [];
    }
    acc[dept].push(course);
    return acc;
}, {});

const DEPARTMENTS = Object.keys(GROUPED_COURSES).sort();


// --- Helper Functions ---
const calculateGpa = (courses) => {
    if (!courses || courses.length === 0) return { gpa: 0, totalCredits: 0 };
    const total = courses.reduce((acc, course) => {
        const gradePoint = GRADES[course.grade] || 0;
        acc.qualityPoints += gradePoint * course.credits;
        acc.totalCredits += course.credits;
        return acc;
    }, { qualityPoints: 0, totalCredits: 0 });

    if (total.totalCredits === 0) return { gpa: 0, totalCredits: 0 };
    return {
        gpa: (total.qualityPoints / total.totalCredits).toFixed(2),
        totalCredits: total.totalCredits
    };
};

// --- Components ---
const AuthScreen = ({ onAnonymousSignIn, onEmailSignUp, onEmailLogin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleEmailLogin = async (e) => {
        e.preventDefault();
        if (!email || !password) {
            setError("Please enter both email and password.");
            return;
        }
        try {
            await onEmailLogin(email, password);
        } catch (err) {
            setError(err.message);
        }
    };

    const handleEmailSignUp = async (e) => {
        e.preventDefault();
         if (!email || !password) {
            setError("Please enter both email and password.");
            return;
        }
        try {
            await onEmailSignUp(email, password);
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="auth-container">
            <div className="card auth-card">
                <h1>Welcome to the CGPA Calculator</h1>
                <p>Sign in to save your data across devices, or continue as a guest to save data only on this browser.</p>
                
                <div className="auth-buttons">
                    <button onClick={onAnonymousSignIn} className="button guest-btn">Continue as Guest</button>
                </div>

                <div className="auth-divider">OR</div>

                <form className="email-form">
                    <input 
                        type="email" 
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)} 
                        placeholder="Email Address" 
                        className="input"
                        required
                    />
                    <input 
                        type="password" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        placeholder="Password" 
                        className="input"
                        required
                    />
                    {error && <p className="error-message">{error}</p>}
                    <div className="email-buttons">
                        <button onClick={handleEmailLogin} className="button primary">Log In</button>
                        <button onClick={handleEmailSignUp} className="button secondary">Sign Up</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


const ConfirmationModal = ({ isOpen, title, message, onConfirm, onCancel }) => {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h3>{title}</h3>
                <p>{message}</p>
                <div className="modal-actions">
                    <button onClick={onCancel} className="button cancel">Cancel</button>
                    <button onClick={onConfirm} className="button confirm">Confirm</button>
                </div>
            </div>
        </div>
    );
};

const StudentManager = ({ students, currentStudent, onSelectStudent, onAddStudent,onCopyStudent, onRenameStudent, onDeleteStudent }) => {
    const [newStudentName, setNewStudentName] = useState('');
    const [isRenaming, setIsRenaming] = useState(false);
    const [renameValue, setRenameValue] = useState('');

    useEffect(() => {
        if (currentStudent) {
            setRenameValue(currentStudent.name);
        }
    }, [currentStudent]);

    const handleAddStudent = () => {
        if (newStudentName.trim()) {
            onAddStudent(newStudentName.trim());
            setNewStudentName('');
        }
    };

    const handleRename = () => {
        if (renameValue.trim() && renameValue.trim() !== currentStudent.name) {
            onRenameStudent(renameValue.trim());
        }
        setIsRenaming(false);
    };
    
    return (
        <div className="card student-manager">
            <h2><UserPlus />Student Management</h2>
            <div className="input-group">
                <div className="select-wrapper">
                    <select
                        value={currentStudent?.id || ''}
                        onChange={(e) => onSelectStudent(e.target.value)}
                        className="select"
                    >
                        <option value="" disabled>Select a Student</option>
                        {students.map(student => (
                            <option key={student.id} value={student.id}>{student.name}</option>
                        ))}
                    </select>
                    <ChevronDown className="chevron" />
                </div>
                {currentStudent && (
                    <div className="rename-controls">
                         {isRenaming ? (
                            <>
                                <input type="text" value={renameValue} onChange={e => setRenameValue(e.target.value)} className="input" />
                                <button onClick={onCopyStudent} className="button icon-btn copy" title="Copy Student"><Copy size={20}/></button>
                                <button onClick={handleRename} className="button icon-btn save"><Save size={20}/></button>
                                <button onClick={() => setIsRenaming(false)} className="button icon-btn cancel"><XCircle size={20}/></button>
                            </>
                         ) : (
                            <>
                                <button onClick={() => setIsRenaming(true)} className="button icon-btn edit"><Edit size={20}/></button>
                                <button onClick={onDeleteStudent} className="button icon-btn delete"><Trash2 size={20}/></button>
                            </>
                         )}
                    </div>
                )}
            </div>
             <div className="add-student-controls">
                <input
                    type="text"
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                    placeholder="New Student Name"
                    className="input"
                />
                <button onClick={handleAddStudent} className="button primary">
                    <PlusCircle size={20} /> <span style={{marginLeft: '0.5rem'}}>Add New Student</span>
                </button>
            </div>
        </div>
    );
};

const CourseRow = ({ course, isEditing, onUpdate, onDelete, onSetEditing }) => {
    
    const handleGradeChange = (e) => {
        onUpdate({ ...course, grade: e.target.value });
    };

    if (isEditing) {
        return (
            <div className="course-row-container editing">
                <div className="course-row-concise" onClick={() => onSetEditing(null)}>
                    <span className="name">{course.name}</span>
                    <span className="credits">Credits: {course.credits}</span>
                    <span className="grade">{course.grade}</span>
                </div>
                <div className="course-row-editing">
                    <div className="controls">
                        <div className="select-wrapper">
                            <select value={course.grade} onChange={handleGradeChange} className="select">
                                {Object.keys(GRADES).map(grade => (
                                    <option key={grade} value={grade}>{grade}</option>
                                ))}
                            </select>
                            <ChevronDown className="chevron" />
                        </div>
                        <div className="actions">
                            <button onClick={onDelete} className="button icon-btn delete"><Trash2 size={18} /></button>
                            <button onClick={() => onSetEditing(null)} className="button icon-btn save"><Save size={18} /></button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="course-row-container" onClick={onSetEditing}>
            <div className="course-row-concise">
                <span className="name">{course.name}</span>
                <span className="credits">Credits: {course.credits}</span>
                <span className="grade">{course.grade}</span>
            </div>
        </div>
    );
};

const SemesterCard = ({ semester, onAddCourse, onUpdateCourse, onDeleteCourse, onDeleteSemester, allTakenCoursesSet }) => {
    const [selectedDept, setSelectedDept] = useState(DEPARTMENTS[0]);
    const [selectedCourseName, setSelectedCourseName] = useState('');
    const [editingCourseIndex, setEditingCourseIndex] = useState(null);
    const [isAddingCourse, setIsAddingCourse] = useState(false);

    const availableCourses = useMemo(() => {
        return (GROUPED_COURSES[selectedDept] || []).filter(course => !allTakenCoursesSet.has(course.name));
    }, [selectedDept, allTakenCoursesSet]);

    useEffect(() => {
        if (availableCourses.length > 0) {
            setSelectedCourseName(availableCourses[0].name);
        } else {
            setSelectedCourseName('');
        }
    }, [availableCourses]);

    const { gpa: sgpa, totalCredits: semesterCredits } = useMemo(() => calculateGpa(semester.courses), [semester.courses]);

    const handleConfirmAddCourse = () => {
        if (!selectedCourseName) return;
        const courseToAdd = COURSES_LIST.find(c => c.name === selectedCourseName);
        if (courseToAdd) {
            onAddCourse(semester.id, { ...courseToAdd, grade: 'A', id: Date.now() + Math.random() });
        }
        setIsAddingCourse(false);
    };

    return (
        <div className="card semester-card">
            <div className="header">
                <h3>Semester {semester.id}</h3>
                <div className="info-pills">
                    <div className="info-pill credits">
                        Credits: {semesterCredits}
                    </div>
                    <div className="info-pill sgpa">
                        SGPA: {sgpa}
                    </div>
                     <button onClick={() => onDeleteSemester(semester.id)} className="button icon-btn delete"><Trash2 size={18}/></button>
                </div>
            </div>

            <div className="add-course-section">
                {isAddingCourse ? (
                    <div className="add-course-controls">
                        <div className="add-course-grid">
                            <div className="select-wrapper">
                                <select
                                    value={selectedDept}
                                    onChange={(e) => setSelectedDept(e.target.value)}
                                    className="select"
                                >
                                    {DEPARTMENTS.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                                </select>
                                <ChevronDown className="chevron" />
                            </div>
                            <div className="select-wrapper">
                                <select
                                    value={selectedCourseName}
                                    onChange={(e) => setSelectedCourseName(e.target.value)}
                                    disabled={availableCourses.length === 0}
                                    className="select"
                                >
                                    {availableCourses.length > 0 ? availableCourses.map(course => (
                                        <option key={course.name} value={course.name}>{course.name} ({course.credits} Cr)</option>
                                    )) : <option>No courses available</option>}
                                </select>
                                <ChevronDown className="chevron" />
                            </div>
                        </div>
                        <div className="add-course-actions">
                            <button onClick={() => setIsAddingCourse(false)} className="button cancel-add">Cancel</button>
                            <button onClick={handleConfirmAddCourse} disabled={!selectedCourseName} className="button confirm-add">
                                <PlusCircle size={20} style={{marginRight: '0.5rem'}}/> Confirm Add
                            </button>
                        </div>
                    </div>
                ) : (
                    <button onClick={() => setIsAddingCourse(true)} className="button secondary">
                        <PlusCircle size={20} style={{marginRight: '0.5rem'}}/> Add Course to Semester
                    </button>
                )}
            </div>

            <div className="courses-list">
                {semester.courses.map((course, index) => (
                    <CourseRow 
                        key={course.id || index} 
                        course={course}
                        isEditing={editingCourseIndex === index}
                        onSetEditing={() => setEditingCourseIndex(editingCourseIndex === index ? null : index)}
                        onUpdate={(updatedCourse) => onUpdateCourse(semester.id, index, updatedCourse)}
                        onDelete={() => {
                            onDeleteCourse(semester.id, index);
                            setEditingCourseIndex(null);
                        }}
                    />
                ))}
            </div>
        </div>
    );
};

const GpaSummary = ({ semesters }) => {
    const { gpa: cgpa, totalCredits } = useMemo(() => {
        if (!semesters) return { gpa: 0, totalCredits: 0 };
        const allCourses = semesters.flatMap(s => s.courses);
        return calculateGpa(allCourses);
    }, [semesters]);

    const ygpas = useMemo(() => {
        const result = [];
        if (!semesters) return [];
        for (let i = 0; i < semesters.length; i += 2) {
            const yearSemesters = semesters.slice(i, i + 2);
            if (yearSemesters.length > 0) {
                const allCourses = yearSemesters.flatMap(s => s.courses);
                const { gpa: yearGpa } = calculateGpa(allCourses);
                result.push({ year: i / 2 + 1, ygpa: yearGpa });
            }
        }
        return result;
    }, [semesters]);

    return (
        <div className="card gpa-summary">
            <h2><BarChart />GPA Summary</h2>
            <div className="summary-list">
                {ygpas.map(item => (
                    <div key={item.year} className="summary-item">
                        <span className="label">YGPA (Year {item.year})</span>
                        <span className="value">{item.ygpa}</span>
                    </div>
                ))}
                <div className="summary-item">
                    <span className="label"><Hash size={16} />Total Credits</span>
                    <span className="value">{totalCredits}</span>
                </div>
                <div className="summary-item cgpa-item">
                    <span className="label">Overall CGPA</span>
                    <span className="value">{cgpa}</span>
                </div>
            </div>
        </div>
    );
};

const SemesterTabs = ({ semesters, activeSem, onSelectSem }) => {
    if (!semesters || semesters.length === 0) {
        return null;
    }
    return (
        <div className="semester-tabs-container">
            {semesters.map(sem => (
                <button 
                    key={sem.id} 
                    onClick={() => onSelectSem(sem.id)}
                    className={`semester-tab ${activeSem === sem.id ? 'active' : ''}`}
                >
                    Semester {sem.id}
                </button>
            ))}
        </div>
    );
};

export default function App() {
    const [user, setUser] = useState(null);
    const [students, setStudents] = useState([]);
    const [currentStudentId, setCurrentStudentId] = useState(null);
    const [currentStudentData, setCurrentStudentData] = useState(null);
    const [isAuthReady, setIsAuthReady] = useState(false);
    const [modalState, setModalState] = useState({ isOpen: false, title: '', message: '', onConfirm: () => {} });
    const [activeSemesterId, setActiveSemesterId] = useState(1);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

    // --- Authentication Effect ---
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setUser(user);
            setIsAuthReady(true);
        });
        return () => unsubscribe();
    }, []);

    // --- Student List Listener ---
    useEffect(() => {
        if (!isAuthReady || !user) return;
        const studentsCollectionRef = collection(db, `artifacts/${appId}/users/${user.uid}/students`);
        const q = query(studentsCollectionRef);
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const studentsList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setStudents(studentsList);
            if (!studentsList.find(s => s.id === currentStudentId)) {
                setCurrentStudentId(studentsList.length > 0 ? studentsList[0].id : null);
            }
        }, (error) => console.error("Error in student list snapshot listener:", error));
        return () => unsubscribe();
    }, [isAuthReady, user, currentStudentId]);

    // --- Current Student Data Listener ---
    useEffect(() => {
        if (!isAuthReady || !user || !currentStudentId) {
            setCurrentStudentData(null);
            return;
        }
        const studentDocRef = doc(db, `artifacts/${appId}/users/${user.uid}/students`, currentStudentId);
        const unsubscribe = onSnapshot(studentDocRef, (doc) => {
            if (doc.exists()) { 
                const data = doc.data();
                setCurrentStudentData({ id: doc.id, ...data });
                if (data.semesters && data.semesters.length > 0 && activeSemesterId > data.semesters.length) {
                    setActiveSemesterId(data.semesters.length);
                } else if (!data.semesters || data.semesters.length === 0) {
                    setActiveSemesterId(1);
                }
            }
        }, (error) => console.error("Error in student data snapshot listener:", error));
        return () => unsubscribe();
    }, [isAuthReady, user, currentStudentId]);

    // Reset semester tab on student change
    useEffect(() => {
        setActiveSemesterId(1);
    }, [currentStudentId]);


    const allTakenCoursesSet = useMemo(() => {
        if (!currentStudentData || !currentStudentData.semesters) return new Set();
        return new Set(currentStudentData.semesters.flatMap(s => s.courses).map(c => c.name));
    }, [currentStudentData]);

    // --- Data Update Function ---
    const updateStudentData = async (data) => {
        if (!user || !currentStudentId) return;
        const studentDocRef = doc(db, `artifacts/${appId}/users/${user.uid}/students`, currentStudentId);
        await setDoc(studentDocRef, data, { merge: true });
    };

    // --- Auth Handlers ---
    const handleAnonymousSignIn = async () => {
        try {
            await signInAnonymously(auth);
        } catch (error) {
            console.error("Anonymous sign-in failed:", error);
        }
    };
    const handleEmailSignUp = (email, password) => createUserWithEmailAndPassword(auth, email, password);
    const handleEmailLogin = (email, password) => signInWithEmailAndPassword(auth, email, password);
    const handleSignOut = () => {
        signOut(auth);
        setIsUserMenuOpen(false);
    };

    // --- Event Handlers ---
    const handleAddStudent = async (name) => {
        if (!user) return;
        const studentsCollectionRef = collection(db, `artifacts/${appId}/users/${user.uid}/students`);
        const newStudentRef = await addDoc(studentsCollectionRef, { name, semesters: [] });
        setCurrentStudentId(newStudentRef.id);
    };
    const handleCopyStudent = async () => {
        if (!user || !currentStudentData) return;
        
        const newStudentName = `${currentStudentData.name} (Copy)`;
        const newStudentData = {
            name: newStudentName,
            semesters: currentStudentData.semesters || [], // Clone the semesters
        };

        const studentsCollectionRef = collection(db, `artifacts/${appId}/users/${user}/students`);
        const newStudentRef = await addDoc(studentsCollectionRef, newStudentData);
        setCurrentStudentId(newStudentRef.id); // Automatically switch to the new copy
    };

    const handleRenameStudent = async (newName) => {
        if (!user || !currentStudentId) return;
        const studentDocRef = doc(db, `artifacts/${appId}/users/${user.uid}/students`, currentStudentId);
        await updateDoc(studentDocRef, { name: newName });
    };

    const handleDeleteStudent = async () => {
        if (!user || !currentStudentId) return;
        setModalState({
            isOpen: true,
            title: "Delete Student",
            message: `Are you sure you want to delete ${currentStudentData.name}? This action cannot be undone.`,
            onConfirm: async () => {
                const studentDocRef = doc(db, `artifacts/${appId}/users/${user.uid}/students`, currentStudentId);
                await deleteDoc(studentDocRef);
                setModalState({ isOpen: false });
            }
        });
    };
    
    const handleDeleteSemester = (semesterId) => {
        setModalState({
            isOpen: true,
            title: `Delete Semester ${semesterId}`,
            message: "Are you sure you want to delete this semester? This action cannot be undone.",
            onConfirm: () => {
                const newSemesters = currentStudentData.semesters
                    .filter(sem => sem.id !== semesterId)
                    .map((sem, index) => ({ ...sem, id: index + 1 })); // Re-number semesters
                updateStudentData({ semesters: newSemesters });
                setModalState({ isOpen: false });
            }
        });
    };

    const handleAddSemester = () => {
        if (!currentStudentData) return;
        const semesters = currentStudentData.semesters || [];
        const newSemesterId = semesters.length + 1;
        const newSemesters = [ ...semesters, { id: newSemesterId, courses: [] } ];
        updateStudentData({ semesters: newSemesters });
        setActiveSemesterId(newSemesterId);
    };

    const handleAddCourse = (semesterId, course) => {
        const newSemesters = currentStudentData.semesters.map(sem => {
            if (sem.id === semesterId) {
                const courses = sem.courses || [];
                return { ...sem, courses: [...courses, course] };
            }
            return sem;
        });
        updateStudentData({ semesters: newSemesters });
    };
    
    const handleUpdateCourse = (semesterId, courseIndex, updatedCourse) => {
        const newSemesters = currentStudentData.semesters.map(sem => {
            if (sem.id === semesterId) {
                const newCourses = [...sem.courses];
                newCourses[courseIndex] = updatedCourse;
                return { ...sem, courses: newCourses };
            }
            return sem;
        });
        updateStudentData({ semesters: newSemesters });
    };
    
    const handleDeleteCourse = (semesterId, courseIndex) => {
        const newSemesters = currentStudentData.semesters.map(sem => {
            if (sem.id === semesterId) {
                const newCourses = sem.courses.filter((_, index) => index !== courseIndex);
                return { ...sem, courses: newCourses };
            }
            return sem;
        });
        updateStudentData({ semesters: newSemesters });
    };
    
    const activeSemester = useMemo(() => {
        return currentStudentData?.semesters?.find(s => s.id === activeSemesterId);
    }, [currentStudentData, activeSemesterId]);

    if (!isAuthReady) {
        return ( <div className="placeholder"><p>Initializing Application...</p></div> );
    }

    if (!user) {
        return (
            <AuthScreen 
                onAnonymousSignIn={handleAnonymousSignIn}
                onEmailSignUp={handleEmailSignUp}
                onEmailLogin={handleEmailLogin}
            />
        );
    }

    return (
        <>
            <ConfirmationModal 
                isOpen={modalState.isOpen}
                title={modalState.title}
                message={modalState.message}
                onConfirm={modalState.onConfirm}
                onCancel={() => setModalState({ isOpen: false })}
            />
            <div className="app-container">
                <header className="app-header">
                     <div className="user-menu-container">
                        <button className="user-menu-button" onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}>
                            <User size={20} color="#e0e7ff" />
                        </button>
                        {isUserMenuOpen && (
                            <div className="user-menu-dropdown">
                                <p className="email">{user.isAnonymous ? 'Guest Account' : user.email}</p>
                                <button onClick={handleSignOut} className="button logout-btn">
                                    <LogOut size={18} style={{marginRight: '0.5rem'}} /> Sign Out
                                </button>
                            </div>
                        )}
                    </div>
                    <h1>CGPA Calculator</h1>
                    <p>Manage multiple students, semesters, and calculate SGPA, YGPA, & CGPA in real-time.</p>
                </header>

                <StudentManager 
                    students={students}
                    currentStudent={currentStudentData}
                    onSelectStudent={setCurrentStudentId}
                    onAddStudent={handleAddStudent}
                    onCopyStudent={handleCopyStudent}
                    onRenameStudent={handleRenameStudent}
                    onDeleteStudent={handleDeleteStudent}
                />
                
                {currentStudentId ? (
                     <div className="main-grid">
                        <main className="main-content">
                             <SemesterTabs 
                                semesters={currentStudentData?.semesters || []}
                                activeSem={activeSemesterId}
                                onSelectSem={setActiveSemesterId}
                            />
                            {activeSemester ? (
                                <SemesterCard 
                                    key={activeSemester.id}
                                    semester={activeSemester}
                                    onAddCourse={handleAddCourse}
                                    onUpdateCourse={handleUpdateCourse}
                                    onDeleteCourse={handleDeleteCourse}
                                    onDeleteSemester={handleDeleteSemester}
                                    allTakenCoursesSet={allTakenCoursesSet}
                                />
                            ) : (
                                currentStudentData?.semesters?.length > 0 && <p>Select a semester to view details.</p>
                            )}
                            <button onClick={handleAddSemester} className="button success">
                                <PlusCircle/> <span style={{marginLeft: '0.5rem'}}>Add New Semester</span>
                            </button>
                        </main>
                        <aside className="sidebar">
                            {currentStudentData && <GpaSummary semesters={currentStudentData.semesters} />}
                        </aside>
                    </div>
                ) : (
                    <div className="placeholder">
                        <BookOpen size={60} />
                        <h2>No Student Selected</h2>
                        <p>Please add a new student or select one from the list to begin.</p>
                    </div>
                )}
            </div>
        </>
    );
}
