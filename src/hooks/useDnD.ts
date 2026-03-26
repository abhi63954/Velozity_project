import { useState, useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { TaskStatus } from '../types';

interface Position {
  x: number;
  y: number;
}

export interface DragState {
  isDragging: boolean;
  taskId: string | null;
  startPos: Position;
  currentPos: Position;
  initialRect: DOMRect | null;
  hoveredCol: TaskStatus | null;
  element: HTMLElement | null;
}

export const useDnD = () => {
  const { updateTaskStatus } = useStore();
  
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    taskId: null,
    startPos: { x: 0, y: 0 },
    currentPos: { x: 0, y: 0 },
    initialRect: null,
    hoveredCol: null,
    element: null,
  });

  const [placeholderState, setPlaceholderState] = useState<{
    status: TaskStatus | null;
    height: number;
    index: number;
  }>({ status: null, height: 0, index: -1 });

  const dragNodeRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!dragState.isDragging || !dragState.element) return;
      
      e.preventDefault(); // Prevent touch scroll

      // Find hovered column
      const elementsUnder = document.elementsFromPoint(e.clientX, e.clientY);
      const colEl = elementsUnder.find(el => el.hasAttribute('data-kanban-col'));
      const hoveredCol = colEl ? (colEl.getAttribute('data-kanban-col') as TaskStatus) : null;

      // Find index within column based on cards
      let insertIndex = -1;
      if (colEl) {
        const cards = Array.from(colEl.querySelectorAll('[data-kanban-card]'));
        // A simple logic: find the first card whose vertical center is below cursor
        const nextCardIndex = cards.findIndex(c => {
          const rect = c.getBoundingClientRect();
          const midY = rect.top + rect.height / 2;
          return e.clientY < midY;
        });
        insertIndex = nextCardIndex === -1 ? cards.length : nextCardIndex;
        // Optimization: adjust for self
      }

      setDragState(prev => ({
        ...prev,
        currentPos: { x: e.clientX, y: e.clientY },
        hoveredCol
      }));

      if (hoveredCol) {
        setPlaceholderState({
          status: hoveredCol,
          height: dragState.initialRect?.height || 0,
          index: insertIndex
        });
      } else {
        setPlaceholderState({ status: null, height: 0, index: -1 });
      }
    };

    const handlePointerUp = () => {
      if (!dragState.isDragging || !dragState.element) return;
      
      const { taskId, hoveredCol, element, initialRect } = dragState;

      if (hoveredCol && taskId) {
        updateTaskStatus(taskId, hoveredCol);
      } else {
        // Snap back animation
        if (element && initialRect) {
          element.style.transition = 'transform 0.3s ease-out';
          element.style.transform = `translate(0px, 0px)`;
          // Need to reset after animation
          setTimeout(() => {
            element.style.transition = '';
            element.style.position = '';
            element.style.zIndex = '';
            element.style.width = '';
            element.style.top = '';
            element.style.left = '';
            element.style.transform = '';
            element.style.pointerEvents = '';
            element.style.opacity = '';
          }, 300);
        }
      }

      // Cleanup
      if (hoveredCol || !element) { // If successful drop, clean immediately
        if (element) {
          element.style.position = '';
          element.style.zIndex = '';
          element.style.width = '';
          element.style.top = '';
          element.style.left = '';
          element.style.transform = '';
          element.style.pointerEvents = '';
          element.style.transition = '';
          element.style.opacity = '';
        }
      }
      
      setDragState({
        isDragging: false,
        taskId: null,
        startPos: { x: 0, y: 0 },
        currentPos: { x: 0, y: 0 },
        initialRect: null,
        hoveredCol: null,
        element: null
      });
      setPlaceholderState({ status: null, height: 0, index: -1 });
      document.body.style.userSelect = '';
      document.body.style.overflow = '';
    };

    if (dragState.isDragging) {
      window.addEventListener('pointermove', handlePointerMove, { passive: false });
      window.addEventListener('pointerup', handlePointerUp);
    }

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [dragState, updateTaskStatus]);

  useEffect(() => {
    // Apply styles to dragged element
    if (dragState.isDragging && dragState.element && dragState.initialRect) {
      const el = dragState.element;
      const dx = dragState.currentPos.x - dragState.startPos.x;
      const dy = dragState.currentPos.y - dragState.startPos.y;
      
      el.style.transform = `translate(${dx}px, ${dy}px)`;
    }
  }, [dragState.currentPos, dragState.isDragging]);

  const onPointerDown = (e: React.PointerEvent, taskId: string) => {
    // Only left click or touch
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    
    const target = e.currentTarget as HTMLElement;
    const initialRect = target.getBoundingClientRect();

    // Prevent text selection
    document.body.style.userSelect = 'none';
    
    // Convert to absolutely positioned element for dragging
    target.style.position = 'fixed';
    target.style.zIndex = '9999';
    target.style.width = `${initialRect.width}px`;
    target.style.top = `${initialRect.top}px`;
    target.style.left = `${initialRect.left}px`;
    target.style.boxShadow = '0 20px 25px -5px rgb(0 0 0 / 0.1)';
    target.style.pointerEvents = 'none'; // so we can detect elements under it
    target.style.opacity = '0.9';
    target.style.margin = '0';

    dragNodeRef.current = target;

    // Find original column and index to set initial placeholder
    const colEl = target.closest('[data-kanban-col]');
    let status = null;
    let index = -1;
    if (colEl) {
      status = colEl.getAttribute('data-kanban-col') as TaskStatus;
      const cards = Array.from(colEl.querySelectorAll('[data-kanban-card]'));
      index = cards.indexOf(target);
    }

    setDragState({
      isDragging: true,
      taskId,
      startPos: { x: e.clientX, y: e.clientY },
      currentPos: { x: e.clientX, y: e.clientY },
      initialRect,
      hoveredCol: status,
      element: target
    });

    setPlaceholderState({
      status,
      height: initialRect.height,
      index
    });
  };

  return {
    handlers: {
      // container doesn't need handlers, window handles it
    },
    onPointerDown,
    draggedTaskId: dragState.taskId,
    placeholderState,
    hoveredCol: dragState.hoveredCol
  };
};
