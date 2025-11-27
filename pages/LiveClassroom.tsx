import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/db';
import { Copy, Radio, Loader2, Code, Terminal, RefreshCw, Download, AlertCircle, StopCircle, CheckCircle, Video, Lock, ExternalLink } from 'lucide-react';
import ParticlesBackground from '../components/ParticlesBackground';
import { Link, useParams, useNavigate } from 'react-router-dom';

// --- Types ---

interface CellOutput {
    output_type: string;
    text?: string | string[];
    data?: { [key: string]: any };
    execution_count?: number;
    // Error specific fields
    ename?: string;
    evalue?: string;
    traceback?: string[];
    // Stream specific fields
    name?: string;
}

interface NotebookCell {
    cell_type: 'code' | 'markdown' | 'raw';
    source: string | string[];
    execution_count?: number | null;
    outputs?: CellOutput[];
}

// --- Helpers ---

// Helper to remove ANSI color codes from Jupyter error tracebacks
const stripAnsiCodes = (str: string): string => {
    return str.replace(/[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g, '');
};

// --- Components ---

const JupyterCell: React.FC<{ cell: NotebookCell; index: number }> = ({ cell, index }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        const sourceText = Array.isArray(cell.source) ? cell.source.join('') : cell.source;
        navigator.clipboard.writeText(sourceText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const sourceContent = Array.isArray(cell.source) ? cell.source.join('') : cell.source || '';

    // Render Markdown Cell
    if (cell.cell_type === 'markdown') {
        return (
            <div className="flex flex-col mb-4 w-full">
                <div className="w-full pl-2 sm:pl-16 pr-4 py-4">
                    <div className="prose prose-invert max-w-none text-slate-300 font-sans whitespace-pre-wrap leading-relaxed p-4 rounded-lg hover:bg-slate-900/30 transition-colors border border-transparent hover:border-slate-800">
                        {sourceContent || <span className="text-slate-600 italic">Empty Markdown Cell</span>}
                    </div>
                </div>
            </div>
        );
    }

    // Render Code Cell
    return (
        <div className="flex flex-col mb-6 w-full group">
            {/* Input Area */}
            <div className="flex flex-col sm:flex-row w-full">
                {/* In [ ]: Label */}
                <div className="w-full sm:w-20 flex-shrink-0 sm:text-right pr-3 pt-4 text-indigo-400 font-mono text-xs sm:text-sm select-none">
                    In [{cell.execution_count || ' '}]:
                </div>
                
                {/* Code Box */}
                <div className="flex-grow relative min-w-0">
                    <div className="bg-slate-900 border border-slate-700 rounded-sm overflow-hidden shadow-sm hover:border-indigo-500/40 transition-colors w-full">
                        <div className="relative">
                             {/* Copy Button (Hover) */}
                            <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                    onClick={handleCopy}
                                    className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-md transition-colors shadow-lg border border-slate-700"
                                    title="Copy cell content"
                                >
                                    {copied ? <span className="text-green-400 text-xs font-bold px-1">Copied</span> : <Copy className="h-3.5 w-3.5" />}
                                </button>
                            </div>
                            
                            {/* Source Code */}
                            <pre className="p-4 text-slate-200 font-mono text-sm whitespace-pre-wrap overflow-x-auto leading-relaxed w-full min-h-[50px]">
                                {sourceContent}
                            </pre>
                        </div>
                    </div>
                </div>
            </div>

            {/* Output Area */}
            {cell.outputs && cell.outputs.length > 0 && (
                <div className="flex flex-col sm:flex-row w-full mt-2">
                     {/* Out [ ]: Label */}
                    <div className="hidden sm:block w-20 flex-shrink-0 text-right pr-3 pt-1 text-red-400/70 font-mono text-xs sm:text-sm select-none">
                        {cell.outputs.some(o => o.execution_count) ? `Out [${cell.execution_count || ''}]:` : ''}
                    </div>

                    <div className="flex-grow min-w-0 overflow-x-auto pl-2 sm:pl-0 space-y-1">
                        {cell.outputs.map((output, i) => {
                            // 1. Handle Errors
                            if (output.output_type === 'error' || output.output_type === 'pyerr') {
                                const trace = output.traceback ? output.traceback.map(stripAnsiCodes).join('\n') : `${output.ename}: ${output.evalue}`;
                                return (
                                    <div key={i} className="bg-red-900/10 border-l-4 border-red-500/50 p-4 my-2 rounded-r-md">
                                        <h4 className="text-red-400 font-bold text-xs mb-1 flex items-center">
                                            <AlertCircle className="h-3 w-3 mr-1" /> {output.ename || 'Error'}
                                        </h4>
                                        <pre className="text-red-300/90 font-mono text-xs whitespace-pre-wrap leading-relaxed">
                                            {trace}
                                        </pre>
                                    </div>
                                );
                            }

                            // 2. Handle Streams (stdout/stderr)
                            if (output.output_type === 'stream') {
                                const textContent = Array.isArray(output.text) ? output.text.join('') : output.text;
                                return (
                                    <pre key={i} className={`font-mono text-sm whitespace-pre-wrap mb-1 p-1 ${output.name === 'stderr' ? 'text-red-300 bg-red-900/10' : 'text-slate-300'}`}>
                                        {textContent}
                                    </pre>
                                );
                            }

                            // 3. Handle Execute Result / Display Data
                            if ((output.output_type === 'execute_result' || output.output_type === 'display_data') && output.data) {
                                // Prefer text/plain for now, can be expanded for images later
                                if (output.data['text/plain']) {
                                    const dataContent = Array.isArray(output.data['text/plain']) ? output.data['text/plain'].join('') : output.data['text/plain'];
                                    return (
                                        <pre key={i} className="text-slate-300 font-mono text-sm whitespace-pre-wrap mb-1">
                                            {dataContent}
                                        </pre>
                                    );
                                }
                            }
                            return null;
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

// --- Main Page Component ---

const LiveClassroom: React.FC = () => {
    const { user } = useAuth();
    const { sessionCode } = useParams<{ sessionCode: string }>();
    const navigate = useNavigate();

    const [rawContent, setRawContent] = useState<string>('');
    const [notebookCells, setNotebookCells] = useState<NotebookCell[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    const [lastUpdated, setLastUpdated] = useState<string>('');
    const [viewMode, setViewMode] = useState<'editor' | 'notebook'>('notebook');
    
    // New: Session Status state
    const [sessionStatus, setSessionStatus] = useState<'scheduled' | 'live' | 'ended'>('live');
    const [meetingInfo, setMeetingInfo] = useState<{link?: string, passcode?: string}>({});
    const [isEnding, setIsEnding] = useState(false);
    
    const intervalRef = useRef<any>(null);

    // Permission check
    const canBroadcast = user?.role === 'admin' || user?.role === 'teacher';

    useEffect(() => {
        // Redirect if invalid session code
        if (!sessionCode || sessionCode === 'undefined') {
            if (user?.role === 'admin') navigate('/admin/dashboard');
            else if (user?.role === 'teacher') navigate('/teacher/dashboard');
            else navigate('/student/dashboard');
            return;
        }

        // Initial Fetch
        fetchData();

        // Admin/Teacher setup (Auto-live on join)
        if (canBroadcast) {
            db.updateLiveClassStatus(sessionCode, 'live');
        }

        // Polling loop
        intervalRef.current = setInterval(fetchData, 3000);

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [user, sessionCode, navigate]);

    // Parse incoming content
    useEffect(() => {
        if (!rawContent) {
            setNotebookCells([]);
            return;
        }

        try {
            // Try to parse as JSON (New Format)
            const parsed = JSON.parse(rawContent);
            if (Array.isArray(parsed)) {
                setNotebookCells(parsed);
                return;
            }
        } catch (e) {
            // Not JSON, ignore
        }

        // Fallback: Legacy String Parsing
        const parts = rawContent.split(/# --- Cell ---/g).filter(p => p.trim().length > 0);
        const legacyCells: NotebookCell[] = parts.map(part => ({
            cell_type: 'code',
            source: part.trim(),
            execution_count: null,
            outputs: []
        }));
        
        if (legacyCells.length === 0 && rawContent.trim()) {
             legacyCells.push({ cell_type: 'code', source: rawContent, execution_count: null });
        }
        setNotebookCells(legacyCells);

    }, [rawContent]);

    const fetchData = async () => {
        if (!sessionCode || sessionCode === 'undefined') return;

        // 1. Check Session Status First
        const details = await db.getLiveClassDetails(sessionCode);
        if (details) {
            setSessionStatus(details.status);
            setMeetingInfo({ link: details.meetingLink, passcode: details.passcode });
            
            // If ended, and user is student, stop polling after this fetch
            if (details.status === 'ended' && user?.role === 'student') {
                if (intervalRef.current) clearInterval(intervalRef.current);
            }
        }

        // 2. Fetch Content
        const content = await db.getLiveSession(sessionCode);
        if (content) {
            setRawContent(prev => {
                if (prev !== content) {
                    setLastUpdated(new Date().toLocaleTimeString());
                    return content;
                }
                return prev;
            });
        }
    };

    const handleCodeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setRawContent(e.target.value);
    };

    const handleBroadcast = async () => {
        if (!canBroadcast || !sessionCode) return;
        setIsSaving(true);
        await db.updateLiveSession(sessionCode, rawContent);
        setLastUpdated(new Date().toLocaleTimeString());
        setTimeout(() => setIsSaving(false), 500);
    };

    const handleEndSession = async () => {
        if (!sessionCode || !confirm("Are you sure you want to end this live session? Students will be disconnected.")) return;
        setIsEnding(true);
        await db.updateLiveClassStatus(sessionCode, 'ended');
        setSessionStatus('ended');
        setIsEnding(false);
    };

    const handleDownload = () => {
        if (!notebookCells.length) return;

        // Construct a valid .ipynb JSON structure
        const notebookStructure = {
            cells: notebookCells,
            metadata: {
                kernelspec: {
                    display_name: "Python 3",
                    language: "python",
                    name: "python3"
                },
                language_info: {
                    codemirror_mode: { name: "ipython", version: 3 },
                    file_extension: ".py",
                    mimetype: "text/x-python",
                    name: "python",
                    nbconvert_exporter: "python",
                    pygments_lexer: "ipython3",
                    version: "3.8.5"
                }
            },
            nbformat: 4,
            nbformat_minor: 4
        };

        const blob = new Blob([JSON.stringify(notebookStructure, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `Class-Notes-${sessionCode}.ipynb`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (!user) {
        return (
            <div className="pt-32 text-center min-h-screen relative overflow-hidden">
                <ParticlesBackground id="particles-error" />
                <div className="relative z-10">
                    <h2 className="text-white text-2xl mb-4">Please Log In</h2>
                    <Link to="/login" className="text-indigo-400 underline">Go to Login</Link>
                </div>
            </div>
        );
    }

    // --- RENDER: SESSION ENDED SCREEN ---
    if (sessionStatus === 'ended' && user.role === 'student') {
        return (
            <div className="min-h-screen pt-32 pb-20 flex items-center justify-center px-4 relative overflow-hidden">
                <ParticlesBackground id="particles-ended" />
                <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 p-8 rounded-2xl max-w-lg w-full text-center shadow-2xl relative z-10">
                    <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="h-10 w-10 text-indigo-500" />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-2">Class Ended</h2>
                    <p className="text-slate-400 mb-8">
                        The live session has finished. You can download the complete lecture notes (Jupyter Notebook) below.
                    </p>
                    <div className="flex flex-col space-y-3">
                         <button 
                            onClick={handleDownload}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3 rounded-xl font-medium transition-colors flex items-center justify-center shadow-lg shadow-indigo-500/20"
                        >
                            <Download className="h-5 w-5 mr-2" /> Download Class Notebook
                        </button>
                         <button 
                            onClick={() => navigate('/student/dashboard')}
                            className="text-slate-400 hover:text-white py-2"
                        >
                            Return to Dashboard
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // --- RENDER: MAIN LIVE INTERFACE ---
    return (
        <div className="pt-24 pb-20 min-h-screen px-2 sm:px-4 md:px-8 w-full max-w-[100vw] mx-auto flex flex-col relative">
            <ParticlesBackground id="particles-live" />
            
            <div className="relative z-10 flex flex-col flex-grow">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-center mb-6 bg-slate-900/80 p-4 md:p-6 rounded-2xl border border-slate-800 backdrop-blur-sm shadow-xl w-full">
                    <div className="mb-4 md:mb-0 w-full md:w-auto">
                        <div className="flex items-center space-x-3 mb-2">
                             <div className={`p-2 rounded-full ${canBroadcast ? 'bg-red-500/10 text-red-500 animate-pulse' : 'bg-green-500/10 text-green-500'}`}>
                                 <Radio className="h-6 w-6" />
                             </div>
                             <div>
                                 <h1 className="text-2xl font-bold text-white">Live Notebook</h1>
                                 <p className="text-slate-400 text-sm flex items-center">
                                     <span className="font-mono text-indigo-300 bg-indigo-500/10 px-1 rounded mr-2">{sessionCode}</span>
                                     {canBroadcast ? (sessionStatus === 'ended' ? 'Session Ended' : 'Broadcasting') : 'Viewing'}
                                     <span className="mx-2 hidden sm:inline">•</span>
                                     <span className="flex items-center"><RefreshCw className="h-3 w-3 mr-1 inline"/> {lastUpdated || 'Waiting...'}</span>
                                 </p>
                             </div>
                        </div>
                        
                        {/* Meeting Info */}
                        {meetingInfo.link && (
                            <div className="flex flex-wrap items-center gap-3 ml-11">
                                <a href={meetingInfo.link} target="_blank" rel="noopener noreferrer" className="flex items-center text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 rounded-lg transition-colors shadow-lg shadow-emerald-500/20">
                                    <Video className="h-3 w-3 mr-2" /> Join Call
                                </a>
                                {meetingInfo.passcode && (
                                    <div className="flex items-center text-xs bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300">
                                        <Lock className="h-3 w-3 mr-2 text-slate-500"/>
                                        Passcode: <span className="font-mono ml-1 text-white select-all">{meetingInfo.passcode}</span>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="flex items-center space-x-3 mt-4 md:mt-0">
                        {/* Download Button */}
                        {notebookCells.length > 0 && viewMode === 'notebook' && (
                            <button
                                onClick={handleDownload}
                                className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center border border-slate-700"
                                title="Download as .ipynb"
                            >
                                <Download className="h-4 w-4 mr-2" />
                                <span className="hidden sm:inline">Download</span>
                            </button>
                        )}

                        {/* View Toggle */}
                        <div className="bg-slate-950 p-1 rounded-lg border border-slate-800 flex">
                            <button 
                                onClick={() => setViewMode('editor')}
                                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center ${viewMode === 'editor' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                                title="Raw Data View"
                            >
                                <Code className="h-4 w-4 mr-1" />
                            </button>
                            <button 
                                onClick={() => setViewMode('notebook')}
                                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center ${viewMode === 'notebook' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                                title="Jupyter View"
                            >
                                <Terminal className="h-4 w-4 mr-1" />
                            </button>
                        </div>

                        {canBroadcast && sessionStatus !== 'ended' && (
                            <>
                                <button 
                                    onClick={handleBroadcast}
                                    disabled={isSaving}
                                    className={`flex items-center px-4 py-2 rounded-xl font-bold transition-all text-sm ${isSaving ? 'bg-slate-700 text-slate-400' : 'bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-600/20'}`}
                                >
                                    {isSaving ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Radio className="h-4 w-4 mr-2" />}
                                    {isSaving ? 'Sending...' : 'Broadcast'}
                                </button>
                                <button 
                                    onClick={handleEndSession}
                                    disabled={isEnding}
                                    className="flex items-center px-4 py-2 bg-slate-800 hover:bg-slate-700 text-red-400 hover:text-red-300 border border-slate-700 rounded-xl font-bold transition-all text-sm"
                                    title="End Session for Everyone"
                                >
                                    {isEnding ? <Loader2 className="animate-spin h-4 w-4" /> : <StopCircle className="h-4 w-4 mr-2" />}
                                    End
                                </button>
                            </>
                        )}
                        
                        {canBroadcast && sessionStatus === 'ended' && (
                             <div className="px-4 py-2 bg-slate-800 text-slate-400 rounded-xl font-bold text-sm border border-slate-700">
                                 Session Ended
                             </div>
                        )}
                    </div>
                </div>

                {/* Content Area */}
                <div className="flex-grow flex flex-col relative min-h-[600px] w-full">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-t-xl opacity-50" />
                    
                    {viewMode === 'editor' ? (
                        // RAW EDITOR VIEW (Admin Debugging / Raw Data)
                        <div className="flex-grow flex flex-col bg-slate-950 rounded-b-xl border-x border-b border-slate-800 shadow-2xl w-full">
                             <div className="bg-slate-900/50 p-2 border-b border-slate-800 flex items-center justify-between text-xs text-slate-500 font-mono">
                                <div className="flex items-center space-x-2">
                                    <div className="w-3 h-3 rounded-full bg-slate-700" />
                                    <span>Raw Source Data (JSON or Text)</span>
                                </div>
                                <span>Length: {rawContent.length} chars</span>
                             </div>
                            {canBroadcast ? (
                                <textarea
                                    value={rawContent}
                                    onChange={handleCodeChange}
                                    className="w-full flex-grow bg-transparent text-slate-200 font-mono p-4 md:p-6 focus:outline-none resize-none text-sm leading-relaxed"
                                    spellCheck={false}
                                    placeholder="Raw notebook data..."
                                />
                            ) : (
                                <pre className="w-full flex-grow text-slate-200 font-mono p-4 md:p-6 overflow-auto text-sm leading-relaxed whitespace-pre-wrap">
                                    {rawContent}
                                </pre>
                            )}
                        </div>
                    ) : (
                        // NOTEBOOK VIEW (Jupyter Style)
                        <div className="flex-grow bg-slate-950 rounded-b-xl border-x border-b border-slate-800 shadow-2xl overflow-auto w-full">
                            <div className="w-full px-2 py-6 md:px-6">
                                <div className="mb-6 border-b border-slate-800 pb-4 px-2 flex justify-between items-end">
                                     <div>
                                        <h2 className="text-xl font-bold text-white flex items-center">
                                            <span className="w-2 h-6 bg-orange-500 mr-3 rounded-full"/>
                                            {notebookCells.length > 0 ? 'MyLecture.ipynb' : 'Waiting for content...'}
                                        </h2>
                                        <p className="text-slate-500 text-xs mt-1 ml-5 font-mono">
                                            Python 3 (ipykernel) • {notebookCells.length} Cells
                                        </p>
                                     </div>
                                </div>
                                
                                {notebookCells.length === 0 ? (
                                    <div className="text-center py-20 text-slate-500">
                                        <div className="bg-slate-900/50 inline-block p-6 rounded-full mb-4">
                                            <Loader2 className="h-10 w-10 animate-spin text-indigo-500/50" />
                                        </div>
                                        <h3 className="text-lg font-medium text-white mb-2">Connecting to Live Session</h3>
                                        
                                        {canBroadcast ? (
                                            <div className="max-w-md mx-auto mt-6 bg-slate-900 border border-indigo-500/30 p-6 rounded-xl text-left">
                                                <h4 className="text-white font-bold mb-2 flex items-center">
                                                    <Radio className="h-4 w-4 mr-2 text-red-500" /> 
                                                    Instructor Setup Required
                                                </h4>
                                                <p className="text-sm text-slate-400 mb-4">
                                                    To broadcast your local Jupyter Notebook, update your Python bridge script with this Session Code:
                                                </p>
                                                <div className="bg-black/50 p-3 rounded-lg font-mono text-indigo-300 text-center text-lg tracking-wider border border-indigo-500/20 mb-4 select-all">
                                                    {sessionCode}
                                                </div>
                                                <p className="text-xs text-slate-500">
                                                    Once you run the script and save your notebook, the content will appear here automatically.
                                                </p>
                                            </div>
                                        ) : (
                                            <p className="text-sm mt-2 opacity-50">Waiting for instructor to broadcast data...</p>
                                        )}
                                    </div>
                                ) : (
                                    <div className="w-full space-y-2">
                                        {notebookCells.map((cell, idx) => (
                                            <JupyterCell key={idx} index={idx + 1} cell={cell} />
                                        ))}
                                        {/* Artificial spacing at bottom */}
                                        <div className="h-20"></div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LiveClassroom;