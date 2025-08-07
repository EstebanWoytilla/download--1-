
'use client';

import { Handle, Position, type NodeProps } from 'reactflow';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trash2, AlertTriangle } from 'lucide-react'; // Added AlertTriangle for visual cue
import { Button } from '../ui/button';
import { cn } from '@/lib/utils'; 
import React from 'react'; 

export interface ClueNodeData {
  id: string;
  title: string;
  description: string;
  conclusion?: string;
  onDelete: (id: string) => void;
}

function ClueNode({ data, selected, isConnectable }: NodeProps<ClueNodeData>) {
  const isImportant = data.title && (data.title.toLowerCase().includes("key") || data.title.toLowerCase().includes("critical"));

  return (
    <>
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-primary !h-3 !w-3"
        isConnectable={isConnectable}
      />
      <Card 
        className={cn(
          "w-64 shadow-md nodrag",
          selected ? 'ring-2 ring-primary border-primary' : 'border-border',
          isImportant ? 'border-accent ring-1 ring-accent' : '' // Conditional border
        )}
      >
        <CardHeader className="p-2 bg-card-foreground/5 flex flex-row items-start justify-between rounded-t-lg">
          <div className="flex items-center gap-1">
            {isImportant && <AlertTriangle className="h-3 w-3 text-accent shrink-0" />}
            <CardTitle className="text-sm leading-tight">{data.title}</CardTitle>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5 text-destructive hover:bg-destructive/10 shrink-0"
            onClick={(e) => {
              e.stopPropagation();
              data.onDelete(data.id);
            }}
            title={`Delete clue "${data.title}"`}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </CardHeader>
        <CardContent className="p-2 text-xs space-y-1">
          <p className="whitespace-pre-wrap line-clamp-3 text-muted-foreground">{data.description}</p>
          {data.conclusion && (
            <Badge variant="outline" className="text-xs font-normal">
              Leads to: {data.conclusion}
            </Badge>
          )}
        </CardContent>
      </Card>
      <Handle
        type="source"
        position={Position.Right}
        className="!bg-primary !h-3 !w-3"
        isConnectable={isConnectable}
      />
    </>
  );
}

export default React.memo(ClueNode);
