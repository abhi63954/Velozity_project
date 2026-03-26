import React, { useEffect, useState } from 'react';
import { useStore } from '../../store/useStore';
import { Avatar } from '../ui/Avatar';

export const CollabLayer = () => {
  const { collabIndicators, users, currentView } = useStore();
  const [positions, setPositions] = useState<Record<string, { top: number, left: number, visible: boolean }>>({});

  useEffect(() => {
    // Update positions every 500ms or when indicators change
    const updatePos = () => {
      const newPos: Record<string, { top: number, left: number, visible: boolean }> = {};
      
      const counts: Record<string, number> = {};

      collabIndicators.forEach((ind) => {
        const userId = ind.userId;
        const taskId = ind.taskId;
        
        let targetEl: Element | null = null;
        if (currentView === 'kanban') {
          targetEl = document.querySelector(`[data-kanban-card="${taskId}"]`);
        }
        // Could expand to list/timeline, though the visual is most important on Kanban
        
        if (targetEl) {
          const rect = targetEl.getBoundingClientRect();
          
          if (!counts[taskId]) counts[taskId] = 0;
          const indexOnTask = counts[taskId];
          counts[taskId]++;

          // If more than 2 users on same card, we'll stack them using indexOnTask offset
          const MAX_DISPLAY = 2; // e.g. 2 avatars + 1 overflow
          
          let leftOffset = rect.right - 30 - (indexOnTask * 20); // top right
          let topOffset = rect.top - 10;
          
          newPos[userId] = {
            top: topOffset,
            left: leftOffset,
            visible: true
          };
        } else {
          // Keep old pos but invisible
          newPos[userId] = { top: -100, left: -100, visible: false };
        }
      });
      setPositions(prev => ({ ...prev, ...newPos }));
    };

    updatePos();
    const interval = setInterval(updatePos, 200);
    window.addEventListener('scroll', updatePos, true);
    window.addEventListener('resize', updatePos);

    return () => {
      clearInterval(interval);
      window.removeEventListener('scroll', updatePos, true);
      window.removeEventListener('resize', updatePos);
    };
  }, [collabIndicators, currentView]);

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999]">
      {collabIndicators.map((ind) => {
        const user = users.find(u => u.id === ind.userId);
        if (!user) return null;
        const pos = positions[ind.userId];

        // Group by taskId to handle overflow
        const usersOnThisTask = collabIndicators.filter(c => c.taskId === ind.taskId);
        const userIndex = usersOnThisTask.findIndex(c => c.userId === ind.userId);
        
        if (userIndex > 1 && pos?.visible) {
          // Render the +1 indicator INSTEAD of this avatar if it's the 3rd user
          if (userIndex === 2) {
             return (
               <div
                 key={`plus-${ind.taskId}`}
                 className="absolute w-6 h-6 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-[10px] font-bold text-gray-600 transition-all duration-500 ease-in-out shadow-sm"
                 style={{
                   top: pos.top,
                   left: pos.left,
                   opacity: 1,
                   transform: 'scale(1)'
                 }}
               >
                 +{usersOnThisTask.length - 2}
               </div>
             );
          }
          return null; // hide 4th+ users
        }

        return (
          <div
            key={ind.userId}
            className="absolute transition-all duration-500 ease-in-out"
            style={{
              top: pos?.top || -100,
              left: pos?.left || -100,
              opacity: pos?.visible ? 1 : 0,
              transform: pos?.visible ? 'scale(1)' : 'scale(0.5)',
            }}
          >
            <Avatar 
              name={user.name} 
              color={user.color} 
              className="w-6 h-6 border-2 border-white shadow-sm ring-2 ring-yellow-400" 
            />
          </div>
        );
      })}
    </div>
  );
};
