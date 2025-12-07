
import React, { useMemo } from 'react';
import { JobApplication, JobStatus } from '../types';

interface FlowVisualizerProps {
  jobs: JobApplication[];
}

const FlowVisualizer: React.FC<FlowVisualizerProps> = ({ jobs }) => {
  // Calculate Volumes
  const data = useMemo(() => {
    const total = jobs.length;
    
    // Terminal States
    const rejected = jobs.filter(j => j.status === JobStatus.REJECTED).length;
    const withdrawn = jobs.filter(j => j.status === JobStatus.WITHDRAWN).length;
    const offers = jobs.filter(j => j.status === JobStatus.OFFER).length;

    // Active States
    const discovery = jobs.filter(j => [JobStatus.TO_APPLY, JobStatus.REFERRAL_NEEDED].includes(j.status)).length;
    const applied = jobs.filter(j => j.status === JobStatus.APPLIED).length;
    const screening = jobs.filter(j => [JobStatus.RECRUITER_SCREEN, JobStatus.TECH_SCREEN].includes(j.status)).length;
    const onsite = jobs.filter(j => j.status === JobStatus.ONSITE).length;
    
    // Aggregate for the visualization
    const activeTotal = discovery + applied + screening + onsite + offers; // Offers are technically an outcome but flow through active
    
    return { total, rejected, withdrawn, activeTotal, discovery, applied, screening, onsite, offers };
  }, [jobs]);

  if (data.total === 0) {
    return (
      <div className="w-full h-64 bg-white/60 backdrop-blur-md rounded-2xl border border-white/60 flex items-center justify-center text-slate-400">
        <div className="text-center">
          <i className="fa-solid fa-chart-simple text-3xl mb-2 opacity-50"></i>
          <p>Add applications to visualize your pipeline flow.</p>
        </div>
      </div>
    );
  }

  // Visualization Configuration
  const width = 800;
  const height = 300;
  const padding = 20;
  const usableHeight = height - (padding * 2);
  
  // Calculate Node Heights relative to total volume
  // Scale factor: how many pixels per application unit?
  // We want the 'Total' bar to take up ~60-80% of height if possible, or 100% max
  const scale = Math.min(usableHeight / data.total, 50); // Cap max pixel height per unit
  
  const hTotal = Math.max(data.total * scale, 10);
  const hRejected = Math.max(data.rejected * scale, 2);
  const hWithdrawn = Math.max(data.withdrawn * scale, 2);
  
  // Pipeline nodes
  const hDiscovery = Math.max(data.discovery * scale, 2);
  const hApplied = Math.max(data.applied * scale, 2);
  const hScreening = Math.max(data.screening * scale, 2);
  const hOnsite = Math.max(data.onsite * scale, 2);
  const hOffer = Math.max(data.offers * scale, 2);

  // Layout X positions
  const xStart = 50;
  const xSplit = 250;
  const xStages = 500;
  const xEnd = 700;

  // Colors
  const cTotal = '#64748b'; // slate-500
  const cActive = '#3b82f6'; // blue-500
  const cRejected = '#f43f5e'; // rose-500
  const cWithdrawn = '#94a3b8'; // slate-400
  const cStages = {
    discovery: '#94a3b8',
    applied: '#60a5fa',
    screening: '#818cf8',
    onsite: '#c084fc',
    offer: '#10b981'
  };

  // Helper for Paths
  const createPath = (x1: number, y1: number, x2: number, y2: number, h: number, color: string, opacity: number = 0.4) => {
    // If h is very small, minimal visual width
    const thick = Math.max(h, 1); 
    const c1x = x1 + (x2 - x1) * 0.5;
    const c2x = x2 - (x2 - x1) * 0.5;
    
    return (
      <path 
        d={`M ${x1} ${y1 + thick/2} C ${c1x} ${y1 + thick/2}, ${c2x} ${y2 + thick/2}, ${x2} ${y2 + thick/2}`}
        stroke={color}
        strokeWidth={thick}
        fill="none"
        strokeOpacity={opacity}
        strokeLinecap="round"
      />
    );
  };

  // Vertical Center
  const centerY = height / 2;

  // Y Positions Calculation
  // Level 1: Total (Center Left)
  const yTotal = centerY - hTotal / 2;

  // Level 2: Outcomes (Split)
  // We stack them: Active (Top), Withdrawn (Mid), Rejected (Bottom) to create a fanning out effect
  const totalOutH = (data.activeTotal * scale) + (data.withdrawn * scale) + (data.rejected * scale); // Recalculate based on rendered heights if needed, or use proportional
  // Let's spread them out vertically to fill space
  const spacing = 40;
  const groupHeight = Math.max(hDiscovery, 2) + Math.max(hApplied, 2) + Math.max(hScreening, 2) + Math.max(hOnsite, 2) + Math.max(hOffer, 2) + hWithdrawn + hRejected + (spacing * 2);
  
  const yActiveStart = centerY - groupHeight / 2;
  const yWithdrawnStart = yActiveStart + (data.activeTotal * scale) + spacing;
  const yRejectedStart = yWithdrawnStart + hWithdrawn + spacing;

  // Level 3: Active Breakdown (Stacked Top Right)
  // We just stack them linearly for the "Active" branch breakdown
  let currentY = yActiveStart;
  const rawStageNodes = [
    { label: 'Discovery', h: hDiscovery, count: data.discovery, color: cStages.discovery },
    { label: 'Applied', h: hApplied, count: data.applied, color: cStages.applied },
    { label: 'Screening', h: hScreening, count: data.screening, color: cStages.screening },
    { label: 'Onsite', h: hOnsite, count: data.onsite, color: cStages.onsite },
    { label: 'Offer', h: hOffer, count: data.offers, color: cStages.offer },
  ].filter(n => n.count > 0);

  // Pre-calculate Y positions
  const stageNodes = rawStageNodes.map(node => {
    const y = currentY;
    currentY += Math.max(node.h, 25) + 10;
    return { ...node, y };
  });

  return (
    <div className="w-full bg-white/70 backdrop-blur-xl rounded-2xl border border-white/60 p-6 relative overflow-hidden shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <div>
           <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
            <i className="fa-solid fa-chart-gantt text-brand-600"></i> Applications Volume
          </h3>
          <p className="text-xs text-slate-500">Flow of applications from source to outcomes</p>
        </div>
        <div className="text-right">
           <span className="text-2xl font-bold text-slate-800">{data.total}</span>
           <span className="text-xs text-slate-400 uppercase font-bold ml-1">Total Apps</span>
        </div>
      </div>

      <div className="relative w-full overflow-visible" style={{ height: height }}>
        <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
          <defs>
            <marker id="dot" markerWidth="4" markerHeight="4" refX="2" refY="2">
              <circle cx="2" cy="2" r="2" fill="#cbd5e1" />
            </marker>
          </defs>

          {/* Source Node */}
          <g>
            <rect x={xStart} y={yTotal} width={10} height={hTotal} fill={cTotal} rx={4} />
            <text x={xStart} y={yTotal - 10} className="text-xs font-bold fill-slate-500">All Jobs</text>
          </g>

          {/* Links to Terminal States */}
          {data.rejected > 0 && createPath(xStart + 10, yTotal + hTotal, xSplit, yRejectedStart, hRejected, cRejected)}
          {data.withdrawn > 0 && createPath(xStart + 10, yTotal + hTotal/2, xSplit, yWithdrawnStart, hWithdrawn, cWithdrawn)}

          {/* Links to Active Stages */}
          {stageNodes.map((node, i) => {
             // We map the "Total" source roughly distributing to these active nodes
             // Visual approximation: All start from "Total" source block
             const startY = yTotal + (i * (hTotal / stageNodes.length)); // Distribute start points
             return (
               <g key={node.label}>
                  {createPath(xStart + 10, startY, xStages, node.y, node.h, node.color, 0.5)}
                  {/* Node Rect */}
                  <rect x={xStages} y={node.y} width={120} height={Math.max(node.h, 20)} rx={4} fill="white" stroke={node.color} strokeWidth={2} />
                  <text x={xStages + 10} y={node.y + 14} className="text-[10px] font-bold fill-slate-500 uppercase">{node.label}</text>
                  <text x={xStages + 100} y={node.y + 14} className="text-xs font-bold fill-slate-800" textAnchor="end">{node.count}</text>
               </g>
             );
          })}
          
          {/* Terminal Nodes Visuals */}
          {data.rejected > 0 && (
            <g>
              <rect x={xSplit} y={yRejectedStart} width={100} height={Math.max(hRejected, 24)} rx={4} fill={cRejected} fillOpacity={0.1} stroke={cRejected} />
              <text x={xSplit + 50} y={yRejectedStart + 16} textAnchor="middle" className="text-xs font-bold fill-rose-600">Rejected ({data.rejected})</text>
            </g>
          )}

          {data.withdrawn > 0 && (
            <g>
              <rect x={xSplit} y={yWithdrawnStart} width={100} height={Math.max(hWithdrawn, 24)} rx={4} fill={cWithdrawn} fillOpacity={0.1} stroke={cWithdrawn} />
              <text x={xSplit + 50} y={yWithdrawnStart + 16} textAnchor="middle" className="text-xs font-bold fill-slate-500">Withdrawn ({data.withdrawn})</text>
            </g>
          )}
          
        </svg>
      </div>
    </div>
  );
};

export default FlowVisualizer;
