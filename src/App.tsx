import React, { useState, useEffect } from 'react';
import { AuthGateway } from './components/AuthGateway';
import { TeacherClassHub } from './components/TeacherClassHub';
import { TeacherClassDashboard } from './components/TeacherClassDashboard';
import { StudentClassHub } from './components/StudentClassHub';
import { StudentClassWorkspace } from './components/StudentClassWorkspace';
import { LockInTestSession } from './components/LockInTestSession';
import { ClassItem, EnrolledClass, ClassResource, WorksheetItem, StudentSubmission, ActiveStudentSession } from './types';
import { generateGroundedQuestions } from './utils/worksheetGenerator';

interface CurrentUser {
  id: string;
  role: 'teacher' | 'student';
  name: string;
}

const INITIAL_CLASSES: ClassItem[] = [
  {
    id: 'c1',
    name: 'Class 11-12 - AP Physics C',
    subject: 'Physics',
    classLevel: 'Class 11-12',
    joinCode: 'LOCK-892F',
    teacherId: 't_connor',
    teacherName: 'Dr. Sarah Connor',
    studentCount: 28,
    activeWorksheets: 2,
  },
  {
    id: 'c2',
    name: 'Class 9-10 - Honors Chemistry',
    subject: 'Chemistry',
    classLevel: 'Class 9-10',
    joinCode: 'LOCK-419K',
    teacherId: 't_walter',
    teacherName: 'Prof. Walter White',
    studentCount: 31,
    activeWorksheets: 1,
  },
  {
    id: 'c3',
    name: 'Class 1-2 - Scratch & Intro to Python',
    subject: 'Computer Science',
    classLevel: 'Class 1-2',
    joinCode: 'LOCK-773X',
    teacherId: 't_connor',
    teacherName: 'Dr. Sarah Connor',
    studentCount: 24,
    activeWorksheets: 2,
  },
];

const INITIAL_WORKSHEETS: WorksheetItem[] = [
  {
    id: 'ws_python_prac',
    classId: 'c3',
    title: 'Practical Coding Lab: Fibonacci Generator in Python',
    type: 'practical_assignment',
    topic: 'Functions & Terminal Execution',
    difficulty: 'Class 1-2',
    format: 'practical_screenshot',
    timeLimitMinutes: 30,
    totalPoints: 50,
    instructions: 'Write a Python program that computes the Fibonacci sequence. Run the script in your terminal and upload a screenshot of your terminal window showing clean execution and the printed output.',
    blockTabSwitching: true,
    attachmentFileName: 'Python_Lab_Fibonacci_Specification.pdf',
    questions: [
      {
        id: 'qp_1',
        type: 'practical_screenshot',
        text: 'Task: Implement fibonacci(n) function. Execute in your IDE/terminal. Upload a screenshot of the terminal window displaying exit code 0 and the first 10 Fibonacci numbers.',
        points: 50,
        rubric: 'Full marks for clear terminal screenshot demonstrating exit code 0 and accurate output.',
        hint: 'Use print statements to format the output clearly before taking your screenshot.',
        practicalInstructions: '1. Open terminal.\n2. Run python fibonacci.py.\n3. Take screenshot and upload below.',
        expectedOutputCriteria: 'Terminal output showing: [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]',
      }
    ],
    createdAt: 'Yesterday',
    status: 'active',
  },
  {
    id: 'ws_physics_theory',
    classId: 'c1',
    title: 'Rotational Kinematics & Angular Momentum Mastery',
    type: 'ai_generated',
    topic: 'Rotational Kinematics',
    difficulty: 'Class 11-12',
    format: 'mixed',
    timeLimitMinutes: 25,
    totalPoints: 50,
    instructions: 'Complete the multiple choice and derivation questions under proctored test conditions.',
    blockTabSwitching: false,
    questions: [
      {
        id: 'q_rot_1',
        type: 'mcq',
        text: 'A solid cylinder and a thin spherical shell of equal mass and radius roll down an incline without slipping. Which reaches the bottom first?',
        options: ['The solid cylinder', 'The thin spherical shell', 'Both reach at the same time', 'Depends on the angle of the incline'],
        correctAnswer: 'The solid cylinder',
        points: 25,
        rubric: 'Full marks for lower moment of inertia.',
        hint: 'Recall that smaller rotational inertia allocates more energy to linear speed.',
      },
      {
        id: 'q_rot_2',
        type: 'short_answer',
        text: 'State the conservation of angular momentum and explain under what physical boundary condition it holds true.',
        options: [],
        correctAnswer: 'The total angular momentum of a system remains constant when the net external torque is zero.',
        points: 25,
        rubric: 'Must state zero net external torque and constancy of angular momentum.',
        hint: 'Consider the rotational analogue of Newton\'s second law.',
      }
    ],
    createdAt: '2 days ago',
    status: 'active',
  }
];

const INITIAL_SUBMISSIONS: StudentSubmission[] = [
  {
    id: 'sub_1',
    worksheetId: 'ws_python_prac',
    classId: 'c3',
    studentName: 'Emily Taylor',
    submittedAt: 'Today at 9:30 AM',
    timeSpentMinutes: 18,
    answers: {
      0: {
        screenshotUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="500" height="250" viewBox="0 0 500 250" fill="%230f172a"><rect width="500" height="250" fill="%23090d16" rx="10"/><rect width="500" height="30" fill="%231e293b" rx="10"/><circle cx="20" cy="15" r="5" fill="%23f43f5e"/><circle cx="35" cy="15" r="5" fill="%23fbbf24"/><circle cx="50" cy="15" r="5" fill="%2310b981"/><text x="20" y="65" font-family="monospace" font-size="12" fill="%2338bdf8">alex@macbook ~/dev/lockin-practical % python fibonacci.py</text><text x="20" y="95" font-family="monospace" font-size="12" fill="%234ade80">[PASS] Test 1: fib(0) == 0</text><text x="20" y="115" font-family="monospace" font-size="12" fill="%234ade80">[PASS] Test 2: fib(10) == [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]</text><text x="20" y="145" font-family="monospace" font-size="12" fill="%23e2e8f0">Process finished with exit code 0 (execution time 0.002s)</text></svg>',
        notes: 'Ran in macOS terminal, all assertions verified with exit code 0',
        aiVerified: true,
      }
    },
    finalScore: 50,
    integrityScore: 100,
    needsReview: false,
    status: 'graded',
  }
];

const INITIAL_RESOURCES: ClassResource[] = [
  {
    id: 'res_ai_data_tech',
    classId: 'c1',
    title: 'Chapter 1: Select Data AI Techniques',
    fileName: 'Chapter1- Select data AI technique.pdf',
    fileSize: '2.4 MB',
    uploadedAt: 'Today',
    pageCount: 44,
    topics: [
      'Data Selection & Profiling',
      'Supervised vs Unsupervised Learning',
      'Feature Selection & Extraction',
      'Data Preprocessing & Scaling',
      'Model Evaluation & Validation',
      'Dimensionality Reduction (PCA)',
    ],
    aiSummary: 'Chapter 1: Select Data AI Techniques covers data selection, exploratory data profiling, supervised vs unsupervised learning paradigms, feature engineering, train-test splitting, data cleaning, and model evaluation metrics.',
    pages: [
      {
        pageNumber: 1,
        text: 'Chapter 1: Select Data AI Techniques. Section 1.1: Supervised learning requires paired input features and verified ground-truth target labels for loss minimization. Unsupervised learning techniques like K-Means clustering and Principal Component Analysis discover latent patterns and natural groupings within unlabeled feature matrices.'
      },
      {
        pageNumber: 2,
        text: 'Section 1.2: Feature Scaling and Normalization. Feature scaling techniques like Min-Max normalization and Z-score standardization prevent algorithms with distance metrics from being dominated by large-magnitude features. The curse of dimensionality causes feature spaces to become exponentially sparse as dimensions grow.'
      },
      {
        pageNumber: 3,
        text: 'Section 1.3: Data Splitting and Cross-Validation. Fitting scalers and imputers on the full dataset before splitting causes severe data leakage. Stratified sampling preserves class distribution proportions across train and test splits for imbalanced datasets.'
      },
      {
        pageNumber: 4,
        text: 'Section 1.4: Model Evaluation and Metrics. In imbalanced classification such as fraud detection, evaluation metrics like Precision, Recall, and F1-Score are far more informative than raw accuracy. Gradient Boosted Decision Trees like XGBoost provide optimal performance for structured tabular data.'
      }
    ]
  },
  {
    id: 'res_1',
    classId: 'c1',
    title: 'Chapter 8: Rotational Kinematics & Angular Momentum',
    fileName: 'Chapter_8_Rotational_Motion_and_Torque.pdf',
    fileSize: '3.4 MB',
    uploadedAt: 'Yesterday',
    pageCount: 28,
    topics: ['Torque', 'Moment of Inertia', 'Conservation of L', 'Rolling Motion'],
    aiSummary: 'Comprehensive curriculum chapter covering torque calculations (τ = r × F), rotational inertia of common geometries, angular momentum conservation, and rotational kinetic energy relations. Referenced for exam formulation.',
  },
  {
    id: 'res_2',
    classId: 'c1',
    title: 'AP Physics Official Formula Sheet & Constants (2026)',
    fileName: 'AP_Physics_Official_Formula_Sheet_2026.pdf',
    fileSize: '1.1 MB',
    uploadedAt: '3 days ago',
    pageCount: 4,
    topics: ['Constants', 'Mechanics Equations', 'Unit Conversions'],
    aiSummary: 'Official College Board reference tables including physical constants (g = 9.8 m/s², G = 6.67e-11) and mechanical kinematic expressions approved for proctored examination reference.',
  },
  {
    id: 'res_3',
    classId: 'c2',
    title: 'Thermodynamics & Reaction Kinetics Notes',
    fileName: 'Chemistry_Unit_4_Thermodynamics.pdf',
    fileSize: '2.8 MB',
    uploadedAt: 'Last week',
    pageCount: 19,
    topics: ['Enthalpy', 'Entropy', 'Gibbs Free Energy', 'Equilibrium'],
    aiSummary: 'Standard Class 9-10 chemistry reference guide for chemical equilibria, Hess’s law, and exothermic versus endothermic reaction profiles.',
  },
];

export function App() {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  
  // Classes State with LocalStorage persistence
  const [classes, setClasses] = useState<ClassItem[]>(() => {
    try {
      const saved = localStorage.getItem('lockin_classes');
      if (saved) {
        const parsed: ClassItem[] = JSON.parse(saved);
        // Ensure legacy classes have teacher assignments
        return parsed.map((c) => {
          if (!c.teacherId) {
            return c.id === 'c2'
              ? { ...c, teacherId: 't_walter', teacherName: 'Prof. Walter White' }
              : { ...c, teacherId: 't_connor', teacherName: 'Dr. Sarah Connor' };
          }
          return c;
        });
      }
      return INITIAL_CLASSES;
    } catch {
      return INITIAL_CLASSES;
    }
  });

  // Enrolled Classes for student
  const [enrolledClasses, setEnrolledClasses] = useState<EnrolledClass[]>([
    {
      id: 'c3',
      name: 'Class 1-2 - Scratch & Intro to Python',
      teacher: 'Dr. Connor',
      subject: 'Computer Science',
      classLevel: 'Class 1-2',
      pendingCount: 1,
    },
    {
      id: 'c1',
      name: 'Class 11-12 - AP Physics C',
      teacher: 'Dr. Connor',
      subject: 'Physics',
      classLevel: 'Class 11-12',
      pendingCount: 1,
    },
  ]);

  // Worksheets State with LocalStorage persistence & domain repair for AI curriculum
  const [worksheets, setWorksheets] = useState<WorksheetItem[]>(() => {
    const defaultAiRes = INITIAL_RESOURCES.find((r) => r.id === 'res_ai_data_tech')!;
    try {
      const saved = localStorage.getItem('lockin_worksheets');
      if (saved) {
        let parsed: WorksheetItem[] = JSON.parse(saved);
        parsed = parsed.map((ws) => {
          const isAiWorksheet =
            /select.*data|selet.*data|ai.*tech|chapter1/i.test(ws.attachmentFileName || '') ||
            /select.*data|selet.*data|ai.*tech/i.test(ws.title || '') ||
            /select.*data|selet.*data|ai.*tech/i.test(ws.instructions || '') ||
            /select.*data|selet.*data|ai.*tech/i.test(ws.topic || '');

          if (isAiWorksheet && ws.format !== 'practical_screenshot') {
            const hasBadOrGenericQuestions =
              !ws.questions ||
              ws.questions.length === 0 ||
              ws.questions.some((q) => /cylinder|angular momentum|torque|rotational|physics/i.test(q.text)) ||
              (ws.title.includes('10Q') && ws.questions.length !== 10);

            if (hasBadOrGenericQuestions) {
              const countMatch = ws.title.match(/(\d+)Q/i);
              const qCount = countMatch ? parseInt(countMatch[1], 10) : (ws.questions?.length || 10);
              const format = (ws.format as 'mcq' | 'short_answer' | 'mixed') || 'mcq';
              const healedQuestions = generateGroundedQuestions({
                selectedPdfs: [defaultAiRes],
                topic: 'Chapter 1: Select Data AI Techniques',
                classLevel: ws.difficulty || 'Class 11-12 (AP / Advanced)',
                format,
                questionCount: qCount,
              });

              return {
                ...ws,
                topic: 'Chapter 1: Select Data AI Techniques',
                questions: healedQuestions,
                totalPoints: healedQuestions.reduce((sum, q) => sum + q.points, 0),
              };
            }
          }
          return ws;
        });
        return parsed;
      }
      return INITIAL_WORKSHEETS;
    } catch {
      return INITIAL_WORKSHEETS;
    }
  });

  // Submissions State with LocalStorage persistence
  const [submissions, setSubmissions] = useState<StudentSubmission[]>(() => {
    try {
      const saved = localStorage.getItem('lockin_submissions');
      return saved ? JSON.parse(saved) : INITIAL_SUBMISSIONS;
    } catch {
      return INITIAL_SUBMISSIONS;
    }
  });

  // Class Resources (PDFs) with LocalStorage persistence & curriculum enrichment
  const [resources, setResources] = useState<ClassResource[]>(() => {
    const defaultAiRes = INITIAL_RESOURCES.find((r) => r.id === 'res_ai_data_tech')!;
    try {
      const saved = localStorage.getItem('lockin_class_resources');
      if (saved) {
        let parsed: ClassResource[] = JSON.parse(saved);
        let foundAi = false;
        parsed = parsed.map((r) => {
          const isMatch =
            /select.*data|selet.*data|data.*ai.*tech|chapter1/i.test(r.fileName || '') ||
            /select.*data|selet.*data|data.*ai.*tech/i.test(r.title || '');

          if (isMatch) {
            foundAi = true;
            return {
              ...r,
              title: r.title && !r.title.toLowerCase().includes('rotational') ? r.title : defaultAiRes.title,
              topics: r.topics && r.topics.length > 0 && !r.topics.includes('Physics') ? r.topics : defaultAiRes.topics,
              aiSummary: r.aiSummary || defaultAiRes.aiSummary,
              extractedText: r.extractedText || defaultAiRes.pages?.map((p) => p.text).join(' ') || '',
              pages: r.pages && r.pages.length > 0 ? r.pages : defaultAiRes.pages,
              pageCount: r.pageCount || defaultAiRes.pageCount,
            };
          }
          return r;
        });

        if (!foundAi) {
          parsed = [defaultAiRes, ...parsed];
        }
        return parsed;
      }
      return INITIAL_RESOURCES;
    } catch {
      return INITIAL_RESOURCES;
    }
  });

  // Shared Real-Time Active Student Session (Connects Student Demo & Teacher Demo)
  const [liveStudentSession, setLiveStudentSession] = useState<ActiveStudentSession | null>(() => {
    try {
      const saved = localStorage.getItem('lockin_live_student_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Navigation State
  const [selectedTeacherClass, setSelectedTeacherClass] = useState<ClassItem | null>(null);
  const [selectedStudentClass, setSelectedStudentClass] = useState<EnrolledClass | null>(null);
  const [activeWorksheetToTake, setActiveWorksheetToTake] = useState<WorksheetItem | null>(null);
  
  // Quick Class Creation Modal
  const [isAddClassModalOpen, setIsAddClassModalOpen] = useState(false);
  const [quickClassName, setQuickClassName] = useState('');
  const [quickSubject, setQuickSubject] = useState('');
  const [quickLevel, setQuickLevel] = useState('Class 1-2');

  const [studentCoins, setStudentCoins] = useState<number>(340);
  const [studentStreak, setStudentStreak] = useState<number>(7);

  // Sync to localStorage (safely handling large PDF dataUrls)
  useEffect(() => {
    const safeSave = (key: string, value: unknown) => {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Fallback: strip large base64 dataUrl blobs if quota is exceeded
        if (Array.isArray(value)) {
          const compact = value.map((item: any) => {
            if (item && typeof item === 'object' && ('dataUrl' in item || 'attachmentDataUrl' in item)) {
              const { dataUrl, attachmentDataUrl, ...rest } = item;
              return rest;
            }
            return item;
          });
          try {
            localStorage.setItem(key, JSON.stringify(compact));
          } catch (innerErr) {
            console.warn(`LocalStorage quota exceeded for ${key}`, innerErr);
          }
        }
      }
    };

    safeSave('lockin_classes', classes);
    safeSave('lockin_worksheets', worksheets);
    safeSave('lockin_submissions', submissions);
    safeSave('lockin_class_resources', resources);
  }, [classes, worksheets, submissions, resources]);

  const handleAddClass = (newClass: ClassItem) => {
    setClasses((prev) => [newClass, ...prev]);
  };

  const handleAddWorksheet = (newWs: WorksheetItem) => {
    setWorksheets((prev) => [newWs, ...prev]);
    setClasses((prev) =>
      prev.map((c) => c.id === newWs.classId ? { ...c, activeWorksheets: c.activeWorksheets + 1 } : c)
    );
  };

  const handleDeleteWorksheet = (wsId: string) => {
    setWorksheets((prev) => prev.filter((w) => w.id !== wsId));
  };

  const handleAddResource = (newRes: ClassResource) => {
    setResources((prev) => [newRes, ...prev.filter((r) => r.id !== newRes.id && r.fileName !== newRes.fileName)]);
  };

  const handleDeleteResource = (resId: string) => {
    setResources((prev) => prev.filter((r) => r.id !== resId));
  };

  const handleEnrollClass = (newEnrolled: EnrolledClass) => {
    if (!enrolledClasses.some((c) => c.id === newEnrolled.id)) {
      setEnrolledClasses((prev) => [...prev, newEnrolled]);
    }
  };

  const handleQuickCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'LOCK-';
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const created: ClassItem = {
      id: `c_${Date.now()}`,
      name: quickClassName,
      subject: quickSubject,
      classLevel: quickLevel,
      joinCode: code,
      teacherId: currentUser?.id,
      teacherName: currentUser?.name,
      studentCount: 0,
      activeWorksheets: 0,
    };
    handleAddClass(created);
    setIsAddClassModalOpen(false);
    setQuickClassName('');
    setQuickSubject('');
  };

  // Authentication Switch
  if (!currentUser) {
    return <AuthGateway onLoginSuccess={(u) => setCurrentUser(u)} />;
  }

  // Teacher Experience
  if (currentUser.role === 'teacher') {
    // Filter classes so teacher can ONLY see their own classes
    const teacherOwnedClasses = classes.filter(
      (c) => c.teacherId === currentUser.id || (!c.teacherId && currentUser.id === 't_connor')
    );

    if (selectedTeacherClass) {
      return (
        <>
          <TeacherClassDashboard
            classInfo={selectedTeacherClass}
            resources={resources}
            worksheets={worksheets}
            submissions={submissions}
            activeStudentSession={liveStudentSession}
            onAddResource={handleAddResource}
            onDeleteResource={handleDeleteResource}
            onAddWorksheet={handleAddWorksheet}
            onDeleteWorksheet={handleDeleteWorksheet}
            onOpenAddClassModal={() => setIsAddClassModalOpen(true)}
            onBack={() => setSelectedTeacherClass(null)}
          />

          {/* Add Class Modal accessible from anywhere */}
          {isAddClassModalOpen && (
            <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
                <h3 className="text-lg font-bold text-white mb-1">Add New Class</h3>
                <p className="text-xs text-slate-400 mb-5">
                  Set class name, subject, and class level (e.g. Class 1-2). An enrollment code will be generated.
                </p>

                <form onSubmit={handleQuickCreateClass} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Class Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Period 4 - Practical Coding"
                      value={quickClassName}
                      onChange={(e) => setQuickClassName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Subject</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Python Programming, Physics, Math"
                      value={quickSubject}
                      onChange={(e) => setQuickSubject(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Class Level</label>
                    <select
                      value={quickLevel}
                      onChange={(e) => setQuickLevel(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="Class 1-2">Class 1-2</option>
                      <option value="Class 3-4">Class 3-4</option>
                      <option value="Class 5-6">Class 5-6</option>
                      <option value="Class 7-8">Class 7-8</option>
                      <option value="Class 9-10">Class 9-10</option>
                      <option value="Class 11-12">Class 11-12</option>
                    </select>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => setIsAddClassModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 cursor-pointer"
                    >
                      Create Class
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </>
      );
    }

    return (
      <TeacherClassHub
        teacherId={currentUser.id}
        teacherName={currentUser.name}
        classes={teacherOwnedClasses}
        onAddClass={handleAddClass}
        onSelectClass={(cls) => setSelectedTeacherClass(cls)}
        onLogout={() => {
          setCurrentUser(null);
          setSelectedTeacherClass(null);
        }}
      />
    );
  }

  // Student Experience
  if (currentUser.role === 'student') {
    if (activeWorksheetToTake) {
      const activeClassId = activeWorksheetToTake.classId;
      const examResources = resources.filter((r) => r.classId === activeClassId);

      return (
        <LockInTestSession
          assignmentTitle={activeWorksheetToTake.title}
          worksheet={activeWorksheetToTake}
          resources={examResources}
          studentName={currentUser.name}
          onLiveUpdate={(session) => {
            setLiveStudentSession(session);
          }}
          onCancel={() => {
            setActiveWorksheetToTake(null);
            setLiveStudentSession((prev) => prev ? { ...prev, isActive: false, currentAction: 'Cancelled session' } : null);
          }}
          onFinishTest={(result) => {
            const earned = result.integrityScore >= 90 ? activeWorksheetToTake.totalPoints : Math.round(activeWorksheetToTake.totalPoints * 0.5);
            setStudentCoins((prev) => prev + earned);

            // Record submission
            const newSub: StudentSubmission = {
              id: `sub_${Date.now()}`,
              worksheetId: activeWorksheetToTake.id,
              classId: activeWorksheetToTake.classId,
              studentName: currentUser.name,
              submittedAt: 'Just now',
              timeSpentMinutes: Math.floor(Math.random() * 15) + 5,
              answers: result.answers,
              finalScore: result.finalScore,
              integrityScore: result.integrityScore,
              needsReview: result.integrityScore < 70,
              status: 'submitted',
            };
            setSubmissions((prev) => [newSub, ...prev]);
            setActiveWorksheetToTake(null);
            setLiveStudentSession((prev) => prev ? { ...prev, isActive: false, currentAction: 'Submitted worksheet' } : null);
          }}
        />
      );
    }

    if (selectedStudentClass) {
      return (
        <StudentClassWorkspace
          classInfo={selectedStudentClass}
          coins={studentCoins}
          streakDays={studentStreak}
          resources={resources}
          worksheets={worksheets}
          onBack={() => setSelectedStudentClass(null)}
          onStartExam={(ws) => setActiveWorksheetToTake(ws)}
          onUpdateCoins={(newBalance) => setStudentCoins(newBalance)}
        />
      );
    }

    return (
      <StudentClassHub
        studentName={currentUser.name}
        enrolledClasses={enrolledClasses}
        availableClasses={classes}
        onEnrollClass={handleEnrollClass}
        onEnterClass={(cls) => setSelectedStudentClass(cls)}
        onStartExamDirect={(title) => {
          const matched = worksheets.find((w) => w.title.includes('Practical') || w.format === 'practical_screenshot') || worksheets[0];
          setActiveWorksheetToTake(matched);
        }}
        onLogout={() => {
          setCurrentUser(null);
          setSelectedStudentClass(null);
        }}
      />
    );
  }

  return null;
}

export default App;
